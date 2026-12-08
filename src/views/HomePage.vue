<script setup>
import { computed, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import ProductList from '../components/ProductList.vue';
import LoadingState from '../components/LoadingState.vue';
import ErrorState from '../components/ErrorState.vue';
import EmptyState from '../components/EmptyState.vue';
import { useCart } from '../composables/useCart.js';
import { useFavorites } from '../composables/useFavorites.js';
import { useProducts } from '../composables/useProducts.js';
import { imageUrl } from '../utils/productUtils.js';

const route = useRoute();
const { data, loading, error, load } = useProducts(undefined, route.query.productsError === '1');
const recommended = computed(() => (data.value ?? []).filter(product => product.isAvailable).slice(0, 3));
const { add } = useCart();
const { ids, toggle } = useFavorites();
const collections = [
  { id: 'work', label: 'Рабочие лампы', image: 'images/lamp-green-360.webp' },
  { id: 'classic', label: 'Классические лампы', image: 'images/lamp-beige-360.webp' },
  { id: 'decor', label: 'Декоративные лампы', image: 'images/lamp-amber-360.webp' },
];
onMounted(load);
</script>

<template>
  <section class="hero">
    <div class="container hero-layout">
      <div>
        <p class="eyebrow">Интернет-магазин «СветДом»</p>
        <h1>Лампы для дома, работы и учёбы</h1>
        <p class="hero-description">От рабочего стола до прикроватной тумбы. Найдите лампу для чтения, работы или мягкого вечернего света.</p>
        <RouterLink class="button" to="/catalog">Перейти в каталог</RouterLink>
      </div>
      <img :src="imageUrl('images/lamp-green-640.webp')" width="640" height="640" alt="Зелёная настольная лампа Лайм" fetchpriority="high" />
    </div>
  </section>
  <section class="container section-block">
    <h2>Категории ламп</h2>
    <div class="collection-grid">
      <RouterLink v-for="item in collections" :key="item.id" class="collection panel"
        :to="{ name: 'catalog', query: { category: item.id } }">
        <img :src="imageUrl(item.image)" width="100" height="100" alt="" />
        <strong>{{ item.label }}</strong>
      </RouterLink>
    </div>
  </section>
  <section class="container section-block">
    <h2>Рекомендуем</h2>
    <LoadingState v-if="loading" />
    <ErrorState v-else-if="error" :message="error" @retry="load" />
    <EmptyState v-else-if="!recommended.length" title="Пока нет рекомендаций" />
    <ProductList v-else :products="recommended" :favorite-ids="ids" @add-to-cart="add" @toggle-favorite="toggle" />
  </section>
  <section class="container section-block">
    <h2>Почему СветДом</h2>
    <div class="collection-grid">
      <article class="panel"><h3>Разные сценарии</h3><p>Рабочее, прикроватное и декоративное освещение.</p></article>
      <article class="panel"><h3>Простой выбор</h3><p>Сравнивайте цены, категории и наличие в каталоге.</p></article>
      <article class="panel"><h3>Список покупок под рукой</h3><p>Корзина сохраняется в браузере между визитами.</p></article>
    </div>
  </section>
</template>
