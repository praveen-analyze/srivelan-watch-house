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
      className="m-backdrop fixed inset-0 z-[100] flex items-center justify-center bg-[#17140F]/70 backdrop-blur-xs p-4"
      onClick={() => setQuickViewProduct(null)}
    >
      <div
        data-closing={closing}
        className="m-pop relative w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-white rounded-[24px] border border-[#E4DED2] shadow-[0_32px_64px_rgba(17,16,14,0.28)] grid grid-cols-1 md:grid-cols-2"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => setQuickViewProduct(null)}
          aria-label="Close quick view"
          className="absolute top-3 right-3 z-10 w-10 h-10 rounded-full flex items-center justify-center bg-white/95 border border-[#E4DED2] hover:border-[#11100E] shadow-xs"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="relative aspect-[3/4] bg-[#F2EFE8]">
          <Image
            src={primaryImage}
            alt={selectedColor ? `${p.name} — ${selectedColor.colorName}` : p.name}
            fill
            className="object-contain"
            sizes="(max-width: 768px) 100vw, 400px"
            unoptimized={isDynamicImage(primaryImage)}
            placeholder={isDynamicImage(primaryImage) ? "empty" : "blur"}
            blurDataURL={isDynamicImage(primaryImage) ? undefined : blurFor(primaryImage)}
          />
        </div>

        <div className="p-6 md:p-8 flex flex-col justify-between gap-5">
          <div>
            <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#635D54]">
              {p.brand.name}
            </p>
            <h2 className="font-editorial text-2xl md:text-3xl font-medium text-[#17140F] mt-1">
              {p.name}
            </h2>
            <p className="font-mono-tech text-xs text-[#4F4A42] mt-1">SKU: {p.sku}</p>

            <div className="flex items-baseline gap-3 mt-4 tabular-nums">
              <span className="text-2xl font-bold text-[#17140F]">
                {formatINR(effectivePrice)}
              </span>
              {discountPct > 0 && (
                <>
                  <span className="text-sm text-[#4F4A42] line-through">
                    {formatINR(p.price)}
                  </span>
                  <span className="text-xs font-semibold text-[#635D54] uppercase tracking-wider">
                    Save {discountPct}%
                  </span>
                </>
              )}
            </div>

            <p className="text-sm text-[#4F4A42] leading-relaxed mt-4">
              {p.shortSummary ?? p.description}
            </p>

            {variants.length > 0 && (
              <div className="mt-4 space-y-1.5">
                <p className="text-[11px] uppercase tracking-wider text-[#4F4A42]">
                  Colour: <strong className="text-[#17140F]">{selectedColor?.colorName}</strong>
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
                            ? "border-[#17140F] bg-[#17140F] text-white"
                            : "border-[#E7E1D5] bg-white text-[#17140F]"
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
              <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5 mt-5 pt-4 border-t border-[#E7E1D5] text-xs">
                <div>
                  <dt className="text-[#4F4A42] uppercase tracking-wider text-[10px]">Movement</dt>
                  <dd className="text-[#17140F] font-semibold mt-0.5">{p.specification.movement}</dd>
                </div>
                <div>
                  <dt className="text-[#4F4A42] uppercase tracking-wider text-[10px]">Case</dt>
                  <dd className="font-mono-tech text-[#17140F] font-semibold mt-0.5">{p.specification.caseDiameter}</dd>
                </div>
                <div>
                  <dt className="text-[#4F4A42] uppercase tracking-wider text-[10px]">Crystal</dt>
                  <dd className="text-[#17140F] font-semibold mt-0.5">{p.specification.glassType}</dd>
                </div>
                <div>
                  <dt className="text-[#4F4A42] uppercase tracking-wider text-[10px]">Water Resistance</dt>
                  <dd className="font-mono-tech text-[#17140F] font-semibold mt-0.5">{p.specification.waterResistance}</dd>
                </div>
              </dl>
            )}
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs text-[#4F4A42]">
              <ShieldCheck className="w-4 h-4 text-[#635D54] shrink-0" />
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
                className="flex-1 min-h-[48px] rounded-full bg-[#11100E] hover:bg-[#FFC815] hover:text-[#11100E] disabled:bg-[#AAAAAA] text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors"
              >
                <ShoppingBag className="w-4 h-4" />
                {p.stock > 0 ? "Add to bag" : "Out of stock"}
              </button>
              <button
                type="button"
                onClick={() => toggleWishlist(p.id, p.name)}
                aria-label="Toggle wishlist"
                className="w-12 h-12 rounded-full border border-[#E4DED2] hover:border-[#11100E] flex items-center justify-center transition-colors"
              >
                <Heart
                  className="w-[18px] h-[18px]"
                  fill={wishlisted ? "#D63318" : "none"}
                  stroke={wishlisted ? "#D63318" : "#11100E"}
                />
              </button>
            </div>
            <Link
              href={`/watches/${p.slug}`}
              onClick={() => setQuickViewProduct(null)}
              className="block text-center text-sm font-semibold text-[#11100E] underline underline-offset-4 decoration-[#FFC815] decoration-2 hover:decoration-[#11100E] pt-1"
            >
              View full details
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
