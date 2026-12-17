const base = import.meta.env.BASE_URL;

export function publicFile(path) {
  return base + path;
}

export function carImage(path) {
  // The catalogue can only refer to image files shipped with this site.
  if (typeof path !== 'string' || !/^images\/fleet\/[a-z0-9-]+\.png$/.test(path)) {
    return publicFile('drivego-hero.png');
  }
  return publicFile(path);
}

export const money = value => new Intl.NumberFormat('ru-KZ').format(value) + ' ₸';

const storageKey = 'drivego-rental-cart';

export function readCart() {
  try {
    const data = JSON.parse(localStorage.getItem(storageKey) || '[]');
    if (!Array.isArray(data) || !data.every(item => item && typeof item.id === 'string' &&
      Number.isInteger(item.quantity) && item.quantity >= 1 && item.quantity <= 30) ||
      new Set(data.map(item => item.id)).size !== data.length) return [];
    return data.map(({ id, quantity }) => ({ id, quantity }));
  } catch {
    return [];
  }
}

export function saveCart(cart) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(cart));
  } catch {
    // Booking still works for this visit when browser storage is unavailable.
  }
}
