import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright-core';

const base = new URL(process.env.BASE_URL || 'http://127.0.0.1:4173/');
const browser = await chromium.launch({
  executablePath: process.env.BROWSER_PATH || '/usr/bin/chromium',
  args: ['--no-sandbox'],
});
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
page.setDefaultTimeout(7500);
const diagnostics = [];
page.on('pageerror', error => diagnostics.push(error.message));
page.on('console', message => {
  if (message.type() === 'warning' || message.type() === 'error') {
    diagnostics.push({ text: message.text(), url: message.location().url });
  }
});
const go = async route => {
  const response = await page.goto(new URL(route, base).href);
  assert.equal(response.status(), 200);
};
const show = selector => selector.waitFor({ state: 'visible' });
const heading = name => page.getByRole('heading', { name, exact: true });
const button = name => page.getByRole('button', { name, exact: true });
const card = id => page.locator('[data-product-id="' + id + '"]');
const search = page.getByLabel('Название лампы');
const category = page.getByLabel('Категория', { exact: true });
const sort = page.getByLabel('Сортировка');
const total = async () => (await page.locator('[data-total]').textContent()).replace(/\D/g, '');
const cases = [];
async function scenario(name, run) {
  await run();
  cases.push(name);
  console.log('PASS', name);
}

try {
  await scenario('Прямые маршруты и перезагрузка страницы', async () => {
    for (const [route, title] of [
      ['', 'Лампы для дома, работы и учёбы'], ['catalog', 'Каталог ламп'], ['catalog/1', 'Лайм'],
      ['catalog/999', 'Товар не найден'], ['cart', 'Корзина'], ['order', 'Заявка на заказ'],
      ['favorites', 'Избранное'], ['unknown-page', 'Страница не найдена'], ['contacts', 'Контакты и отзывы'],
    ]) {
      await go(route);
      await show(heading(title));
      await page.reload();
      await show(heading(title));
    }
  });

  await scenario('Категория с главной и навигация SPA', async () => {
    await go('');
    await page.evaluate(() => { window.spaTest = true; });
    await page.getByRole('link', { name: 'Рабочие лампы' }).click();
    await category.waitFor();
    assert.equal(await category.inputValue(), 'work');
    assert.equal(await page.evaluate(() => window.spaTest), true);
  });

  await scenario('Поиск, пустая выдача, фильтры, сброс и пагинация', async () => {
    await go('catalog');
    await show(heading('Найдено товаров: 18'));
    assert.equal(await page.locator('[data-product-id]').count(), 6);
    await button('Страница 2').click();
    assert.equal(await button('Страница 2').getAttribute('aria-current'), 'page');
    await search.fill('Лес');
    await show(heading('Найдено товаров: 2'));
    assert.equal(await card(4).count(), 1);
    assert.equal(await card(11).count(), 1);
    await category.selectOption('work');
    await show(heading('Ничего не найдено'));
    await category.selectOption('decor');
    await page.getByLabel('От', { exact: true }).fill('7000');
    await page.getByLabel('До', { exact: true }).fill('8000');
    await page.getByLabel('Только в наличии').check();
    await show(heading('Найдено товаров: 1'));
    assert.equal(await card(11).count(), 1);
    await search.fill('невозможный запрос');
    await show(heading('Ничего не найдено'));
    await button('Показать все товары').click();
    await show(heading('Найдено товаров: 18'));
    assert.equal(await button('Страница 1').getAttribute('aria-current'), 'page');
  });

  await scenario('Четыре сортировки', async () => {
    const source = await (await fetch(new URL('products.json', base))).json();
    const cases = {
      'price-asc': (a, b) => a.price - b.price,
      'price-desc': (a, b) => b.price - a.price,
      title: (a, b) => a.title.localeCompare(b.title, 'ru'),
      rating: (a, b) => b.rating - a.rating,
    };
    for (const [value, compare] of Object.entries(cases)) {
      await sort.selectOption(value);
      const ids = await page.locator('[data-product-id]').evaluateAll(nodes => nodes.map(node => Number(node.dataset.productId)));
      assert.deepEqual(ids, [...source].sort(compare).slice(0, 6).map(product => product.id));
    }
  });

  await scenario('Избранное, счётчик, восстановление и удаление', async () => {
    await go('catalog/1');
    await button('В избранное').click();
    assert.match(await page.getByRole('banner').getByRole('link', { name: /Избранное/ }).textContent(), /1/);
    await page.getByRole('banner').getByRole('link', { name: /Избранное/ }).click();
    await show(card(1));
    await page.reload();
    await show(card(1));
    await button('Избранное: Лайм').click();
    await show(heading('В избранном пока пусто'));
  });

  await scenario('Корзина, повторное добавление, количество, скидка и восстановление', async () => {
    await go('catalog');
    await button('В корзину: Лайм').click();
    await button('В корзину: Лайм').click();
    await button('В корзину: Классика').click();
    assert.equal(await button('В корзину: Нуар').isDisabled(), true);
    await page.getByRole('banner').getByRole('link', { name: /Корзина/ }).click();
    await show(page.locator('[data-total]'));
    assert.equal(await total(), '12970');
    await button('Увеличить количество: Лайм').click();
    assert.equal(await total(), '16460');
    await button('Уменьшить количество: Лайм').click();
    assert.equal(await total(), '12970');
    await page.getByLabel('Промокод').fill('bad');
    await button('Применить промокод').click();
    await show(page.getByText('Промокод не найден.'));
    await page.getByLabel('Промокод').fill('SHOP10');
    await button('Применить промокод').click();
    assert.equal(await total(), '11673');
    assert.equal(await button('Применить промокод').count(), 0);
    await page.reload();
    await show(page.locator('[data-total]'));
    assert.equal(await total(), '11673');
    await button('Удалить: Классика').click();
    assert.equal(await total(), '6282');
    await page.getByRole('link', { name: 'Перейти к заявке' }).click();
    await page.getByLabel('Товар', { exact: true }).waitFor();
    assert.equal(await page.getByLabel('Товар', { exact: true }).inputValue(), 'cart');
    await show(page.getByText('Лайм × 2', { exact: true }));
    assert.equal(await total(), '6282');
  });

  await scenario('Заявка из товара, ошибки, черновик, ошибка отправки и повтор', async () => {
    await go('catalog/1');
    await page.getByRole('link', { name: 'Оформить заявку' }).click();
    await page.getByLabel('Товар', { exact: true }).waitFor();
    assert.equal(await page.getByLabel('Товар', { exact: true }).inputValue(), '1');
    await button('Подготовить заявку').click();
    await show(page.getByText('Введите имя из двух или более символов.'));
    await go('order?productId=1&orderError=1');
    await page.getByLabel('Имя', { exact: true }).fill('Иван');
    await page.getByLabel('E-mail').fill('bad');
    await page.getByLabel('Телефон').fill('123');
    await button('Подготовить заявку').click();
    await show(page.locator('#email-error'));
    await show(page.locator('#phone-error'));
    await show(page.locator('#consent-error'));
    await page.getByLabel('E-mail').fill('ivan@example.org');
    await page.getByLabel('Телефон').fill('+7 999 000-00-00');
    await page.getByLabel(/Комментарий/).fill('Нужна лампа для чтения');
    await page.reload();
    assert.equal(await page.getByLabel('Имя', { exact: true }).inputValue(), 'Иван');
    assert.equal(await page.getByLabel(/Комментарий/).inputValue(), 'Нужна лампа для чтения');
    await page.getByLabel(/Согласен на обработку/).check();
    await button('Подготовить заявку').click();
    await show(button('Подготавливаем…'));
    assert.equal(await button('Подготавливаем…').isDisabled(), true);
    await show(page.getByText('Не удалось подготовить заявку. Попробуйте ещё раз.'));
    await button('Повторить отправку').click();
    await show(heading('Заявка подготовлена'));
    await page.waitForURL(new URL('order', base).href);
    assert.equal(await page.evaluate(() => localStorage.getItem('svetdom-kr5-order')), null);
    await page.reload();
    assert.equal(await page.getByLabel('Имя', { exact: true }).inputValue(), '');
  });

  await scenario('Ошибка запроса, повтор, пустой массив и некорректный JSON', async () => {
    await go('catalog?productsError=1');
    await show(heading('Ошибка загрузки'));
    await button('Повторить загрузку').click();
    await show(heading('Найдено товаров: 18'));
    const jsonUrl = new URL('products.json', base).href;
    await page.route(jsonUrl, route => route.fulfill({ contentType: 'application/json', body: 'broken' }), { times: 1 });
    await go('catalog');
    await show(page.getByText('Некорректный формат данных каталога.'));
    await page.route(jsonUrl, route => route.fulfill({ json: [] }), { times: 1 });
    await button('Повторить загрузку').click();
    await show(heading('Каталог пока пуст'));
    await button('Обновить список').click();
    await show(heading('Найдено товаров: 18'));
  });

  await scenario('Устаревший запрос не подменяет новый товар', async () => {
    let count = 0;
    const jsonUrl = new URL('products.json', base).href;
    await page.route(jsonUrl, async route => {
      if (++count === 1) await new Promise(resolve => setTimeout(resolve, 450));
      await route.continue().catch(() => {});
    });
    try {
      await go('catalog/1');
      await show(page.getByText('Загружаем товары…', { exact: true }));
      await page.evaluate(async () => {
        await document.querySelector('#app').__vue_app__.config.globalProperties.$router.push('/catalog/2');
      });
      await show(heading('Классика'));
      await page.waitForTimeout(500);
      assert.equal(await heading('Классика').count(), 1);
    } finally {
      await page.unroute(jsonUrl);
    }
  });

  await scenario('Тема, три ширины, изображения и очистка корзины', async () => {
    await go('catalog');
    await button('Тёмная тема').click();
    await page.reload();
    assert.equal(await page.locator('.site').getAttribute('data-theme'), 'dark');
    await button('Тёмная тема').click();
    await mkdir('test-results', { recursive: true });
    for (const width of [375, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      for (const route of ['', 'catalog', 'catalog/1', 'cart', 'order', 'favorites', 'contacts', 'unknown-page']) {
        await go(route);
        await page.locator('main :is(h1,h2)').first().waitFor();
        await page.locator('img').evaluateAll(images => Promise.all(images.map(image => {
          image.loading = 'eager';
          return image.decode();
        })));
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), route + ' at ' + width);
        if (route === 'catalog' && width !== 768) {
          await page.screenshot({path: 'test-results/catalog-' + width + '.png'});
        }
      }
    }
    await go('cart');
    await button('Очистить корзину').click();
    await show(heading('Корзина пока пуста'));
  });

  await scenario('Повреждённое браузерное хранилище', async () => {
    await page.evaluate(() => {
      localStorage.setItem('svetdom-kr5-cart', 'broken');
      localStorage.setItem('svetdom-kr5-favorites', '{"unexpected":true}');
      localStorage.setItem('svetdom-kr5-order', '{"name":42}');
    });
    await go('cart');
    await show(heading('Корзина пока пуста'));
    await go('favorites');
    await show(heading('В избранном пока пусто'));
    await go('order');
    assert.equal(await page.getByLabel('Имя', { exact: true }).inputValue(), '');
  });

  const unexpected = diagnostics.filter(entry =>
    !(entry.url?.includes('products-missing.json') && /404/.test(entry.text)));
  assert.deepEqual(unexpected, []);
  console.log('Всего групп браузерных сценариев:', cases.length);
} finally {
  await browser.close();
}
