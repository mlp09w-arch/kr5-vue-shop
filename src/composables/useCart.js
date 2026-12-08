import { computed, ref, watch } from 'vue';
import { calculateTotals, isShopPromo } from '../utils/productUtils.js';
import { readStorage, writeStorage } from '../utils/storage.js';

const key = 'svetdom-kr5-cart';
const saved = readStorage(key, {});
const seen = new Set();
const rows = ref(Array.isArray(saved.rows) ? saved.rows.filter(row => {
  if (!row || !Number.isInteger(row.id) || row.id < 1 || seen.has(row.id) ||
    !Number.isInteger(row.quantity) || row.quantity < 1 || row.quantity > 99) return false;
  seen.add(row.id);
  return true;
}).map(({ id, quantity }) => ({ id, quantity })) : []);
const promoApplied = ref(saved.promoApplied === true && rows.value.length > 0);
const count = computed(() => rows.value.reduce((sum, row) => sum + row.quantity, 0));

watch([rows, promoApplied], ([currentRows, promo]) => {
  writeStorage(key, { rows: currentRows, promoApplied: promo });
}, { deep: true, flush: 'sync' });

export function useCart(products) {
  const items = computed(() => rows.value.flatMap(row => {
    const product = products?.value?.find(item => item.id === row.id);
    return product ? [{ product, quantity: row.quantity }] : [];
  }));
  const totals = computed(() => calculateTotals(items.value, promoApplied.value));
  const canCheckout = computed(() => items.value.length > 0 &&
    rows.value.length === items.value.length && items.value.every(item => item.product.isAvailable));

  function changeQuantity(id, delta) {
    const row = rows.value.find(item => item.id === id);
    if (row && [1, -1].includes(delta)) {
      row.quantity = Math.min(99, Math.max(1, row.quantity + delta));
    }
  }

  function add(product) {
    if (!product.isAvailable) return;
    if (rows.value.some(row => row.id === product.id)) changeQuantity(product.id, 1);
    else rows.value.push({ id: product.id, quantity: 1 });
  }

  function remove(id) {
    rows.value = rows.value.filter(row => row.id !== id);
    if (!rows.value.length) promoApplied.value = false;
  }

  function clear() {
    rows.value = [];
    promoApplied.value = false;
  }

  function applyPromo(code) {
    if (!items.value.length) return 'Добавьте товары в корзину.';
    if (!isShopPromo(code)) return 'Промокод не найден.';
    promoApplied.value = true;
    return '';
  }

  function reconcile(products) {
    rows.value = rows.value.filter(row => products.some(product => product.id === row.id));
    if (!rows.value.length) promoApplied.value = false;
  }

  return { count, items, totals, promoApplied, canCheckout, add, remove, clear,
    changeQuantity, applyPromo, reconcile, removePromo: () => { promoApplied.value = false; } };
}
