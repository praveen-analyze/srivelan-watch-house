"use client";

import Image from "next/image";
import Link from "next/link";
import { Eye, Heart, ShoppingBag, Star } from "lucide-react";
import type { WatchProduct } from "@/lib/types";
import { formatINR, getDiscountPercent, getEffectivePrice } from "@/lib/format";
import { useStore } from "@/components/providers/StoreProvider";

interface WatchCardProps {
  product: WatchProduct;
}

export function WatchCard({ product }: WatchCardProps) {
  const { addToCart, isWishlisted, toggleWishlist, setQuickViewProduct } = useStore();
  const primaryImage =
    product.images.find((i) => i.isPrimary)?.url ??
    product.images[0]?.url ??
    "/images/watch-steel-blue.jpg";
  const effectivePrice = getEffectivePrice(product.price, product.discountPrice);
  const discountPct =
    product.discountPercent || getDiscountPercent(product.price, product.discountPrice);
  const wishlisted = isWishlisted(product.id);

  return (
    <article className="group relative flex flex-col bg-white border border-[#E3DFD4] transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-[#0B1B34]/40 hover:shadow-[0_16px_36px_rgba(11,27,52,0.08)]">
      {/* Studio Pedestal */}
      <div className="relative aspect-square overflow-hidden bg-[#F4F1EA]">
        <Link href={`/watches/${product.slug}`} className="relative block h-full w-full">
          <Image
            src={primaryImage}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
          />
        </Link>

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10 pointer-events-none">
          {discountPct > 0 && (
            <span className="tabular-nums bg-[#0B1B34] text-[#DFC073] text-[10px] font-semibold tracking-[0.14em] uppercase px-2.5 py-1">
              -{discountPct}% Offer
            </span>
          )}
          {product.isLuxury && (
            <span className="bg-white/95 text-[#0B1B34] border border-[#E3DFD4] text-[10px] font-semibold tracking-[0.14em] uppercase px-2.5 py-1">
              Collector
            </span>
          )}
        </div>

        {/* Wishlist & Quick View */}
        <div className="absolute top-3 right-3 flex flex-col gap-2 z-10">
          <button
            type="button"
            onClick={() => toggleWishlist(product.id, product.name)}
            aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
            className={`w-9 h-9 flex items-center justify-center rounded-full border transition-all duration-200 ${
              wishlisted
                ? "bg-[#0B1B34] text-[#DFC073] border-[#0B1B34]"
                : "bg-white/95 text-[#0B1B34] border-[#E3DFD4] hover:border-[#0B1B34]"
            }`}
          >
            <Heart className="w-4 h-4" fill={wishlisted ? "currentColor" : "none"} />
          </button>
          <button
            type="button"
            onClick={() => setQuickViewProduct(product)}
            aria-label="Quick view watch"
            className="w-9 h-9 flex items-center justify-center rounded-full bg-white/95 text-[#0B1B34] border border-[#E3DFD4] hover:border-[#0B1B34] opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200"
          >
            <Eye className="w-4 h-4" />
          </button>
        </div>

        {/* Hover Add to Bag */}
        <div className="hidden md:block absolute inset-x-3 bottom-3 z-10 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200">
          <button
            type="button"
            disabled={product.stock <= 0}
            onClick={() => addToCart(product, 1)}
            className="w-full bg-[#0B1B34] hover:bg-[#13294D] disabled:bg-[#94A3B8] text-white text-[11px] font-semibold tracking-[0.16em] uppercase py-3 flex items-center justify-center gap-2 transition-colors shadow-lg"
          >
            <ShoppingBag className="w-3.5 h-3.5 text-[#DFC073]" />
            {product.stock > 0 ? "Add to Bag" : "Out of Stock"}
          </button>
        </div>
      </div>

      {/* Product Metadata */}
      <div className="p-4 sm:p-5 flex flex-col flex-1 justify-between gap-3">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <Link
              href={`/shop?brand=${product.brand.slug}`}
              className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#876314] hover:text-[#0B1B34] transition-colors"
            >
              {product.brand.name}
            </Link>
            <span className="tabular-nums inline-flex items-center gap-1 text-xs font-medium text-[#434E61]">
              <Star className="w-3.5 h-3.5 text-[#C9A44C]" fill="currentColor" />
              {product.ratingAvg.toFixed(1)}
            </span>
          </div>

          <Link href={`/watches/${product.slug}`} className="block">
            <h3 className="font-sans text-[15px] font-semibold text-[#0F172A] line-clamp-2 min-h-[2.6rem] leading-snug group-hover:text-[#0B1B34] transition-colors">
              {product.name}
            </h3>
          </Link>

          {product.specification && (
            <p className="font-mono-tech text-[11px] text-[#434E61] truncate">
              {product.specification.caseDiameter} • {product.specification.movement}
            </p>
          )}
        </div>

        <div className="pt-3 border-t border-[#EEEAE0] flex flex-col gap-2.5 mt-auto">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 tabular-nums">
            <span className="text-sm sm:text-base font-bold text-[#0B1B34]">
              {formatINR(effectivePrice)}
            </span>
            {discountPct > 0 && (
              <span className="text-[11px] sm:text-xs text-[#596475] line-through">
                {formatINR(product.price)}
              </span>
            )}
          </div>
          <button
            type="button"
            disabled={product.stock <= 0}
            onClick={() => addToCart(product, 1)}
            className="md:hidden w-full py-2 bg-[#0B1B34] disabled:bg-[#94A3B8] text-white text-[10px] font-semibold uppercase tracking-[0.14em]"
          >
            {product.stock > 0 ? "Add to Bag" : "Out of Stock"}
          </button>
        </div>
      </div>
    </article>
  );
}
