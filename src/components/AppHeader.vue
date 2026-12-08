<script setup>
import { useCart } from '../composables/useCart.js';
import { useFavorites } from '../composables/useFavorites.js';
import { useTheme } from '../composables/useTheme.js';

const { count: cartCount } = useCart();
const { count: favoritesCount } = useFavorites();
const { theme, toggleTheme } = useTheme();
</script>

<template>
  <header class="site-header">
    <div class="container header-row">
      <RouterLink class="brand" to="/">СветДом</RouterLink>
      <nav aria-label="Основная навигация">
        <RouterLink to="/catalog">Каталог</RouterLink>
        <RouterLink to="/favorites">Избранное <span class="count">{{ favoritesCount }}</span></RouterLink>
        <RouterLink to="/cart">Корзина <span class="count">{{ cartCount }}</span></RouterLink>
        <RouterLink to="/contacts">Контакты</RouterLink>
      </nav>
      <button type="button" class="theme-toggle" :aria-pressed="theme === 'dark'" @click="toggleTheme">
        Тёмная тема
      </button>
    </div>
  </header>
</template>
