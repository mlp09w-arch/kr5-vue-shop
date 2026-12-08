import { onScopeDispose, ref } from 'vue';
import { getProducts } from '../api/productsApi.js';

export function useProducts(request = getProducts, simulateFirstError = false) {
  const data = ref(null);
  const loading = ref(true);
  const error = ref('');
  let controller;
  let simulateError = simulateFirstError;

  async function load() {
    controller?.abort();
    const current = new AbortController();
    controller = current;
    loading.value = true;
    error.value = '';
    data.value = null;
    const fail = simulateError;
    simulateError = false;
    try {
      const result = await request({ signal: current.signal, simulateError: fail });
      if (!current.signal.aborted) data.value = result;
    } catch (cause) {
      if (!current.signal.aborted) {
        error.value = cause instanceof TypeError
          ? 'Не удалось подключиться. Проверьте соединение и повторите попытку.'
          : cause.message;
      }
    } finally {
      if (!current.signal.aborted) loading.value = false;
    }
  }

  onScopeDispose(() => controller?.abort());
  return { data, loading, error, load };
}
