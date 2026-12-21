import type {
  BlogArticle,
  StoreShowroom,
  StorefrontBanner,
  WatchBrand,
  WatchCategory,
  WatchProduct,
  WatchReview,
} from "@/lib/types";
import {
  STORE_BANNERS,
  STORE_BRANDS,
  STORE_CATEGORIES,
  STORE_NAME,
  STORE_PRODUCTS,
} from "@/lib/store-data";

/**
 * Development preview data used ONLY when MONGODB_URI is not configured
 * (or, in development, when the database is unreachable). Built from the same
 * source as the database seed so both always match.
 */
export const DEV_BRANDS: WatchBrand[] = STORE_BRANDS.map((b) => ({
  id: `b-${b.slug}`,
  name: b.name,
  slug: b.slug,
  country: b.country,
  description: b.description,
  logoUrl: null,
  isFeatured: true,
}));

export const DEV_CATEGORIES: WatchCategory[] = STORE_CATEGORIES.map((c) => ({
  id: `c-${c.slug}`,
  name: c.name,
  slug: c.slug,
  description: c.description,
}));

const catMap = Object.fromEntries(DEV_CATEGORIES.map((c) => [c.slug, c]));

export const DEV_PRODUCTS: WatchProduct[] = STORE_PRODUCTS.map((p, i) => {
  const discountPrice = p.salePrice && p.salePrice < p.price ? p.salePrice : null;
  return {
    id: `p-${i + 1}`,
    name: p.name,
    slug: p.slug,
    sku: p.sku,
    gender: p.gender,
    shortSummary: p.summary,
    description: `${p.summary} Comfortable to wear every day and priced to be easy on your pocket.`,
    price: p.price,
    discountPrice,
    discountPercent: discountPrice ? Math.round(((p.price - discountPrice) / p.price) * 100) : 0,
    warranty: "Store warranty",
    isTrending: p.isTrending,
    isFeatured: p.isFeatured,
    isLuxury: false,
    ratingAvg: 0,
    reviewCount: 0,
    seoTitle: `${p.name} | ${STORE_NAME}`,
    seoDescription: p.summary,
    brand: DEV_BRANDS[0],
    category: catMap[p.categorySlug],
    images: p.gallery.map((url, idx) => ({
      id: `img-${i + 1}-${idx}`,
      url,
      alt: `${p.name} view ${idx + 1}`,
      isPrimary: idx === 0,
    })),
    specification: {
      ...p.spec,
      caliber: null,
      powerReserve: null,
      caseThickness: null,
      claspType: null,
    },
    stock: p.stock,
  };
});

export const DEV_BANNERS: StorefrontBanner[] = STORE_BANNERS.map((b, i) => ({
  id: `ban-${i + 1}`,
  placement: b.placement as StorefrontBanner["placement"],
  title: b.title,
  subtitle: b.subtitle,
  description: b.description,
  imageUrl: b.imageUrl,
  ctaLabel: b.ctaLabel,
  ctaHref: b.ctaHref,
}));

export const DEV_REVIEWS: WatchReview[] = [];
export const DEV_STORES: StoreShowroom[] = [];
export const DEV_BLOGS: BlogArticle[] = [];
