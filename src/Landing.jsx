import React, { useEffect, useRef } from 'react';
import { startRoad } from './road.js';

export function Hero() {
  const canvas = useRef(null);
  useEffect(() => startRoad(canvas.current), []);
  return (
    <section className="hero">
    <canvas ref={canvas} id="road" aria-hidden="true" />
    <div className="hero-intro">
    <h1>Автомобили для поездок по Алматы и дорогам за его пределами.</h1>
    <a className="studio-link" href="#/fleet">Выбрать автомобиль ↗</a>
    </div>
    <span className="road-caption">DRIVEGO  /  АЛМАТЫ</span>
    <a className="scroll-guide" href="#/fleet">
    <span>+</span> Прокрутите вниз <span>+</span>
    </a>
    </section>
  );
}

export function How() {
  return (
    <section className="how section" id="how">
    <div className="eyebrow">
    <i>
    </i> просто и прозрачно</div>
    <div className="how-layout">
    <h2>Три шага.<br />
    <em>И вы в пути.</em>
    </h2>
    <div className="steps">
    <article>
    <span>01</span>
    <div>
    <h3>Выберите автомобиль</h3>
    <p>Сравните модели и найдите ту, что подходит вашему маршруту.</p>
    </div>
    </article>
    <article>
    <span>02</span>
    <div>
    <h3>Укажите даты</h3>
    <p>Оставьте заявку онлайн. Менеджер свяжется с вами для подтверждения.</p>
    </div>
    </article>
    <article>
    <span>03</span>
    <div>
    <h3>Заберите ключи</h3>
    <p>Встретим вас в удобном месте. Договор — без мелкого шрифта.</p>
    </div>
    </article>
    </div>
    </div>
    </section>
  );
}

export function Benefits() {
  return (
    <section className="benefits section" id="benefits">
    <div className="benefit-photo">
    <div className="photo-label">DRIVEGO JOURNAL <span>№ 01 — 2026</span>
    </div>
    </div>
    <div className="benefit-copy">
    <div className="eyebrow">
    <i>
    </i> почему drivego</div>
    <h2>Больше дороги.<br />
    <em>Меньше забот.</em>
    </h2>
    <p>Мы делаем аренду понятной, чтобы вы могли сосредоточиться на том, что действительно важно — на самой поездке.</p>
    <div className="benefit-list">
    <div>
    <b>01</b>
    <span>
    <strong>Никаких сюрпризов</strong>
    <small>Цена и условия известны заранее</small>
    </span>
    <i>↗</i>
    </div>
    <div>
    <b>02</b>
    <span>
    <strong>Автомобили в порядке</strong>
    <small>Каждая машина проходит проверку</small>
    </span>
    <i>↗</i>
    </div>
    <div>
    <b>03</b>
    <span>
    <strong>Мы рядом 24/7</strong>
    <small>Поддержка в любой ситуации</small>
    </span>
    <i>↗</i>
    </div>
    </div>
    </div>
    </section>
  );
}

export function CallToAction() {
  return (
    <section className="cta">
    <div className="eyebrow">
    <i>
    </i> пора в путь</div>
    <h2>Хороший день<br />начинается <em>с дороги.</em>
    </h2>
    <a href="#/fleet" className="button button-lime">Найти свой автомобиль <span>↗</span>
    </a>
    <div className="cta-orbit">D<span>G</span>
    </div>
    </section>
  );
}
