import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb, isDatabaseConfigured } from "@/lib/db";
import { getCurrentUserProfile } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";
import { transitionOrderStock } from "@/lib/inventory";

const cancelSchema = z.object({
  orderNumber: z.string().trim().min(1),
  email: z.string().trim().email().optional(),
});

/**
 * Lets a customer cancel their own order while payment has not been submitted.
 * Stock held for the order is returned. Orders already under review or paid
 * cannot be cancelled here — the store has to handle those.
 */
export async function POST(req: NextRequest) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "Database is not configured." }, { status: 503 });
  }

  const limited = rateLimit(req, "cancel-order", 10, 10 * 60 * 1000);
  if (limited) return limited;

  try {
    const parsed = cancelSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid cancel request" }, { status: 400 });
    }

    const { orderNumber, email } = parsed.data;
    const db: any = await getDb();
    const order = await db.collection("orders").findOne({ orderNumber: orderNumber.toUpperCase() });
    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    const user = await getCurrentUserProfile();
    const ownsOrder =
      (!!order.userId && !!user && order.userId === user.id) ||
      (!!order.guestEmail && !!email && order.guestEmail.toLowerCase() === email.toLowerCase());
    if (!ownsOrder) {
      return NextResponse.json({ error: "You can only cancel your own order." }, { status: 403 });
    }

    if (order.status === "CANCELLED") {
      return NextResponse.json({ ok: true, orderNumber, alreadyCancelled: true });
    }
    if (order.paymentStatus !== "PENDING") {
      return NextResponse.json(
        { error: "Payment was already submitted for this order, so it can no longer be cancelled here. Please contact the store." },
        { status: 409 }
      );
    }

    await transitionOrderStock(db, order, "RELEASED");
    const now = new Date();
    await db
      .collection("orders")
      .updateOne(
        { _id: order._id, paymentStatus: "PENDING" },
        { $set: { status: "CANCELLED", paymentStatus: "FAILED", updatedAt: now } }
      );
    await db
      .collection("payments")
      .updateOne({ orderId: order._id }, { $set: { status: "FAILED", updatedAt: now } });

    return NextResponse.json({ ok: true, orderNumber });
  } catch (err) {
    console.error("Cancel order error:", err);
    return NextResponse.json({ error: "Unable to cancel the order right now." }, { status: 500 });
  }
}
