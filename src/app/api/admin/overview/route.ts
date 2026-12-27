import { NextResponse } from "next/server";
import { requireAdminUser } from "@/lib/auth";
import { getDb, isDatabaseConfigured } from "@/lib/db";

export async function GET() {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }

  try {
    await requireAdminUser();
  } catch (err) {
    const code = err instanceof Error && err.message === "FORBIDDEN" ? 403 : 401;
    return NextResponse.json({ error: "Admin authorization required" }, { status: code });
  }

  try {
    const db: any = await getDb();
    const [
      products,
      brands,
      categories,
      orders,
      customers,
      coupons,
      banners,
      blogs,
      stores,
      enquiries,
      reviews,
      subscribers,
    ] = await Promise.all([
      db.collection("products").find({}).sort({ createdAt: -1 }).toArray(),
      db.collection("brands").find({}).sort({ sortOrder: 1 }).toArray(),
      db.collection("categories").find({}).sort({ sortOrder: 1 }).toArray(),
      db.collection("orders").find({}).sort({ createdAt: -1 }).limit(200).toArray(),
      db.collection("profiles").find({}, { projection: { passwordHash: 0 } }).sort({ createdAt: -1 }).limit(200).toArray(),
      db.collection("coupons").find({}).sort({ createdAt: -1 }).toArray(),
      db.collection("banners").find({}).sort({ sortOrder: 1 }).toArray(),
      db.collection("blog_posts").find({}).sort({ publishedAt: -1 }).toArray(),
      db.collection("store_locations").find({}).sort({ createdAt: -1 }).toArray(),
      db.collection("service_enquiries").find({}).sort({ createdAt: -1 }).limit(100).toArray(),
      db.collection("reviews").find({}).sort({ createdAt: -1 }).limit(100).toArray(),
      db.collection("newsletter_subscribers").find({}).sort({ createdAt: -1 }).limit(200).toArray(),
    ]);

    const productIds = (products as any[]).map((p) => p._id);
    const brandIds = [...new Set((products as any[]).map((p) => p.brandId))];
    const catIds = [...new Set((products as any[]).map((p) => p.categoryId))];
    const [pBrands, pCats, images, specs, inventories] = await Promise.all([
      brandIds.length ? db.collection("brands").find({ _id: { $in: brandIds } }).toArray() : [],
      catIds.length ? db.collection("categories").find({ _id: { $in: catIds } }).toArray() : [],
      productIds.length ? db.collection("product_images").find({ productId: { $in: productIds } }).toArray() : [],
      productIds.length ? db.collection("specifications").find({ productId: { $in: productIds } }).toArray() : [],
      productIds.length ? db.collection("inventories").find({ productId: { $in: productIds } }).toArray() : [],
    ]);
    const bMap = new Map((pBrands as any[]).map((b) => [b._id, b]));
    const cMap = new Map((pCats as any[]).map((c) => [c._id, c]));
    const imgMap = new Map<string, any[]>();
    for (const i of images as any[]) {
      const a = imgMap.get(i.productId) ?? [];
      a.push({ ...i, id: i._id });
      imgMap.set(i.productId, a);
    }
    const specMap = new Map((specs as any[]).map((s) => [s.productId, { ...s, id: s._id }]));
    const invMap = new Map((inventories as any[]).map((i) => [i.productId, { ...i, id: i._id }]));

    const orderIds = (orders as any[]).map((o) => o._id);
    const customerIds = (customers as any[]).map((u) => u._id);
    const [orderItems, orderPayments, orderUsers, allAddresses, allWishlists, allCartItems] = await Promise.all([
      orderIds.length ? db.collection("order_items").find({ orderId: { $in: orderIds } }).toArray() : [],
      orderIds.length ? db.collection("payments").find({ orderId: { $in: orderIds } }).toArray() : [],
      db.collection("profiles").find({ _id: { $in: [...new Set((orders as any[]).map((o) => o.userId).filter(Boolean))] } as any }).project({ _id: 1, email: 1, fullName: 1, phone: 1 }).toArray(),
      customerIds.length ? db.collection("addresses").find({ userId: { $in: customerIds } }).sort({ isDefault: -1, createdAt: -1 }).toArray() : [],
      customerIds.length ? db.collection("wishlists").find({ userId: { $in: customerIds } }).project({ userId: 1, productId: 1 }).toArray() : [],
      customerIds.length ? db.collection("cart_items").find({ userId: { $in: customerIds } }).project({ userId: 1, quantity: 1 }).toArray() : [],
    ]);
    const itemsBy = new Map<string, any[]>();
    for (const it of orderItems as any[]) {
      const a = itemsBy.get(it.orderId) ?? [];
      a.push({ ...it, id: it._id });
      itemsBy.set(it.orderId, a);
    }
    const paymentByOrder = new Map((orderPayments as any[]).map((p) => [p.orderId, p]));
    const userMap = new Map((orderUsers as any[]).map((u) => [u._id, u]));

    const addressesByUser = new Map<string, any[]>();
    for (const addr of allAddresses as any[]) {
      const a = addressesByUser.get(addr.userId) ?? [];
      a.push({ ...addr, id: addr._id });
      addressesByUser.set(addr.userId, a);
    }

    const wishlistCountsByUser = new Map<string, number>();
    for (const w of allWishlists as any[]) {
      wishlistCountsByUser.set(w.userId, (wishlistCountsByUser.get(w.userId) ?? 0) + 1);
    }

    const cartCountsByUser = new Map<string, number>();
    for (const c of allCartItems as any[]) {
      cartCountsByUser.set(c.userId, (cartCountsByUser.get(c.userId) ?? 0) + (Number(c.quantity) || 1));
    }

    const reviewCountsByUser = new Map<string, number>();
    for (const r of reviews as any[]) {
      if (r.userId) {
        reviewCountsByUser.set(r.userId, (reviewCountsByUser.get(r.userId) ?? 0) + 1);
      }
    }

    const enquiryCountsByEmail = new Map<string, number>();
    for (const eq of enquiries as any[]) {
      if (eq.email) {
        const key = String(eq.email).toLowerCase();
        enquiryCountsByEmail.set(key, (enquiryCountsByEmail.get(key) ?? 0) + 1);
      }
    }

    const ordersByUser = new Map<string, any[]>();
    for (const o of orders as any[]) {
      if (o.userId) {
        const a = ordersByUser.get(o.userId) ?? [];
        a.push(o);
        ordersByUser.set(o.userId, a);
      }
    }

    const reviewProductIds = [...new Set((reviews as any[]).map((r) => r.productId))];
    const reviewProducts: any[] = reviewProductIds.length
      ? await db.collection("products").find({ _id: { $in: reviewProductIds } }).project({ _id: 1, name: 1, slug: 1 }).toArray()
      : [];
    const rpMap = new Map((reviewProducts as any[]).map((p) => [p._id, p]));

    const hydratedProducts = (products as any[]).map((p) => ({
      ...p,
      id: p._id,
      colorVariants: Array.isArray(p.colorVariants) ? p.colorVariants : [],
      brand: bMap.get(p.brandId) ? { ...bMap.get(p.brandId), id: p.brandId } : { id: p.brandId, name: "Unknown" },
      category: cMap.get(p.categoryId) ? { ...cMap.get(p.categoryId), id: p.categoryId } : { id: p.categoryId, name: "Watches" },
      images: (imgMap.get(p._id) ?? []).sort((a, b) => Number(b.isPrimary) - Number(a.isPrimary)),
      specification: specMap.get(p._id) ?? null,
      inventory: invMap.get(p._id) ?? { quantity: 0, lowStockThreshold: 3 },
    }));

    const hydratedOrders = (orders as any[]).map((o) => {
      const pay = paymentByOrder.get(o._id);
      const usr = o.userId ? userMap.get(o.userId) : null;
      return {
        ...o,
        id: o._id,
        totalAmount: o.totalAmount ?? o.total ?? 0,
        subtotal: o.subtotal ?? 0,
        discountAmount: o.discountAmount ?? 0,
        shippingAmount: o.shippingAmount ?? 0,
        couponCode: o.couponCode ?? null,
        shippingAddress: o.shippingAddress ?? null,
        notes: o.notes ?? null,
        confirmationEmailSentAt: o.confirmationEmailSentAt ?? null,
        trackingCourier: o.trackingCourier ?? null,
        payment: pay
          ? {
              method: pay.method ?? o.paymentMethod,
              status: pay.status ?? o.paymentStatus,
              upiId: pay.upiId ?? null,
              upiRef: pay.upiRef ?? null,
              amount: pay.amount ?? o.totalAmount ?? o.total ?? 0,
            }
          : null,
        items: itemsBy.get(o._id) ?? [],
        user: usr
          ? { id: usr._id, email: usr.email, fullName: usr.fullName ?? null, phone: usr.phone ?? null }
          : null,
      };
    });

    const hydratedCustomers = (customers as any[]).map((u) => {
      const userOrders = ordersByUser.get(u._id) ?? [];
      const userAddresses = addressesByUser.get(u._id) ?? [];
      const emailKey = String(u.email || "").toLowerCase();
      const nonCancelled = userOrders.filter((o) => o.status !== "CANCELLED");
      const totalSpent = nonCancelled.reduce((sum, o) => sum + (o.totalAmount ?? o.total ?? 0), 0);
      const fallbackPhone =
        u.phone ||
        userAddresses.find((a) => a.phone)?.phone ||
        userOrders.find((o) => o.shippingAddress?.phone)?.shippingAddress?.phone ||
        null;

      return {
        id: u._id,
        email: u.email,
        fullName: u.fullName ?? null,
        phone: fallbackPhone,
        accountPhone: u.phone ?? null,
        avatarUrl: u.avatarUrl ?? null,
        role: u.role ?? "CUSTOMER",
        createdAt: u.createdAt,
        updatedAt: u.updatedAt ?? u.createdAt,
        totalSpent,
        lastOrderAt: userOrders[0]?.createdAt ?? null,
        addresses: userAddresses,
        orders: userOrders.map((o) => ({
          id: o._id,
          orderNumber: o.orderNumber,
          status: o.status,
          paymentStatus: o.paymentStatus,
          paymentMethod: o.paymentMethod,
          totalAmount: o.totalAmount ?? o.total ?? 0,
          createdAt: o.createdAt,
          shippingAddress: o.shippingAddress ?? null,
          items: itemsBy.get(o._id) ?? [],
        })),
        _count: {
          orders: userOrders.length,
          addresses: userAddresses.length,
          wishlist: wishlistCountsByUser.get(u._id) ?? 0,
          reviews: reviewCountsByUser.get(u._id) ?? 0,
          enquiries: enquiryCountsByEmail.get(emailKey) ?? 0,
          cartItems: cartCountsByUser.get(u._id) ?? 0,
        },
      };
    });

    const hydratedReviews = (reviews as any[]).map((r) => ({
      ...r,
      id: r._id,
      product: rpMap.get(r.productId)
        ? { name: rpMap.get(r.productId).name, slug: rpMap.get(r.productId).slug }
        : { name: "Watch", slug: "" },
    }));

    const totalRevenue = hydratedOrders
      .filter((o) => o.status !== "CANCELLED")
      .reduce((sum, o) => sum + (o.totalAmount ?? 0), 0);

    const lowStockCount = hydratedProducts.filter(
      (p) => (p.inventory?.quantity ?? 0) <= (p.inventory?.lowStockThreshold ?? 3)
    ).length;

    return NextResponse.json({
      analytics: {
        totalRevenue,
        totalOrders: hydratedOrders.length,
        totalProducts: hydratedProducts.length,
        totalCustomers: customers.length,
        lowStockCount,
        pendingEnquiries: (enquiries as any[]).filter((e) => e.status === "NEW").length,
        pendingReviews: (reviews as any[]).filter((r) => !r.isApproved).length,
        subscribersCount: subscribers.length,
      },
      products: hydratedProducts,
      brands: (brands as any[]).map((b) => ({ ...b, id: b._id })),
      categories: (categories as any[]).map((c) => ({ ...c, id: c._id })),
      orders: hydratedOrders,
      customers: hydratedCustomers,
      coupons: (coupons as any[]).map((c) => ({
        ...c,
        id: c._id,
        minOrderAmount: c.minOrderAmount ?? c.minOrderValue ?? 0,
      })),
      banners: (banners as any[]).map((b) => ({ ...b, id: b._id })),
      blogs: (blogs as any[]).map((b) => ({ ...b, id: b._id })),
      stores: (stores as any[]).map((s) => ({ ...s, id: s._id })),
      enquiries: (enquiries as any[]).map((e) => ({ ...e, id: e._id })),
      reviews: hydratedReviews,
      subscribers: (subscribers as any[]).map((s) => ({ ...s, id: s._id })),
    });
  } catch (err) {
    console.error("Admin overview error:", err);
    return NextResponse.json({ error: "Failed to load admin data" }, { status: 500 });
  }
}
