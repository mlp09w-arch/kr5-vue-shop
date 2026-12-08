import { categories } from '../utils/productUtils.js';

function validProduct(product) {
  return product &&
    Number.isInteger(product.id) && product.id > 0 &&
    typeof product.title === 'string' && product.title.trim() &&
    Object.hasOwn(categories, product.category) &&
    Number.isFinite(product.price) && product.price > 0 &&
    Number.isFinite(product.rating) && product.rating >= 0 && product.rating <= 5 &&
    typeof product.isAvailable === 'boolean' &&
    typeof product.image === 'string' &&
    /^images\/[a-z0-9.-]+\.(webp|svg)$/.test(product.image) &&
    typeof product.description === 'string' &&
    typeof product.feature === 'string';
}

export async function getProducts({ signal, simulateError = false } = {}) {
  const file = simulateError ? 'products-missing.json' : 'products.json';
  const response = await fetch(import.meta.env.BASE_URL + file, { signal });
  if (!response.ok) throw new Error('Не удалось загрузить товары.');

  let data;
  try {
    data = await response.json();
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new Error('Некорректный формат данных каталога.');
  }

  if (!Array.isArray(data) || !data.every(validProduct) ||
    new Set(data.map(product => product.id)).size !== data.length) {
    throw new Error('Некорректные данные каталога.');
  }
  return data;
}

export async function getProductById(productId, options) {
  const products = await getProducts(options);
  return products.find(product => product.id === Number(productId)) ?? null;
}
