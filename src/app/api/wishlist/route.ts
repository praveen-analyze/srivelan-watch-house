import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb, isDatabaseConfigured, newId } from "@/lib/db";
import { getCurrentUserProfile } from "@/lib/auth";

const bodySchema = z.object({
  productId: z.string().min(1),
});

export async function GET() {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ productIds: [], items: [] });
  }
  const user = await getCurrentUserProfile();
  if (!user) {
    return NextResponse.json({ productIds: [], items: [] });
  }
  try {
    const db: any = await getDb();
    const rows: any[] = await db.collection("wishlists").find({ userId: user.id }).sort({ createdAt: -1 }).toArray();
    const productIds = rows.map((r: any) => r.productId);
    const products: any[] = productIds.length ? await db.collection("products").find({ _id: { $in: productIds } }).toArray() : [];
    // hydrate minimal relations for UI
    const brandIds = [...new Set(products.map((p: any) => p.brandId))];
    const catIds = [...new Set(products.map((p: any) => p.categoryId))];
    const [brands, categories, images, specs, inventories] = await Promise.all([
      brandIds.length ? db.collection("brands").find({ _id: { $in: brandIds } }).toArray() : [],
      catIds.length ? db.collection("categories").find({ _id: { $in: catIds } }).toArray() : [],
      productIds.length ? db.collection("product_images").find({ productId: { $in: productIds } }).toArray() : [],
      productIds.length ? db.collection("specifications").find({ productId: { $in: productIds } }).toArray() : [],
      productIds.length ? db.collection("inventories").find({ productId: { $in: productIds } }).toArray() : [],
    ]);
    const bMap = new Map<string, any>(brands.map((b: any) => [b._id, b]));
    const cMap = new Map<string, any>(categories.map((c: any) => [c._id, c]));
    const imgMap = new Map<string, any[]>();
    for (const img of images as any[]) { const a = imgMap.get(img.productId) ?? []; a.push(img); imgMap.set(img.productId, a); }
    const sMap = new Map<string, any>(specs.map((s: any) => [s.productId, s]));
    const iMap = new Map<string, any>(inventories.map((i: any) => [i.productId, i]));
    const items: any[] = products.map((p: any) => {
      const b = bMap.get(p.brandId); const c = cMap.get(p.categoryId); const sp = sMap.get(p._id); const inv = iMap.get(p._id);
      const imgs = (imgMap.get(p._id) ?? []).sort((a: any, b2: any) => Number(b2.isPrimary) - Number(a.isPrimary) || a.sortOrder - b2.sortOrder);
      return {
        id: p._id, name: p.name, slug: p.slug, sku: p.sku, gender: p.gender, shortSummary: p.shortSummary, description: p.description,
        price: p.price, discountPrice: p.discountPrice ?? null, discountPercent: p.discountPercent ?? 0, warranty: p.warranty,
        isTrending: p.isTrending, isFeatured: p.isFeatured, isLuxury: p.isLuxury, ratingAvg: p.ratingAvg ?? 0, reviewCount: p.reviewCount ?? 0,
        brand: b ? { id: b._id, name: b.name, slug: b.slug } : null,
        category: c ? { id: c._id, name: c.name, slug: c.slug } : null,
        images: imgs.map((im: any) => ({ id: im._id, url: im.url, alt: im.alt ?? "", isPrimary: im.isPrimary })),
        colorVariants: Array.isArray(p.colorVariants) ? p.colorVariants : [],
        specification: sp ? { movement: sp.movement, caseMaterial: sp.caseMaterial, caseDiameter: sp.caseDiameter, dialColor: sp.dialColor, strapMaterial: sp.strapMaterial, glassType: sp.glassType, waterResistance: sp.waterResistance } : null,
        stock: Math.max(0, (inv?.quantity ?? 0) - (inv?.reserved ?? 0)),
      };
    });
    return NextResponse.json({ productIds, items });
  } catch (err) {
    console.error("Wishlist GET error:", err);
    return NextResponse.json({ productIds: [], items: [] });
  }
}

export async function POST(req: NextRequest) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ ok: false }, { status: 503 });
  }
  const user = await getCurrentUserProfile();
  if (!user) {
    return NextResponse.json({ ok: true, guestOnly: true });
  }
  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  try {
    const db: any = await getDb();
    const exists = await db.collection("wishlists").findOne({ userId: user.id, productId: parsed.data.productId } as any);
    if (!exists) {
      await db.collection("wishlists").insertOne({ _id: newId(), userId: user.id, productId: parsed.data.productId, createdAt: new Date() } as any);
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Wishlist POST error:", err);
    return NextResponse.json({ error: "Failed to update wishlist" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ ok: false }, { status: 503 });
  }
  const user = await getCurrentUserProfile();
  if (!user) {
    return NextResponse.json({ ok: true, guestOnly: true });
  }
  let productId = req.nextUrl.searchParams.get("productId");
  if (!productId) {
    const body = await req.json().catch(() => null);
    productId = body?.productId ?? null;
  }
  if (!productId) return NextResponse.json({ error: "productId required" }, { status: 400 });
  try {
    const db = await getDb();
    await db.collection("wishlists").deleteMany({ userId: user.id, productId } as never);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Wishlist DELETE error:", err);
    return NextResponse.json({ error: "Failed to update wishlist" }, { status: 500 });
  }
}





