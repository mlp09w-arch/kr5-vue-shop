<script setup>
import { money } from '../utils/productUtils.js';
defineProps({ totals: Object, count: Number });
</script>

<template>
  <dl class="summary-values">
    <div><dt>Количество</dt><dd>{{ count }} шт.</dd></div>
    <div><dt>Стоимость товаров</dt><dd>{{ money(totals.subtotal) }}</dd></div>
    <div v-if="totals.discount"><dt>Скидка SHOP10</dt><dd>−{{ money(totals.discount) }}</dd></div>
    <div class="total"><dt>Итого</dt><dd data-total>{{ money(totals.total) }}</dd></div>
  </dl>
</template>
