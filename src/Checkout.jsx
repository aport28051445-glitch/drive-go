import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CatalogStatus } from './Catalog.jsx';
import { money } from './data.js';

function total(order) {
  return order.reduce((sum, item) => sum + item.car.price * item.quantity, 0);
}

export function Cart({ order, change, catalog }) {
  return <section className="section flow-content">
    <Link to="/fleet">← В автопарк</Link>
    <h1>Корзина</h1>
    <CatalogStatus {...catalog} />
    {catalog.status === 'ready' && (order.length === 0 ? <p>Корзина пуста. Выберите машину в автопарке.</p> : <>
      {order.map(({ car, quantity }) => <article className="order-row" key={car.id}>
        <Link to={'/fleet/' + encodeURIComponent(car.id)}>{car.name}</Link>
        <label>Суток <select value={quantity} onChange={event => change(car.id, Number(event.target.value))}>
          {Array.from({ length: 30 }, (_, i) => i + 1).map(value => <option key={value}>{value}</option>)}
        </select></label>
        <strong>{money(car.price * quantity)}</strong>
        <button type="button" className="plain-button" aria-label={'Убрать ' + car.name} onClick={() => change(car.id, 0)}>Убрать</button>
      </article>)}
      <p>Итого <strong>{money(total(order))}</strong></p>
      <Link className="button button-dark" to="/checkout">Оформить аренду <span>↗</span></Link>
    </>)}
  </section>;
}

function PasswordPractice() {
  const [sample, setSample] = useState('');
  const hints = [];
  if (sample.length < 12) hints.push('Меньше 12 символов. Сделайте пример длиннее.');
  if (/(123|abc|qwerty|йцук|password|drivego)/iu.test(sample)) hints.push('Есть предсказуемая последовательность или частое слово.');
  if (/(.)\1{2,}/u.test(sample)) hints.push('Один символ повторяется подряд три раза или больше.');
  if (/(.{2,})\1+/u.test(sample)) hints.push('Часть строки повторяется.');
  if (/(19|20)\d{2}$/u.test(sample)) hints.push('Год в конце легко угадать.');

  return <div className="order-security">
    <label>Учебный пример пароля
      <input type="password" value={sample} onChange={event => setSample(event.target.value)}
        maxLength={128} autoComplete="off" aria-describedby="password-help" />
    </label>
    <p id="password-help">Введите вымышленный пример. Проверка ищет несколько простых шаблонов и не гарантирует стойкость.</p>
    {sample && <div aria-live="polite">{hints.length > 0
      ? <ul>{hints.map(hint => <li key={hint}>{hint}</li>)}</ul>
      : <p>Известные этой проверке шаблоны не найдены.</p>}
    </div>}
  </div>;
}

export function Checkout({ order, complete, catalog }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [pickup, setPickup] = useState('Алматы, центр города');
  const [errors, setErrors] = useState({});
  const [done, setDone] = useState(false);

  function submit(event) {
    event.preventDefault();
    const nextErrors = {};
    if (name.trim().length < 2) nextErrors.name = 'Укажите имя из двух или более символов.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) nextErrors.email = 'Укажите почту в формате client@example.com.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length || order.length === 0) return;
    setName('');
    setEmail('');
    setDone(true);
    complete();
  }

  if (done) return <section className="section flow-content">
    <h1>Демонстрационная заявка оформлена</h1>
    <p>Деньги не списаны. Бронь и уведомление не создаются.</p>
    <Link to="/fleet">← В автопарк</Link>
  </section>;

  return <section className="section flow-content">
    <Link to="/cart">← В корзину</Link>
    <h1>Оформление аренды</h1>
    <CatalogStatus {...catalog} />
    {catalog.status === 'ready' && (order.length === 0 ? <p>Сначала добавьте автомобиль в корзину.</p> :
      <form className="auth-form" onSubmit={submit} noValidate>
        <p>Демонстрация. Введите вымышленные данные. К оплате {money(total(order))}.</p>
        <label>Имя<input value={name} onChange={event => setName(event.target.value)} maxLength={80}
          aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? 'name-error' : undefined} /></label>
        {errors.name && <p id="name-error" role="alert">{errors.name}</p>}
        <label>Электронная почта<input type="email" value={email} onChange={event => setEmail(event.target.value)}
          maxLength={254} aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'email-error' : undefined} /></label>
        {errors.email && <p id="email-error" role="alert">{errors.email}</p>}
        <label>Где забрать<select value={pickup} onChange={event => setPickup(event.target.value)}>
          <option>Алматы, центр города</option><option>Аэропорт Алматы</option><option>Доставка по адресу</option>
        </select></label>
        <details><summary>Учебная регистрация: проверить пароль</summary><PasswordPractice /></details>
        <button className="button button-dark">Имитировать оплату <span>↗</span></button>
      </form>)}
  </section>;
}

export function Security() {
  return <section className="section flow-content">
    <h1>Безопасность покупателя</h1>
    <p>Проверьте вымышленный пароль перед оформлением. В этом приложении нет регистрации и настоящей оплаты.</p>
    <PasswordPractice />
    <Link to="/fleet">← В автопарк</Link>
  </section>;
}
