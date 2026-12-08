export const categories = {
  work: 'Рабочие',
  classic: 'Классические',
  decor: 'Декоративные',
};

export const PAGE_SIZE = 6;

const rubles = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

export function money(value) {
  return rubles.format(value);
}

export function imageUrl(image) {
  return import.meta.env.BASE_URL + image;
}

export function filterProducts(products, filters) {
  const { query = '', category = '', sort = '', available = false, min = '', max = '' } = filters;
  const search = query.trim().toLocaleLowerCase('ru-RU');
  const results = products.filter(product =>
    product.title.toLocaleLowerCase('ru-RU').includes(search) &&
    (!category || product.category === category) &&
    (!available || product.isAvailable) &&
    (min === '' || product.price >= Number(min)) &&
    (max === '' || product.price <= Number(max))
  );

  if (sort === 'price-asc') results.sort((a, b) => a.price - b.price);
  if (sort === 'price-desc') results.sort((a, b) => b.price - a.price);
  if (sort === 'title') results.sort((a, b) => a.title.localeCompare(b.title, 'ru'));
  if (sort === 'rating') results.sort((a, b) => b.rating - a.rating);
  return results;
}

export function calculateTotals(items, promoApplied) {
  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const discount = promoApplied ? Math.round(subtotal * 10) / 100 : 0;
  return { subtotal, discount, total: subtotal - discount };
}

export function isShopPromo(code) {
  return code.trim().toUpperCase() === 'SHOP10';
}
