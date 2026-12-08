<script setup>
import { imageUrl, money } from '../utils/productUtils.js';
defineProps({ item: { type: Object, required: true } });
const emit = defineEmits(['quantity', 'remove']);
</script>

<template>
  <article class="cart-item panel" :data-cart-id="item.product.id">
    <img :src="imageUrl(item.product.image)" :alt="item.product.title" width="100" height="100" />
    <div>
      <h2><RouterLink :to="{ name: 'product', params: { productId: item.product.id } }">{{ item.product.title }}</RouterLink></h2>
      <p class="muted">{{ money(item.product.price) }} за шт.</p>
      <p v-if="!item.product.isAvailable" class="field-error">Товар недоступен. Удалите его перед оформлением.</p>
      <div class="actions">
        <button type="button" class="icon-button" :aria-label="'Уменьшить количество: ' + item.product.title"
          :disabled="item.quantity <= 1" @click="emit('quantity', item.product.id, -1)">−</button>
        <span>{{ item.quantity }} шт.</span>
        <button type="button" class="icon-button" :aria-label="'Увеличить количество: ' + item.product.title"
          :disabled="item.quantity >= 99 || !item.product.isAvailable" @click="emit('quantity', item.product.id, 1)">+</button>
      </div>
    </div>
    <div class="row-total">
      <strong>{{ money(item.product.price * item.quantity) }}</strong>
      <button type="button" class="text-button" :aria-label="'Удалить: ' + item.product.title" @click="emit('remove', item.product.id)">Удалить</button>
    </div>
  </article>
</template>

<style scoped>
.cart-item { display: grid; grid-template-columns: 90px 1fr auto; align-items: start; gap: 16px; }
.cart-item img { width: 100%; aspect-ratio: 1; object-fit: cover; border-radius: 8px; }
.cart-item h2 { font-size: 1.15rem; margin-bottom: 4px; }
.cart-item p { margin-bottom: 8px; }
.row-total { display: grid; gap: 10px; justify-items: end; }
@media (max-width: 520px) {
  .cart-item { grid-template-columns: 64px minmax(0, 1fr); gap: 12px; }
  .row-total { grid-column: 2; justify-items: start; }
}
</style>
