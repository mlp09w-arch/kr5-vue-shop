import { createRouter, createWebHistory } from 'vue-router';
import HomePage from '../views/HomePage.vue';
import CatalogPage from '../views/CatalogPage.vue';
import ProductPage from '../views/ProductPage.vue';
import CartPage from '../views/CartPage.vue';
import OrderPage from '../views/OrderPage.vue';
import FavoritesPage from '../views/FavoritesPage.vue';
import ContactsPage from '../views/ContactsPage.vue';
import NotFoundPage from '../views/NotFoundPage.vue';

export const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'home', component: HomePage },
    { path: '/catalog', name: 'catalog', component: CatalogPage },
    { path: '/catalog/:productId', name: 'product', component: ProductPage },
    { path: '/cart', name: 'cart', component: CartPage },
    { path: '/order', name: 'order', component: OrderPage },
    { path: '/favorites', name: 'favorites', component: FavoritesPage },
    { path: '/contacts', name: 'contacts', component: ContactsPage },
    { path: '/:pathMatch(.*)*', name: 'not-found', component: NotFoundPage },
  ],
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition;
    if (to.path !== from.path) return { top: 0 };
  },
});
