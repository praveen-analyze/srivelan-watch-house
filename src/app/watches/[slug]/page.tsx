import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ChevronRight, Star } from "lucide-react";
import { getProductBySlug } from "@/lib/catalog";
import { formatINR, getDiscountPercent, getEffectivePrice } from "@/lib/format";
import { ProductGallery } from "@/components/product/ProductGallery";
import { ProductDetailActions } from "@/components/product/ProductDetailActions";
import { ProductReviewsSection } from "@/components/product/ProductReviewsSection";
import { WatchCard } from "@/components/ui/WatchCard";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { product } = await getProductBySlug(slug);
  if (!product) {
    return { title: "Watch Not Found" };
  }
  return {
    // the layout template already appends the store name, so drop it if the stored title has it
    title: (product.seoTitle || `${product.name} | ${product.brand.name}`).replace(/\s*\|\s*Sree Velan Watch House\s*$/i, ""),
    description: product.seoDescription || product.shortSummary || product.description,
    alternates: {
      canonical: `/watches/${product.slug}`,
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { product, related } = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const effectivePrice = getEffectivePrice(product.price, product.discountPrice);
  const discountPct =
    product.discountPercent ||
    getDiscountPercent(product.price, product.discountPrice);

  const specRows = product.specification
    ? [
        { label: "Brand", value: product.brand.name },
        { label: "Category", value: product.category.name },
        { label: "Gender", value: product.gender },
        { label: "Movement", value: product.specification.movement },
        { label: "Caliber", value: product.specification.caliber || "Manufacturer Caliber" },
        { label: "Power Reserve", value: product.specification.powerReserve || "Standard" },
        { label: "Case Material", value: product.specification.caseMaterial },
        { label: "Case Diameter", value: product.specification.caseDiameter },
        { label: "Case Thickness", value: product.specification.caseThickness || "Standard Profile" },
        { label: "Dial Colour", value: product.specification.dialColor },
        { label: "Strap Material", value: product.specification.strapMaterial },
        { label: "Strap Colour", value: product.specification.strapColor || "Standard" },
        { label: "Clasp Type", value: product.specification.claspType || "Standard Clasp" },
        { label: "Crystal", value: product.specification.glassType },
        { label: "Water Resistance", value: product.specification.waterResistance },
        { label: "Warranty", value: product.warranty },
      ]
    : [];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    sku: product.sku,
    description: product.description,
    brand: {
      "@type": "Brand",
      name: product.brand.name,
    },
    offers: {
      "@type": "Offer",
      priceCurrency: "INR",
      price: effectivePrice,
      availability:
        product.stock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
    },
  };

  return (
    <div className="bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="atelier-container py-8 sm:py-12 space-y-16">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-1.5 text-xs uppercase tracking-[0.14em] text-[#555555]"
        >
          <Link href="/" className="hover:text-[#111111]">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link href="/shop" className="hover:text-[#111111]">
            Shop
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link
            href={`/shop?brand=${product.brand.slug}`}
            className="hover:text-[#111111]"
          >
            {product.brand.name}
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-[#111111] font-semibold truncate">
            {product.name}
          </span>
        </nav>

        {/* Two-Column Product Overview */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <div className="lg:col-span-6 lg:sticky lg:top-24">
            <ProductGallery images={product.images} productName={product.name} viewName={`watch-${product.slug}`} />
          </div>

          <div className="lg:col-span-6 space-y-6">
            <div>
              <Link
                href={`/shop?brand=${product.brand.slug}`}
                className="text-xs font-semibold tracking-[0.18em] uppercase text-[#6B6B6B] hover:text-[#111111]"
              >
                {product.brand.name}
              </Link>
              <h1 className="font-editorial text-3xl sm:text-5xl font-medium text-[#111111] mt-1.5 leading-[1.08]">
                {product.name}
              </h1>
              <div className="flex flex-wrap items-center gap-4 mt-3 text-xs text-[#555555]">
                <span className="font-mono-tech">SKU: {product.sku}</span>
                <span className="tabular-nums inline-flex items-center gap-1 text-[#111111] font-semibold">
                  <Star className="w-3.5 h-3.5 text-[#E0A526]" fill="currentColor" />
                  {product.ratingAvg.toFixed(1)} ({product.reviewCount} reviews)
                </span>
              </div>
            </div>

            {/* Price */}
            <div className="py-5 border-y border-[#E6E6E6] flex flex-wrap items-baseline gap-3.5 tabular-nums">
              <span className="text-3xl sm:text-4xl font-bold text-[#111111]">
                {formatINR(effectivePrice)}
              </span>
              {discountPct > 0 && (
                <>
                  <span className="text-lg text-[#555555] line-through">
                    {formatINR(product.price)}
                  </span>
                  <span className="px-2.5 py-1 bg-[#111111] text-[#FFFFFF] text-[10px] font-semibold tracking-[0.16em] uppercase">
                    Save {discountPct}%
                  </span>
                </>
              )}
              <span className="text-xs text-[#555555] ml-auto">
                Incl. of all taxes
              </span>
            </div>

            {/* Description */}
            <p className="text-sm sm:text-base text-[#111111] leading-relaxed max-w-[65ch]">
              {product.description}
            </p>

            {/* Interactive Purchase & Delivery Controls */}
            <ProductDetailActions product={product} />
          </div>
        </div>

        {/* Technical Specifications Grid */}
        {specRows.length > 0 && (
          <section className="pt-14 border-t border-[#E6E6E6]">
            <h2 className="font-editorial text-3xl font-medium text-[#111111] mb-6">
              Technical Specifications
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 border-t border-l border-[#E6E6E6]">
              {specRows.map((row) => (
                <div
                  key={row.label}
                  className="flex items-center justify-between gap-4 px-5 py-3.5 border-r border-b border-[#E6E6E6] bg-[#F7F7F7]/60"
                >
                  <span className="text-xs uppercase tracking-wider text-[#555555]">
                    {row.label}
                  </span>
                  <span className="text-sm font-semibold text-[#111111] text-right">
                    {row.value}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Customer Reviews */}
        <ProductReviewsSection
          productId={product.id}
          initialReviews={product.reviews ?? []}
        />

        {/* Related Watches */}
        {related.length > 0 && (
          <section className="pt-14 border-t border-[#E6E6E6]">
            <div className="flex items-end justify-between mb-8">
              <h2 className="font-editorial text-3xl font-medium text-[#111111]">
                Related Watches
              </h2>
              <Link
                href="/shop"
                className="text-xs font-semibold tracking-[0.16em] uppercase text-[#111111] hover:text-[#6B6B6B]"
              >
                Explore All →
              </Link>
            </div>
            <div data-stagger className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              {related.map((item) => (
                <WatchCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
