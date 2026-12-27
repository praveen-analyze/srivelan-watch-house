/**
 * Single source of truth for the starter catalogue.
 * Used by `npm run db:seed` (MongoDB) and by the local-development fallback
 * (src/lib/sample-dev-fallback.ts). Budget store: every watch is ₹50 – ₹500.
 */

export const STORE_NAME = "Sree Velan Watch House";


export const STORE_BRANDS = [
  {
    name: "Sree Velan",
    slug: "sree-velan",
    country: "India",
    description: "Simple, good-looking everyday watches at honest prices.",
  },
];

export const STORE_CATEGORIES = [
  { name: "Analog", slug: "analog", description: "Classic dial and hands for everyday wear.", sortOrder: 1 },
  { name: "Digital", slug: "digital", description: "LED and LCD watches with alarm and backlight.", sortOrder: 2 },
  { name: "Sports", slug: "sports", description: "Strong, light watches for active days.", sortOrder: 3 },
  { name: "Kids", slug: "kids", description: "Colourful, easy-to-read watches for children.", sortOrder: 4 },
];

type Gender = "MEN" | "WOMEN" | "UNISEX";

export interface StoreProductSeed {
  name: string;
  slug: string;
  sku: string;
  categorySlug: string;
  gender: Gender;
  summary: string;
  price: number; // MRP
  salePrice: number | null; // selling price, null = no discount
  gallery: string[];
  stock: number;
  isTrending: boolean;
  isFeatured: boolean;
  spec: {
    movement: string;
    caseMaterial: string;
    caseDiameter: string;
    dialColor: string;
    strapMaterial: string;
    strapColor: string;
    glassType: string;
    waterResistance: string;
  };
}

const IMG = {
  steel: "/images/watch-steel-blue.jpg",
  black: "/images/watch-diver-black.jpg",
  gold: "/images/watch-gold-leather.jpg",
  panda: "/images/watch-chrono-panda.jpg",
  men: "/images/collection-mens.jpg",
  women: "/images/collection-womens.jpg",
  trend: "/images/collection-trending.jpg",
};

export const STORE_PRODUCTS: StoreProductSeed[] = [
  {
    name: "Kids Cartoon Digital Watch",
    slug: "kids-cartoon-digital-watch",
    sku: "SVW-KID-001",
    categorySlug: "kids",
    gender: "UNISEX",
    summary: "Bright digital watch with soft strap and easy-to-read display.",
    price: 99,
    salePrice: 50,
    gallery: [IMG.trend],
    stock: 40,
    isTrending: true,
    isFeatured: true,
    spec: { movement: "Digital Quartz", caseMaterial: "Plastic", caseDiameter: "32 mm", dialColor: "Multicolour", strapMaterial: "Silicone", strapColor: "Blue", glassType: "Acrylic", waterResistance: "Splash resistant" },
  },
  {
    name: "Kids Colour Analog Watch",
    slug: "kids-colour-analog-watch",
    sku: "SVW-KID-002",
    categorySlug: "kids",
    gender: "UNISEX",
    summary: "Simple analog watch to help kids learn to tell time.",
    price: 149,
    salePrice: 79,
    gallery: [IMG.women],
    stock: 35,
    isTrending: false,
    isFeatured: true,
    spec: { movement: "Quartz", caseMaterial: "Alloy", caseDiameter: "30 mm", dialColor: "White", strapMaterial: "Silicone", strapColor: "Pink", glassType: "Acrylic", waterResistance: "Splash resistant" },
  },
  {
    name: "Basic LED Digital Watch",
    slug: "basic-led-digital-watch",
    sku: "SVW-DIG-001",
    categorySlug: "digital",
    gender: "UNISEX",
    summary: "Clear LED time and date display with a soft rubber strap.",
    price: 199,
    salePrice: 99,
    gallery: [IMG.black],
    stock: 50,
    isTrending: true,
    isFeatured: true,
    spec: { movement: "Digital Quartz", caseMaterial: "Plastic", caseDiameter: "40 mm", dialColor: "Black", strapMaterial: "Rubber", strapColor: "Black", glassType: "Acrylic", waterResistance: "Splash resistant" },
  },
  {
    name: "Digital Sports Watch with Backlight",
    slug: "digital-sports-watch-with-backlight",
    sku: "SVW-DIG-002",
    categorySlug: "digital",
    gender: "MEN",
    summary: "Stopwatch, alarm and night backlight in one tough watch.",
    price: 249,
    salePrice: 149,
    gallery: [IMG.black, IMG.men],
    stock: 30,
    isTrending: true,
    isFeatured: false,
    spec: { movement: "Digital Quartz", caseMaterial: "Plastic", caseDiameter: "44 mm", dialColor: "Black", strapMaterial: "Rubber", strapColor: "Black", glassType: "Acrylic", waterResistance: "30 m" },
  },
  {
    name: "Multi-Alarm Digital Watch",
    slug: "multi-alarm-digital-watch",
    sku: "SVW-DIG-003",
    categorySlug: "digital",
    gender: "UNISEX",
    summary: "Daily alarm, countdown timer and calendar for everyday use.",
    price: 299,
    salePrice: 179,
    gallery: [IMG.steel],
    stock: 25,
    isTrending: false,
    isFeatured: false,
    spec: { movement: "Digital Quartz", caseMaterial: "Alloy", caseDiameter: "42 mm", dialColor: "Grey", strapMaterial: "Silicone", strapColor: "Grey", glassType: "Acrylic", waterResistance: "30 m" },
  },
  {
    name: "Sports Rubber Strap Analog Watch",
    slug: "sports-rubber-strap-analog-watch",
    sku: "SVW-SPT-001",
    categorySlug: "sports",
    gender: "MEN",
    summary: "Bold analog dial on a comfortable rubber strap.",
    price: 299,
    salePrice: 199,
    gallery: [IMG.black, IMG.panda],
    stock: 28,
    isTrending: true,
    isFeatured: true,
    spec: { movement: "Quartz", caseMaterial: "Alloy", caseDiameter: "43 mm", dialColor: "Black", strapMaterial: "Rubber", strapColor: "Black", glassType: "Mineral Glass", waterResistance: "30 m" },
  },
  {
    name: "Dual Time Sports Watch",
    slug: "dual-time-sports-watch",
    sku: "SVW-SPT-002",
    categorySlug: "sports",
    gender: "MEN",
    summary: "Analog and digital display together for an active look.",
    price: 399,
    salePrice: 249,
    gallery: [IMG.panda, IMG.men],
    stock: 20,
    isTrending: false,
    isFeatured: true,
    spec: { movement: "Analog-Digital Quartz", caseMaterial: "Alloy", caseDiameter: "46 mm", dialColor: "Black & Orange", strapMaterial: "Silicone", strapColor: "Black", glassType: "Mineral Glass", waterResistance: "30 m" },
  },
  {
    name: "Classic Black Dial Men's Watch",
    slug: "classic-black-dial-mens-watch",
    sku: "SVW-ANA-001",
    categorySlug: "analog",
    gender: "MEN",
    summary: "Clean black dial with a simple strap for office and daily wear.",
    price: 349,
    salePrice: 199,
    gallery: [IMG.gold, IMG.men],
    stock: 32,
    isTrending: true,
    isFeatured: true,
    spec: { movement: "Quartz", caseMaterial: "Alloy", caseDiameter: "40 mm", dialColor: "Black", strapMaterial: "Synthetic Leather", strapColor: "Black", glassType: "Mineral Glass", waterResistance: "Splash resistant" },
  },
  {
    name: "Brown Strap Casual Men's Watch",
    slug: "brown-strap-casual-mens-watch",
    sku: "SVW-ANA-002",
    categorySlug: "analog",
    gender: "MEN",
    summary: "Casual analog watch with a brown strap that goes with everything.",
    price: 399,
    salePrice: 249,
    gallery: [IMG.gold],
    stock: 24,
    isTrending: false,
    isFeatured: true,
    spec: { movement: "Quartz", caseMaterial: "Alloy", caseDiameter: "41 mm", dialColor: "Cream", strapMaterial: "Synthetic Leather", strapColor: "Brown", glassType: "Mineral Glass", waterResistance: "Splash resistant" },
  },
  {
    name: "Silver Chain Men's Watch",
    slug: "silver-chain-mens-watch",
    sku: "SVW-ANA-003",
    categorySlug: "analog",
    gender: "MEN",
    summary: "Silver-tone metal chain strap with a blue dial.",
    price: 499,
    salePrice: 349,
    gallery: [IMG.steel, IMG.men],
    stock: 18,
    isTrending: true,
    isFeatured: false,
    spec: { movement: "Quartz", caseMaterial: "Alloy", caseDiameter: "40 mm", dialColor: "Blue", strapMaterial: "Metal Chain", strapColor: "Silver", glassType: "Mineral Glass", waterResistance: "Splash resistant" },
  },
  {
    name: "Executive Steel Men's Watch",
    slug: "executive-steel-mens-watch",
    sku: "SVW-ANA-004",
    categorySlug: "analog",
    gender: "MEN",
    summary: "Our best men's analog watch with a steel-look chain and date window.",
    price: 500,
    salePrice: null,
    gallery: [IMG.steel, IMG.trend],
    stock: 15,
    isTrending: false,
    isFeatured: true,
    spec: { movement: "Quartz", caseMaterial: "Stainless Steel Back", caseDiameter: "41 mm", dialColor: "Silver", strapMaterial: "Metal Chain", strapColor: "Silver", glassType: "Mineral Glass", waterResistance: "30 m" },
  },
  {
    name: "Women's Mini Dial Watch",
    slug: "womens-mini-dial-watch",
    sku: "SVW-WMN-001",
    categorySlug: "analog",
    gender: "WOMEN",
    summary: "Small, light dial with a slim strap for everyday wear.",
    price: 349,
    salePrice: 199,
    gallery: [IMG.women],
    stock: 30,
    isTrending: true,
    isFeatured: true,
    spec: { movement: "Quartz", caseMaterial: "Alloy", caseDiameter: "28 mm", dialColor: "White", strapMaterial: "Synthetic Leather", strapColor: "Tan", glassType: "Mineral Glass", waterResistance: "Splash resistant" },
  },
  {
    name: "Women's Rose Gold Bracelet Watch",
    slug: "womens-rose-gold-bracelet-watch",
    sku: "SVW-WMN-002",
    categorySlug: "analog",
    gender: "WOMEN",
    summary: "Rose gold tone bracelet watch for parties and gifting.",
    price: 449,
    salePrice: 299,
    gallery: [IMG.women, IMG.gold],
    stock: 22,
    isTrending: true,
    isFeatured: true,
    spec: { movement: "Quartz", caseMaterial: "Alloy", caseDiameter: "30 mm", dialColor: "Champagne", strapMaterial: "Metal Bracelet", strapColor: "Rose Gold", glassType: "Mineral Glass", waterResistance: "Splash resistant" },
  },
  {
    name: "Women's Gold Tone Chain Watch",
    slug: "womens-gold-tone-chain-watch",
    sku: "SVW-WMN-003",
    categorySlug: "analog",
    gender: "WOMEN",
    summary: "Gold tone chain strap with a small round dial.",
    price: 499,
    salePrice: 399,
    gallery: [IMG.gold, IMG.women],
    stock: 16,
    isTrending: false,
    isFeatured: false,
    spec: { movement: "Quartz", caseMaterial: "Alloy", caseDiameter: "30 mm", dialColor: "Gold", strapMaterial: "Metal Chain", strapColor: "Gold", glassType: "Mineral Glass", waterResistance: "Splash resistant" },
  },
];

export const STORE_BANNERS = [
  {
    placement: "ANNOUNCEMENT",
    title: "Watches from just ₹50 • Nothing above ₹500",
    ctaLabel: "Shop Now",
    ctaHref: "/shop",
    imageUrl: null as string | null,
    subtitle: null as string | null,
    description: null as string | null,
  },
  {
    placement: "ANNOUNCEMENT",
    title: "Pay easily with UPI QR, GPay, PhonePe & Paytm",
    ctaLabel: "Shop Now",
    ctaHref: "/shop",
    imageUrl: null,
    subtitle: null,
    description: null,
  },
  {
    placement: "HERO",
    title: "Stylish watches from ₹50",
    subtitle: "Budget friendly",
    description: "Analog, digital, sports and kids watches. Nothing costs more than ₹500.",
    imageUrl: "/images/hero-chronograph.jpg",
    ctaLabel: "Shop All Watches",
    ctaHref: "/shop",
  },
  {
    placement: "HERO",
    title: "Gift a watch under ₹500",
    subtitle: "Men • Women • Kids",
    description: "Pick a watch for everyone at home without spending a lot.",
    imageUrl: "/images/hero-atelier.jpg",
    ctaLabel: "See Gift Ideas",
    ctaHref: "/shop?sort=price-asc",
  },
  {
    placement: "DISCOVER",
    title: "Men's Watches",
    subtitle: null,
    description: "Analog, digital and sports",
    imageUrl: "/images/collection-mens.jpg",
    ctaLabel: "Shop Men",
    ctaHref: "/shop?gender=MEN",
  },
  {
    placement: "DISCOVER",
    title: "Women's Watches",
    subtitle: null,
    description: "Slim straps and bracelet styles",
    imageUrl: "/images/collection-womens.jpg",
    ctaLabel: "Shop Women",
    ctaHref: "/shop?gender=WOMEN",
  },
  {
    placement: "DISCOVER",
    title: "Kids' Watches",
    subtitle: null,
    description: "Fun colours from ₹50",
    imageUrl: "/images/collection-trending.jpg",
    ctaLabel: "Shop Kids",
    ctaHref: "/shop?category=kids",
  },
];

export const STORE_COUPONS = [
  {
    code: "WELCOME10",
    description: "10% off on orders above ₹200 (up to ₹50 savings)",
    discountType: "PERCENTAGE",
    discountValue: 10,
    minOrderAmount: 200,
    minOrderValue: 200,
    maxDiscount: 50,
    isActive: true,
  },
];
