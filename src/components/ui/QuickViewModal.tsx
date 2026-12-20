"use client";

import Image from "next/image";
import Link from "next/link";
import { Heart, ShieldCheck, ShoppingBag, X } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { formatINR, getDiscountPercent, getEffectivePrice } from "@/lib/format";

export function QuickViewModal() {
  const {
    quickViewProduct,
    setQuickViewProduct,
    addToCart,
    isWishlisted,
    toggleWishlist,
  } = useStore();

  if (!quickViewProduct) return null;

  const p = quickViewProduct;
  const primaryImage =
    p.images.find((i) => i.isPrimary)?.url ??
    p.images[0]?.url ??
    "/images/watch-steel-blue.jpg";
  const effectivePrice = getEffectivePrice(p.price, p.discountPrice);
  const discountPct = p.discountPercent || getDiscountPercent(p.price, p.discountPrice);
  const wishlisted = isWishlisted(p.id);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#071224]/70 backdrop-blur-xs p-4"
      onClick={() => setQuickViewProduct(null)}
    >
      <div
        className="relative w-full max-w-3xl bg-white border border-[#E3DFD4] shadow-[0_32px_64px_rgba(7,18,36,0.28)] grid grid-cols-1 md:grid-cols-2 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => setQuickViewProduct(null)}
          aria-label="Close quick view"
          className="absolute top-4 right-4 z-10 w-9 h-9 flex items-center justify-center bg-white border border-[#E3DFD4] hover:border-[#0B1B34]"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="relative aspect-square bg-[#F4F1EA]">
          <Image
            src={primaryImage}
            alt={p.name}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 400px"
          />
        </div>

        <div className="p-6 md:p-8 flex flex-col justify-between gap-5">
          <div>
            <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#876314]">
              {p.brand.name}
            </p>
            <h2 className="font-editorial text-2xl md:text-3xl font-medium text-[#0B1B34] mt-1">
              {p.name}
            </h2>
            <p className="font-mono-tech text-xs text-[#434E61] mt-1">SKU: {p.sku}</p>

            <div className="flex items-baseline gap-3 mt-4 tabular-nums">
              <span className="text-2xl font-bold text-[#0B1B34]">
                {formatINR(effectivePrice)}
              </span>
              {discountPct > 0 && (
                <>
                  <span className="text-sm text-[#596475] line-through">
                    {formatINR(p.price)}
                  </span>
                  <span className="text-xs font-semibold text-[#876314] uppercase tracking-wider">
                    Save {discountPct}%
                  </span>
                </>
              )}
            </div>

            <p className="text-sm text-[#434E61] leading-relaxed mt-4">
              {p.shortSummary ?? p.description}
            </p>

            {p.specification && (
              <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5 mt-5 pt-4 border-t border-[#E3DFD4] text-xs">
                <div>
                  <dt className="text-[#596475] uppercase tracking-wider text-[10px]">Movement</dt>
                  <dd className="text-[#0F172A] font-semibold mt-0.5">{p.specification.movement}</dd>
                </div>
                <div>
                  <dt className="text-[#596475] uppercase tracking-wider text-[10px]">Case</dt>
                  <dd className="font-mono-tech text-[#0F172A] font-semibold mt-0.5">{p.specification.caseDiameter}</dd>
                </div>
                <div>
                  <dt className="text-[#596475] uppercase tracking-wider text-[10px]">Crystal</dt>
                  <dd className="text-[#0F172A] font-semibold mt-0.5">{p.specification.glassType}</dd>
                </div>
                <div>
                  <dt className="text-[#596475] uppercase tracking-wider text-[10px]">Water Resistance</dt>
                  <dd className="font-mono-tech text-[#0F172A] font-semibold mt-0.5">{p.specification.waterResistance}</dd>
                </div>
              </dl>
            )}
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs text-[#434E61]">
              <ShieldCheck className="w-4 h-4 text-[#876314] shrink-0" />
              <span>{p.warranty}</span>
            </div>
            <div className="flex gap-2.5">
              <button
                type="button"
                disabled={p.stock <= 0}
                onClick={() => {
                  addToCart(p, 1);
                  setQuickViewProduct(null);
                }}
                className="flex-1 bg-[#0B1B34] hover:bg-[#13294D] disabled:bg-[#94A3B8] text-white text-xs font-semibold tracking-[0.16em] uppercase py-3.5 flex items-center justify-center gap-2 transition-colors"
              >
                <ShoppingBag className="w-4 h-4 text-[#DFC073]" />
                {p.stock > 0 ? "Add to Bag" : "Out of Stock"}
              </button>
              <button
                type="button"
                onClick={() => toggleWishlist(p.id, p.name)}
                aria-label="Toggle wishlist"
                className="w-12 border border-[#E3DFD4] hover:border-[#0B1B34] flex items-center justify-center transition-colors"
              >
                <Heart
                  className="w-4 h-4"
                  fill={wishlisted ? "#0B1B34" : "none"}
                  color="#0B1B34"
                />
              </button>
            </div>
            <Link
              href={`/watches/${p.slug}`}
              onClick={() => setQuickViewProduct(null)}
              className="block text-center text-xs font-semibold uppercase tracking-[0.16em] text-[#0B1B34] hover:text-[#876314] pt-1"
            >
              View Full Specifications →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
