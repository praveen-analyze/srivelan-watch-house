import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { z } from "zod";
import { getDb, isDatabaseConfigured, newId } from "@/lib/db";
import { getCurrentUserProfile } from "@/lib/auth";
import { getEffectivePrice } from "@/lib/format";
import { generateOrderNumber } from "@/lib/order-number";
import { expireStaleOrders } from "@/lib/inventory";
import { rateLimit } from "@/lib/rate-limit";
import { shippingFor } from "@/lib/shipping";
import { addressKey } from "@/lib/addresses";
import { buildUpiLinks, getMerchantName, getMerchantUpiId } from "@/lib/upi";
import { sendAdminPaymentEmail, sendOrderCreatedEmail, sendOrderPlacedEmail } from "@/lib/email";

const GUEST_COOKIE = "aurelia_guest_cart";

const checkoutSchema = z.object({
  paymentMethod: z.enum(["UPI", "GPAY"]).default("UPI"),
  upiId: z.string().trim().optional(),
  upiRef: z
    .string()
    .trim()
    .regex(/^\d{12}$/, "UTR must be the 12-digit UPI reference number")
    .optional()
    .or(z.literal("")),
  couponCode: z.string().trim().optional(),
  email: z.string().trim().email("Valid email is required"),
  shippingAddress: z.object({
    fullName: z.string().trim().min(2),
    phone: z.string().trim().min(8),
    addressLine1: z.string().trim().min(4),
    addressLine2: z.string().trim().optional(),
    city: z.string().trim().min(2),
    state: z.string().trim().min(2),
    postalCode: z.string().trim().regex(/^\d{6}$/, "Valid 6-digit PIN code required"),
    country: z.string().trim().default("India"),
  }),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        quantity: z.number().int().min(1).max(20),
        colorName: z.string().trim().max(60).nullable().optional(),
        colorHex: z.string().trim().max(20).nullable().optional(),
      })
    )
    .min(1, "Bag is empty"),
  saveAddress: z.boolean().optional(),
});

export async function POST(req: NextRequest) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Database is not configured. Configure MONGODB_URI to enable checkout." },
      { status: 503 }
    );
  }

  const limited = rateLimit(req, "checkout", 10, 10 * 60 * 1000);
  if (limited) return limited;

  // Things we must undo if anything fails after they were applied.
  const reservedSoFar: Array<{ productId: string; quantity: number }> = [];
  let couponIdUsed: string | null = null;
  let orderId: string | null = null;
  const db = isDatabaseConfigured() ? await getDb().catch(() => null) : null;

  const rollback = async () => {
    if (!db) return;
    const at = new Date();
    for (const rev of reservedSoFar) {
      await db
        .collection("inventories")
        .updateOne({ productId: rev.productId } as never, {
          $inc: { reserved: -rev.quantity },
          $set: { updatedAt: at },
        })
        .catch(() => undefined);
    }
    if (couponIdUsed) {
      await db
        .collection("coupons")
        .updateOne({ _id: couponIdUsed } as never, { $inc: { usedCount: -1 } })
        .catch(() => undefined);
    }
    if (orderId) {
      await db.collection("order_items").deleteMany({ orderId } as never).catch(() => undefined);
      await db.collection("payments").deleteMany({ orderId } as never).catch(() => undefined);
      await db.collection("orders").deleteOne({ _id: orderId } as never).catch(() => undefined);
    }
  };

  try {
    if (!db) throw new Error("DB_UNAVAILABLE");

    const user = await getCurrentUserProfile();
    if (!user) {
      return NextResponse.json(
        { error: "Please sign in to place an order.", code: "AUTH_REQUIRED" },
        { status: 401 }
      );
    }

    const parsed = checkoutSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid checkout payload" },
        { status: 400 }
      );
    }

    const payload = parsed.data;

    // Give back stock held by abandoned, unpaid orders before checking availability.
    await expireStaleOrders(db).catch((e) => console.error("Expire stale orders failed:", e));

    // Merge duplicate product + colour lines, and track combined stock per productId.
    const merged = new Map<string, { productId: string; quantity: number; colorName: string | null; colorHex: string | null }>();
    for (const i of payload.items) {
      const cName = i.colorName?.trim() || null;
      const key = `${i.productId}::${cName ?? ""}`;
      const existing = merged.get(key);
      if (existing) {
        existing.quantity += i.quantity;
      } else {
        merged.set(key, {
          productId: i.productId,
          quantity: i.quantity,
          colorName: cName,
          colorHex: i.colorHex?.trim() || null,
        });
      }
    }
    const items = [...merged.values()];
    const productIds = [...new Set(items.map((i) => i.productId))];

    const [products, inventories, images] = await Promise.all([
      db
        .collection<{
          _id: string;
          name: string;
          sku: string;
          price: number;
          discountPrice?: number | null;
          isActive: boolean;
        }>("products")
        .find({ _id: { $in: productIds }, isActive: true })
        .toArray(),
      db
        .collection<{ _id: string; productId: string; quantity: number; reserved?: number }>("inventories")
        .find({ productId: { $in: productIds } })
        .toArray(),
      db
        .collection<{ productId: string; url: string; isPrimary?: boolean }>("product_images")
        .find({ productId: { $in: productIds } })
        .toArray(),
    ]);

    const invMap = new Map(inventories.map((i) => [i.productId, i]));
    const imgMap = new Map<string, string>();
    for (const im of images) {
      if (im.isPrimary || !imgMap.has(im.productId)) imgMap.set(im.productId, im.url);
    }

    // Check combined stock across colour variants of the same watch
    const qtyByProduct = new Map<string, number>();
    for (const item of items) {
      qtyByProduct.set(item.productId, (qtyByProduct.get(item.productId) ?? 0) + item.quantity);
    }

    const lineItems = items.map((item) => {
      const product = products.find((p) => p._id === item.productId);
      if (!product) throw new Error(`PRODUCT_NOT_FOUND:${item.productId}`);
      const inv = invMap.get(product._id);
      const available = Math.max(0, (inv?.quantity ?? 0) - (inv?.reserved ?? 0));
      if (available < (qtyByProduct.get(product._id) ?? item.quantity)) {
        throw new Error(`OUT_OF_STOCK:${product.name}`);
      }
      const unitPrice = getEffectivePrice(product.price, product.discountPrice);
      return {
        product,
        productImage: imgMap.get(product._id) ?? null,
        quantity: item.quantity,
        colorName: item.colorName,
        colorHex: item.colorHex,
        unitPrice,
        totalPrice: unitPrice * item.quantity,
      };
    });

    const subtotal = lineItems.reduce((sum, l) => sum + l.totalPrice, 0);

    let discountAmount = 0;
    let couponCode: string | null = null;
    if (payload.couponCode) {
      const coupon = await db
        .collection<{
          _id: string;
          code: string;
          discountType: "PERCENTAGE" | "FIXED";
          discountValue: number;
          minOrderAmount?: number;
          minOrderValue?: number;
          maxDiscount?: number | null;
          usageLimit?: number | null;
          usedCount?: number;
          expiresAt?: Date | string | null;
          isActive: boolean;
        }>("coupons")
        .findOne({ code: payload.couponCode.trim().toUpperCase() });

      if (!coupon || !coupon.isActive) {
        return NextResponse.json({ error: "Coupon is invalid or inactive." }, { status: 400 });
      }
      if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) {
        return NextResponse.json({ error: "Coupon has expired." }, { status: 400 });
      }
      const minOrder = coupon.minOrderAmount ?? coupon.minOrderValue ?? 0;
      if (subtotal < minOrder) {
        return NextResponse.json(
          { error: `Minimum order value for this coupon is ₹${minOrder.toLocaleString("en-IN")}.` },
          { status: 400 }
        );
      }

      // Atomic redemption: the usage-limit check and the increment are one operation,
      // so two simultaneous orders cannot both take the last redemption.
      const claimed = await db.collection("coupons").updateOne(
        {
          _id: coupon._id,
          isActive: true,
          $expr: {
            $or: [
              { $not: ["$usageLimit"] },
              { $lt: [{ $ifNull: ["$usedCount", 0] }, "$usageLimit"] },
            ],
          },
        } as never,
        { $inc: { usedCount: 1 }, $set: { updatedAt: new Date() } }
      );
      if (claimed.modifiedCount === 0) {
        return NextResponse.json({ error: "Coupon usage limit reached." }, { status: 400 });
      }
      couponIdUsed = coupon._id;

      discountAmount =
        coupon.discountType === "PERCENTAGE"
          ? Math.round((subtotal * coupon.discountValue) / 100)
          : coupon.discountValue;
      if (coupon.maxDiscount) discountAmount = Math.min(discountAmount, coupon.maxDiscount);
      discountAmount = Math.max(0, Math.min(discountAmount, subtotal));
      couponCode = coupon.code;
    }

    const shippingAmount = shippingFor(subtotal);
    const totalAmount = Math.max(1, subtotal - discountAmount + shippingAmount);
    const orderNumber = generateOrderNumber();
    orderId = newId();
    const now = new Date();

    // Reserve stock atomically per product (combined across colours).
    for (const [productId, totalQty] of qtyByProduct.entries()) {
      const product = products.find((p) => p._id === productId);
      const res = await db.collection("inventories").updateOne(
        {
          productId,
          $expr: {
            $gte: [{ $subtract: ["$quantity", { $ifNull: ["$reserved", 0] }] }, totalQty],
          },
        } as never,
        { $inc: { reserved: totalQty }, $set: { updatedAt: now } }
      );
      if (res.matchedCount === 0) throw new Error(`OUT_OF_STOCK:${product?.name ?? productId}`);
      reservedSoFar.push({ productId, quantity: totalQty });
    }

    const hasUtr = Boolean(payload.upiRef);
    await db.collection("orders").insertOne({
      _id: orderId,
      orderNumber,
      userId: user.id,
      guestEmail: null,
      contactEmail: payload.email.toLowerCase(),
      status: "PENDING",
      paymentStatus: "PENDING",
      stockState: "RESERVED",
      paymentMethod: payload.paymentMethod,
      currency: "INR",
      subtotal,
      discountAmount,
      shippingAmount,
      totalAmount,
      couponCode,
      shippingAddress: payload.shippingAddress,
      trackingNumber: null,
      trackingCourier: null,
      notes: hasUtr ? `UPI UTR (customer supplied, unverified): ${payload.upiRef}` : null,
      createdAt: now,
      updatedAt: now,
    } as never);

    await db.collection("order_items").insertMany(
      lineItems.map((line) => ({
        _id: newId(),
        orderId,
        productId: line.product._id,
        productName: line.product.name,
        productSku: line.product.sku,
        productImage: line.productImage,
        colorName: line.colorName ?? null,
        colorHex: line.colorHex ?? null,
        unitPrice: line.unitPrice,
        quantity: line.quantity,
        totalPrice: line.totalPrice,
        createdAt: now,
      })) as never[]
    );

    await db.collection("payments").insertOne({
      _id: newId(),
      orderId,
      method: payload.paymentMethod,
      upiId: payload.upiId || null,
      upiRef: payload.upiRef || null,
      amount: totalAmount,
      currency: "INR",
      status: "PENDING",
      createdAt: now,
      updatedAt: now,
    } as never);

    // From here on the order exists; failures below must not undo it.
    reservedSoFar.length = 0;
    couponIdUsed = null;
    const createdOrderId = orderId;
    orderId = null;

    try {
      if (payload.saveAddress && user) {
        const savedAlready: any[] = await db.collection("addresses").find({ userId: user.id }).toArray();
        const thisKey = addressKey(payload.shippingAddress);
        const alreadySaved = savedAlready.some((a) => addressKey(a) === thisKey);
        if (!alreadySaved) await db.collection("addresses").insertOne({
          _id: newId(),
          userId: user.id,
          fullName: payload.shippingAddress.fullName,
          phone: payload.shippingAddress.phone,
          addressLine1: payload.shippingAddress.addressLine1,
          addressLine2: payload.shippingAddress.addressLine2 || null,
          city: payload.shippingAddress.city,
          state: payload.shippingAddress.state,
          postalCode: payload.shippingAddress.postalCode,
          country: payload.shippingAddress.country || "India",
          isDefault: savedAlready.length === 0,
          createdAt: now,
          updatedAt: now,
        } as never);
      }

      const cookieStore = await cookies();
      const guestToken = cookieStore.get(GUEST_COOKIE)?.value;
      if (user) {
        const cart = await db.collection<{ _id: string }>("carts").findOne({ userId: user.id });
        if (cart) {
          await db.collection("cart_items").deleteMany({ cartId: cart._id });
          await db.collection<{ _id: string }>("carts").updateOne({ _id: cart._id }, { $set: { updatedAt: new Date() } });
        }
      } else if (guestToken) {
        const cart = await db.collection<{ _id: string }>("carts").findOne({ guestToken });
        if (cart) {
          await db.collection("cart_items").deleteMany({ cartId: cart._id });
          await db.collection<{ _id: string }>("carts").deleteOne({ _id: cart._id });
        }
        cookieStore.delete(GUEST_COOKIE);
      }
    } catch (postErr) {
      console.error("Post-order cleanup failed (order was created):", postErr);
    }

    const merchantUpiId = getMerchantUpiId();
    const merchantName = getMerchantName();
    const upiLinks = buildUpiLinks({
      upiId: merchantUpiId,
      merchantName,
      orderNumber,
      amount: totalAmount,
    });

    let emailSent = false;
    try {
      const recipientEmail = (payload.email || user.email || "").trim().toLowerCase();
      const customerName =
        payload.shippingAddress.fullName || user.fullName || "Valued Customer";
      const emailPayload = {
        to: recipientEmail,
        orderNumber,
        orderDate: now,
        customerName,
        totalAmount,
        subtotal,
        discountAmount,
        shippingAmount,
        couponCode,
        paymentMethod: payload.paymentMethod,
        merchantUpiId,
        upiRef: payload.upiRef || null,
        items: lineItems.map((line) => ({
          productName: line.product.name,
          colorName: line.colorName ?? null,
          quantity: line.quantity,
          unitPrice: line.unitPrice,
          totalPrice: line.totalPrice,
        })),
        shippingAddress: payload.shippingAddress,
      };
      const sendResult = hasUtr
        ? await sendOrderPlacedEmail(emailPayload)
        : await sendOrderCreatedEmail(emailPayload);

      if (sendResult.ok) {
        emailSent = true;
        await db.collection("orders").updateOne(
          { _id: createdOrderId } as never,
          {
            $set: hasUtr
              ? { orderCreatedEmailSentAt: now, orderPlacedEmailSentAt: now }
              : { orderCreatedEmailSentAt: now },
          }
        );
      } else {
        console.error("Order placed email failed:", sendResult.error);
      }

      if (hasUtr) {
        const adminResult = await sendAdminPaymentEmail(emailPayload);
        if (!adminResult.ok) console.error("Admin payment email failed:", adminResult.error);
      }
    } catch (emailErr) {
      console.error("Order placed email error (order was created):", emailErr);
    }

    return NextResponse.json({
      ok: true,
      paymentMethod: payload.paymentMethod,
      orderId: createdOrderId,
      orderNumber,
      totalAmount,
      emailSent,
      upiDeepLink: upiLinks.upi,
      upiLinks,
      merchantUpiId,
      merchantName,
    });
  } catch (err) {
    console.error("Checkout error:", err);
    await rollback();
    const message = err instanceof Error ? err.message : "Checkout failed";
    if (message.startsWith("OUT_OF_STOCK:")) {
      return NextResponse.json(
        { error: `${message.replace("OUT_OF_STOCK:", "")} is out of stock for the requested quantity.` },
        { status: 400 }
      );
    }
    if (message.startsWith("PRODUCT_NOT_FOUND:")) {
      return NextResponse.json({ error: "One or more products are unavailable." }, { status: 404 });
    }
    return NextResponse.json({ error: "Unable to create order. Please try again." }, { status: 500 });
  }
}
