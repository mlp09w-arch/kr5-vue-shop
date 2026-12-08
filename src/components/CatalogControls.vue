<script setup>
import SearchInput from './SearchInput.vue';
import { categories } from '../utils/productUtils.js';

const query = defineModel('query', { type: String, required: true });
const category = defineModel('category', { type: String, required: true });
const sort = defineModel('sort', { type: String, required: true });
const min = defineModel('min', { type: [Number, String], required: true });
const max = defineModel('max', { type: [Number, String], required: true });
const available = defineModel('available', { type: Boolean, required: true });
const emit = defineEmits(['reset']);
</script>

<template>
  <aside class="filter panel" aria-label="Фильтры каталога">
    <h2>Фильтры</h2>
    <SearchInput v-model="query" />
    <div>
      <label for="catalog-category">Категория</label>
      <select id="catalog-category" v-model="category">
        <option value="">Все категории</option>
        <option v-for="(label, value) in categories" :key="value" :value="value">{{ label }}</option>
      </select>
    </div>
    <div>
      <label for="catalog-sort">Сортировка</label>
      <select id="catalog-sort" v-model="sort">
        <option value="">По умолчанию</option>
        <option value="price-asc">Сначала дешевле</option>
        <option value="price-desc">Сначала дороже</option>
        <option value="title">По названию</option>
        <option value="rating">По рейтингу</option>
      </select>
    </div>
    <fieldset>
      <legend>Цена, ₽</legend>
      <div class="price-fields">
        <label>От <input v-model.number="min" type="number" min="0" step="1" placeholder="0" /></label>
        <label>До <input v-model.number="max" type="number" min="0" step="1" placeholder="Любая" /></label>
      </div>
      <p v-if="min !== '' && max !== '' && min > max" class="field-error">Цена «От» должна быть меньше или равна цене «До».</p>
    </fieldset>
    <label class="checkbox"><input type="checkbox" v-model="available" /> Только в наличии</label>
    <button type="button" class="button secondary" @click="emit('reset')">Сбросить фильтры</button>
  </aside>
</template>

<style scoped>
.filter { display: grid; gap: 14px; align-self: start; }
.filter h2 { margin: 0; font-size: 1.25rem; }
.price-fields { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
</style>
