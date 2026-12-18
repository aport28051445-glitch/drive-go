import { useApp } from '../state/AppContext.jsx';
import CarGrid from './CarGrid.jsx';

export default function FleetPage({ onBook }) {
  const { cars, loading, error, search, setSearch, category, setCategory, sort, setSort, favorites, toggleFavorite, dates } = useApp();
  const categories = ['Все', 'Эконом', 'Комфорт', 'Кроссовер', 'Бизнес', 'Внедорожник', 'Премиум', 'Минивэн'];
  return <main className="route-page" id="fleet-page"><div className="eyebrow"><i /> автопарк drivego</div><h1>Найдите машину<br /><em>для своего маршрута.</em></h1>
    <p className="route-lead">Модели для поездок по Алматы, деловых встреч и путешествий по Казахстану. {dates.from && <>Доступность показана для дат {dates.from} — {dates.to}.</>}</p>
    <div className="filters"><div className="chips">{categories.map((item) => <button key={item} className={`chip ${category === item ? 'active' : ''}`} aria-pressed={category === item} onClick={() => setCategory(item)}>{item}</button>)}</div>
      <div className="filter-tools"><label className="search-input">⌕ <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Марка или модель" aria-label="Поиск по марке и модели" /></label><select value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Сортировка"><option value="popular">Сначала популярные</option><option value="price-asc">Сначала дешевле</option><option value="price-desc">Сначала дороже</option><option value="name">По названию</option></select></div>
    </div>
    {loading && <p className="state-card" role="status" aria-busy="true">Загружаем автомобили…</p>}{error && <p className="state-card error" role="alert">{error}</p>}
    {!loading && !error && <CarGrid cars={cars} onBook={onBook} favorites={favorites} onFavorite={toggleFavorite} />}
  </main>;
}
