"use client";

import { useState } from "react";
import { usePresence } from "@/lib/use-presence";
import Image from "next/image";
import { blurFor } from "@/lib/blur-data";
import Link from "next/link";
import { Heart, ShieldCheck, ShoppingBag, X } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { formatINR, getDiscountPercent, getEffectivePrice, isDynamicImage } from "@/lib/format";

export function QuickViewModal() {
  const {
    quickViewProduct: liveProduct,
    setQuickViewProduct,
    addToCart,
    isWishlisted,
    toggleWishlist,
  } = useStore();

  const { value: quickViewProduct, closing } = usePresence(liveProduct);
  const [selectedColorMap, setSelectedColorMap] = useState<Record<string, string>>({});
  if (!quickViewProduct) return null;

  const p = quickViewProduct;
  const variants = (p.colorVariants ?? []).filter((v) => v && v.colorName && v.imageUrl);
  const activeColorId = selectedColorMap[p.id] ?? variants[0]?.id ?? null;
  const selectedColor = variants.find((v) => v.id === activeColorId) ?? variants[0] ?? null;
  const primaryImage =
    selectedColor?.imageUrl ??
    p.images.find((i) => i.isPrimary)?.url ??
    p.images[0]?.url ??
    "/images/watch-steel-blue.jpg";
  const effectivePrice = getEffectivePrice(p.price, p.discountPrice);
  const discountPct = p.discountPercent || getDiscountPercent(p.price, p.discountPrice);
  const wishlisted = isWishlisted(p.id);

  return (
    <div
      data-closing={closing}
      className="m-backdrop fixed inset-0 z-[100] flex items-center justify-center bg-[#111111]/70 backdrop-blur-xs p-4"
      onClick={() => setQuickViewProduct(null)}
    >
      <div
        data-closing={closing}
        className="m-pop relative w-full max-w-3xl bg-white border border-[#E6E6E6] shadow-[0_32px_64px_rgba(7,18,36,0.28)] grid grid-cols-1 md:grid-cols-2 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => setQuickViewProduct(null)}
          aria-label="Close quick view"
          className="absolute top-4 right-4 z-10 w-9 h-9 flex items-center justify-center bg-white border border-[#E6E6E6] hover:border-[#111111]"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="relative aspect-square bg-[#F3F3F3]">
          <Image
            src={primaryImage}
            alt={selectedColor ? `${p.name} — ${selectedColor.colorName}` : p.name}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 400px"
            unoptimized={isDynamicImage(primaryImage)}
            placeholder={isDynamicImage(primaryImage) ? "empty" : "blur"}
            blurDataURL={isDynamicImage(primaryImage) ? undefined : blurFor(primaryImage)}
          />
        </div>

        <div className="p-6 md:p-8 flex flex-col justify-between gap-5">
          <div>
            <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#6B6B6B]">
              {p.brand.name}
            </p>
            <h2 className="font-editorial text-2xl md:text-3xl font-medium text-[#111111] mt-1">
              {p.name}
            </h2>
            <p className="font-mono-tech text-xs text-[#555555] mt-1">SKU: {p.sku}</p>

            <div className="flex items-baseline gap-3 mt-4 tabular-nums">
              <span className="text-2xl font-bold text-[#111111]">
                {formatINR(effectivePrice)}
              </span>
              {discountPct > 0 && (
                <>
                  <span className="text-sm text-[#555555] line-through">
                    {formatINR(p.price)}
                  </span>
                  <span className="text-xs font-semibold text-[#6B6B6B] uppercase tracking-wider">
                    Save {discountPct}%
                  </span>
                </>
              )}
            </div>

            <p className="text-sm text-[#555555] leading-relaxed mt-4">
              {p.shortSummary ?? p.description}
            </p>

            {variants.length > 0 && (
              <div className="mt-4 space-y-1.5">
                <p className="text-[11px] uppercase tracking-wider text-[#555555]">
                  Colour: <strong className="text-[#111111]">{selectedColor?.colorName}</strong>
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {variants.map((v) => {
                    const active = selectedColor?.id === v.id;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setSelectedColorMap((prev) => ({ ...prev, [p.id]: v.id }))}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 border text-[11px] ${
                          active
                            ? "border-[#111111] bg-[#111111] text-white"
                            : "border-[#E6E6E6] bg-white text-[#111111]"
                        }`}
                      >
                        <span
                          className="w-3 h-3 rounded-full border border-black/25"
                          style={{ backgroundColor: v.colorHex }}
                        />
                        {v.colorName}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {p.specification && (
              <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5 mt-5 pt-4 border-t border-[#E6E6E6] text-xs">
                <div>
                  <dt className="text-[#555555] uppercase tracking-wider text-[10px]">Movement</dt>
                  <dd className="text-[#111111] font-semibold mt-0.5">{p.specification.movement}</dd>
                </div>
                <div>
                  <dt className="text-[#555555] uppercase tracking-wider text-[10px]">Case</dt>
                  <dd className="font-mono-tech text-[#111111] font-semibold mt-0.5">{p.specification.caseDiameter}</dd>
                </div>
                <div>
                  <dt className="text-[#555555] uppercase tracking-wider text-[10px]">Crystal</dt>
                  <dd className="text-[#111111] font-semibold mt-0.5">{p.specification.glassType}</dd>
                </div>
                <div>
                  <dt className="text-[#555555] uppercase tracking-wider text-[10px]">Water Resistance</dt>
                  <dd className="font-mono-tech text-[#111111] font-semibold mt-0.5">{p.specification.waterResistance}</dd>
                </div>
              </dl>
            )}
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs text-[#555555]">
              <ShieldCheck className="w-4 h-4 text-[#6B6B6B] shrink-0" />
              <span>{p.warranty}</span>
            </div>
            <div className="flex gap-2.5">
              <button
                type="button"
                disabled={p.stock <= 0}
                onClick={() => {
                  addToCart(p, 1, selectedColor);
                  setQuickViewProduct(null);
                }}
                className="flex-1 bg-[#111111] hover:bg-[#2B2B2B] disabled:bg-[#AAAAAA] text-white text-xs font-semibold tracking-[0.16em] uppercase py-3.5 flex items-center justify-center gap-2 transition-colors"
              >
                <ShoppingBag className="w-4 h-4 text-[#FFFFFF]" />
                {p.stock > 0 ? "Add to Bag" : "Out of Stock"}
              </button>
              <button
                type="button"
                onClick={() => toggleWishlist(p.id, p.name)}
                aria-label="Toggle wishlist"
                className="w-12 border border-[#E6E6E6] hover:border-[#111111] flex items-center justify-center transition-colors"
              >
                <Heart
                  className="w-4 h-4"
                  fill={wishlisted ? "#111111" : "none"}
                  color="#111111"
                />
              </button>
            </div>
            <Link
              href={`/watches/${p.slug}`}
              onClick={() => setQuickViewProduct(null)}
              className="block text-center text-xs font-semibold uppercase tracking-[0.16em] text-[#111111] hover:text-[#6B6B6B] pt-1"
            >
              View Full Specifications →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
