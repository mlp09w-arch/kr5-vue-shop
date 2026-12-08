<script setup>
import AppBreadcrumbs from '../components/AppBreadcrumbs.vue';
</script>

<template>
  <div class="container page">
    <AppBreadcrumbs current="Контакты и отзывы" />
    <div class="page-title">
      <h1>Контакты и отзывы</h1>
      <p>Контактные данные учебного магазина «СветДом».</p>
    </div>
    <section class="stack" aria-label="Контакты магазина">
      <div class="collection-grid">
        <div class="panel stack">
          <h2>Адрес</h2>
          <p>Москва, ул. Светлая, дом 7</p>
          <p class="muted">Вход со стороны двора.</p>
        </div>
        <div class="panel stack">
          <h2>Телефон и почта</h2>
          <p><a href="tel:+74951234567">+7 495 123-45-67</a></p>
          <p><a href="mailto:shop@example.ru">shop@example.ru</a></p>
        </div>
        <div class="panel stack">
          <h2>Время работы</h2>
          <p>Пн–пт 10:00–20:00</p>
          <p>Сб–вс 11:00–18:00</p>
        </div>
      </div>
      <RouterLink class="button align-start" to="/order">Подготовить заявку</RouterLink>
    </section>
    <section class="section-block">
      <h2>Отзывы о сайте</h2>
      <div class="collection-grid">
        <article class="panel">
          <p class="rating" aria-label="Оценка 5 из 5">★★★★★</p>
          <h3>Анна</h3>
          <p>Удобный и понятный сайт. Быстро нашла подходящую лампу и оставила заявку.</p>
        </article>
        <article class="panel">
          <p class="rating" aria-label="Оценка 4 из 5">★★★★☆</p>
          <h3>Михаил</h3>
          <p>Понравились фотографии и простое оформление. Хотелось бы увидеть больше моделей.</p>
        </article>
      </div>
    </section>
  </div>
</template>
