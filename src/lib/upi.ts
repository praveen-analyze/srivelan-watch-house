/**
 * Shared UPI payment configuration and deep-link builders.
 *
 * Configure via environment variables:
 *   UPI_ID          - Merchant VPA / UPI ID (e.g. "yourname@okaxis" or "paytm.s1w0u58@pty")
 *   UPI_PAYEE_NAME  - Display name shown inside the customer's UPI app
 */

export const DEFAULT_MERCHANT_UPI_ID = "paytm.s1w0u58@pty";
export const DEFAULT_MERCHANT_NAME = "Sree Velan Watch House";

/** Strips accidental surrounding quotes and whitespace from env-configured values. */
export function sanitizeUpiId(raw?: string | null): string {
  const cleaned = (raw ?? "")
    .trim()
    .replace(/^["'`]+|["'`]+$/g, "")
    .replace(/\s+/g, "");
  return cleaned || DEFAULT_MERCHANT_UPI_ID;
}

export function sanitizeMerchantName(raw?: string | null): string {
  const cleaned = (raw ?? "")
    .trim()
    .replace(/^["'`]+|["'`]+$/g, "")
    .replace(/\s+/g, " ")
    .slice(0, 50);
  return cleaned || DEFAULT_MERCHANT_NAME;
}

export function getMerchantUpiId(): string {
  return sanitizeUpiId(process.env.UPI_ID);
}

export function getMerchantName(): string {
  return sanitizeMerchantName(process.env.UPI_PAYEE_NAME);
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
  // Keep "@" literal in pa= and use clean alphanumeric tn= for maximum compatibility across
  // Indian UPI apps (GPay, PhonePe, Paytm, BHIM) and a smaller, easier-to-scan QR matrix.
  const pa = encodeURIComponent(sanitizeUpiId(upiId)).replace(/%40/gi, "@");
  const pn = encodeURIComponent(sanitizeMerchantName(merchantName));
  const cleanRef = orderNumber.replace(/[^a-zA-Z0-9]/g, "").slice(0, 35);
  const am = formatUpiAmount(amount);
  const tn = cleanRef ? `&tn=${encodeURIComponent(cleanRef)}` : "";
  return `pa=${pa}&pn=${pn}&am=${am}&cu=INR${tn}`;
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
