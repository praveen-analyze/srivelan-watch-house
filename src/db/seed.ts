import "dotenv/config";
import { MongoClient } from "mongodb";
import { randomUUID } from "crypto";
import dns from "dns";
import {
  STORE_BANNERS,
  STORE_BRANDS,
  STORE_CATEGORIES,
  STORE_COUPONS,
  STORE_PRODUCTS,
  STORE_NAME,
} from "../lib/store-data";
import { PRICE_MAX } from "../lib/budget";

const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017";
const dbName = process.env.MONGODB_DB || "watch_db";

if (uri.startsWith("mongodb+srv://")) {
  try {
    const servers = dns.getServers();
    if (servers.length === 0 || servers.every((s) => s === "127.0.0.1" || s === "::1")) {
      dns.setServers(["8.8.8.8", "1.1.1.1"]);
    }
  } catch {
    // ignore
  }
}

const client = new MongoClient(uri);
const now = () => new Date();
const id = () => randomUUID();

// Starter content from the earlier luxury catalogue that must be removed.
const OLD_PRODUCT_SLUGS = [
  "tissot-prx-powermatic-80-azure", "tissot-le-locle-heritage-gold", "seiko-prospex-abyssal-ceramic-diver",
  "seiko-prospex-speedtimer-panda", "citizen-tsuyosa-cobalt-integrated", "citizen-eco-drive-chrono-racer",
  "casio-edifice-sapphire-marine", "casio-duro-marlin-diver-200m", "casio-classic-vintage-gold-dress",
  "titan-edge-minimalist-ivory", "titan-karishma-classic-everyday", "fossil-neutra-chrono-heritage",
  "rado-captain-cook-high-tech-ceramic", "longines-conquest-classic-ladies", "michael-kors-lexington-rose-silk",
  "omega-seamaster-atelier-heritage",
];
const OLD_BLOG_SLUGS = [
  "automatic-vs-quartz-vs-solar-watch-guide", "integrated-steel-icons-1970s-design",
  "how-to-care-for-sapphire-ceramic-mechanical-seals", "under-30000-collector-watch-picks",
];
const OLD_COUPON_CODES = ["AURELIA10", "FIRST500", "SWISS5000"];

async function upsertBySlug(col: any, slug: string, data: Record<string, unknown>) {
  const existing = await col.findOne({ slug });
  const _id: string = existing?._id || id();
  await col.updateOne(
    { slug },
    { $set: { ...data, slug, updatedAt: now() }, $setOnInsert: { _id, createdAt: now() } },
    { upsert: true }
  );
  return _id;
}

async function removeProducts(db: any, filter: Record<string, unknown>) {
  const old = await db.collection("products").find(filter).project({ _id: 1 }).toArray();
  const ids = old.map((p: any) => p._id);
  if (!ids.length) return 0;
  await Promise.all([
    db.collection("product_images").deleteMany({ productId: { $in: ids } }),
    db.collection("specifications").deleteMany({ productId: { $in: ids } }),
    db.collection("inventories").deleteMany({ productId: { $in: ids } }),
    db.collection("cart_items").deleteMany({ productId: { $in: ids } }),
    db.collection("wishlists").deleteMany({ productId: { $in: ids } }),
    db.collection("reviews").deleteMany({ productId: { $in: ids } }),
  ]);
  await db.collection("products").deleteMany({ _id: { $in: ids } });
  return ids.length;
}

async function main() {
  await client.connect();
  const db: any = client.db(dbName);
  console.log(`Connected to MongoDB (${dbName}). Creating indexes & seeding...`);

  await Promise.all([
    db.collection("profiles").createIndex({ email: 1 }, { unique: true }),
    db.collection("sessions").createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
    db.collection("brands").createIndex({ slug: 1 }, { unique: true }),
    db.collection("categories").createIndex({ slug: 1 }, { unique: true }),
    db.collection("products").createIndex({ slug: 1 }, { unique: true }),
    db.collection("products").createIndex({ sku: 1 }, { unique: true }),
    db.collection("products").createIndex({ brandId: 1, categoryId: 1, gender: 1, price: 1 }),
    db.collection("specifications").createIndex({ productId: 1 }, { unique: true }),
    db.collection("inventories").createIndex({ productId: 1 }, { unique: true }),
    db.collection("orders").createIndex({ orderNumber: 1 }, { unique: true }),
    db.collection("payments").createIndex({ upiRef: 1 }, { sparse: true }),
    db.collection("coupons").createIndex({ code: 1 }, { unique: true }),
    db.collection("blog_posts").createIndex({ slug: 1 }, { unique: true }),
    db.collection("newsletter_subscribers").createIndex({ email: 1 }, { unique: true }),
  ]);

  // ---- Remove the old luxury starter content --------------------------------
  const removed = await removeProducts(db, { slug: { $in: OLD_PRODUCT_SLUGS } });
  // Any other product above the store's price ceiling is hidden (not deleted).
  const hidden = await db.collection("products").updateMany(
    { slug: { $nin: STORE_PRODUCTS.map((p) => p.slug) }, price: { $gt: PRICE_MAX }, isActive: true },
    { $set: { isActive: false, updatedAt: now() } }
  );
  await db.collection("blog_posts").deleteMany({ slug: { $in: OLD_BLOG_SLUGS } });
  await db.collection("coupons").deleteMany({ code: { $in: OLD_COUPON_CODES } });
  await db.collection("store_locations").deleteMany({});
  console.log(`Removed ${removed} old luxury products; hid ${hidden.modifiedCount} products over ₹${PRICE_MAX}.`);

  // ---- Brands & categories ----------------------------------------------------
  const brands: Record<string, string> = {};
  for (const [i, b] of STORE_BRANDS.entries()) {
    brands[b.slug] = await upsertBySlug(db.collection("brands"), b.slug, {
      ...b, isFeatured: true, isActive: true, sortOrder: i + 1, logoUrl: null, bannerUrl: null,
    });
  }
  const keepBrandSlugs = STORE_BRANDS.map((b) => b.slug);
  const keepCatSlugs = STORE_CATEGORIES.map((c) => c.slug);

  const categories: Record<string, string> = {};
  for (const c of STORE_CATEGORIES) {
    categories[c.slug] = await upsertBySlug(db.collection("categories"), c.slug, { ...c, imageUrl: null });
  }

  // Drop old brands/categories only if no remaining product uses them.
  for (const [col, field, keep] of [
    ["brands", "brandId", keepBrandSlugs],
    ["categories", "categoryId", keepCatSlugs],
  ] as const) {
    const stale = await db.collection(col).find({ slug: { $nin: keep } }).toArray();
    for (const s of stale) {
      if (!(await db.collection("products").findOne({ [field]: s._id }))) {
        await db.collection(col).deleteOne({ _id: s._id });
      }
    }
  }

  // ---- Products ---------------------------------------------------------------
  for (const p of STORE_PRODUCTS) {
    const existing = await db.collection("products").findOne({ slug: p.slug });
    const _id: string = existing?._id || id();
    const discountPrice = p.salePrice && p.salePrice < p.price ? p.salePrice : null;
    const discountPercent = discountPrice ? Math.round(((p.price - discountPrice) / p.price) * 100) : 0;

    await db.collection("products").updateOne(
      { _id },
      {
        $set: {
          name: p.name, slug: p.slug, sku: p.sku,
          brandId: brands[STORE_BRANDS[0].slug],
          categoryId: categories[p.categorySlug],
          gender: p.gender,
          shortSummary: p.summary,
          description: `${p.summary} Comfortable to wear every day and priced to be easy on your pocket.`,
          price: p.price, discountPrice, discountPercent,
          warranty: "Store warranty",
          isTrending: p.isTrending, isFeatured: p.isFeatured, isLuxury: false, isActive: true,
          ratingAvg: 0, reviewCount: 0,
          seoTitle: `${p.name} | ${STORE_NAME}`,
          seoDescription: p.summary,
          updatedAt: now(),
        },
        $setOnInsert: { _id, createdAt: now() },
      },
      { upsert: true }
    );

    await db.collection("specifications").updateOne(
      { productId: _id },
      {
        $set: {
          productId: _id, ...p.spec,
          caliber: null, powerReserve: null, caseThickness: null, claspType: null, extraSpecs: null,
        },
        $setOnInsert: { _id: id() },
      },
      { upsert: true }
    );

    await db.collection("inventories").updateOne(
      { productId: _id },
      {
        $set: { productId: _id, lowStockThreshold: 5, updatedAt: now() },
        // Only set stock on first insert so re-seeding never overwrites real stock counts.
        $setOnInsert: { _id: id(), quantity: p.stock, reserved: 0 },
      },
      { upsert: true }
    );

    await db.collection("product_images").deleteMany({ productId: _id });
    await db.collection("product_images").insertMany(
      p.gallery.map((url, idx) => ({
        _id: id(), productId: _id, url, alt: `${p.name} view ${idx + 1}`,
        isPrimary: idx === 0, sortOrder: idx, createdAt: now(),
      }))
    );
  }

  // ---- Banners ----------------------------------------------------------------
  await db.collection("banners").deleteMany({});
  await db.collection("banners").insertMany(
    STORE_BANNERS.map((b, i) => ({
      _id: id(), ...b, productId: null, sortOrder: i + 1, isActive: true, createdAt: now(), updatedAt: now(),
    }))
  );

  // ---- Coupons ----------------------------------------------------------------
  for (const c of STORE_COUPONS) {
    const existing = await db.collection("coupons").findOne({ code: c.code });
    await db.collection("coupons").updateOne(
      { code: c.code },
      { $set: { ...c, updatedAt: now() }, $setOnInsert: { _id: existing?._id || id(), usedCount: 0, createdAt: now() } },
      { upsert: true }
    );
  }

  console.log(`MongoDB seed complete: ${STORE_PRODUCTS.length} watches from ₹50 to ₹${PRICE_MAX}.`);
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await client.close();
  });
