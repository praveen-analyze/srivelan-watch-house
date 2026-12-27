"use client";

import { useEffect, useRef, useState, ViewTransition } from "react";
import Image from "next/image";
import { blurFor } from "@/lib/blur-data";
import Link from "next/link";
import { Check, Eye, Heart, ShoppingBag, Star } from "lucide-react";
import type { WatchProduct } from "@/lib/types";
import { formatINR, getDiscountPercent, getEffectivePrice, isDynamicImage } from "@/lib/format";
import { useStore } from "@/components/providers/StoreProvider";

interface WatchCardProps {
  product: WatchProduct;
}

export function WatchCard({ product }: WatchCardProps) {
  const { addToCart, isWishlisted, toggleWishlist, setQuickViewProduct } = useStore();
  const variants = (product.colorVariants ?? []).filter((v) => v && v.colorName && v.imageUrl);
  const [selectedColorId, setSelectedColorId] = useState<string | null>(
    variants[0]?.id ?? null
  );
  const [added, setAdded] = useState(false);
  const addedTimer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (addedTimer.current) window.clearTimeout(addedTimer.current);
    };
  }, []);

  const selectedColor =
    variants.find((v) => v.id === selectedColorId) ?? variants[0] ?? null;

  const primaryImage =
    selectedColor?.imageUrl ??
    product.images.find((i) => i.isPrimary)?.url ??
    product.images[0]?.url ??
    "/images/watch-steel-blue.jpg";
  const effectivePrice = getEffectivePrice(product.price, product.discountPrice);
  const discountPct =
    product.discountPercent || getDiscountPercent(product.price, product.discountPrice);
  const wishlisted = isWishlisted(product.id);
  const soldOut = product.stock <= 0;

  const handleAdd = () => {
    if (soldOut) return;
    addToCart(product, 1, selectedColor);
    setAdded(true);
    if (addedTimer.current) window.clearTimeout(addedTimer.current);
    addedTimer.current = window.setTimeout(() => setAdded(false), 1200);
  };

  return (
    <article className="watch-card flex flex-col">
      {/* Large 3:4 pedestal — always shows full uncropped watch photo */}
      <div className="relative aspect-[3/4] overflow-hidden rounded-[20px] bg-[#F2EFE8] border border-[#E4DED2]/80">
        <ViewTransition name={`watch-${product.slug}`} share="morph" default="none">
          <Link href={`/watches/${product.slug}`} className="relative block h-full w-full">
            <Image
              src={primaryImage}
              alt={selectedColor ? `${product.name} — ${selectedColor.colorName}` : product.name}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              unoptimized={isDynamicImage(primaryImage)}
              placeholder={isDynamicImage(primaryImage) ? "empty" : "blur"}
              blurDataURL={isDynamicImage(primaryImage) ? undefined : blurFor(primaryImage)}
              className="watch-card-media object-contain transition-transform duration-500 ease-out"
            />
          </Link>
        </ViewTransition>

        {/* Single meaningful status badge */}
        {(soldOut || product.isTrending) && (
          <span
            className={`absolute top-3 left-3 z-10 pointer-events-none rounded-full px-3 py-1 text-[11px] font-bold ${
              soldOut
                ? "bg-[#11100E] text-white"
                : "bg-white text-[#11100E] border border-[#E4DED2] shadow-xs"
            }`}
          >
            {soldOut ? "Sold out" : "Popular"}
          </span>
        )}

        {/* Touch-friendly 44px wishlist + desktop quick-view pill */}
        <div className="absolute top-2.5 right-2.5 z-10 flex flex-col gap-2">
          <button
            type="button"
            onClick={() => toggleWishlist(product.id, product.name)}
            aria-label={wishlisted ? "Remove from saved" : "Save watch"}
            aria-pressed={wishlisted}
            className="w-10 h-10 flex items-center justify-center rounded-full bg-white/95 text-[#11100E] border border-[#E4DED2] hover:border-[#11100E] shadow-xs transition-colors"
          >
            <Heart
              className="w-[18px] h-[18px]"
              fill={wishlisted ? "#D63318" : "none"}
              stroke={wishlisted ? "#D63318" : "currentColor"}
            />
          </button>
          <button
            type="button"
            onClick={() => setQuickViewProduct(product)}
            aria-label="Quick view watch"
            className="watch-card-quick hidden md:flex w-10 h-10 items-center justify-center rounded-full bg-white/95 text-[#11100E] border border-[#E4DED2] hover:border-[#11100E] shadow-xs opacity-0 translate-y-1 transition-all duration-200"
          >
            <Eye className="w-[18px] h-[18px]" />
          </button>
        </div>
      </div>

      {/* Card copy & interactive controls */}
      <div className="pt-4 flex flex-col flex-1 gap-2">
        <div className="flex items-start justify-between gap-2">
          <Link href={`/watches/${product.slug}`} className="block flex-1 min-w-0">
            <h3 className="font-sans text-[16px] font-semibold text-[#11100E] line-clamp-2 leading-snug hover:underline underline-offset-4 decoration-[#FFC815] decoration-2">
              {product.name}
            </h3>
          </Link>
          {product.reviewCount > 0 && (
            <span className="tabular-nums inline-flex items-center gap-1 text-[13px] font-semibold text-[#514B42] shrink-0 pt-0.5">
              <Star className="w-3.5 h-3.5 text-[#EBB300]" fill="currentColor" />
              {product.ratingAvg.toFixed(1)}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5 tabular-nums">
          <span className="font-editorial text-[1.5rem] sm:text-[1.65rem] font-extrabold leading-none text-[#11100E]">
            {formatINR(effectivePrice)}
          </span>
          {discountPct > 0 && (
            <>
              <span className="text-[13px] text-[#635C52] line-through">{formatINR(product.price)}</span>
              <span className="text-[13px] font-bold text-[#D63318]">{discountPct}% off</span>
            </>
          )}
        </div>

        {variants.length > 0 && (
          <div className="flex items-center gap-2 pt-0.5" role="group" aria-label="Watch colours">
            {variants.map((v) => {
              const active = selectedColor?.id === v.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  title={v.colorName}
                  aria-label={`Select colour ${v.colorName}`}
                  aria-pressed={active}
                  onClick={() => setSelectedColorId(v.id)}
                  className={`w-6 h-6 rounded-full border-2 transition-transform ${
                    active
                      ? "border-[#11100E] ring-2 ring-[#FFC815] scale-105"
                      : "border-white ring-1 ring-black/20"
                  }`}
                  style={{ backgroundColor: v.colorHex }}
                />
              );
            })}
          </div>
        )}

        <button
          type="button"
          disabled={soldOut}
          onClick={handleAdd}
          className={`mt-auto min-h-[46px] w-full rounded-full text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors ${
            soldOut
              ? "bg-[#F2EFE8] text-[#7A7368]"
              : added
              ? "bg-emerald-700 text-white"
              : "bg-[#11100E] text-white hover:bg-[#FFC815] hover:text-[#11100E]"
          }`}
        >
          {soldOut ? (
            "Sold out"
          ) : added ? (
            <>
              <Check className="w-4 h-4" /> Added to bag
            </>
          ) : (
            <>
              <ShoppingBag className="w-4 h-4" /> Add to bag
            </>
          )}
        </button>
      </div>
    </article>
  );
}
