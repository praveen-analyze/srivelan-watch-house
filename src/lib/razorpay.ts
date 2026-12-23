import { createHmac, timingSafeEqual } from "crypto";
import type { Db } from "mongodb";
import { transitionOrderStock } from "@/lib/inventory";

/**
 * Razorpay Standard Checkout, server side.
 *
 * Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to switch checkout from manual UPI/UTR to Razorpay.
 * Optionally set RAZORPAY_WEBHOOK_SECRET so orders are also confirmed when the customer pays
 * but closes the tab before returning to the site.
 */

const API = "https://api.razorpay.com/v1";

export function isRazorpayConfigured(): boolean {
  return Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
}

export function razorpayKeyId(): string {
  return process.env.RAZORPAY_KEY_ID || "";
}

function basicAuth(): string {
  const id = process.env.RAZORPAY_KEY_ID || "";
  const secret = process.env.RAZORPAY_KEY_SECRET || "";
  return "Basic " + Buffer.from(`${id}:${secret}`).toString("base64");
}

export interface RazorpayOrder {
  id: string;
  amount: number;
  currency: string;
}

/** Creates the Razorpay order the customer will pay. `amountRupees` is converted to paise. */
export async function createRazorpayOrder(amountRupees: number, receipt: string): Promise<RazorpayOrder> {
  const res = await fetch(`${API}/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: basicAuth() },
    body: JSON.stringify({
      amount: Math.round(amountRupees * 100),
      currency: "INR",
      receipt: receipt.slice(0, 40),
      payment_capture: 1,
    }),
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(`RAZORPAY_ORDER_FAILED:${res.status}:${detail.slice(0, 200)}`);
  }
  const data = (await res.json()) as RazorpayOrder;
  return { id: data.id, amount: data.amount, currency: data.currency };
}

function safeEqualHex(a: string, b: string): boolean {
  const ba = Buffer.from(a, "utf8");
  const bb = Buffer.from(b, "utf8");
  return ba.length === bb.length && timingSafeEqual(ba, bb);
}

/** Signature Razorpay Checkout returns to the browser: HMAC_SHA256(order_id|payment_id, key_secret). */
export function verifyPaymentSignature(orderId: string, paymentId: string, signature: string): boolean {
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret || !orderId || !paymentId || !signature) return false;
  const expected = createHmac("sha256", secret).update(`${orderId}|${paymentId}`).digest("hex");
  return safeEqualHex(expected, signature);
}

/** Webhook signature: HMAC_SHA256(raw body, webhook secret). */
export function verifyWebhookSignature(rawBody: string, signature: string): boolean {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret || !signature) return false;
  const expected = createHmac("sha256", secret).update(rawBody).digest("hex");
  return safeEqualHex(expected, signature);
}

export type MarkPaidResult =
  | { ok: true; alreadyPaid: boolean }
  | { ok: false; reason: "CANCELLED" | "AMOUNT_MISMATCH" };

/**
 * Marks an order PAID exactly once, no matter how many times it is called
 * (browser confirmation and webhook can both arrive). Stock is deducted and the order confirmed.
 * An order that was already cancelled is never revived; it is flagged so the store can refund it.
 */
export async function markOrderPaid(
  db: Db,
  order: { _id: string; status?: string; paymentStatus?: string; stockState?: "RESERVED" | "DEDUCTED" | "RELEASED"; totalAmount?: number },
  razorpayPaymentId: string,
  paidAmountPaise?: number
): Promise<MarkPaidResult> {
  if (order.paymentStatus === "PAID") return { ok: true, alreadyPaid: true };

  const now = new Date();

  if (typeof paidAmountPaise === "number" && order.totalAmount !== undefined) {
    if (paidAmountPaise !== Math.round(order.totalAmount * 100)) {
      await db.collection("orders").updateOne(
        { _id: order._id } as never,
        { $set: { notes: `Razorpay payment ${razorpayPaymentId} amount mismatch; check manually`, updatedAt: now } }
      );
      return { ok: false, reason: "AMOUNT_MISMATCH" };
    }
  }

  if (order.status === "CANCELLED" || order.stockState === "RELEASED") {
    await db.collection("orders").updateOne(
      { _id: order._id } as never,
      { $set: { notes: `PAID AFTER CANCEL: Razorpay payment ${razorpayPaymentId}. Refund this customer.`, updatedAt: now } }
    );
    await db.collection("payments").updateOne(
      { orderId: order._id } as never,
      { $set: { razorpayPaymentId, updatedAt: now } }
    );
    return { ok: false, reason: "CANCELLED" };
  }

  // Compare-and-set so two simultaneous confirmations cannot both apply.
  const flipped = await db.collection("orders").updateOne(
    { _id: order._id, paymentStatus: { $ne: "PAID" } } as never,
    {
      $set: {
        paymentStatus: "PAID",
        status: order.status === "PENDING" || !order.status ? "CONFIRMED" : order.status,
        notes: `Paid via Razorpay (${razorpayPaymentId})`,
        updatedAt: now,
      },
    }
  );
  if (flipped.modifiedCount === 0) return { ok: true, alreadyPaid: true };

  await transitionOrderStock(db, order, "DEDUCTED");
  await db.collection("payments").updateOne(
    { orderId: order._id } as never,
    { $set: { status: "PAID", razorpayPaymentId, paidAt: now, updatedAt: now } }
  );
  return { ok: true, alreadyPaid: false };
}
