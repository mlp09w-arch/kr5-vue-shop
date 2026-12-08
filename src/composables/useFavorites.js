import { computed, ref, watch } from 'vue';
import { readStorage, writeStorage } from '../utils/storage.js';

const key = 'svetdom-kr5-favorites';
const saved = readStorage(key, []);
const ids = ref(Array.isArray(saved) ? [...new Set(saved.filter(id => Number.isInteger(id) && id > 0))] : []);
const count = computed(() => ids.value.length);

watch(ids, value => writeStorage(key, value), { flush: 'sync' });

export function useFavorites() {
  function toggle(id) {
    ids.value = ids.value.includes(id)
      ? ids.value.filter(value => value !== id)
      : [...ids.value, id];
  }

  function reconcile(products) {
    ids.value = ids.value.filter(id => products.some(product => product.id === id));
  }

  return { ids, count, toggle, reconcile };
}
