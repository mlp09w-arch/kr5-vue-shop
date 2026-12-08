<script setup>
import AppBreadcrumbs from '../components/AppBreadcrumbs.vue';
</script>

<template>
  <div class="container page">
    <AppBreadcrumbs current="Страница не найдена" />
    <div class="state-panel">
      <h1>Страница не найдена</h1>
      <p>Ошибка 404. Проверьте адрес или вернитесь к выбору ламп.</p>
      <RouterLink class="button" to="/catalog">В каталог</RouterLink>
    </div>
  </div>
</template>
