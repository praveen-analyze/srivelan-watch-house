import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { z } from "zod";
import { getDb, isDatabaseConfigured, newId } from "@/lib/db";
import { getCurrentUserProfile } from "@/lib/auth";
import { generateOrderNumber, getEffectivePrice } from "@/lib/format";

const GUEST_COOKIE = "aurelia_guest_cart";

const checkoutSchema = z.object({
  paymentMethod: z.literal("GPAY"),
  upiId: z.string().trim().optional(),
  upiRef: z.string().trim().optional(),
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

  try {
    const parsed = checkoutSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid checkout payload" },
        { status: 400 }
      );
    }

    const payload = parsed.data;
    const db = await getDb();
    const user = await getCurrentUserProfile();

    const productIds = payload.items.map((i) => i.productId);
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
        .collection<{
          _id: string;
          productId: string;
          quantity: number;
          reserved?: number;
        }>("inventories")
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
      if (im.isPrimary || !imgMap.has(im.productId)) {
        imgMap.set(im.productId, im.url);
      }
    }

    const lineItems = payload.items.map((item) => {
      const product = products.find((p) => p._id === item.productId);
      if (!product) throw new Error(`PRODUCT_NOT_FOUND:${item.productId}`);
      const inv = invMap.get(product._id);
      const available = Math.max(0, (inv?.quantity ?? 0) - (inv?.reserved ?? 0));
      if (available < item.quantity) {
        throw new Error(`OUT_OF_STOCK:${product.name}`);
      }
      const unitPrice = getEffectivePrice(product.price, product.discountPrice);
      return {
        product,
        productImage: imgMap.get(product._id) ?? null,
        quantity: item.quantity,
        unitPrice,
        totalPrice: unitPrice * item.quantity,
        inventory: inv,
      };
    });

    const subtotal = lineItems.reduce((sum, l) => sum + l.totalPrice, 0);

    let discountAmount = 0;
    let couponCode: string | null = null;
    let couponId: string | null = null;
    if (payload.couponCode) {
      const coupon = await db.collection<{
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
      }>("coupons").findOne({ code: payload.couponCode.trim().toUpperCase() });

      if (!coupon || !coupon.isActive) {
        return NextResponse.json({ error: "Coupon is invalid or inactive." }, { status: 400 });
      }
      if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) {
        return NextResponse.json({ error: "Coupon has expired." }, { status: 400 });
      }
      if (coupon.usageLimit && (coupon.usedCount ?? 0) >= coupon.usageLimit) {
        return NextResponse.json({ error: "Coupon usage limit reached." }, { status: 400 });
      }
      const minOrder = coupon.minOrderAmount ?? coupon.minOrderValue ?? 0;
      if (subtotal < minOrder) {
        return NextResponse.json(
          { error: `Minimum order value for this coupon is ₹${minOrder.toLocaleString("en-IN")}.` },
          { status: 400 }
        );
      }
      discountAmount =
        coupon.discountType === "PERCENTAGE"
          ? Math.round((subtotal * coupon.discountValue) / 100)
          : coupon.discountValue;
      if (coupon.maxDiscount) discountAmount = Math.min(discountAmount, coupon.maxDiscount);
      discountAmount = Math.max(0, Math.min(discountAmount, subtotal));
      couponCode = coupon.code;
      couponId = coupon._id;
    }

    const shippingAmount = subtotal >= 5000 ? 0 : 250;
    const totalAmount = Math.max(1, subtotal - discountAmount + shippingAmount);
    const orderNumber = generateOrderNumber();
    const orderId = newId();
    const now = new Date();

    if (payload.saveAddress && user) {
      await db.collection("addresses").insertOne({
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
        isDefault: false,
        createdAt: now,
        updatedAt: now,
      } as never);
    }

    // Reserve inventory atomically per line item
    const reservedSoFar: Array<{ productId: string; quantity: number }> = [];
    for (const line of lineItems) {
      const res = await db.collection("inventories").updateOne(
        {
          productId: line.product._id,
          $expr: {
            $gte: [{ $subtract: ["$quantity", { $ifNull: ["$reserved", 0] }] }, line.quantity],
          },
        } as never,
        { $inc: { reserved: line.quantity }, $set: { updatedAt: now } }
      );
      if (res.matchedCount === 0) {
        for (const rev of reservedSoFar) {
          await db.collection("inventories").updateOne(
            { productId: rev.productId } as never,
            { $inc: { reserved: -rev.quantity }, $set: { updatedAt: new Date() } }
          );
        }
        throw new Error(`OUT_OF_STOCK:${line.product.name}`);
      }
      reservedSoFar.push({ productId: line.product._id, quantity: line.quantity });
    }

    const orderDoc = {
      _id: orderId,
      orderNumber,
      userId: user?.id ?? null,
      guestEmail: user?.email ? null : payload.email.toLowerCase(),
      status: "CONFIRMED",
      paymentStatus: "PENDING",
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
      notes: payload.upiRef ? `GPay UTR: ${payload.upiRef}` : null,
      createdAt: now,
      updatedAt: now,
    };

    await db.collection("orders").insertOne(orderDoc as never);
    await db.collection("order_items").insertMany(
      lineItems.map((line) => ({
        _id: newId(),
        orderId,
        productId: line.product._id,
        productName: line.product.name,
        productSku: line.product.sku,
        productImage: line.productImage,
        unitPrice: line.unitPrice,
        quantity: line.quantity,
        totalPrice: line.totalPrice,
        createdAt: now,
      })) as never[]
    );

    // Finalize inventory & clear cart for the GPay order
    for (const line of lineItems) {
      await db.collection("inventories").updateOne(
        { productId: line.product._id } as never,
        { $inc: { quantity: -line.quantity, reserved: -line.quantity }, $set: { updatedAt: new Date() } }
      );
    }
    if (couponId) {
      await db.collection("coupons").updateOne(
        { _id: couponId } as never,
        { $inc: { usedCount: 1 }, $set: { updatedAt: new Date() } }
      );
    }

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

    const upiDeepLink = `upi://pay?pa=epraveen952@oksbi&pn=${encodeURIComponent("Sree Velan Watch House")}&tn=${encodeURIComponent(`Order ${orderNumber}`)}&am=${totalAmount}&cu=INR`;

    return NextResponse.json({
      ok: true,
      paymentMethod: payload.paymentMethod,
      orderId,
      orderNumber,
      totalAmount,
      upiDeepLink,
    });
  } catch (err) {
    console.error("Checkout error:", err);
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
