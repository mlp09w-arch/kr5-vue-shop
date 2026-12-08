<script setup>
import { computed, onMounted, reactive, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import AppBreadcrumbs from '../components/AppBreadcrumbs.vue';
import FormField from '../components/FormField.vue';
import CartSummary from '../components/CartSummary.vue';
import LoadingState from '../components/LoadingState.vue';
import ErrorState from '../components/ErrorState.vue';
import { useProducts } from '../composables/useProducts.js';
import { useCart } from '../composables/useCart.js';
import { submitOrder } from '../api/ordersApi.js';
import { COMMENT_LIMIT, validateOrder } from '../utils/formValidation.js';
import { money } from '../utils/productUtils.js';
import { readStorage, removeStorage, writeStorage } from '../utils/storage.js';

const route = useRoute();
const router = useRouter();
const key = 'svetdom-kr5-order';
const blank = { name: '', email: '', phone: '', selection: '', comment: '', consent: false };
const saved = readStorage(key, {});
const form = reactive({
  name: typeof saved.name === 'string' ? saved.name.slice(0, 100) : '',
  email: typeof saved.email === 'string' ? saved.email.slice(0, 254) : '',
  phone: typeof saved.phone === 'string' ? saved.phone.slice(0, 40) : '',
  selection: typeof saved.selection === 'string' ? saved.selection : '',
  comment: typeof saved.comment === 'string' ? saved.comment.slice(0, COMMENT_LIMIT) : '',
  consent: false,
});
const { data, loading, error, load } = useProducts();
const { count, items, totals, canCheckout, reconcile } = useCart(data);
const submitting = ref(false);
const submitted = ref(false);
const attempted = ref(false);
const submitError = ref('');
let failNext = route.query.orderError === '1';

const availableProducts = computed(() => (data.value ?? []).filter(product => product.isAvailable));
const selectedProduct = computed(() => availableProducts.value.find(product => String(product.id) === form.selection));
const errors = computed(() => attempted.value ? validateOrder(form, {
  productAvailable: Boolean(selectedProduct.value), cartAvailable: canCheckout.value,
}) : {});

function prefill() {
  if (route.query.from === 'cart') form.selection = canCheckout.value ? 'cart' : '';
  else if (typeof route.query.productId === 'string') {
    form.selection = availableProducts.value.some(product => String(product.id) === route.query.productId)
      ? route.query.productId : '';
  } else if (form.selection === 'cart' ? !canCheckout.value : !selectedProduct.value) {
    form.selection = '';
  }
}

watch(data, products => {
  if (!products) return;
  reconcile(products);
  prefill();
});
watch(() => [route.query.from, route.query.productId], () => {
  if (data.value && !submitted.value) prefill();
});
watch(form, () => {
  if (submitted.value) return;
  const { consent, ...draft } = form;
  if (Object.values(draft).some(Boolean)) writeStorage(key, draft);
  else removeStorage(key);
}, { flush: 'sync' });

async function prepareOrder() {
  if (submitting.value) return;
  attempted.value = true;
  submitError.value = '';
  if (Object.keys(errors.value).length) return;
  submitting.value = true;
  const simulateError = failNext;
  failNext = false;
  try {
    await submitOrder({ ...form }, { simulateError });
    submitted.value = true;
    attempted.value = false;
    Object.assign(form, blank);
    removeStorage(key);
    if (Object.keys(route.query).length) await router.replace({ name: 'order' });
  } catch (cause) {
    submitError.value = cause.message;
  } finally {
    submitting.value = false;
  }
}

function resetForm() {
  Object.assign(form, blank);
  removeStorage(key);
  attempted.value = false;
  submitError.value = '';
}

onMounted(load);
</script>

<template>
  <div class="container page">
    <AppBreadcrumbs current="Заявка на заказ" />
    <div class="page-title"><h1>Заявка на заказ</h1><p>Выберите лампу или оформите заявку на товары из корзины.</p></div>
    <LoadingState v-if="loading" />
    <ErrorState v-else-if="error" :message="error" @retry="load" />
    <section v-else-if="submitted" class="state-panel" role="status">
      <h2>Заявка подготовлена</h2>
      <p>Проверка пройдена. Данные не отправлялись.</p>
      <button type="button" class="button secondary" @click="submitted = false">Подготовить новую заявку</button>
      <RouterLink class="back-link" to="/catalog">Продолжить выбор</RouterLink>
    </section>
    <div v-else class="split-layout">
      <form class="panel" novalidate @submit.prevent="prepareOrder">
        <fieldset :disabled="submitting" class="stack">
          <legend class="form-legend">Контактные данные</legend>
          <FormField id="name" label="Имя" autocomplete="name" :maxlength="100" v-model="form.name" :error="errors.name" />
          <div class="form-row">
            <FormField id="email" label="E-mail" type="email" autocomplete="email" :maxlength="254" v-model="form.email" :error="errors.email" />
            <FormField id="phone" label="Телефон" type="tel" autocomplete="tel" :maxlength="40" v-model="form.phone" :error="errors.phone" />
          </div>
          <div>
            <label for="selection">Товар</label>
            <select id="selection" v-model="form.selection" required
              :aria-invalid="Boolean(errors.selection)" :aria-describedby="errors.selection ? 'selection-error' : undefined">
              <option value="">Выберите лампу</option>
              <option v-if="canCheckout" value="cart">Все товары из корзины</option>
              <option v-for="product in availableProducts" :key="product.id" :value="String(product.id)">
                {{ product.title }} — {{ money(product.price) }}
              </option>
            </select>
            <p v-if="errors.selection" id="selection-error" class="field-error">{{ errors.selection }}</p>
          </div>
          <div>
            <label for="comment">Комментарий <span class="muted">({{ form.comment.length }}/{{ COMMENT_LIMIT }})</span></label>
            <textarea id="comment" v-model="form.comment" rows="4" :maxlength="COMMENT_LIMIT"
              :aria-invalid="Boolean(errors.comment)" :aria-describedby="errors.comment ? 'comment-error' : undefined"></textarea>
            <p v-if="errors.comment" id="comment-error" class="field-error">{{ errors.comment }}</p>
          </div>
          <div>
            <label class="checkbox"><input type="checkbox" v-model="form.consent" required
              :aria-invalid="Boolean(errors.consent)" :aria-describedby="errors.consent ? 'consent-error' : undefined" />
              Согласен на обработку персональных данных
            </label>
            <p v-if="errors.consent" id="consent-error" class="field-error">{{ errors.consent }}</p>
          </div>
          <p v-if="Object.keys(errors).length" class="field-error" role="alert">Проверьте отмеченные поля.</p>
          <p v-if="submitError" class="field-error" role="alert">{{ submitError }}</p>
          <div class="actions">
            <button type="submit" class="button" :disabled="submitting">
              {{ submitting ? 'Подготавливаем…' : submitError ? 'Повторить отправку' : 'Подготовить заявку' }}
            </button>
            <button type="button" class="button secondary" @click="resetForm">Очистить черновик</button>
          </div>
        </fieldset>
      </form>
      <aside class="panel stack">
        <h2>Состав заявки</h2>
        <template v-if="form.selection === 'cart' && canCheckout">
          <ul class="order-items">
            <li v-for="item in items" :key="item.product.id">{{ item.product.title }} × {{ item.quantity }}</li>
          </ul>
          <CartSummary :totals="totals" :count="count" />
        </template>
        <p v-else-if="selectedProduct">{{ selectedProduct.title }} · {{ money(selectedProduct.price) }}</p>
        <p v-else>Выберите товар, чтобы увидеть его стоимость.</p>
        <p class="muted">Черновик хранится в этом браузере. После подготовки заявки его данные удаляются. Форма работает без отправки данных в магазин.</p>
      </aside>
    </div>
  </div>
</template>
