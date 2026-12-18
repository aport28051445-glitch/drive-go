import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const AppContext = createContext(null);
const FAVORITES_KEY = 'drivego-favorites';

function readFavorites() {
  try {
    const value = JSON.parse(localStorage.getItem(FAVORITES_KEY) || '[]');
    if (Array.isArray(value) && value.every((id) => typeof id === 'string')) return value;
  } catch { /* Некорректная запись сбрасывается ниже. */ }
  try { localStorage.removeItem(FAVORITES_KEY); } catch { /* Хранилище может быть выключено. */ }
  return [];
}

export function AppProvider({ children }) {
  const [allCars, setAllCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [favorites, setFavorites] = useState(readFavorites);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('Все');
  const [sort, setSort] = useState('popular');
  const [dates, setDates] = useState({ from: '', to: '' });
  const [bookings, setBookings] = useState([]);
  const [bookingDraft, setBookingDraft] = useState(null);
  const [notice, setNotice] = useState('');

  const loadCars = useCallback(async (signal) => {
    setLoading(true); setError('');
    try {
      const response = await fetch(`${import.meta.env.BASE_URL}cars.json`, { signal });
      if (!response.ok) throw new Error('Каталог временно недоступен');
      const data = await response.json();
      if (!Array.isArray(data) || data.some((car) => !car || typeof car.id !== 'string' || !Number.isFinite(Number(car.price)))) throw new Error('Файл каталога имеет неверный формат');
      if (!signal?.aborted) setAllCars(data);
    } catch (loadError) {
      if (!signal?.aborted) setError(loadError.message || 'Каталог временно недоступен');
    } finally { if (!signal?.aborted) setLoading(false); }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadCars(controller.signal);
    return () => controller.abort();
  }, [loadCars]);

  useEffect(() => { try { localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites)); } catch { /* Избранное останется в памяти до закрытия страницы. */ } }, [favorites]);
  useEffect(() => {
    if (!notice) return undefined;
    const timer = window.setTimeout(() => setNotice(''), 3200);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const cars = useMemo(() => {
    const query = search.trim().toLocaleLowerCase('ru');
    const filtered = allCars.filter((car) => {
      const matchesSearch = `${car.brand} ${car.model} ${car.category}`.toLocaleLowerCase('ru').includes(query);
      const matchesCategory = category === 'Все' || car.category === category;
      const isAvailable = !dates.from || !bookings.some((booking) => booking.status !== 'cancelled' && booking.carId === car.id && booking.startDate <= dates.to && booking.endDate >= dates.from);
      return matchesSearch && matchesCategory && isAvailable;
    });
    if (sort === 'price-asc') filtered.sort((a, b) => a.price - b.price);
    if (sort === 'price-desc') filtered.sort((a, b) => b.price - a.price);
    if (sort === 'name') filtered.sort((a, b) => `${a.brand} ${a.model}`.localeCompare(`${b.brand} ${b.model}`, 'ru'));
    return filtered;
  }, [allCars, search, category, dates, bookings, sort]);

  const toggleFavorite = (id) => setFavorites((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  const addBooking = (values) => {
    const car = allCars.find((item) => item.id === values.carId);
    const start = Date.parse(`${values.startDate}T00:00:00Z`); const end = Date.parse(`${values.endDate}T00:00:00Z`);
    if (!car || !Number.isFinite(start) || !Number.isFinite(end) || end < start) throw new Error('Проверьте автомобиль и даты аренды');
    if (bookings.some((booking) => booking.status !== 'cancelled' && booking.carId === car.id && booking.startDate <= values.endDate && booking.endDate >= values.startDate)) throw new Error('Этот автомобиль уже выбран на пересекающиеся даты в текущем сеансе');
    const item = { id: crypto.randomUUID(), carId: car.id, brand: car.brand, model: car.model, startDate: values.startDate, endDate: values.endDate, pickup: values.pickup, total: (Math.floor((end - start) / 86400000) + 1) * Number(car.price), status: 'pending' };
    setBookings((current) => [item, ...current]);
    return item;
  };
  const cancelBooking = (id) => setBookings((current) => current.map((item) => item.id === id ? { ...item, status: 'cancelled' } : item));

  const value = useMemo(() => ({ cars, loading, error, favorites, toggleFavorite, search, setSearch, category, setCategory, sort, setSort, dates, setDates, bookings, addBooking, cancelBooking, bookingDraft, setBookingDraft, notice, setNotice, reload: () => loadCars() }), [cars, loading, error, favorites, search, category, sort, dates, bookings, bookingDraft, notice, loadCars]);
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp должен вызываться внутри AppProvider');
  return context;
}
