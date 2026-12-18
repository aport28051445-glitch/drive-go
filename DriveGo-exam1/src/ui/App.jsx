import { useEffect, useState, useRef } from 'react';
import { Link, NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../state/AppContext.jsx';
import CarGrid, { safeImage } from './CarGrid.jsx';
import FleetPage from './FleetPage.jsx';
import SecurityAnalyzer from './SecurityAnalyzer.jsx';

function RoadScript() {
  useEffect(() => {
    const script = document.createElement('script');
    script.src = `${import.meta.env.BASE_URL}road.js`; script.defer = true;
    document.body.append(script);
    return () => script.remove();
  }, []);
  return null;
}

function Header({ onAccount }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  useEffect(() => setMenuOpen(false), [location.pathname]);
  return <header className="topbar">
    <Link className="brand" to="/" aria-label="DriveGo, главная"><span className="brand-mark">D</span>drivego<span className="brand-dot">.</span></Link>
    <nav className={`nav ${menuOpen ? 'open' : ''}`} id="primary-nav" aria-label="Основная навигация">
      <NavLink to="/fleet">Автопарк</NavLink><Link to="/" onClick={() => window.setTimeout(() => document.getElementById('how')?.scrollIntoView({ behavior: 'smooth' }), 0)}>Как это работает</Link><NavLink to="/security">Безопасность поездки</NavLink>
    </nav>
    <div className="head-actions"><a className="phone" href="tel:+70000000000">+7 (000) 000 00 00</a>
      <button className="button button-dark" onClick={onAccount}>Мои заявки <span>↗</span></button>
      <button className="menu-button" id="menu-toggle" aria-expanded={menuOpen} aria-controls="primary-nav" onClick={() => setMenuOpen((open) => !open)}>Меню <span>••</span></button>
    </div>
  </header>;
}

function Home({ onBook }) {
  const { cars, loading, error, dates, setDates, setNotice } = useApp();
  const navigate = useNavigate();
  const today = new Date().toISOString().slice(0, 10);
  const tomorrow = new Date(Date.now() + 864e5).toISOString().slice(0, 10);
  const [start, setStart] = useState(dates.from || today);
  const [end, setEnd] = useState(dates.to || tomorrow);
  const featured = cars.slice(0, 4);
  function findCars(event) {
    event.preventDefault();
    if (end < start) { setNotice('Дата окончания должна быть не раньше даты начала'); return; }
    setDates({ from: start, to: end });
    navigate('/fleet');
  }
  return <main id="home">
    <RoadScript />
    <section className="hero"><canvas id="road" aria-hidden="true" /><div className="hero-intro"><h1>Автомобили для поездок по Алматы и дорогам за его пределами.</h1><Link className="studio-link" to="/fleet">Выбрать автомобиль ↗</Link></div><span className="road-caption">DRIVEGO &nbsp;/&nbsp; АЛМАТЫ</span><a className="scroll-guide" href="#search-form"><span>+</span> Прокрутите вниз <span>+</span></a></section>
    <section className="booking-search" aria-label="Поиск автомобиля"><div className="search-label">Найдите автомобиль для вашей поездки</div><form id="search-form" onSubmit={findCars}>
      <label className="field"><span>Где забрать</span><select id="pickup"><option>Алматы, центр города</option><option>Аэропорт Алматы</option><option>Доставка по адресу</option></select></label>
      <label className="field"><span>Дата начала</span><input type="date" value={start} min={today} onChange={(event) => setStart(event.target.value)} required /></label>
      <label className="field"><span>Дата окончания</span><input type="date" value={end} min={start} onChange={(event) => setEnd(event.target.value)} required /></label>
      <button className="button button-dark search-submit">Найти авто <span>↗</span></button></form></section>
    <section className="fleet section" id="fleet"><div className="section-heading"><div><div className="eyebrow"><i /> наш автопарк</div><h2>Выберите свой<br /><em>темп движения.</em></h2></div><Link className="text-link" to="/fleet">Все автомобили <span>↗</span></Link></div>
      {loading && <p className="state-card" role="status">Загружаем автопарк…</p>}{error && <p className="state-card error" role="alert">{error}</p>}
      {!loading && <CarGrid cars={featured} onBook={onBook} />}
    </section>
    <section className="how section" id="how"><div className="eyebrow"><i /> просто и прозрачно</div><div className="how-layout"><h2>Три шага.<br /><em>И вы в пути.</em></h2><div className="steps"><article><span>01</span><div><h3>Выберите автомобиль</h3><p>Сравните модели и найдите ту, что подходит вашему маршруту.</p></div></article><article><span>02</span><div><h3>Укажите даты</h3><p>Оставьте заявку онлайн. Менеджер свяжется с вами для подтверждения.</p></div></article><article><span>03</span><div><h3>Заберите ключи</h3><p>Встретим вас в удобном месте. Условия аренды известны заранее.</p></div></article></div></div></section>
    <section className="benefits section" id="benefits"><div className="benefit-photo"><div className="photo-label">DRIVEGO JOURNAL <span>№ 01 — 2026</span></div></div><div className="benefit-copy"><div className="eyebrow"><i /> почему drivego</div><h2>Больше дороги.<br /><em>Меньше забот.</em></h2><p>Мы делаем аренду понятной, чтобы вы могли сосредоточиться на поездке.</p><div className="benefit-list"><div><b>01</b><span><strong>Никаких сюрпризов</strong><small>Цена и условия известны заранее</small></span><i>↗</i></div><div><b>02</b><span><strong>Автомобили в порядке</strong><small>Каждая машина проходит проверку</small></span><i>↗</i></div><div><b>03</b><span><strong>Мы рядом 24/7</strong><small>Поддержка в любой ситуации</small></span><i>↗</i></div></div></div></section>
    <section className="cta"><div className="eyebrow"><i /> пора в путь</div><h2>Хороший день<br />начинается <em>с дороги.</em></h2><Link to="/fleet" className="button button-lime">Найти свой автомобиль <span>↗</span></Link><div className="cta-orbit">D<span>G</span></div></section>
    <Footer />
  </main>;
}

function Footer() { return <footer><Link className="brand" to="/"><span className="brand-mark">D</span>drivego<span className="brand-dot">.</span></Link><span>Аренда автомобилей в Алматы</span><span>© DRIVEGO, 2026</span><a href="mailto:hello@drivego.example">hello@drivego.example</a></footer>; }

function Dialog({ open, onClose, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    if (open && dialog && !dialog.open) dialog.showModal();
    if (!open && dialog?.open) dialog.close();
  }, [open]);
  return <dialog ref={ref} onCancel={(event) => { event.preventDefault(); onClose(); }} onClose={onClose}>
    <form method="dialog" className="dialog-close"><button aria-label="Закрыть">×</button></form>{children}
  </dialog>;
}

function BookingDialog({ car, open, onClose, onNotice }) {
  const { dates, addBooking } = useApp(); const today = new Date().toISOString().slice(0, 10);
  const [startDate, setStartDate] = useState(dates.from || today);
  const [endDate, setEndDate] = useState(dates.to || dates.from || today);
  const [pickup, setPickup] = useState('Алматы, центр города');
  useEffect(() => { if (open) { setStartDate(dates.from || today); setEndDate(dates.to || dates.from || today); setPickup('Алматы, центр города'); } }, [open, car, dates.from, dates.to, today]);
  function submit(event) {
    event.preventDefault();
    if (endDate < startDate) { onNotice('Дата окончания должна быть не раньше даты начала'); return; }
    try {
      const booking = addBooking({ carId: car.id, pickup, startDate, endDate });
      onClose(); onNotice(`Демо заявка сохранена в браузере: ${Number(booking.total).toLocaleString('ru-RU')} ₸`);
    } catch (error) { onNotice(error.message); }
  }
  return <Dialog open={open && Boolean(car)} onClose={onClose}>{car && <><div className="eyebrow"><i /> бронирование</div><h2>{car.brand} {car.model}</h2><img className="booking-car" src={safeImage(car.image)} alt={`${car.brand} ${car.model}`} /><p>{car.description}</p>
    <form className="booking-form" onSubmit={submit}><label>Где забрать<select name="pickup" value={pickup} onChange={(event) => setPickup(event.target.value)}><option>Алматы, центр города</option><option>Аэропорт Алматы</option><option>Доставка по адресу</option></select></label><label>Начало аренды<input type="date" name="startDate" min={today} value={startDate} onChange={(event) => { setStartDate(event.target.value); if (endDate < event.target.value) setEndDate(event.target.value); }} required /></label><label>Окончание аренды<input type="date" name="endDate" min={startDate} value={endDate} onChange={(event) => setEndDate(event.target.value)} required /></label><button className="button button-dark">Оставить демо заявку <span>↗</span></button></form></>}</Dialog>;
}

function AccountDialog({ open, onClose }) {
  const { bookings, cancelBooking } = useApp();
  const labels = { pending: 'На подтверждении', confirmed: 'Подтверждена', active: 'В аренде', completed: 'Завершена', cancelled: 'Отменена' };
  return <Dialog open={open} onClose={onClose}><div className="eyebrow"><i /> личный кабинет</div><h2>Мои заявки</h2><p>Данные демонстрационных заявок хранятся только до перезагрузки страницы.</p>
    {bookings.length ? <table className="admin-table"><thead><tr><th>Автомобиль</th><th>Даты и статус</th><th>Действие</th></tr></thead><tbody>{bookings.map((item) => <tr key={item.id}><td>{item.brand} {item.model}</td><td>{item.startDate} — {item.endDate}<br />{labels[item.status]}<br />{Number(item.total).toLocaleString('ru-RU')} ₸</td><td>{item.status !== 'cancelled' && <button onClick={() => cancelBooking(item.id)}>Отменить</button>}</td></tr>)}</tbody></table> : <p>Заявок пока нет. Выберите автомобиль в каталоге.</p>}
  </Dialog>;
}

export default function App() {
  const { bookingDraft, setBookingDraft, notice, setNotice } = useApp();
  const [accountOpen, setAccountOpen] = useState(false); const [bookingOpen, setBookingOpen] = useState(false);
  const location = useLocation();
  function book(car) { setBookingDraft(car); setBookingOpen(true); }
  return <>
    <Header onAccount={() => setAccountOpen(true)} />
    <div hidden={location.pathname !== '/'}><Home onBook={book} /></div>
    <Routes><Route path="/" element={null} /><Route path="/fleet" element={<FleetPage onBook={book} />} /><Route path="/security" element={<SecurityAnalyzer />} /></Routes>
    {location.pathname !== '/' && <Footer />}
    <BookingDialog car={bookingDraft} open={bookingOpen} onClose={() => { setBookingOpen(false); setBookingDraft(null); }} onNotice={setNotice} />
    <AccountDialog open={accountOpen} onClose={() => setAccountOpen(false)} />
    <div className="toast" role="status" aria-live="polite">{notice}</div>
  </>;
}
