import React, { useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { carImage, money } from './data.js';

const categories = ['Все', 'Эконом', 'Комфорт', 'Кроссовер', 'Бизнес', 'Внедорожник', 'Премиум', 'Минивэн'];
const sortOptions = [['popular', 'Сначала популярные'], ['price-asc', 'Сначала дешевле'],
  ['price-desc', 'Сначала дороже'], ['name', 'По названию']];
const perPage = 6;
const day = 86_400_000;

function DateSearch({ onSearch }) {
  const today = new Date().toLocaleDateString('sv-SE');
  const [from, setFrom] = useState(today);
  const [to, setTo] = useState(today);
  const [error, setError] = useState('');

  function submit(event) {
    event.preventDefault();
    const quantity = (Date.parse(to) - Date.parse(from)) / day + 1;
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 30 || from < today) {
      setError('Укажи даты от сегодняшнего дня. Срок аренды от 1 до 30 суток.');
      return;
    }
    setError('');
    onSearch(quantity);
    document.getElementById('fleet')?.scrollIntoView();
  }

  return <section className="booking-search" aria-label="Поиск автомобиля">
    <div className="search-label">Найдите автомобиль для вашей поездки</div>
    <form id="search-form" onSubmit={submit} noValidate>
      <label className="field"><span>Дата начала</span><input type="date" min={today} value={from} onChange={event => setFrom(event.target.value)} /></label>
      <label className="field"><span>Дата окончания</span><input type="date" min={from} value={to} onChange={event => setTo(event.target.value)} /></label>
      <button className="button button-dark search-submit">Рассчитать срок <span>↗</span></button>
    </form>
    {error && <p role="alert">{error}</p>}
  </section>;
}

export function CatalogStatus({ status, message, retry }) {
  if (status === 'loading') return <p role="status">Загружаем автопарк…</p>;
  if (status === 'error') return <div role="alert"><p>{message}</p><button onClick={retry}>Повторить</button></div>;
  return null;
}

function CarCard({ car, days, saved, favorite }) {
  const url = '/fleet/' + encodeURIComponent(car.id) + '?days=' + days;

  return <article className="car-card">
    <div className="car-photo">
      <img src={carImage(car.image)} alt={car.name} loading="lazy" />
      <span className="car-type">{car.category}</span>
      <button type="button" aria-label="Избранное" aria-pressed={saved} className={saved ? 'favorite saved' : 'favorite'}
        onClick={favorite}>{saved ? '♥' : '♡'}</button>
    </div>
    <div className="car-info">
      <h3>{car.name}</h3><div className="car-specs"><span>◷ {car.transmission}</span><span>♧ {car.seats} мест</span></div>
      <div className="car-foot">
        <span className="price">{money(car.price)} <small>/ сутки</small></span>
        <Link className="rent-button" to={url}>Забронировать ↗</Link>
      </div>
    </div>
  </article>;
}

export function Catalog(catalog) {
  const [category, setCategory] = useState('Все');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('popular');
  const [page, setPage] = useState(1);
  const [days, setDays] = useState(1);
  const [favorites, setFavorites] = useState([]);
  const cars = catalog.cars.filter(car => (category === 'Все' || car.category === category) &&
    car.name.toLowerCase().includes(search.trim().toLowerCase()));
  if (sort === 'price-asc') cars.sort((a, b) => a.price - b.price);
  if (sort === 'price-desc') cars.sort((a, b) => b.price - a.price);
  if (sort === 'name') cars.sort((a, b) => a.name.localeCompare(b.name, 'ru'));
  const pages = Math.max(1, Math.ceil(cars.length / perPage));
  const current = Math.min(page, pages);
  const displayed = cars.slice((current - 1) * perPage, current * perPage);

  return <>
    <DateSearch onSearch={setDays} />
    <section className="fleet section" id="fleet">
      <div className="section-heading">
        <div><div className="eyebrow"><i /> наш автопарк</div><h2>Выберите свой<br /><em>темп движения.</em></h2></div>
        <button className="text-link plain-button" onClick={() => { setSearch(''); setCategory('Все'); setPage(1); }}>Все автомобили ↗</button>
      </div>
      <div className="filters">
        <div className="chips">{categories.map(value => <button key={value} aria-pressed={category === value}
          className={category === value ? 'chip active' : 'chip'} onClick={() => { setCategory(value); setPage(1); }}>
          {value === 'Все' ? 'Все авто' : value}
        </button>)}</div>
        <div className="filter-tools">
          <label className="search-input">⌕ <input type="search" placeholder="Марка или модель" aria-label="Поиск по марке и модели"
            value={search} onChange={event => { setSearch(event.target.value); setPage(1); }} /></label>
          <select aria-label="Сортировка" value={sort} onChange={event => { setSort(event.target.value); setPage(1); }}>
            {sortOptions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </div>
      </div>
      <CatalogStatus {...catalog} />
      {catalog.status === 'ready' && <div aria-live="polite">
        {displayed.length === 0 ? <p className="empty-state">Автомобили не найдены. Попробуйте изменить фильтры.</p> :
          <div className="car-grid">{displayed.map(car => <CarCard key={car.id} car={car} days={days}
            saved={favorites.includes(car.id)} favorite={() => setFavorites(previous => previous.includes(car.id)
              ? previous.filter(id => id !== car.id) : [...previous, car.id])} />)}</div>}
        {displayed.length > 0 && <div className="pagination">
          <span>Показано {displayed.length} из {cars.length} автомобилей</span>
          <div><button className="page-arrow" aria-label="Предыдущая страница" disabled={current === 1} onClick={() => setPage(current - 1)}>←</button>
            <span>{current} / {pages}</span>
            <button className="page-arrow" aria-label="Следующая страница" disabled={current === pages} onClick={() => setPage(current + 1)}>→</button></div>
        </div>}
      </div>}
    </section>
  </>;
}

export function CarDetails({ add, ...catalog }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const days = Number(params.get('days'));
  const quantity = Number.isInteger(days) && days >= 1 && days <= 30 ? days : 1;
  const car = catalog.cars.find(item => item.id === id);

  return <section className="section flow-content">
    <Link to="/fleet">← В автопарк</Link>
    <CatalogStatus {...catalog} />
    {car && <>
      <h1>{car.name}</h1>
      <img className="booking-car" src={carImage(car.image)} alt={car.name} />
      <p>{car.description}</p><p>{car.transmission} · {car.seats} мест · {money(car.price)} / сутки</p>
      <button className="button button-dark" onClick={() => { add(car.id, quantity); navigate('/cart'); }}>
        Добавить в корзину · {quantity} сут. <span>↗</span>
      </button>
    </>}
    {catalog.status === 'ready' && !car && <p>Автомобиль не найден.</p>}
  </section>;
}
