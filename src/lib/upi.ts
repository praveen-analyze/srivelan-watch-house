/**
 * Shared UPI payment configuration and deep-link builders.
 *
 * Configure via environment variables:
 *   UPI_ID          - Merchant VPA / UPI ID (e.g. "yourname@okaxis" or "paytm.s1w0u58@pty")
 *   UPI_PAYEE_NAME  - Display name shown inside the customer's UPI app
 */

export const DEFAULT_MERCHANT_UPI_ID = "paytm.s1w0u58@pty";
export const DEFAULT_MERCHANT_NAME = "Sree Velan Watch House";

export function getMerchantUpiId(): string {
  return process.env.UPI_ID?.trim() || DEFAULT_MERCHANT_UPI_ID;
}

export function getMerchantName(): string {
  return process.env.UPI_PAYEE_NAME?.trim() || DEFAULT_MERCHANT_NAME;
}

export interface UpiLinks {
  /** Generic UPI intent supported by all UPI apps (BHIM, Cred, Amazon Pay, etc.) */
  upi: string;
  /** Google Pay intent */
  gpay: string;
  /** PhonePe intent */
  phonepe: string;
  /** Paytm intent */
  paytm: string;
}

export interface BuildUpiParams {
  upiId: string;
  merchantName: string;
  orderNumber: string;
  amount: number;
}

export function formatUpiAmount(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.max(0, amount) : 0;
  return safe.toFixed(2);
}

/** Builds the standard NPCI query string used in both QR codes and app deep links. */
export function buildUpiQuery({ upiId, merchantName, orderNumber, amount }: BuildUpiParams): string {
  // Keep "@" literal in pa= for maximum compatibility across Indian UPI apps (GPay, PhonePe, Paytm, BHIM).
  const pa = encodeURIComponent(upiId.trim()).replace(/%40/gi, "@");
  const pn = encodeURIComponent(merchantName.trim());
  const tn = encodeURIComponent(`Order ${orderNumber}`);
  const am = formatUpiAmount(amount);
  return `pa=${pa}&pn=${pn}&tn=${tn}&am=${am}&cu=INR`;
}

/** Builds QR payload + direct app-launch intent links for Google Pay, PhonePe, Paytm, and Others. */
export function buildUpiLinks(params: BuildUpiParams): UpiLinks {
  const query = buildUpiQuery(params);
  return {
    upi: `upi://pay?${query}`,
    gpay: `tez://upi/pay?${query}`,
    phonepe: `phonepe://pay?${query}`,
    paytm: `paytmmp://pay?${query}`,
  };
}
