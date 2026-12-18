import { writeFile } from 'node:fs/promises';
import { models } from '../fleet.js';

const cars = models.map(([brand, model, slug, category, seats, price, description]) => ({
  id: slug,
  brand,
  model,
  category,
  transmission: brand === 'Chevrolet' ? 'Механика' : 'Автомат',
  seats: Number(seats),
  price: Number(price),
  image: `/images/fleet/${slug}.png`,
  description,
  active: 1,
}));
await writeFile(new URL('../public/cars.json', import.meta.url), `${JSON.stringify(cars, null, 2)}\n`);
