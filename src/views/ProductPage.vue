<script setup>
import { computed, onMounted, watch } from 'vue';
import { useRoute } from 'vue-router';
import { getProductById } from '../api/productsApi.js';
import AppBreadcrumbs from '../components/AppBreadcrumbs.vue';
import LoadingState from '../components/LoadingState.vue';
import ErrorState from '../components/ErrorState.vue';
import EmptyState from '../components/EmptyState.vue';
import { useProducts } from '../composables/useProducts.js';
import { useCart } from '../composables/useCart.js';
import { useFavorites } from '../composables/useFavorites.js';
import { categories, imageUrl, money } from '../utils/productUtils.js';

const route = useRoute();
const { data: product, loading, error, load } = useProducts(
  options => getProductById(route.params.productId, options),
  route.query.productsError === '1',
);
const { add } = useCart();
const { ids, toggle } = useFavorites();
const breadcrumbTitle = computed(() => {
  if (loading.value || error.value) return 'Товар';
  return product.value?.title ?? 'Товар не найден';
});

onMounted(load);
watch(() => route.params.productId, id => {
  if (id !== undefined) load();
});
</script>

<template>
  <div class="container page">
    <AppBreadcrumbs :current="breadcrumbTitle" :parent="{ label: 'Каталог', to: { name: 'catalog' } }" />
    <LoadingState v-if="loading" />
    <ErrorState v-else-if="error" :message="error" @retry="load" />
    <EmptyState v-else-if="!product" title="Товар не найден" description="Проверьте адрес или выберите другую лампу.">
      <RouterLink class="button" to="/catalog">Открыть каталог</RouterLink>
    </EmptyState>
    <article v-else class="product-detail">
      <img :src="imageUrl(product.image)" :alt="product.title" width="640" height="640" />
      <div>
        <p class="eyebrow">{{ categories[product.category] }}</p>
        <h1>{{ product.title }}</h1>
        <p class="muted">{{ product.description }}</p>
        <div class="product-meta">
          <span class="stock" :class="{ unavailable: !product.isAvailable }">{{ product.isAvailable ? 'В наличии' : 'Нет в наличии' }}</span>
          <span class="rating">★ {{ product.rating.toFixed(1) }} из 5</span>
        </div>
        <p class="detail-price">{{ money(product.price) }}</p>
        <div class="actions">
          <button class="button" type="button" :disabled="!product.isAvailable" @click="add(product)">В корзину</button>
          <button class="button secondary" type="button" :aria-pressed="ids.includes(product.id)" @click="toggle(product.id)">
            {{ ids.includes(product.id) ? 'Убрать из избранного' : 'В избранное' }}
          </button>
          <RouterLink v-if="product.isAvailable" class="button secondary" :to="{ name: 'order', query: { productId: product.id } }">
            Оформить заявку
          </RouterLink>
        </div>
        <dl class="spec-list"><dt>Особенность</dt><dd>{{ product.feature }}</dd></dl>
      </div>
    </article>
  </div>
</template>
