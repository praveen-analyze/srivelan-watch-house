"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import type { StorefrontBanner } from "@/lib/types";

export function HeroCarousel({ banners }: { banners: StorefrontBanner[] }) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (banners.length <= 1) return;
    const id = setInterval(() => {
      setActive((prev) => (prev + 1) % banners.length);
    }, 6500);
    return () => clearInterval(id);
  }, [banners.length]);

  if (!banners.length) return null;

  return (
    <section
      aria-label="Featured watch collections"
      className="relative w-full h-[540px] sm:h-[600px] lg:h-[660px] bg-[#071224] overflow-hidden"
    >
      {banners.map((slide, idx) => {
        const isCurrent = idx === active;
        return (
          <div
            key={slide.id}
            className={`absolute inset-0 transition-opacity duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
              isCurrent ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"
            }`}
          >
            <Image
              src={slide.imageUrl || "/images/hero-chronograph.jpg"}
              alt={slide.title}
              fill
              priority={idx === 0}
              sizes="100vw"
              className="object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#071224]/92 via-[#071224]/55 to-[#071224]/15" />

            <div className="relative h-full atelier-container flex items-center">
              <div className="max-w-2xl text-white space-y-6">
                <h1 className="font-editorial text-4xl sm:text-5xl lg:text-[4.25rem] font-medium leading-[1.03] tracking-[-0.02em]">
                  {slide.title}
                </h1>
                {slide.description && (
                  <p className="text-base sm:text-lg text-white/85 leading-relaxed max-w-xl">
                    {slide.description}
                  </p>
                )}
                <div className="flex flex-wrap items-center gap-3.5 pt-2">
                  <Link
                    href={slide.ctaHref || "/shop"}
                    className="inline-flex items-center gap-2.5 bg-[#C9A44C] hover:bg-[#DFC073] text-[#071224] text-xs font-bold tracking-[0.16em] uppercase px-7 py-4 transition-colors"
                  >
                    {slide.ctaLabel || "Shop Now"}
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    href="/shop"
                    className="inline-flex items-center gap-2 border border-white/45 hover:border-[#DFC073] hover:text-[#DFC073] text-white text-xs font-semibold tracking-[0.16em] uppercase px-7 py-4 transition-colors"
                  >
                    Explore Collection
                  </Link>
                </div>
              </div>
            </div>
          </div>
        );
      })}

      {/* Carousel Controls */}
      {banners.length > 1 && (
        <div className="absolute bottom-7 inset-x-0 z-20 pointer-events-none">
          <div className="atelier-container flex items-center justify-between">
            <div className="flex items-center gap-2 pointer-events-auto">
              {banners.map((b, idx) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setActive(idx)}
                  aria-label={`Go to slide ${idx + 1}`}
                  className={`h-1.5 transition-all duration-300 ${
                    idx === active ? "w-10 bg-[#C9A44C]" : "w-4 bg-white/40 hover:bg-white/70"
                  }`}
                />
              ))}
            </div>

            <div className="flex items-center gap-2 pointer-events-auto">
              <span className="font-mono-tech text-xs text-white/80 mr-2 tabular-nums">
                {String(active + 1).padStart(2, "0")} / {String(banners.length).padStart(2, "0")}
              </span>
              <button
                type="button"
                onClick={() =>
                  setActive((prev) => (prev - 1 + banners.length) % banners.length)
                }
                aria-label="Previous slide"
                className="w-10 h-10 flex items-center justify-center border border-white/30 bg-[#071224]/60 text-white hover:border-[#C9A44C] hover:text-[#DFC073] transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setActive((prev) => (prev + 1) % banners.length)}
                aria-label="Next slide"
                className="w-10 h-10 flex items-center justify-center border border-white/30 bg-[#071224]/60 text-white hover:border-[#C9A44C] hover:text-[#DFC073] transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
