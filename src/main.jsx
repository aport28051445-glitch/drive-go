import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter, Link, Route, Routes, useLocation } from 'react-router-dom';
import { Hero, How, Benefits, CallToAction } from './Landing.jsx';
import { Catalog, CarDetails } from './Catalog.jsx';
import { Cart, Checkout, Security } from './Checkout.jsx';
import { publicFile, readCart, saveCart } from './data.js';
import './styles.css';
import './studio.css';
import './pages.css';

function Layout({ count, children }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return <>
    <header className="topbar" onKeyDown={event => {
      if (event.key === 'Escape' && menuOpen) {
        setMenuOpen(false);
        document.getElementById('menu-toggle')?.focus();
      }
    }}>
      <Link className="brand" to="/" onClick={() => setMenuOpen(false)} aria-label="DriveGo, главная">
        <span className="brand-mark">D</span>drivego<span className="brand-dot">.</span>
      </Link>
      <nav className={menuOpen ? 'nav open' : 'nav'} id="main-nav" aria-label="Основное меню">
        <Link to="/fleet" onClick={() => setMenuOpen(false)}>Автопарк</Link>
        <Link to="/how" onClick={() => setMenuOpen(false)}>Как это работает</Link>
        <Link to="/benefits" onClick={() => setMenuOpen(false)}>Преимущества</Link>
      </nav>
      <div className="head-actions">
        <span className="phone">Алматы</span>
        <Link className="button button-dark" to="/cart" onClick={() => setMenuOpen(false)}>
          Корзина{count > 0 ? ' (' + count + ')' : ''} <span>↗</span>
        </Link>
        <button className="menu-button" id="menu-toggle" aria-controls="main-nav" aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}>Меню <span>••</span></button>
      </div>
    </header>
    <main id="home">{children}</main>
    <footer>
      <Link className="brand" to="/"><span className="brand-mark">D</span>drivego<span className="brand-dot">.</span></Link>
      <span>Аренда автомобилей в Алматы</span><span>© DRIVEGO, 2026</span>
      <Link to="/security">Безопасность</Link>
    </footer>
  </>;
}

function App() {
  const [catalog, setCatalog] = useState({ status: 'loading', cars: [] });
  const [attempt, setAttempt] = useState(0);
  const [cart, setCart] = useState(readCart);

  useEffect(() => {
    const controller = new AbortController();
    async function loadCars() {
      try {
        const response = await fetch(publicFile('cars.json'), { signal: controller.signal });
        if (!response.ok) throw new Error('Каталог недоступен');
        const cars = await response.json();
        if (!Array.isArray(cars)) throw new Error('Не удалось прочитать каталог');
        if (!controller.signal.aborted) setCatalog({ status: 'ready', cars });
      } catch (error) {
        if (!controller.signal.aborted) setCatalog({ status: 'error', cars: [], message: error.message });
      }
    }
    loadCars();
    return () => controller.abort();
  }, [attempt]);
  useEffect(() => saveCart(cart), [cart]);

  function changeQuantity(id, quantity) {
    setCart(previous => {
      const other = previous.filter(item => item.id !== id);
      return quantity > 0 ? [...other, { id, quantity }] : other;
    });
  }

  const catalogProps = { ...catalog, retry: () => {
    setCatalog({ status: 'loading', cars: [] });
    setAttempt(attempt + 1);
  } };
  const order = cart.flatMap(item => {
    const car = catalog.cars.find(car => car.id === item.id);
    return car ? [{ car, quantity: item.quantity }] : [];
  });

  return <Layout count={cart.length}>
    <Routes>
      <Route path="/" element={<><Hero /><Catalog {...catalogProps} /><How /><Benefits /><CallToAction /></>} />
      <Route path="/fleet" element={<Catalog {...catalogProps} />} />
      <Route path="/fleet/:id" element={<CarDetails {...catalogProps} add={changeQuantity} />} />
      <Route path="/how" element={<><How /><CallToAction /></>} />
      <Route path="/benefits" element={<><Benefits /><CallToAction /></>} />
      <Route path="/cart" element={<Cart order={order} change={changeQuantity} catalog={catalogProps} />} />
      <Route path="/checkout" element={<Checkout order={order} complete={() => setCart([])} catalog={catalogProps} />} />
      <Route path="/security" element={<Security />} />
      <Route path="*" element={<section className="section"><h1>Страница не найдена</h1><Link to="/">На главную</Link></section>} />
    </Routes>
  </Layout>;
}

createRoot(document.getElementById('root')).render(<HashRouter><App /></HashRouter>);
