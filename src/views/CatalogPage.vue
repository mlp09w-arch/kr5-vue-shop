<script setup>
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import AppBreadcrumbs from '../components/AppBreadcrumbs.vue';
import CatalogControls from '../components/CatalogControls.vue';
import ProductList from '../components/ProductList.vue';
import EmptyState from '../components/EmptyState.vue';
import LoadingState from '../components/LoadingState.vue';
import ErrorState from '../components/ErrorState.vue';
import Pagination from '../components/Pagination.vue';
import { useCart } from '../composables/useCart.js';
import { useFavorites } from '../composables/useFavorites.js';
import { useProducts } from '../composables/useProducts.js';
import { categories, filterProducts, PAGE_SIZE } from '../utils/productUtils.js';

const route = useRoute();
const { data, loading, error, load } = useProducts(undefined, route.query.productsError === '1');
const { add } = useCart();
const { ids, toggle } = useFavorites();

const searchQuery = ref('');
const selectedCategory = ref('');
const sortType = ref('');
const onlyAvailable = ref(false);
const minPrice = ref('');
const maxPrice = ref('');
const page = ref(1);

watch(() => route.query.category, category => {
  selectedCategory.value = typeof category === 'string' && Object.hasOwn(categories, category) ? category : '';
}, { immediate: true });

watch([searchQuery, selectedCategory, sortType, onlyAvailable, minPrice, maxPrice], () => {
  page.value = 1;
});

const visibleProducts = computed(() => filterProducts(data.value ?? [], {
  query: searchQuery.value,
  category: selectedCategory.value,
  sort: sortType.value,
  available: onlyAvailable.value,
  min: minPrice.value,
  max: maxPrice.value,
}));
const pages = computed(() => Math.ceil(visibleProducts.value.length / PAGE_SIZE));
const pageProducts = computed(() => visibleProducts.value.slice(
  (page.value - 1) * PAGE_SIZE,
  page.value * PAGE_SIZE,
));

function resetFilters() {
  searchQuery.value = '';
  selectedCategory.value = '';
  sortType.value = '';
  onlyAvailable.value = false;
  minPrice.value = '';
  maxPrice.value = '';
  page.value = 1;
}

onMounted(load);
</script>

<template>
  <div class="container page">
    <AppBreadcrumbs current="Каталог" />
    <div class="page-title"><h1>Каталог ламп</h1><p>Выберите свет для своего пространства.</p></div>
    <LoadingState v-if="loading" />
    <ErrorState v-else-if="error" :message="error" @retry="load" />
    <EmptyState v-else-if="!data.length" title="Каталог пока пуст" description="Попробуйте обновить список товаров.">
      <button type="button" class="button secondary" @click="load">Обновить список</button>
    </EmptyState>
    <div v-else class="catalog-layout">
      <CatalogControls v-model:query="searchQuery" v-model:category="selectedCategory"
        v-model:sort="sortType" v-model:available="onlyAvailable"
        v-model:min="minPrice" v-model:max="maxPrice" @reset="resetFilters" />
      <section aria-label="Результаты поиска">
        <h2 class="results" aria-live="polite">Найдено товаров: {{ visibleProducts.length }}</h2>
        <EmptyState v-if="!visibleProducts.length" title="Ничего не найдено" description="Измените запрос или сбросьте фильтры.">
          <button type="button" class="button secondary" @click="resetFilters">Показать все товары</button>
        </EmptyState>
        <ProductList v-else :products="pageProducts" :favorite-ids="ids" @add-to-cart="add" @toggle-favorite="toggle" />
        <Pagination :page="page" :pages="pages" @select="page = $event" />
      </section>
    </div>
  </div>
</template>
