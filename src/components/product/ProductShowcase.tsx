"use client";

import { useState } from "react";
import Link from "next/link";
import { Star } from "lucide-react";
import type { WatchColorVariant, WatchProduct } from "@/lib/types";
import { formatINR, getDiscountPercent, getEffectivePrice } from "@/lib/format";
import { ProductGallery } from "@/components/product/ProductGallery";
import { ProductDetailActions } from "@/components/product/ProductDetailActions";

export function ProductShowcase({ product }: { product: WatchProduct }) {
  const variants: WatchColorVariant[] = (product.colorVariants ?? []).filter(
    (v) => v && v.colorName && v.imageUrl
  );
  const [selectedColorId, setSelectedColorId] = useState<string | null>(
    variants[0]?.id ?? null
  );
  const [colorSeq, setColorSeq] = useState(0);

  const selectedColor =
    variants.find((v) => v.id === selectedColorId) ?? variants[0] ?? null;

  // Combine product images with any distinct colour variant images so thumbnails show everything
  const mergedImages = [...product.images];
  for (const v of variants) {
    if (!mergedImages.some((img) => img.url === v.imageUrl)) {
      mergedImages.push({
        id: `color-${v.id}`,
        url: v.imageUrl,
        alt: `${product.name} — ${v.colorName}`,
        isPrimary: false,
      });
    }
  }

  const effectivePrice = getEffectivePrice(product.price, product.discountPrice);
  const discountPct =
    product.discountPercent || getDiscountPercent(product.price, product.discountPrice);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
      <div className="lg:col-span-6 lg:sticky lg:top-24">
        <ProductGallery
          images={mergedImages}
          productName={product.name}
          viewName={`watch-${product.slug}`}
          activeImageUrl={selectedColor?.imageUrl ?? null}
          activeToken={`${selectedColor?.id ?? "none"}:${colorSeq}`}
        />
      </div>

      <div className="lg:col-span-6 space-y-6">
        <div>
          <Link
            href={`/shop?brand=${product.brand.slug}`}
            className="text-xs font-semibold tracking-[0.18em] uppercase text-[#635D54] hover:text-[#17140F]"
          >
            {product.brand.name}
          </Link>
          <h1 className="font-editorial text-3xl sm:text-5xl font-medium text-[#17140F] mt-1.5 leading-[1.08]">
            {product.name}
          </h1>
          <div className="flex flex-wrap items-center gap-4 mt-3 text-xs text-[#4F4A42]">
            <span className="font-mono-tech">SKU: {product.sku}</span>
            <span className="tabular-nums inline-flex items-center gap-1 text-[#17140F] font-semibold">
              <Star className="w-3.5 h-3.5 text-[#D9361A]" fill="currentColor" />
              {product.ratingAvg.toFixed(1)} ({product.reviewCount} reviews)
            </span>
          </div>
        </div>

        {/* Price */}
        <div className="py-5 border-y border-[#E7E1D5] flex flex-wrap items-baseline gap-3.5 tabular-nums">
          <span className="text-3xl sm:text-4xl font-bold text-[#17140F]">
            {formatINR(effectivePrice)}
          </span>
          {discountPct > 0 && (
            <>
              <span className="text-lg text-[#4F4A42] line-through">
                {formatINR(product.price)}
              </span>
              <span className="px-2.5 py-1 bg-[#17140F] text-[#FFFFFF] text-[10px] font-semibold tracking-[0.16em] uppercase">
                Save {discountPct}%
              </span>
            </>
          )}
          <span className="text-xs text-[#4F4A42] ml-auto">Incl. of all taxes</span>
        </div>

        {/* Colour Selector */}
        {variants.length > 0 && (
          <div className="space-y-2.5">
            <p className="text-xs uppercase tracking-[0.14em] text-[#4F4A42]">
              Colour:{" "}
              <span className="text-[#17140F] font-semibold">
                {selectedColor?.colorName}
              </span>
            </p>
            <div className="flex flex-wrap gap-2.5">
              {variants.map((variant) => {
                const active = selectedColor?.id === variant.id;
                return (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={() => {
                      setSelectedColorId(variant.id);
                      setColorSeq((n) => n + 1);
                    }}
                    aria-pressed={active}
                    className={`inline-flex items-center gap-2 px-3 py-2 border text-xs transition-colors ${
                      active
                        ? "border-[#17140F] bg-[#17140F] text-white font-semibold"
                        : "border-[#E7E1D5] bg-white text-[#17140F] hover:border-[#17140F]"
                    }`}
                  >
                    <span
                      className="w-4 h-4 rounded-full border border-black/25 shrink-0"
                      style={{ backgroundColor: variant.colorHex }}
                    />
                    <span>{variant.colorName}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Description */}
        <p className="text-sm sm:text-base text-[#17140F] leading-relaxed max-w-[65ch]">
          {product.description}
        </p>

        {/* Interactive Purchase & Delivery Controls */}
        <ProductDetailActions product={product} selectedColor={selectedColor} />
      </div>
    </div>
  );
}
