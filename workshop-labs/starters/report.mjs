export function recognizedRevenue(orders) {
  return orders.reduce((total, order) => total + order.amount, 0);
}
