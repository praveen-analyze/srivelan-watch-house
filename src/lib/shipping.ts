/**
 * Delivery charge for orders. Edit SHIPPING_FEE to update the flat shipping rate.
 * (The FAQ, cart, checkout, and shipping policy pages reference the same constant.)
 */
export const SHIPPING_FEE = 40;
export const FREE_SHIPPING_ABOVE = 0;

export function shippingFor(subtotal: number): number {
  return subtotal <= 0 ? 0 : SHIPPING_FEE;
}
