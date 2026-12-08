export const COMMENT_LIMIT = 500;

export function validateOrder(form, { productAvailable = false, cartAvailable = false } = {}) {
  const errors = {};
  if (form.name.trim().length < 2) errors.name = 'Введите имя из двух или более символов.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))
    errors.email = 'Введите e-mail в формате name@example.ru.';
  const digits = form.phone.replace(/\D/g, '');
  if (!/^\+?[\d\s()-]+$/.test(form.phone.trim()) || digits.length < 10 || digits.length > 15)
    errors.phone = 'Введите телефон с 10–15 цифрами. Можно использовать +, пробелы, скобки и дефис.';
  if (form.selection === 'cart' ? !cartAvailable : !productAvailable)
    errors.selection = 'Выберите лампу в наличии или добавьте товары в корзину.';
  if (form.comment.length > COMMENT_LIMIT) errors.comment = 'Комментарий должен быть не длиннее 500 символов.';
  if (!form.consent) errors.consent = 'Подтвердите согласие на обработку данных.';
  return errors;
}
