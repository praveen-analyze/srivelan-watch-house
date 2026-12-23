import { NextRequest, NextResponse } from "next/server";
import { getDb, isDatabaseConfigured } from "@/lib/db";
import { markOrderPaid, verifyWebhookSignature } from "@/lib/razorpay";

/**
 * Razorpay -> our server. Confirms orders even when the customer paid but closed the tab
 * before the browser could call /api/checkout/razorpay/verify.
 * Dashboard setup: Settings > Webhooks, URL  <site>/api/webhooks/razorpay ,
 * events  payment.captured  and  order.paid , and the same secret as RAZORPAY_WEBHOOK_SECRET.
 */
export async function POST(req: NextRequest) {
  if (!process.env.RAZORPAY_WEBHOOK_SECRET || !isDatabaseConfigured()) {
    return NextResponse.json({ error: "Webhook not configured" }, { status: 503 });
  }

  const raw = await req.text();
  if (!verifyWebhookSignature(raw, req.headers.get("x-razorpay-signature") ?? "")) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  try {
    const event = JSON.parse(raw) as {
      event?: string;
      payload?: { payment?: { entity?: { id?: string; order_id?: string; amount?: number; status?: string } } };
    };
    if (event.event !== "payment.captured" && event.event !== "order.paid") {
      return NextResponse.json({ ok: true, ignored: true });
    }

    const payment = event.payload?.payment?.entity;
    if (!payment?.id || !payment.order_id) return NextResponse.json({ ok: true, ignored: true });

    const db: any = await getDb();
    const order = await db.collection("orders").findOne({ razorpayOrderId: payment.order_id });
    if (!order) return NextResponse.json({ ok: true, ignored: true });

    await markOrderPaid(db, order, payment.id, payment.amount);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Razorpay webhook error:", err);
    // A non-2xx makes Razorpay retry later.
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 });
  }
}
