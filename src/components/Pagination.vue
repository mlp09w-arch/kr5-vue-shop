<script setup>
defineProps({ page: Number, pages: Number });
const emit = defineEmits(['select']);
</script>

<template>
  <nav v-if="pages > 1" class="pagination" aria-label="Страницы каталога">
    <button type="button" v-for="number in pages" :key="number" class="button compact"
      :class="{ secondary: number !== page }" :aria-current="number === page ? 'page' : undefined"
      :aria-label="'Страница ' + number" @click="emit('select', number)">
      {{ number }}
    </button>
  </nav>
</template>
