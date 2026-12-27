import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ChevronRight } from "lucide-react";
import { getProductBySlug } from "@/lib/catalog";
import { getEffectivePrice } from "@/lib/format";
import { ProductShowcase } from "@/components/product/ProductShowcase";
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
          className="flex flex-wrap items-center gap-1.5 text-[13px] font-medium text-[#524C43]"
        >
          <Link href="/" className="hover:text-[#17140F]">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-[#8A8275]" />
          <Link href="/shop" className="hover:text-[#17140F]">
            Shop
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-[#8A8275]" />
          <Link
            href={`/shop?brand=${product.brand.slug}`}
            className="hover:text-[#17140F]"
          >
            {product.brand.name}
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-[#8A8275]" />
          <span className="text-[#17140F] truncate">
            {product.name}
          </span>
        </nav>

        {/* Two-Column Product Overview */}
        <ProductShowcase product={product} />

        {/* Technical Specifications Grid */}
        {specRows.length > 0 && (
          <section className="pt-14 border-t border-[#E5DFD3]">
            <h2 className="font-editorial text-3xl text-[#17140F] mb-6">
              Specifications
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 rounded-2xl overflow-hidden border border-[#E5DFD3]">
              {specRows.map((row, idx) => (
                <div
                  key={row.label}
                  className={`flex items-center justify-between gap-4 px-5 py-3.5 border-b border-[#E5DFD3] ${
                    idx % 2 === 0 ? "md:border-r" : ""
                  } bg-[#F5F2EB]/55`}
                >
                  <span className="text-sm text-[#524C43]">
                    {row.label}
                  </span>
                  <span className="text-sm font-semibold text-[#17140F] text-right">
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
          <section className="pt-14 border-t border-[#E5DFD3]">
            <div className="flex items-end justify-between mb-8">
              <h2 className="font-editorial text-3xl text-[#17140F]">
                More watches you may like
              </h2>
              <Link
                href="/shop"
                className="text-sm font-semibold text-[#17140F] underline underline-offset-4 decoration-[#FFCD1F] decoration-2 hover:decoration-[#17140F]"
              >
                See all watches
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10">
              {related.slice(0, 3).map((item) => (
                <WatchCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
