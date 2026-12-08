<script setup>
import { computed, onMounted, watch } from 'vue';
import AppBreadcrumbs from '../components/AppBreadcrumbs.vue';
import ProductList from '../components/ProductList.vue';
import EmptyState from '../components/EmptyState.vue';
import LoadingState from '../components/LoadingState.vue';
import ErrorState from '../components/ErrorState.vue';
import { useProducts } from '../composables/useProducts.js';
import { useFavorites } from '../composables/useFavorites.js';
import { useCart } from '../composables/useCart.js';

const { data, loading, error, load } = useProducts();
const { ids, toggle, reconcile } = useFavorites();
const { add } = useCart();
const products = computed(() => (data.value ?? []).filter(product => ids.value.includes(product.id)));
watch(data, products => { if (products) reconcile(products); });
onMounted(load);
</script>

<template>
  <div class="container page">
    <AppBreadcrumbs current="Избранное" />
    <div class="page-title"><h1>Избранное</h1><p>Лампы, к которым вы хотите вернуться.</p></div>
    <LoadingState v-if="loading" />
    <ErrorState v-else-if="error" :message="error" @retry="load" />
    <EmptyState v-else-if="!products.length" title="В избранном пока пусто" description="Отметьте понравившиеся лампы в каталоге.">
      <RouterLink class="button" to="/catalog">В каталог</RouterLink>
    </EmptyState>
    <ProductList v-else :products="products" :favorite-ids="ids" @add-to-cart="add" @toggle-favorite="toggle" />
  </div>
</template>
