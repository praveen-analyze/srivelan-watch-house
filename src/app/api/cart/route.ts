import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { randomUUID } from "crypto";
import { z } from "zod";
import { getDb, isDatabaseConfigured, newId } from "@/lib/db";
import { getCurrentUserProfile } from "@/lib/auth";

const GUEST_COOKIE = "aurelia_guest_cart";

const addSchema = z.object({
  productId: z.string().min(1),
  quantity: z.number().int().min(1).max(20).default(1),
  colorName: z.string().trim().max(60).nullable().optional(),
  colorHex: z.string().trim().max(20).nullable().optional(),
  variantImage: z.string().trim().max(500).nullable().optional(),
});

const patchSchema = z.object({
  productId: z.string().min(1),
  quantity: z.number().int().min(0).max(20),
  colorName: z.string().trim().max(60).nullable().optional(),
});

async function getOrCreateCart(createIfMissing: boolean) {
  const db: any = await getDb();
  const user = await getCurrentUserProfile();
  const cookieStore = await cookies();
  let guestToken = cookieStore.get(GUEST_COOKIE)?.value;

  if (user) {
    let cart: any = await db.collection("carts").findOne({ userId: user.id });
    // merge guest cart
    if (guestToken) {
      const guestCart: any = await db.collection("carts").findOne({ guestToken });
      if (guestCart) {
        if (!cart && createIfMissing) {
          cart = { _id: newId(), userId: user.id, guestToken: null, createdAt: new Date(), updatedAt: new Date() };
          await db.collection("carts").insertOne(cart);
        }
        if (cart) {
          const guestItems = await db.collection("cart_items").find({ cartId: guestCart._id }).toArray();
          for (const gi of guestItems as any[]) {
            const existing: any = await db.collection("cart_items").findOne({
              cartId: cart._id,
              productId: gi.productId,
              colorName: gi.colorName ?? null,
            });
            if (existing) {
              await db.collection("cart_items").updateOne({ _id: existing._id }, { $set: { quantity: existing.quantity + gi.quantity, updatedAt: new Date() } });
            } else {
              await db.collection("cart_items").insertOne({
                _id: newId(),
                cartId: cart._id,
                productId: gi.productId,
                quantity: gi.quantity,
                colorName: gi.colorName ?? null,
                colorHex: gi.colorHex ?? null,
                variantImage: gi.variantImage ?? null,
                createdAt: new Date(),
                updatedAt: new Date(),
              });
            }
          }
          await db.collection("cart_items").deleteMany({ cartId: guestCart._id });
          await db.collection("carts").deleteOne({ _id: guestCart._id });
        }
        cookieStore.delete(GUEST_COOKIE);
        guestToken = undefined;
      }
    }
    if (!cart && createIfMissing) {
      cart = { _id: newId(), userId: user.id, guestToken: null, createdAt: new Date(), updatedAt: new Date() };
      await db.collection("carts").insertOne(cart);
    }
    return { db, cart, guestToken: undefined as string | undefined, user };
  }

  if (!guestToken && createIfMissing) {
    guestToken = randomUUID();
    cookieStore.set(GUEST_COOKIE, guestToken, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 30 });
  }
  let cart: any = guestToken ? await db.collection("carts").findOne({ guestToken }) : null;
  if (!cart && createIfMissing && guestToken) {
    cart = { _id: newId(), userId: null, guestToken, createdAt: new Date(), updatedAt: new Date() };
    await db.collection("carts").insertOne(cart);
  }
  return { db, cart, guestToken, user };
}

async function hydrateCart(db: any, cart: any) {
  if (!cart) return { cartId: null as string | null, items: [], subtotal: 0, itemCount: 0 };
  const items: any[] = await db.collection("cart_items").find({ cartId: cart._id }).sort({ createdAt: -1 }).toArray();
  const productIds = items.map((i: any) => i.productId);
  const products: any[] = productIds.length ? await db.collection("products").find({ _id: { $in: productIds } }).toArray() : [];
  const brandIds = [...new Set(products.map((p: any) => p.brandId))];
  const [brands, images, inventories] = await Promise.all([
    brandIds.length ? db.collection("brands").find({ _id: { $in: brandIds } }).toArray() : [],
    productIds.length ? db.collection("product_images").find({ productId: { $in: productIds } }).toArray() : [],
    productIds.length ? db.collection("inventories").find({ productId: { $in: productIds } }).toArray() : [],
  ]);
  const pMap = new Map<string, any>(products.map((p: any) => [p._id, p]));
  const bMap = new Map<string, any>(brands.map((b: any) => [b._id, b]));
  const invMap = new Map<string, any>(inventories.map((i: any) => [i.productId, i]));
  const imgMap = new Map<string, any[]>();
  for (const im of images as any[]) { const a = imgMap.get(im.productId) ?? []; a.push(im); imgMap.set(im.productId, a); }
  const mapped = items.map((item: any) => {
    const p: any = pMap.get(item.productId);
    if (!p) return null;
    const b: any = bMap.get(p.brandId);
    const inv: any = invMap.get(p._id);
    const imgs = (imgMap.get(p._id) ?? []).sort((a: any, b2: any) => Number(b2.isPrimary) - Number(a.isPrimary) || (a.sortOrder ?? 0) - (b2.sortOrder ?? 0));
    return {
      id: item._id,
      productId: p._id,
      quantity: item.quantity,
      name: p.name,
      slug: p.slug,
      sku: p.sku ?? "",
      brand: b?.name ?? "",
      brandName: b?.name ?? "",
      price: p.price,
      discountPrice: p.discountPrice ?? null,
      image: item.variantImage || imgs[0]?.url || "/placeholder-watch.jpg",
      stock: Math.max(0, (inv?.quantity ?? 0) - (inv?.reserved ?? 0)),
      colorName: item.colorName ?? null,
      colorHex: item.colorHex ?? null,
    };
  }).filter(Boolean) as any[];
  const subtotal = mapped.reduce((sum, i) => sum + (i.discountPrice ?? i.price) * i.quantity, 0);
  const itemCount = mapped.reduce((sum, i) => sum + i.quantity, 0);
  return { cartId: cart._id, items: mapped, subtotal, itemCount };
}

export async function GET() {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ cartId: null, items: [], subtotal: 0, itemCount: 0, unconfigured: true });
  }
  try {
    const { db, cart } = await getOrCreateCart(false);
    return NextResponse.json(await hydrateCart(db, cart));
  } catch (err) {
    console.error("Cart GET error:", err);
    return NextResponse.json({ cartId: null, items: [], subtotal: 0, itemCount: 0, unconfigured: true });
  }
}

export async function POST(req: NextRequest) {
  if (!isDatabaseConfigured()) return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  try {
    const parsed = addSchema.safeParse(await req.json());
    if (!parsed.success) return NextResponse.json({ error: "Invalid cart payload" }, { status: 400 });
    const { db, cart } = await getOrCreateCart(true);
    if (!cart) return NextResponse.json({ error: "Could not create cart" }, { status: 500 });

    const product: any = await db.collection("products").findOne({ _id: parsed.data.productId, isActive: true } as any);
    if (!product) return NextResponse.json({ error: "Product not found" }, { status: 404 });
    const inv: any = await db.collection("inventories").findOne({ productId: product._id });
    const available = Math.max(0, (inv?.quantity ?? 0) - (inv?.reserved ?? 0));
    const normalizedColor = parsed.data.colorName?.trim() || null;
    const normalizedHex = parsed.data.colorHex?.trim() || null;
    const normalizedVariantImage = parsed.data.variantImage?.trim() || null;
    const existing: any = await db.collection("cart_items").findOne({
      cartId: cart._id,
      productId: product._id,
      colorName: normalizedColor,
    });
    const requested = (existing?.quantity ?? 0) + parsed.data.quantity;
    if (available <= 0) return NextResponse.json({ error: "This item is currently out of stock" }, { status: 400 });
    const nextQty = Math.min(requested, available, 20);
    if (existing) {
      await db.collection("cart_items").updateOne({ _id: existing._id }, { $set: { quantity: nextQty, updatedAt: new Date() } });
    } else {
      await db.collection("cart_items").insertOne({
        _id: newId(),
        cartId: cart._id,
        productId: product._id,
        quantity: nextQty,
        colorName: normalizedColor,
        colorHex: normalizedHex,
        variantImage: normalizedVariantImage,
        createdAt: new Date(),
        updatedAt: new Date(),
      } as any);
    }
    await db.collection("carts").updateOne({ _id: cart._id }, { $set: { updatedAt: new Date() } });
    return NextResponse.json(await hydrateCart(db, cart));
  } catch (err) {
    console.error("Cart POST error:", err);
    return NextResponse.json({ error: "Failed to add to cart" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  if (!isDatabaseConfigured()) return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  try {
    const parsed = patchSchema.safeParse(await req.json());
    if (!parsed.success) return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    const { db, cart } = await getOrCreateCart(false);
    if (!cart) return NextResponse.json({ cartId: null, items: [], subtotal: 0, itemCount: 0 });
    const normalizedColor = parsed.data.colorName?.trim() || null;
    const colorFilter = normalizedColor
      ? { colorName: normalizedColor }
      : { $or: [{ colorName: null }, { colorName: { $exists: false } }] };
    if (parsed.data.quantity <= 0) {
      await db.collection("cart_items").deleteMany({ cartId: cart._id, productId: parsed.data.productId, ...colorFilter } as any);
    } else {
      const existing: any = await db.collection("cart_items").findOne({ cartId: cart._id, productId: parsed.data.productId, ...colorFilter });
      if (existing) await db.collection("cart_items").updateOne({ _id: existing._id }, { $set: { quantity: parsed.data.quantity, updatedAt: new Date() } });
    }
    await db.collection("carts").updateOne({ _id: cart._id }, { $set: { updatedAt: new Date() } });
    return NextResponse.json(await hydrateCart(db, cart));
  } catch (err) {
    console.error("Cart PATCH error:", err);
    return NextResponse.json({ error: "Failed to update cart" }, { status: 500 });
  }
}

export async function DELETE() {
  if (!isDatabaseConfigured()) return NextResponse.json({ ok: true });
  try {
    const { db, cart } = await getOrCreateCart(false);
    if (cart) {
      await db.collection("cart_items").deleteMany({ cartId: cart._id });
      await db.collection("carts").updateOne({ _id: cart._id }, { $set: { updatedAt: new Date() } });
    }
    return NextResponse.json({ cartId: cart?._id ?? null, items: [], subtotal: 0, itemCount: 0 });
  } catch (err) {
    console.error("Cart DELETE error:", err);
    return NextResponse.json({ error: "Failed to clear cart" }, { status: 500 });
  }
}






