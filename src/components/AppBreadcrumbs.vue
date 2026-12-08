<script setup>
defineProps({
  current: { type: String, required: true },
  parent: { type: Object, default: null },
});
</script>

<template>
  <nav class="breadcrumbs" aria-label="Хлебные крошки">
    <ol>
      <li><RouterLink :to="{ name: 'home' }">Главная</RouterLink></li>
      <li v-if="parent">
        <span class="separator" aria-hidden="true">›</span>
        <RouterLink :to="parent.to">{{ parent.label }}</RouterLink>
      </li>
      <li aria-current="page">
        <span class="separator" aria-hidden="true">›</span>
        <span>{{ current }}</span>
      </li>
    </ol>
  </nav>
</template>

<style scoped>
.breadcrumbs { margin-bottom: 18px; font-size: .9rem; }
.breadcrumbs ol { display: flex; flex-wrap: wrap; gap: 4px 9px; margin: 0; padding: 0; list-style: none; }
.breadcrumbs li { display: flex; align-items: baseline; gap: 9px; }
.breadcrumbs a { color: var(--accent); text-underline-offset: 3px; }
.separator { color: var(--muted); }
</style>
