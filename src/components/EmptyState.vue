<script setup>
defineProps({ title: String, description: String });
</script>

<template>
  <section class="state-panel">
    <h2>{{ title }}</h2>
    <p v-if="description">{{ description }}</p>
    <slot />
  </section>
</template>
