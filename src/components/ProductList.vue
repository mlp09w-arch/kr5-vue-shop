<script setup>
import ProductCard from './ProductCard.vue';
defineProps({ products: { type: Array, required: true }, favoriteIds: { type: Array, required: true } });
const emit = defineEmits(['add-to-cart', 'toggle-favorite']);
</script>

<template>
  <div class="product-grid">
    <ProductCard v-for="product in products" :key="product.id" :product="product"
      :favorite="favoriteIds.includes(product.id)"
      @add-to-cart="emit('add-to-cart', $event)" @toggle-favorite="emit('toggle-favorite', $event)" />
  </div>
</template>
