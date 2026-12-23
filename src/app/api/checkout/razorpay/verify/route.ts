import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb, isDatabaseConfigured } from "@/lib/db";
import { getCurrentUserProfile } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";
import { markOrderPaid, verifyPaymentSignature } from "@/lib/razorpay";

const verifySchema = z.object({
  orderNumber: z.string().trim().min(1),
  email: z.string().trim().email().optional(),
  razorpay_order_id: z.string().min(1),
  razorpay_payment_id: z.string().min(1),
  razorpay_signature: z.string().min(1),
});

/**
 * Called by the browser right after Razorpay Checkout succeeds. The signature proves Razorpay
 * (not the customer) says this payment belongs to this order; only then is the order marked PAID.
 */
export async function POST(req: NextRequest) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "Database is not configured." }, { status: 503 });
  }

  const limited = rateLimit(req, "razorpay-verify", 20, 10 * 60 * 1000);
  if (limited) return limited;

  try {
    const parsed = verifySchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid payment confirmation." }, { status: 400 });
    }
    const { orderNumber, email, razorpay_order_id, razorpay_payment_id, razorpay_signature } = parsed.data;

    const db: any = await getDb();
    const order = await db.collection("orders").findOne({ orderNumber: orderNumber.toUpperCase() });
    if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });

    const user = await getCurrentUserProfile();
    const ownsOrder =
      (!!order.userId && !!user && order.userId === user.id) ||
      (!!order.guestEmail && !!email && order.guestEmail.toLowerCase() === email.toLowerCase());
    if (!ownsOrder) {
      return NextResponse.json({ error: "This order does not belong to you." }, { status: 403 });
    }

    if (order.paymentMethod !== "RAZORPAY" || order.razorpayOrderId !== razorpay_order_id) {
      return NextResponse.json({ error: "This payment does not match the order." }, { status: 400 });
    }
    if (!verifyPaymentSignature(razorpay_order_id, razorpay_payment_id, razorpay_signature)) {
      return NextResponse.json({ error: "Payment could not be verified." }, { status: 400 });
    }

    const result = await markOrderPaid(db, order, razorpay_payment_id);
    if (!result.ok) {
      return NextResponse.json(
        {
          error:
            "Your payment was received but this order had already been cancelled. Please contact the store; you will be refunded.",
        },
        { status: 409 }
      );
    }
    return NextResponse.json({ ok: true, orderNumber: order.orderNumber, paymentStatus: "PAID" });
  } catch (err) {
    console.error("Razorpay verify error:", err);
    return NextResponse.json(
      { error: "Unable to confirm the payment right now. If money was deducted, the order will be confirmed automatically." },
      { status: 500 }
    );
  }
}
