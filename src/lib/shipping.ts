/**
 * Delivery charge for orders. Edit these two numbers to change the rule.
 * (The FAQ and the shipping policy page mention the same amounts in text.)
 */
export const SHIPPING_FEE = 40;
export const FREE_SHIPPING_ABOVE = 300;

export function shippingFor(subtotal: number): number {
  return subtotal >= FREE_SHIPPING_ABOVE ? 0 : SHIPPING_FEE;
}
