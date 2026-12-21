import { randomInt } from "crypto";

/** Server-only: hard-to-guess order reference, e.g. SVW-261217-483920. */
export function generateOrderNumber(): string {
  const now = new Date();
  const y = now.getFullYear().toString().slice(-2);
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `SVW-${y}${m}${d}-${randomInt(100000, 1000000)}`;
}
