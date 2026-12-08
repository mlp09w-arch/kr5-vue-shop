export async function submitOrder(order, { simulateError = false } = {}) {
  await new Promise(resolve => setTimeout(resolve, 600));
  if (simulateError || !order.selection) {
    throw new Error('Не удалось подготовить заявку. Попробуйте ещё раз.');
  }
  return { prepared: true };
}
