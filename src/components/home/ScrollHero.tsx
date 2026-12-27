"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { blurFor } from "@/lib/blur-data";
import { isDynamicImage } from "@/lib/format";
import { HERO_POSTER } from "@/lib/hero-video";
import type { StorefrontBanner } from "@/lib/types";

interface Tier {
  value: string;
  label: string;
}

const SLIDE_INTERVAL_MS = 6500;

/**
 * Mobile-first full-bleed horology hero.
 * Supports touch swipe (phones), keyboard arrows, hover/focus pause,
 * animated active slide progress bar, and instant budget filtering.
 */
export function ScrollHero({
  banners,
  tiers,
}: {
  banners: StorefrontBanner[];
  tiers: readonly Tier[];
}) {
  const slides = banners.length > 0 ? banners : [];
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  const safeIndex = slides.length > 0 ? activeIndex % slides.length : 0;

  useEffect(() => {
    if (slides.length <= 1 || paused) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, SLIDE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [slides.length, paused]);

  if (slides.length === 0) return null;

  const activeBanner = slides[safeIndex];
  const secondaryBanner = slides.length > 1 ? slides[(safeIndex + 1) % slides.length] : null;

  const goPrev = () => setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
  const goNext = () => setActiveIndex((prev) => (prev + 1) % slides.length);

  const handleTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    if (!t) return;
    touchStartX.current = t.clientX;
    touchStartY.current = t.clientY;
    setPaused(true);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const t = e.changedTouches[0];
    if (touchStartX.current !== null && touchStartY.current !== null && t && slides.length > 1) {
      const dx = t.clientX - touchStartX.current;
      const dy = t.clientY - touchStartY.current;
      // Only trigger swipe when horizontal drag clearly dominates vertical scroll
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        if (dx < 0) goNext();
        else goPrev();
      }
    }
    touchStartX.current = null;
    touchStartY.current = null;
    setPaused(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (slides.length <= 1) return;
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      goPrev();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      goNext();
    }
  };

  return (
    <section
      aria-label="Featured watches"
      aria-roledescription="carousel"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative overflow-hidden bg-[#11100E] text-white outline-none focus-visible:ring-2 focus-visible:ring-[#FFC815] focus-visible:ring-inset"
    >
      <div className="relative min-h-[500px] sm:min-h-[580px] lg:min-h-[660px] flex flex-col justify-between">
        {/* Background macro photographs */}
        {slides.map((slide, idx) => {
          const isActive = idx === safeIndex;
          const imgSrc = slide.imageUrl || HERO_POSTER;
          return (
            <div
              key={slide.id}
              data-active={isActive ? "true" : "false"}
              aria-hidden={!isActive}
              className={`hero-slide absolute inset-0 transition-opacity duration-700 ease-out ${
                isActive ? "opacity-100" : "opacity-0 pointer-events-none"
              }`}
            >
              <Image
                src={imgSrc}
                alt={isActive ? slide.title : ""}
                fill
                preload={idx === 0}
                fetchPriority={idx === 0 ? "high" : "low"}
                unoptimized={isDynamicImage(imgSrc)}
                placeholder={isDynamicImage(imgSrc) ? "empty" : "blur"}
                blurDataURL={isDynamicImage(imgSrc) ? undefined : blurFor(imgSrc)}
                sizes="100vw"
                className="object-cover object-[70%_35%] sm:object-[68%_center]"
              />
            </div>
          );
        })}

        {/* Directional scrim keeps text razor-sharp while lighting the watch dial */}
        <div
          aria-hidden="true"
          className="absolute inset-0 z-[1] bg-gradient-to-t from-[#11100E] via-[#11100E]/60 to-[#11100E]/20 sm:bg-gradient-to-r sm:from-[#11100E]/92 sm:via-[#11100E]/58 sm:to-transparent"
        />
        <div
          aria-hidden="true"
          className="hidden sm:block absolute inset-x-0 bottom-0 h-32 z-[1] bg-gradient-to-t from-[#11100E]/90 to-transparent"
        />

        {/* Desktop prev/next arrows */}
        {slides.length > 1 && (
          <div className="hidden lg:flex items-center gap-2 absolute top-6 right-8 z-20">
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous slide"
              className="w-11 h-11 rounded-full border border-white/20 bg-[#11100E]/45 backdrop-blur-sm hover:bg-white hover:text-[#11100E] text-white flex items-center justify-center transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next slide"
              className="w-11 h-11 rounded-full border border-white/20 bg-[#11100E]/45 backdrop-blur-sm hover:bg-white hover:text-[#11100E] text-white flex items-center justify-center transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        )}

        {/* Foreground content */}
        <div className="relative z-10 atelier-container flex-1 flex flex-col justify-end sm:justify-center pt-32 pb-8 sm:py-16 lg:py-20">
          <div key={activeBanner.id} className="max-w-[540px] space-y-4 sm:space-y-6">
            <h1 className="font-editorial text-[clamp(2.35rem,6.4vw,5.25rem)] leading-[0.98] tracking-[-0.035em] text-white">
              {activeBanner.title}
            </h1>

            {activeBanner.description && (
              <p className="max-w-[44ch] text-[15px] sm:text-lg leading-relaxed text-[#E9E4D9]">
                {activeBanner.description}
              </p>
            )}

            <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5 pt-2">
              <Link
                href={activeBanner.ctaHref || "/shop"}
                className="inline-flex items-center justify-center gap-2 min-h-[50px] rounded-full bg-[#FFC815] hover:bg-[#EBB300] text-[#11100E] px-7 py-3.5 text-[15px] font-bold transition-colors shadow-[0_10px_24px_-10px_rgba(0,0,0,0.45)]"
              >
                {activeBanner.ctaLabel || "Shop all watches"}
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>

              {secondaryBanner && (
                <Link
                  href={secondaryBanner.ctaHref || "/shop"}
                  className="inline-flex items-center justify-center sm:justify-start min-h-[44px] px-2 text-sm font-semibold text-white/90 hover:text-[#FFC815] underline underline-offset-4 decoration-white/35 hover:decoration-[#FFC815] transition-colors"
                >
                  {secondaryBanner.ctaLabel || "Explore more"}
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Bottom interactive rail: quick budgets + animated slide switcher */}
        <div className="relative z-10 border-t border-white/12 bg-[#11100E]/80 backdrop-blur-md">
          <div className="atelier-container py-3.5 sm:py-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3.5">
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar snap-x snap-mandatory -mx-4 px-4 sm:mx-0 sm:px-0">
              <span className="text-[13px] font-medium text-white/75 shrink-0 pr-1">
                Budget
              </span>
              {tiers.map((t) => (
                <Link
                  key={t.value}
                  href={`/shop?budget=${t.value}`}
                  className="snap-start shrink-0 inline-flex items-center min-h-[38px] rounded-full border border-white/22 bg-white/8 hover:bg-[#FFC815] hover:border-[#FFC815] hover:text-[#11100E] text-white px-4 text-[13px] font-semibold tabular-nums transition-colors"
                >
                  {t.label}
                </Link>
              ))}
            </div>

            {slides.length > 1 && (
              <div
                className="flex items-center gap-5 shrink-0"
                role="tablist"
                aria-label="Featured watch collections"
              >
                {slides.map((slide, idx) => {
                  const isActive = idx === safeIndex;
                  return (
                    <button
                      key={slide.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveIndex(idx)}
                      className={`group flex flex-col items-start gap-2 min-h-[38px] justify-center text-left transition-colors ${
                        isActive ? "text-white" : "text-white/55 hover:text-white/90"
                      }`}
                    >
                      <span className="text-[13px] font-semibold whitespace-nowrap">
                        {slide.subtitle || slide.title}
                      </span>
                      <span className="relative block h-[2.5px] w-full min-w-[76px] rounded-full bg-white/20 overflow-hidden">
                        {isActive && (
                          <span
                            key={`prog-${slide.id}-${safeIndex}`}
                            data-paused={paused ? "true" : "false"}
                            className="hero-progress-fill absolute inset-0 bg-[#FFC815]"
                          />
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
