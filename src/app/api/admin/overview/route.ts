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
      db.collection("orders").find({}).sort({ createdAt: -1 }).limit(100).toArray(),
      db.collection("profiles").find({}).sort({ createdAt: -1 }).limit(200).toArray(),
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
    const [orderItems, orderUsers] = await Promise.all([
      orderIds.length ? db.collection("order_items").find({ orderId: { $in: orderIds } }).toArray() : [],
      db.collection("profiles").find({ _id: { $in: [...new Set((orders as any[]).map((o) => o.userId).filter(Boolean))] } as any }).project({ _id: 1, email: 1, fullName: 1 }).toArray(),
    ]);
    const itemsBy = new Map<string, any[]>();
    for (const it of orderItems as any[]) {
      const a = itemsBy.get(it.orderId) ?? [];
      a.push({ ...it, id: it._id });
      itemsBy.set(it.orderId, a);
    }
    const userMap = new Map((orderUsers as any[]).map((u) => [u._id, u]));

    const orderCountsByUser = new Map<string, number>();
    for (const o of orders as any[]) {
      if (o.userId) {
        orderCountsByUser.set(o.userId, (orderCountsByUser.get(o.userId) ?? 0) + 1);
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

    const hydratedOrders = (orders as any[]).map((o) => ({
      ...o,
      id: o._id,
      totalAmount: o.totalAmount ?? o.total ?? 0,
      items: itemsBy.get(o._id) ?? [],
      user: o.userId && userMap.get(o.userId)
        ? { email: userMap.get(o.userId).email, fullName: userMap.get(o.userId).fullName }
        : null,
    }));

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
      customers: (customers as any[]).map((u) => ({
        id: u._id,
        email: u.email,
        fullName: u.fullName ?? null,
        role: u.role ?? "CUSTOMER",
        createdAt: u.createdAt,
        _count: { orders: orderCountsByUser.get(u._id) ?? 0 },
      })),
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
