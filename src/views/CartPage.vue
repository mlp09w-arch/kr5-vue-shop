<script setup>
import { onMounted, ref, watch } from 'vue';
import AppBreadcrumbs from '../components/AppBreadcrumbs.vue';
import CartItem from '../components/CartItem.vue';
import CartSummary from '../components/CartSummary.vue';
import EmptyState from '../components/EmptyState.vue';
import LoadingState from '../components/LoadingState.vue';
import ErrorState from '../components/ErrorState.vue';
import { useProducts } from '../composables/useProducts.js';
import { useCart } from '../composables/useCart.js';

const { data, loading, error, load } = useProducts();
const { count, items, totals, promoApplied, canCheckout,
  changeQuantity, remove, clear, applyPromo, removePromo, reconcile } = useCart(data);
const promoCode = ref('');
const promoError = ref('');

function submitPromo() {
  promoError.value = applyPromo(promoCode.value);
  if (!promoError.value) promoCode.value = '';
}

watch(promoCode, () => { promoError.value = ''; });
watch(data, products => { if (products) reconcile(products); });
onMounted(load);
</script>

<template>
  <div class="container page">
    <AppBreadcrumbs current="Корзина" />
    <div class="page-title"><h1>Корзина</h1><p>Проверьте товары и количество перед оформлением.</p></div>
    <LoadingState v-if="loading" />
    <ErrorState v-else-if="error" :message="error" @retry="load" />
    <EmptyState v-else-if="!items.length" title="Корзина пока пуста">
      <RouterLink class="button" to="/catalog">Выбрать лампу</RouterLink>
    </EmptyState>
    <div v-else class="split-layout">
      <section class="stack" aria-label="Товары в корзине">
        <CartItem v-for="item in items" :key="item.product.id" :item="item"
          @quantity="changeQuantity" @remove="remove" />
        <button type="button" class="button secondary align-start" @click="clear">Очистить корзину</button>
      </section>
      <aside class="panel stack">
        <h2>Стоимость заявки</h2>
        <CartSummary :totals="totals" :count="count" />
        <form v-if="!promoApplied" class="stack" @submit.prevent="submitPromo">
          <label>Промокод <input v-model="promoCode" placeholder="Например, SHOP10" maxlength="24"
            :aria-invalid="Boolean(promoError)" :aria-describedby="promoError ? 'promo-error' : undefined" /></label>
          <p v-if="promoError" id="promo-error" role="alert" class="field-error">{{ promoError }}</p>
          <button type="submit" class="button secondary">Применить промокод</button>
        </form>
        <button v-else class="text-button" type="button" @click="removePromo">Убрать промокод</button>
        <RouterLink v-if="canCheckout" class="button" :to="{ name: 'order', query: { from: 'cart' } }">Перейти к заявке</RouterLink>
        <p v-else class="field-error">Уберите недоступные товары, чтобы продолжить.</p>
      </aside>
    </div>
  </div>
</template>
