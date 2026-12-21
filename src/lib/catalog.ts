import { cache } from "react";
import { unstable_cache } from "next/cache";
import { getDb, isDatabaseConfigured } from "@/lib/db";
import {
  DEV_BANNERS,
  DEV_BLOGS,
  DEV_BRANDS,
  DEV_CATEGORIES,
  DEV_PRODUCTS,
  DEV_REVIEWS,
  DEV_STORES,
} from "@/lib/sample-dev-fallback";
import { budgetMax } from "@/lib/budget";
import type {
  BlogArticle,
  GenderType,
  StoreShowroom,
  StorefrontBanner,
  WatchBrand,
  WatchCategory,
  WatchColorVariant,
  WatchProduct,
  WatchReview,
} from "@/lib/types";

type ProductDoc = {
  _id: string;
  name: string;
  slug: string;
  sku: string;
  brandId: string;
  categoryId: string;
  gender: GenderType;
  shortSummary?: string | null;
  description: string;
  price: number;
  discountPrice?: number | null;
  discountPercent: number;
  warranty: string;
  isTrending: boolean;
  isFeatured: boolean;
  isLuxury: boolean;
  isActive: boolean;
  ratingAvg: number;
  reviewCount: number;
  seoTitle?: string | null;
  seoDescription?: string | null;
  colorVariants?: WatchColorVariant[];
  createdAt: Date;
  updatedAt: Date;
};

type BrandDoc = { _id: string; name: string; slug: string; country?: string | null; description?: string | null; logoUrl?: string | null; bannerUrl?: string | null; isFeatured: boolean; isActive: boolean; sortOrder: number; createdAt: Date; updatedAt: Date; };
type CategoryDoc = { _id: string; name: string; slug: string; description?: string | null; imageUrl?: string | null; sortOrder: number; createdAt: Date; updatedAt: Date; };
type ImageDoc = { _id: string; productId: string; url: string; alt?: string | null; isPrimary: boolean; sortOrder: number; createdAt: Date; };
type SpecDoc = { _id: string; productId: string; movement: string; caliber?: string | null; powerReserve?: string | null; caseMaterial: string; caseDiameter: string; caseThickness?: string | null; dialColor: string; strapMaterial: string; strapColor?: string | null; claspType?: string | null; glassType: string; waterResistance: string; extraSpecs?: Record<string, unknown> | null; };
type InventoryDoc = { _id: string; productId: string; quantity: number; reserved: number; lowStockThreshold: number; updatedAt: Date; };
type ReviewDoc = { _id: string; productId: string; userId?: string | null; authorName: string; rating: number; title?: string | null; comment: string; isVerified: boolean; isApproved: boolean; createdAt: Date; updatedAt: Date; };

function getProductEffectivePrice(p: { price: number; discountPrice?: number | null }): number {
  return p.discountPrice && p.discountPrice > 0 && p.discountPrice < p.price ? p.discountPrice : p.price;
}

async function loadProductRelations(products: ProductDoc[]) {
  const db = await getDb();
  const ids = products.map((p) => p._id);
  const brandIds = [...new Set(products.map((p) => p.brandId))];
  const categoryIds = [...new Set(products.map((p) => p.categoryId))];
  const [brands, categories, images, specs, inventories] = await Promise.all([
    db.collection<BrandDoc>("brands").find({ _id: { $in: brandIds } }).toArray(),
    db.collection<CategoryDoc>("categories").find({ _id: { $in: categoryIds } }).toArray(),
    db.collection<ImageDoc>("product_images").find({ productId: { $in: ids } }).toArray(),
    db.collection<SpecDoc>("specifications").find({ productId: { $in: ids } }).toArray(),
    db.collection<InventoryDoc>("inventories").find({ productId: { $in: ids } }).toArray(),
  ]);
  const brandMap = new Map(brands.map((b) => [b._id, b]));
  const categoryMap = new Map(categories.map((c) => [c._id, c]));
  const imagesByProduct = new Map<string, ImageDoc[]>();
  for (const img of images) {
    const arr = imagesByProduct.get(img.productId) ?? [];
    arr.push(img);
    imagesByProduct.set(img.productId, arr);
  }
  const specMap = new Map(specs.map((s) => [s.productId, s]));
  const invMap = new Map(inventories.map((i) => [i.productId, i]));
  return { brandMap, categoryMap, imagesByProduct, specMap, invMap };
}

function mapProductDoc(p: ProductDoc, rel: Awaited<ReturnType<typeof loadProductRelations>>): WatchProduct {
  const brand = rel.brandMap.get(p.brandId);
  const category = rel.categoryMap.get(p.categoryId);
  const images = (rel.imagesByProduct.get(p._id) ?? []).sort((a, b) => Number(b.isPrimary) - Number(a.isPrimary) || a.sortOrder - b.sortOrder);
  const spec = rel.specMap.get(p._id);
  const inv = rel.invMap.get(p._id);
  return {
    id: p._id,
    name: p.name,
    slug: p.slug,
    sku: p.sku,
    gender: p.gender,
    shortSummary: (p.shortSummary ?? undefined) as any,
    description: p.description,
    price: p.price,
    discountPrice: p.discountPrice ?? null,
    discountPercent: p.discountPercent,
    warranty: p.warranty,
    isTrending: p.isTrending,
    isFeatured: p.isFeatured,
    isLuxury: p.isLuxury,
    ratingAvg: p.ratingAvg,
    reviewCount: p.reviewCount,
    seoTitle: p.seoTitle ?? null,
    seoDescription: p.seoDescription ?? null,
    brand: {
      id: brand?._id ?? p.brandId,
      name: brand?.name ?? "Unknown",
      slug: brand?.slug ?? "unknown",
      country: brand?.country ?? null,
      description: brand?.description ?? null,
      logoUrl: brand?.logoUrl ?? null,
      isFeatured: brand?.isFeatured ?? false,
    },
    category: {
      id: category?._id ?? p.categoryId,
      name: category?.name ?? "Unknown",
      slug: category?.slug ?? "unknown",
      description: category?.description ?? null,
    },
    images: images.map((img) => ({ id: img._id, url: img.url, alt: img.alt ?? "", isPrimary: img.isPrimary })),
    colorVariants: Array.isArray(p.colorVariants)
      ? p.colorVariants.filter((v) => v && v.colorName && v.imageUrl)
      : [],
    specification: spec
      ? {
          movement: spec.movement,
          caliber: spec.caliber ?? null,
          powerReserve: spec.powerReserve ?? null,
          caseMaterial: spec.caseMaterial,
          caseDiameter: spec.caseDiameter,
          caseThickness: spec.caseThickness ?? null,
          dialColor: spec.dialColor,
          strapMaterial: spec.strapMaterial,
          strapColor: spec.strapColor ?? null,
          claspType: spec.claspType ?? null,
          glassType: spec.glassType,
          waterResistance: spec.waterResistance,
        }
      : null,
    stock: Math.max(0, (inv?.quantity ?? 0) - (inv?.reserved ?? 0)),
  };
}

type HomepageData = {
  announcements: StorefrontBanner[];
  heroBanners: StorefrontBanner[];
  discoverCards: StorefrontBanner[];
  shopFeed: StorefrontBanner[];
  brands: WatchBrand[];
  categories: WatchCategory[];
  products: WatchProduct[];
  reviews: WatchReview[];
  stores: StoreShowroom[];
  blogPosts: BlogArticle[];
  usingFallbackPreview: boolean;
};

async function loadHomepageData(): Promise<HomepageData> {
  if (!isDatabaseConfigured()) {
    return {
      announcements: DEV_BANNERS.filter((b) => b.placement === "ANNOUNCEMENT"),
      heroBanners: DEV_BANNERS.filter((b) => b.placement === "HERO"),
      discoverCards: DEV_BANNERS.filter((b) => b.placement === "DISCOVER"),
      shopFeed: DEV_BANNERS.filter((b) => b.placement === "SHOP_FEED"),
      brands: DEV_BRANDS,
      categories: DEV_CATEGORIES,
      products: DEV_PRODUCTS,
      reviews: DEV_REVIEWS,
      stores: DEV_STORES,
      blogPosts: DEV_BLOGS,
      usingFallbackPreview: true,
    };
  }

  try {
    const db = await getDb();
    const [banners, brands, categories, products, reviews, stores, blogPosts] = await Promise.all([
      db.collection<any>("banners").find({ isActive: true }).sort({ sortOrder: 1 }).toArray(),
      db.collection<BrandDoc>("brands").find({ isActive: true }).sort({ sortOrder: 1 }).toArray(),
      db.collection<CategoryDoc>("categories").find({}).sort({ sortOrder: 1 }).toArray(),
      db.collection<ProductDoc>("products").find({ isActive: true }).sort({ isTrending: -1, isFeatured: -1, createdAt: -1 }).limit(48).toArray(),
      db.collection<ReviewDoc>("reviews").find({ isApproved: true, isVerified: true }).sort({ createdAt: -1 }).limit(6).toArray(),
      db.collection<any>("store_locations").find({ isActive: true }).sort({ isFlagship: -1, city: 1 }).toArray(),
      db.collection<any>("blog_posts").find({ isPublished: true }).sort({ publishedAt: -1 }).limit(4).toArray(),
    ]);

    const rel = await loadProductRelations(products);
    // banner product refs
    const bannerProductIds = banners.map((b: any) => b.productId).filter(Boolean);
    const bannerProducts = bannerProductIds.length ? await db.collection<ProductDoc>("products").find({ _id: { $in: bannerProductIds } }).toArray() : [];
    const bannerBrands = bannerProducts.length ? await db.collection<BrandDoc>("brands").find({ _id: { $in: [...new Set(bannerProducts.map((p) => p.brandId))] } }).toArray() : [];
    const bannerProductMap = new Map(bannerProducts.map((p) => [p._id, p]));
    const bannerBrandMap = new Map(bannerBrands.map((b) => [b._id, b]));
    const reviewProductIds = [...new Set(reviews.map((r) => r.productId))];
    const reviewProducts = reviewProductIds.length ? await db.collection<ProductDoc>("products").find({ _id: { $in: reviewProductIds } }).project({ _id: 1, name: 1, slug: 1 }).toArray() : [];
    const reviewProductMap = new Map(reviewProducts.map((p: any) => [p._id, p]));

    const mappedBanners: StorefrontBanner[] = banners.map((b: any) => {
      const p = b.productId ? bannerProductMap.get(b.productId) : null;
      const pb = p ? bannerBrandMap.get(p.brandId) : null;
      return {
        id: b._id,
        placement: b.placement,
        title: b.title,
        subtitle: b.subtitle ?? null,
        description: b.description ?? null,
        imageUrl: b.imageUrl ?? null,
        ctaLabel: b.ctaLabel ?? null,
        ctaHref: b.ctaHref ?? null,
        product: p ? { id: p._id, name: p.name, slug: p.slug, price: p.price, discountPrice: p.discountPrice ?? null, brandName: pb?.name ?? "" } : null,
      };
    });

    return {
      announcements: mappedBanners.filter((b) => b.placement === "ANNOUNCEMENT"),
      heroBanners: mappedBanners.filter((b) => b.placement === "HERO"),
      discoverCards: mappedBanners.filter((b) => b.placement === "DISCOVER"),
      shopFeed: mappedBanners.filter((b) => b.placement === "SHOP_FEED"),
      brands: brands.map((b) => ({ id: b._id, name: b.name, slug: b.slug, country: b.country ?? null, description: b.description ?? null, logoUrl: b.logoUrl ?? null, isFeatured: b.isFeatured })),
      categories: categories.map((c) => ({ id: c._id, name: c.name, slug: c.slug, description: c.description ?? null })),
      products: products.map((p) => mapProductDoc(p, rel)),
      reviews: reviews.map((r) => {
        const rp: any = reviewProductMap.get(r.productId);
        return { id: r._id, authorName: r.authorName, rating: r.rating, title: r.title ?? null, comment: r.comment, isVerified: r.isVerified, createdAt: new Date(r.createdAt).toISOString(), productName: rp?.name ?? "", productSlug: rp?.slug ?? "" };
      }),
      stores: stores.map((s: any) => ({ id: s._id, name: s.name, city: s.city, state: s.state, address: s.address, phone: s.phone, email: s.email ?? null, hours: s.hours, mapUrl: s.mapUrl, imageUrl: s.imageUrl, isFlagship: s.isFlagship })),
      blogPosts: blogPosts.map((p: any) => ({ id: p._id, title: p.title, slug: p.slug, excerpt: p.excerpt, content: p.content, coverImage: p.coverImage, category: p.category, authorName: p.authorName, readTime: p.readTime, publishedAt: new Date(p.publishedAt).toISOString(), seoTitle: p.seoTitle ?? null, seoDescription: p.seoDescription ?? null })),
      usingFallbackPreview: false,
    };
  } catch (err) {
    // Sample data is for local development only; never mask a production outage with fake products.
    if (process.env.NODE_ENV === "production") throw err;
    console.warn("Database query failed, falling back for preview:", err);
    return {
      announcements: DEV_BANNERS.filter((b) => b.placement === "ANNOUNCEMENT"),
      heroBanners: DEV_BANNERS.filter((b) => b.placement === "HERO"),
      discoverCards: DEV_BANNERS.filter((b) => b.placement === "DISCOVER"),
      shopFeed: DEV_BANNERS.filter((b) => b.placement === "SHOP_FEED"),
      brands: DEV_BRANDS,
      categories: DEV_CATEGORIES,
      products: DEV_PRODUCTS,
      reviews: DEV_REVIEWS,
      stores: DEV_STORES,
      blogPosts: DEV_BLOGS,
      usingFallbackPreview: true,
    };
  }
}

// Cached for 60s so a page view does not run ~7 MongoDB queries; the admin API refreshes
// it immediately (revalidateTag("catalog")) whenever something is saved.
const getHomepageDataCached = unstable_cache(loadHomepageData, ["homepage-data"], {
  revalidate: 60,
  tags: ["catalog"],
});
export const getHomepageData = cache(getHomepageDataCached);

export interface ShopFilterParams {
  q?: string; brand?: string; category?: string; gender?: string; budget?: string;
  minPrice?: number; maxPrice?: number; movement?: string; strapMaterial?: string;
  caseMaterial?: string; dialColor?: string; waterResistance?: string;
  inStock?: boolean; trending?: boolean; luxury?: boolean; sort?: string; page?: number; limit?: number;
}

export interface ShopFacets {
  brands: { name: string; slug: string }[];
  categories: { name: string; slug: string }[];
  movements: string[]; strapMaterials: string[]; caseMaterials: string[]; dialColors: string[]; waterResistances: string[];
}

const getShopFacetsFromDb = unstable_cache(async (): Promise<ShopFacets> => {
  const db = await getDb();
  const [allBrands, allCategories, allSpecs] = await Promise.all([
    db.collection<BrandDoc>("brands").find({ isActive: true }).sort({ sortOrder: 1 }).toArray(),
    db.collection<CategoryDoc>("categories").find({}).sort({ sortOrder: 1 }).toArray(),
    db.collection<SpecDoc>("specifications").find({}).project({ movement: 1, strapMaterial: 1, caseMaterial: 1, dialColor: 1, waterResistance: 1, productId: 1 }).toArray(),
  ]);
  // scope to active products
  const activeIds = new Set((await db.collection<ProductDoc>("products").find({ isActive: true }).project({ _id: 1 }).toArray()).map((p) => p._id));
  const scoped = allSpecs.filter((s) => activeIds.has(s.productId));
  const unique = (vals: string[]) => Array.from(new Set(vals.filter(Boolean))).sort();
  return {
    brands: allBrands.map((b) => ({ name: b.name, slug: b.slug })),
    categories: allCategories.map((c) => ({ name: c.name, slug: c.slug })),
    movements: unique(scoped.map((s) => s.movement)),
    strapMaterials: unique(scoped.map((s) => s.strapMaterial)),
    caseMaterials: unique(scoped.map((s) => s.caseMaterial)),
    dialColors: unique(scoped.map((s) => s.dialColor)),
    waterResistances: unique(scoped.map((s) => s.waterResistance)),
  };
}, ["shop-facets"], { revalidate: 60, tags: ["catalog"] });

function getBudgetBounds(budget?: string): { min?: number; max?: number } {
  const max = budgetMax(budget);
  return max === undefined ? {} : { max };
}

export const queryShopProducts = cache(async (params: ShopFilterParams): Promise<{
  products: WatchProduct[]; total: number; page: number; totalPages: number; facets: ShopFacets;
}> => {
  const page = Math.max(1, params.page ?? 1);
  const limit = Math.min(48, Math.max(1, params.limit ?? 12));
  const budgetBounds = getBudgetBounds(params.budget);
  const effectiveMin = params.minPrice ?? budgetBounds.min;
  const effectiveMax = params.maxPrice ?? budgetBounds.max;

  const filterInMemory = (items: WatchProduct[]) => {
    let filtered = [...items];
    if (params.q) {
      const q = params.q.toLowerCase();
      filtered = filtered.filter((p) => p.name.toLowerCase().includes(q) || p.brand.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q) || p.description.toLowerCase().includes(q) || p.specification?.dialColor.toLowerCase().includes(q) || p.specification?.movement.toLowerCase().includes(q));
    }
    if (params.brand) { const slugs = params.brand.split(",").map((s) => s.trim().toLowerCase()); filtered = filtered.filter((p) => slugs.includes(p.brand.slug.toLowerCase())); }
    if (params.category) { const slugs = params.category.split(",").map((s) => s.trim().toLowerCase()); filtered = filtered.filter((p) => slugs.includes(p.category.slug.toLowerCase())); }
    if (params.gender) filtered = filtered.filter((p) => p.gender === params.gender?.toUpperCase());
    if (params.trending) filtered = filtered.filter((p) => p.isTrending);
    if (params.luxury) filtered = filtered.filter((p) => p.isLuxury);
    if (params.inStock) filtered = filtered.filter((p) => p.stock > 0);
    if (effectiveMin !== undefined) filtered = filtered.filter((p) => getProductEffectivePrice(p) >= effectiveMin);
    if (effectiveMax !== undefined) filtered = filtered.filter((p) => getProductEffectivePrice(p) <= effectiveMax);
    if (params.movement) filtered = filtered.filter((p) => p.specification?.movement === params.movement);
    if (params.strapMaterial) filtered = filtered.filter((p) => p.specification?.strapMaterial === params.strapMaterial);
    if (params.caseMaterial) filtered = filtered.filter((p) => p.specification?.caseMaterial === params.caseMaterial);
    if (params.dialColor) filtered = filtered.filter((p) => p.specification?.dialColor === params.dialColor);
    if (params.waterResistance) filtered = filtered.filter((p) => p.specification?.waterResistance === params.waterResistance);
    switch (params.sort) {
      case "price-asc": filtered.sort((a, b) => getProductEffectivePrice(a) - getProductEffectivePrice(b)); break;
      case "price-desc": filtered.sort((a, b) => getProductEffectivePrice(b) - getProductEffectivePrice(a)); break;
      case "rating": filtered.sort((a, b) => b.ratingAvg - a.ratingAvg); break;
      case "discount": filtered.sort((a, b) => b.discountPercent - a.discountPercent); break;
      default: filtered.sort((a, b) => Number(b.isTrending) - Number(a.isTrending) || Number(b.isFeatured) - Number(a.isFeatured));
    }
    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    return { products: filtered.slice((page - 1) * limit, page * limit), total, totalPages };
  };

  if (!isDatabaseConfigured()) {
    const res = filterInMemory(DEV_PRODUCTS);
    return { ...res, page, facets: buildFacets(DEV_PRODUCTS, DEV_BRANDS, DEV_CATEGORIES) };
  }

  try {
    const db = await getDb();
    const where: Record<string, any> = { isActive: true };

    if (params.brand) where.brandId = { $in: (await db.collection<BrandDoc>("brands").find({ slug: { $in: params.brand.split(",").map((s) => s.trim().toLowerCase()) } }).project({ _id: 1 }).toArray()).map((b) => b._id) };
    if (params.category) where.categoryId = { $in: (await db.collection<CategoryDoc>("categories").find({ slug: { $in: params.category.split(",").map((s) => s.trim().toLowerCase()) } }).project({ _id: 1 }).toArray()).map((c) => c._id) };
    if (params.gender && ["MEN", "WOMEN", "UNISEX"].includes(params.gender.toUpperCase())) where.gender = params.gender.toUpperCase();
    if (params.trending) where.isTrending = true;
    if (params.luxury) where.isLuxury = true;

    if (params.q) {
      const q = params.q.trim();
      const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      const brandIds = (await db.collection<BrandDoc>("brands").find({ name: rx }).project({ _id: 1 }).toArray()).map((b) => b._id);
      const specProductIds = (await db.collection<SpecDoc>("specifications").find({ $or: [{ movement: rx }, { dialColor: rx }] }).project({ productId: 1 }).toArray()).map((s) => s.productId);
      where.$or = [{ name: rx }, { sku: rx }, { description: rx }, ...(brandIds.length ? [{ brandId: { $in: brandIds } }] : []), ...(specProductIds.length ? [{ _id: { $in: specProductIds } }] : [])];
    }

    const specFilter: Record<string, string> = {};
    if (params.movement) specFilter.movement = params.movement;
    if (params.strapMaterial) specFilter.strapMaterial = params.strapMaterial;
    if (params.caseMaterial) specFilter.caseMaterial = params.caseMaterial;
    if (params.dialColor) specFilter.dialColor = params.dialColor;
    if (params.waterResistance) specFilter.waterResistance = params.waterResistance;
    if (Object.keys(specFilter).length > 0) {
      const specProductIds = (await db.collection<SpecDoc>("specifications").find(specFilter).project({ productId: 1 }).toArray()).map((s) => s.productId);
      where._id = { ...(where._id || {}), $in: specProductIds };
    }

    if (params.inStock) {
      const inStockIds = (await db.collection<InventoryDoc>("inventories").find({ $expr: { $gt: ["$quantity", "$reserved"] } }).project({ productId: 1 }).toArray()).map((i) => i.productId);
      where._id = { ...(where._id || {}), $in: (where._id?.$in ? (where._id.$in as string[]).filter((id) => inStockIds.includes(id)) : inStockIds) };
    }

    if (effectiveMin !== undefined || effectiveMax !== undefined) {
      const cond: any = {};
      if (effectiveMin !== undefined) cond.$gte = effectiveMin;
      if (effectiveMax !== undefined) cond.$lte = effectiveMax;
      where.$and = [...(where.$and || []), { $or: [{ discountPrice: { $ne: null, ...cond } }, { $and: [{ $or: [{ discountPrice: null }, { discountPrice: { $exists: false } }] }, { price: cond }] }] }];
    }

    const facetsPromise = getShopFacetsFromDb().catch((e) => { if (process.env.NODE_ENV === "production") throw e; return buildFacets(DEV_PRODUCTS, DEV_BRANDS, DEV_CATEGORIES); });
    let sort: Record<string, 1 | -1> = { isTrending: -1, isFeatured: -1, createdAt: -1 };
    if (params.sort === "newest") sort = { createdAt: -1 };
    else if (params.sort === "rating") sort = { ratingAvg: -1 };
    else if (params.sort === "discount") sort = { discountPercent: -1 };

    const sortByEffectivePrice = params.sort === "price-asc" || params.sort === "price-desc";
    let total = 0;
    let products: ProductDoc[] = [];

    if (sortByEffectivePrice) {
      const candidates = await db.collection<ProductDoc>("products").find(where).project({ _id: 1, price: 1, discountPrice: 1 }).toArray() as any[];
      const direction = params.sort === "price-asc" ? 1 : -1;
      candidates.sort((a, b) => direction * (getProductEffectivePrice(a) - getProductEffectivePrice(b)));
      total = candidates.length;
      const ids = candidates.slice((page - 1) * limit, page * limit).map((p) => p._id);
      const fetched = await db.collection<ProductDoc>("products").find({ _id: { $in: ids } }).toArray();
      const byId = new Map(fetched.map((p) => [p._id, p]));
      products = ids.map((id) => byId.get(id)).filter(Boolean) as ProductDoc[];
    } else {
      [total, products] = await Promise.all([
        db.collection<ProductDoc>("products").countDocuments(where),
        db.collection<ProductDoc>("products").find(where).sort(sort).skip((page - 1) * limit).limit(limit).toArray(),
      ]);
    }

    const rel = await loadProductRelations(products);
    const facets = await facetsPromise;
    return { products: products.map((p) => mapProductDoc(p, rel)), total, page, totalPages: Math.max(1, Math.ceil(total / limit)), facets };
  } catch (err) {
    // Sample data is for local development only; never mask a production outage with fake products.
    if (process.env.NODE_ENV === "production") throw err;
    console.warn("Shop query failed, using dev fallback:", err);
    const res = filterInMemory(DEV_PRODUCTS);
    return { ...res, page, facets: buildFacets(DEV_PRODUCTS, DEV_BRANDS, DEV_CATEGORIES) };
  }
});

function buildFacets(products: WatchProduct[], brands: WatchBrand[], categories: WatchCategory[]): ShopFacets {
  const unique = (vals: (string | undefined)[]) => Array.from(new Set(vals.filter((v): v is string => Boolean(v)))).sort();
  return {
    brands: brands.map((b) => ({ name: b.name, slug: b.slug })),
    categories: categories.map((c) => ({ name: c.name, slug: c.slug })),
    movements: unique(products.map((p) => p.specification?.movement)),
    strapMaterials: unique(products.map((p) => p.specification?.strapMaterial)),
    caseMaterials: unique(products.map((p) => p.specification?.caseMaterial)),
    dialColors: unique(products.map((p) => p.specification?.dialColor)),
    waterResistances: unique(products.map((p) => p.specification?.waterResistance)),
  };
}

export const getProductBySlug = cache(async (slug: string): Promise<{ product: WatchProduct | null; related: WatchProduct[] }> => {
  if (!isDatabaseConfigured()) {
    const product = DEV_PRODUCTS.find((p) => p.slug === slug) ?? null;
    if (!product) return { product: null, related: [] };
    const reviews = DEV_REVIEWS.filter((r) => r.productSlug === slug);
    const related = DEV_PRODUCTS.filter((p) => p.id !== product.id && (p.brand.id === product.brand.id || p.category.id === product.category.id)).slice(0, 4);
    return { product: { ...product, reviews }, related };
  }
  try {
    const db = await getDb();
    const row = await db.collection<ProductDoc>("products").findOne({ slug });
    if (!row || !row.isActive) return { product: null, related: [] };
    const rel = await loadProductRelations([row]);
    const reviews = await db.collection<ReviewDoc>("reviews").find({ productId: row._id, isApproved: true }).sort({ createdAt: -1 }).toArray();
    const relatedRows = await db.collection<ProductDoc>("products").find({ isActive: true, _id: { $ne: row._id }, $or: [{ brandId: row.brandId }, { categoryId: row.categoryId }] }).limit(4).toArray();
    const rel2 = await loadProductRelations(relatedRows);
    const mapped = mapProductDoc(row, rel);
    mapped.reviews = reviews.map((r) => ({ id: r._id, authorName: r.authorName, rating: r.rating, title: r.title ?? null, comment: r.comment, isVerified: r.isVerified, createdAt: new Date(r.createdAt).toISOString() }));
    return { product: mapped, related: relatedRows.map((p) => mapProductDoc(p, rel2)) };
  } catch (err) {
    // Sample data is for local development only; never mask a production outage with fake products.
    if (process.env.NODE_ENV === "production") throw err;
    const product = DEV_PRODUCTS.find((p) => p.slug === slug) ?? null;
    return { product, related: product ? DEV_PRODUCTS.filter((p) => p.id !== product.id).slice(0, 4) : [] };
  }
});

export const getAllBlogPosts = cache(async (): Promise<BlogArticle[]> => {
  if (!isDatabaseConfigured()) return DEV_BLOGS;
  try {
    const db = await getDb();
    const posts = await db.collection<any>("blog_posts").find({ isPublished: true }).sort({ publishedAt: -1 }).toArray();
    return posts.map((p: any) => ({ id: p._id, title: p.title, slug: p.slug, excerpt: p.excerpt, content: p.content, coverImage: p.coverImage, category: p.category, authorName: p.authorName, readTime: p.readTime, publishedAt: new Date(p.publishedAt).toISOString(), seoTitle: p.seoTitle ?? null, seoDescription: p.seoDescription ?? null }));
  } catch (err) {
    // Sample data is for local development only; never mask a production outage with fake products.
    if (process.env.NODE_ENV === "production") throw err;
    return DEV_BLOGS;
  }
});

export const getBlogPostBySlug = cache(async (slug: string): Promise<BlogArticle | null> => {
  if (!isDatabaseConfigured()) return DEV_BLOGS.find((b) => b.slug === slug) ?? null;
  try {
    const db = await getDb();
    const p: any = await db.collection("blog_posts").findOne({ slug });
    if (!p || !p.isPublished) return null;
    return { id: p._id, title: p.title, slug: p.slug, excerpt: p.excerpt, content: p.content, coverImage: p.coverImage, category: p.category, authorName: p.authorName, readTime: p.readTime, publishedAt: new Date(p.publishedAt).toISOString(), seoTitle: p.seoTitle ?? null, seoDescription: p.seoDescription ?? null };
  } catch (err) {
    // Sample data is for local development only; never mask a production outage with fake products.
    if (process.env.NODE_ENV === "production") throw err;
    return DEV_BLOGS.find((b) => b.slug === slug) ?? null;
  }
});

export const getAllStores = cache(async (): Promise<StoreShowroom[]> => {
  if (!isDatabaseConfigured()) return DEV_STORES;
  try {
    const db = await getDb();
    const stores = await db.collection<any>("store_locations").find({ isActive: true }).sort({ isFlagship: -1, city: 1 }).toArray();
    return stores.map((s: any) => ({ id: s._id, name: s.name, city: s.city, state: s.state, address: s.address, phone: s.phone, email: s.email ?? null, hours: s.hours, mapUrl: s.mapUrl, imageUrl: s.imageUrl, isFlagship: s.isFlagship }));
  } catch (err) {
    // Sample data is for local development only; never mask a production outage with fake products.
    if (process.env.NODE_ENV === "production") throw err;
    return DEV_STORES;
  }
});




