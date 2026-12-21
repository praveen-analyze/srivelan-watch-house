"use client";

import { useState, ViewTransition } from "react";
import Image from "next/image";
import { blurFor } from "@/lib/blur-data";
import Link from "next/link";
import { Eye, Heart, Star } from "lucide-react";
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

  return (
    <article className="group relative flex flex-col bg-white">
      <div className="relative aspect-square overflow-hidden bg-[#F3F3F3]">
        <ViewTransition name={`watch-${product.slug}`} share="morph" default="none">
        <Link href={`/watches/${product.slug}`} className="relative block h-full w-full">
          <Image
            src={primaryImage}
            alt={selectedColor ? `${product.name} — ${selectedColor.colorName}` : product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            unoptimized={isDynamicImage(primaryImage)}
            placeholder={isDynamicImage(primaryImage) ? "empty" : "blur"}
            blurDataURL={isDynamicImage(primaryImage) ? undefined : blurFor(primaryImage)}
            className="object-cover transition-transform duration-700 group-hover:scale-[1.05]"
          />
        </Link>
        </ViewTransition>

        <div className="absolute top-2 left-2 z-10 flex flex-col gap-1 pointer-events-none">
          {soldOut ? (
            <span className="bg-[#111111] text-white text-[10px] font-semibold tracking-[0.12em] uppercase px-2 py-1">
              Sold out
            </span>
          ) : (
            product.isTrending && (
              <span className="bg-[#111111] text-white text-[10px] font-semibold tracking-[0.12em] uppercase px-2 py-1">
                New
              </span>
            )
          )}
        </div>

        <div className="absolute top-2 right-2 z-10 flex flex-col gap-2">
          <button
            type="button"
            onClick={() => toggleWishlist(product.id, product.name)}
            aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
            className="w-8 h-8 flex items-center justify-center rounded-full bg-white/95 text-[#111111] hover:bg-white shadow-sm"
          >
            <Heart className="w-4 h-4" fill={wishlisted ? "#C8102E" : "none"} stroke={wishlisted ? "#C8102E" : "currentColor"} />
          </button>
          <button
            type="button"
            onClick={() => setQuickViewProduct(product)}
            aria-label="Quick view watch"
            className="hidden md:flex w-8 h-8 items-center justify-center rounded-full bg-white/95 text-[#111111] shadow-sm opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <Eye className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="pt-3 flex flex-col flex-1 gap-1.5 text-center">
        <Link href={`/watches/${product.slug}`} className="block">
          <h3 className="font-editorial text-[15px] sm:text-[17px] uppercase tracking-[0.04em] text-[#111111] line-clamp-2 min-h-[2.5rem] leading-tight">
            {product.name}
          </h3>
        </Link>

        {product.reviewCount > 0 && (
          <p className="tabular-nums inline-flex items-center justify-center gap-1 text-[11px] text-[#555555]">
            <Star className="w-3 h-3 text-[#E0A526]" fill="currentColor" />
            {product.ratingAvg.toFixed(1)} ({product.reviewCount})
          </p>
        )}

        <div className="flex flex-wrap items-baseline justify-center gap-x-2 tabular-nums">
          <span className="text-sm sm:text-[15px] font-semibold text-[#C8102E]">
            {formatINR(effectivePrice)}
          </span>
          {discountPct > 0 && (
            <>
              <span className="text-xs text-[#888888] line-through">{formatINR(product.price)}</span>
              <span className="text-[11px] font-semibold text-[#111111]">{discountPct}% off</span>
            </>
          )}
        </div>

        {variants.length > 0 && (
          <div className="flex items-center justify-center gap-1.5 py-0.5">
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
                  className={`w-4 h-4 rounded-full border transition-transform ${
                    active ? "border-[#111111] ring-1 ring-[#111111] scale-110" : "border-black/25"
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
          onClick={() => addToCart(product, 1, selectedColor)}
          className="mt-1.5 w-full py-2.5 border border-[#111111] text-[#111111] hover:bg-[#111111] hover:text-white disabled:border-[#CCCCCC] disabled:text-[#AAAAAA] disabled:hover:bg-transparent text-[11px] font-semibold tracking-[0.16em] uppercase transition-colors"
        >
          {soldOut ? "Sold out" : "Add to cart"}
        </button>
      </div>
    </article>
  );
}
