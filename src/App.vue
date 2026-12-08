<script setup>
import AppHeader from './components/AppHeader.vue';
import AppFooter from './components/AppFooter.vue';
import { useTheme } from './composables/useTheme.js';

const { theme } = useTheme();
</script>

<template>
  <div class="site" :data-theme="theme">
    <a class="skip-link" href="#main-content">Перейти к содержимому</a>
    <AppHeader />
    <main id="main-content" tabindex="-1"><RouterView /></main>
    <AppFooter />
  </div>
</template>
