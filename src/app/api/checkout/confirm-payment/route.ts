import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb, isDatabaseConfigured } from "@/lib/db";
import { getCurrentUserProfile } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";
import { sendAdminPaymentEmail, sendOrderPlacedEmail } from "@/lib/email";

const confirmSchema = z.object({
  orderNumber: z.string().trim().min(1),
  email: z.string().trim().email().optional(),
  upiRef: z
    .string()
    .trim()
    .regex(/^\d{12}$/, "Enter the 12-digit UTR / UPI reference shown in your UPI app payment details."),
});

/**
 * The customer reports that they paid and supplies the UTR. We cannot verify a
 * UPI payment from the browser, so this only moves the order to UNDER_REVIEW.
 * A store admin matches the UTR against the bank statement and then marks the
 * order PAID from the admin console (which is what finalises stock).
 */
export async function POST(req: NextRequest) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "Database is not configured." }, { status: 503 });
  }

  const limited = rateLimit(req, "confirm-payment", 10, 10 * 60 * 1000);
  if (limited) return limited;

  try {
    const parsed = confirmSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid payment confirmation" },
        { status: 400 }
      );
    }

    const { orderNumber, email, upiRef } = parsed.data;
    const db: any = await getDb();
    const order = await db.collection("orders").findOne({ orderNumber: orderNumber.toUpperCase() });
    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }
    if (order.paymentMethod !== "UPI" && order.paymentMethod !== "GPAY") {
      return NextResponse.json({ error: "Only UPI orders can be confirmed here." }, { status: 400 });
    }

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

    if (order.paymentStatus === "PAID") {
      return NextResponse.json({ ok: true, orderNumber, paymentStatus: "PAID", orderStatus: order.status });
    }
    if (order.status === "CANCELLED" || order.paymentStatus === "FAILED") {
      return NextResponse.json(
        { error: "This order was cancelled because payment was not received in time. Please place a new order." },
        { status: 409 }
      );
    }

    // A UTR is unique to one bank transaction; reject reuse across orders.
    const reused = await db.collection("payments").findOne({ upiRef, orderId: { $ne: order._id } });
    if (reused) {
      return NextResponse.json(
        { error: "This UTR has already been used for another order." },
        { status: 409 }
      );
    }

    const now = new Date();
    const paymentMethod = order.paymentMethod === "GPAY" ? "GPAY" : "UPI";
    await db.collection("payments").updateOne(
      { orderId: order._id },
      {
        $set: { status: "UNDER_REVIEW", upiRef, updatedAt: now },
        $setOnInsert: { method: paymentMethod, currency: "INR", amount: order.totalAmount },
      },
      { upsert: true }
    );
    await db.collection("orders").updateOne(
      { _id: order._id },
      {
        $set: {
          paymentStatus: "UNDER_REVIEW",
          notes: `UPI UTR (customer supplied, awaiting verification): ${upiRef}`,
          updatedAt: now,
        },
      }
    );

    let emailSent = Boolean(order.orderPlacedEmailSentAt);
    const notifyAdmin = order.adminNotifiedUtr !== upiRef;
    if (!order.orderPlacedEmailSentAt || notifyAdmin) {
      try {
        const [orderItems, profileDoc] = await Promise.all([
          db.collection("order_items").find({ orderId: order._id }).toArray() as Promise<any[]>,
          order.userId
            ? (db.collection("profiles").findOne({ _id: order.userId }) as Promise<any>)
            : Promise.resolve(null),
        ]);
        // The address typed at checkout wins over the account's login email.
        const recipientEmail = (order.contactEmail || order.guestEmail || profileDoc?.email || email || "").trim();
        const customerName =
          order.shippingAddress?.fullName || profileDoc?.fullName || "Valued Customer";

        const emailPayload = {
          to: recipientEmail,
          orderNumber,
          orderDate: order.createdAt ?? now,
          customerName,
          totalAmount: order.totalAmount ?? order.total ?? 0,
          subtotal: order.subtotal,
          discountAmount: order.discountAmount,
          shippingAmount: order.shippingAmount,
          couponCode: order.couponCode ?? null,
          paymentMethod,
          upiRef,
          items: orderItems.map((it) => ({
            productName: it.productName,
            colorName: it.colorName ?? null,
            quantity: it.quantity ?? 1,
            unitPrice: it.unitPrice,
            totalPrice: it.totalPrice,
          })),
          shippingAddress: order.shippingAddress ?? null,
        };

        if (!order.orderPlacedEmailSentAt) {
          const sendResult = await sendOrderPlacedEmail(emailPayload);
          if (sendResult.ok) {
            emailSent = true;
            await db
              .collection("orders")
              .updateOne({ _id: order._id }, { $set: { orderPlacedEmailSentAt: now } });
          } else {
            console.error("Order placed email failed:", sendResult.error);
          }
        }

        if (notifyAdmin) {
          const adminResult = await sendAdminPaymentEmail(emailPayload);
          if (adminResult.ok) {
            await db
              .collection("orders")
              .updateOne({ _id: order._id }, { $set: { adminNotifiedUtr: upiRef } });
          } else {
            console.error("Admin payment email failed:", adminResult.error);
          }
        }
      } catch (emailErr) {
        console.error("Order placed email lookup/send error:", emailErr);
      }
    }

    return NextResponse.json({
      ok: true,
      orderNumber,
      paymentMethod,
      paymentStatus: "UNDER_REVIEW",
      orderStatus: order.status,
      emailSent,
    });
  } catch (err) {
    console.error("Payment confirmation error:", err);
    return NextResponse.json(
      { error: "Unable to confirm payment right now. Please try again." },
      { status: 500 }
    );
  }
}
