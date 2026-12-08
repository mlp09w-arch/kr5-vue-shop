import { ref, watch } from 'vue';
import { readStorage, writeStorage } from '../utils/storage.js';

const key = 'svetdom-kr5-theme';
const theme = ref(readStorage(key, 'light') === 'dark' ? 'dark' : 'light');

watch(theme, value => writeStorage(key, value), { flush: 'sync' });

export function useTheme() {
  function toggleTheme() {
    theme.value = theme.value === 'light' ? 'dark' : 'light';
  }
  return { theme, toggleTheme };
}
