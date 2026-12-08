<script setup>
defineProps({ message: String });
const emit = defineEmits(['retry']);
</script>

<template>
  <section class="state-panel">
    <h2>Ошибка загрузки</h2>
    <p role="alert">{{ message }}</p>
    <button class="button secondary" type="button" @click="emit('retry')">Повторить загрузку</button>
  </section>
</template>
