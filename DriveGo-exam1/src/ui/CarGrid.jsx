export function safeImage(value) {
  const fallback = `${import.meta.env.BASE_URL}images/fleet/camry.png`;
  try {
    const url = new URL(value, window.location.origin);
    if (!['http:', 'https:'].includes(url.protocol)) return fallback;
    if (url.origin === window.location.origin && url.pathname.startsWith('/images/')) return `${import.meta.env.BASE_URL}${url.pathname.slice(1)}`;
    return url.href;
  } catch { return fallback; }
}

export default function CarGrid({ cars, onBook, favorites = [], onFavorite }) {
  if (!cars.length) return <div className="state-card">Подходящие автомобили не найдены. Попробуйте изменить параметры поиска.</div>;
  return <div className="car-grid">{cars.map((car) => <article className="car-card" key={car.id}>
    <div className="car-photo"><img src={safeImage(car.image)} alt={`${car.brand} ${car.model}`} loading="lazy" /><span className="car-type">{car.category}</span>
      {onFavorite && <button className={`favorite ${favorites.includes(car.id) ? 'saved' : ''}`} onClick={() => onFavorite(car.id)} aria-label={favorites.includes(car.id) ? 'Убрать из избранного' : 'Добавить в избранное'}>{favorites.includes(car.id) ? '♥' : '♡'}</button>}
    </div><div className="car-info"><h3>{car.brand} {car.model}</h3><div className="car-specs"><span>◷ {car.transmission}</span><span>♧ {car.seats} мест</span><span>● Кондиционер</span></div>
      <div className="car-foot"><span className="price">{Number(car.price).toLocaleString('ru-RU')} ₸ <small>/ сутки</small></span><button className="rent-button" onClick={() => onBook(car)}>Забронировать ↗</button></div>
    </div></article>)}</div>;
}
