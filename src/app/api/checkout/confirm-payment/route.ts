import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb, isDatabaseConfigured } from "@/lib/db";
import { getCurrentUserProfile } from "@/lib/auth";

const confirmSchema = z.object({
  orderNumber: z.string().trim().min(1),
  email: z.string().trim().email().optional(),
  upiRef: z.string().trim().optional(),
});

/**
 * Customer confirms they completed the GPay/UPI payment (with an optional UTR).
 * Until this call succeeds the order remains payment-pending and no success
 * message is shown. A payment gateway callback can call the same update later.
 */
export async function POST(req: NextRequest) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Database is not configured." },
      { status: 503 }
    );
  }

  try {
    const parsed = confirmSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid payment confirmation" },
        { status: 400 }
      );
    }

    const { orderNumber, email, upiRef } = parsed.data;
    const db: any = await getDb();
    const order = await db.collection("orders").findOne({ orderNumber });
    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }
    if (order.paymentMethod !== "GPAY") {
      return NextResponse.json({ error: "Only GPay orders can be confirmed here." }, { status: 400 });
    }

    // Guest orders are protected by the email used at checkout; signed-in
    // orders by the MongoDB session that owns them.
    const user = await getCurrentUserProfile();
    const ownsOrder =
      (!!order.userId && !!user && order.userId === user.id) ||
      (!!order.guestEmail && !!email && order.guestEmail.toLowerCase() === email.toLowerCase());
    if (!ownsOrder) {
      return NextResponse.json(
        { error: "Enter the email used for this order to confirm payment." },
        { status: 403 }
      );
    }

    if (order.paymentStatus !== "PAID") {
      const now = new Date();
      await db.collection("payments").updateOne(
        { orderId: order._id },
        {
          $set: {
            status: "PAID",
            ...(upiRef ? { upiRef } : {}),
            updatedAt: now,
          },
          $setOnInsert: { method: "GPAY", currency: "INR", amount: order.totalAmount },
        },
        { upsert: true }
      );
      await db.collection("orders").updateOne(
        { _id: order._id },
        {
          $set: {
            paymentStatus: "PAID",
            status: "CONFIRMED",
            notes: upiRef ? `GPay UTR: ${upiRef}` : order.notes ?? null,
            updatedAt: now,
          },
        }
      );
    }

    return NextResponse.json({
      ok: true,
      orderNumber,
      paymentMethod: "GPAY",
      paymentStatus: "PAID",
      orderStatus: "CONFIRMED",
    });
  } catch (err) {
    console.error("Payment confirmation error:", err);
    return NextResponse.json(
      { error: "Unable to confirm payment right now. Please try again." },
      { status: 500 }
    );
  }
}
