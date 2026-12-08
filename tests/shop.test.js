import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { calculateTotals, filterProducts, isShopPromo } from '../src/utils/productUtils.js';
import { validateOrder } from '../src/utils/formValidation.js';

const products = JSON.parse(readFileSync(new URL('../public/products.json', import.meta.url), 'utf8'));
const valid = { name: 'Иван', email: 'ivan@example.org', phone: '+7 (999) 000-00-00',
  selection: '1', comment: '', consent: true };

test('18 distinct products with local image files and known demo IDs', () => {
  assert.ok(products.length >= 18);
  assert.equal(new Set(products.map(product => product.id)).size, products.length);
  assert.ok(products.some(product => product.id === 1));
  assert.ok(!products.some(product => product.id === 999));
  assert.ok(products.every(product => existsSync(new URL('../public/' + product.image, import.meta.url))));
});

test('combined search, category, availability and price range', () => {
  const result = filterProducts(products, { query: '  ЛЕС ', category: 'decor',
    available: true, min: 7000, max: 8000 });
  assert.deepEqual(result.map(product => product.id), [11]);
  assert.deepEqual(filterProducts(products, { query: 'лес', category: 'work' }), []);
});

test('sorting does not mutate source and handles rating and prices', () => {
  const original = products.map(product => product.id);
  const ascending = filterProducts(products, { sort: 'price-asc' });
  assert.ok(ascending.every((p, index) => !index || ascending[index - 1].price <= p.price));
  const rated = filterProducts(products, { sort: 'rating' });
  assert.ok(rated.every((p, index) => !index || rated[index - 1].rating >= p.rating));
  assert.deepEqual(products.map(product => product.id), original);
});

test('cart computes 12,970 and applies the ten percent promotion once', () => {
  const items = [{ product: products[0], quantity: 2 }, { product: products[1], quantity: 1 }];
  assert.deepEqual(calculateTotals(items, false), { subtotal: 12970, discount: 0, total: 12970 });
  assert.deepEqual(calculateTotals(items, true), { subtotal: 12970, discount: 1297, total: 11673 });
  assert.equal(isShopPromo(' shop10 '), true);
  assert.equal(isShopPromo('SHOP100'), false);
});

test('order validates contact fields, selection, length and consent', () => {
  assert.deepEqual(validateOrder(valid, { productAvailable: true }), {});
  assert.deepEqual(validateOrder({ ...valid, selection: 'cart' }, { cartAvailable: true }), {});
  const bad = { name: ' ', email: 'wrong', phone: '42abc', selection: '999',
    comment: 'x'.repeat(501), consent: false };
  assert.deepEqual(Object.keys(validateOrder(bad)), ['name', 'email', 'phone', 'selection', 'comment', 'consent']);
});
