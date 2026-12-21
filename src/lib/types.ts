export type GenderType = "MEN" | "WOMEN" | "UNISEX";

export interface WatchSpecification {
  movement: string;
  caliber: string | null;
  powerReserve: string | null;
  caseMaterial: string;
  caseDiameter: string;
  caseThickness: string | null;
  dialColor: string;
  strapMaterial: string;
  strapColor: string | null;
  claspType: string | null;
  glassType: string;
  waterResistance: string;
}

export interface WatchBrand {
  id: string;
  name: string;
  slug: string;
  country: string | null;
  description: string | null;
  logoUrl: string | null;
  isFeatured: boolean;
}

export interface WatchCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
}

export interface WatchReview {
  id: string;
  authorName: string;
  rating: number;
  title: string | null;
  comment: string;
  isVerified: boolean;
  createdAt: string;
  productName?: string;
  productSlug?: string;
}

export interface WatchColorVariant {
  id: string;
  colorName: string;
  colorHex: string;
  imageUrl: string;
  stock?: number | null;
}

export interface WatchProduct {
  id: string;
  name: string;
  slug: string;
  sku: string;
  gender: GenderType;
  shortSummary: string | null;
  description: string;
  price: number;
  discountPrice: number | null;
  discountPercent: number;
  warranty: string;
  isTrending: boolean;
  isFeatured: boolean;
  isLuxury: boolean;
  ratingAvg: number;
  reviewCount: number;
  seoTitle: string | null;
  seoDescription: string | null;
  brand: WatchBrand;
  category: WatchCategory;
  images: Array<{
    id: string;
    url: string;
    alt: string | null;
    isPrimary: boolean;
  }>;
  colorVariants?: WatchColorVariant[];
  specification: WatchSpecification | null;
  stock: number;
  reviews?: WatchReview[];
}

export interface StorefrontBanner {
  id: string;
  placement: "ANNOUNCEMENT" | "HERO" | "DISCOVER" | "SHOP_FEED";
  title: string;
  subtitle: string | null;
  description: string | null;
  imageUrl: string | null;
  ctaLabel: string | null;
  ctaHref: string | null;
  product?: {
    id: string;
    name: string;
    slug: string;
    price: number;
    discountPrice: number | null;
    brandName: string;
  } | null;
}

export interface BlogArticle {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage: string;
  category: string;
  authorName: string;
  readTime: string;
  publishedAt: string;
  seoTitle: string | null;
  seoDescription: string | null;
}

export interface StoreShowroom {
  id: string;
  name: string;
  city: string;
  state: string;
  address: string;
  phone: string;
  email: string | null;
  hours: string;
  mapUrl: string;
  imageUrl: string | null;
  isFlagship: boolean;
}
