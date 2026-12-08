<script setup>
import { categories, imageUrl, money } from '../utils/productUtils.js';

defineProps({ product: { type: Object, required: true }, favorite: Boolean });
const emit = defineEmits(['add-to-cart', 'toggle-favorite']);
</script>

<template>
  <article class="product-card" :data-product-id="product.id">
    <RouterLink class="card-photo" :to="{ name: 'product', params: { productId: product.id } }">
      <img :src="imageUrl(product.image)" :alt="product.title" width="640" height="640" loading="lazy" />
    </RouterLink>
    <div class="card-content">
      <p class="eyebrow">{{ categories[product.category] }}</p>
      <h3><RouterLink :to="{ name: 'product', params: { productId: product.id } }">{{ product.title }}</RouterLink></h3>
      <p class="muted description">{{ product.description }}</p>
      <div class="product-meta">
        <span class="stock" :class="{ unavailable: !product.isAvailable }">
          {{ product.isAvailable ? 'В наличии' : 'Нет в наличии' }}
        </span>
        <span class="rating" :aria-label="'Рейтинг ' + product.rating + ' из 5'">★ {{ product.rating.toFixed(1) }}</span>
      </div>
      <div class="card-actions">
        <strong class="price">{{ money(product.price) }}</strong>
        <button type="button" class="button compact" :disabled="!product.isAvailable"
          :aria-label="'В корзину: ' + product.title" @click="emit('add-to-cart', product)">
          В корзину
        </button>
        <button type="button" class="favorite-toggle" :aria-label="'Избранное: ' + product.title"
          :aria-pressed="favorite" @click="emit('toggle-favorite', product.id)">
          {{ favorite ? '♥' : '♡' }}
        </button>
      </div>
    </div>
  </article>
</template>

<style scoped>
.product-card {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid var(--border);
  border-radius: 16px;
  background: var(--surface);
}
.card-photo { display: block; background: #ecece7; }
.card-photo img { width: 100%; aspect-ratio: 1; object-fit: cover; }
.card-photo:focus-visible { outline-offset: -4px; }
.card-content { flex: 1; display: flex; flex-direction: column; padding: 18px; gap: 9px; }
.card-content h3, .card-content p { margin: 0; }
.card-content h3 a { text-decoration: none; }
.card-content h3 a:hover { text-decoration: underline; }
.description { font-size: .9rem; }
.card-actions { margin-top: auto; padding-top: 6px; display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.price { margin-right: auto; }
</style>
