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
 * Mobile-first horology hero:
 * - On phones (< sm): unobstructed 16:10 watch photograph on top, cleanly aligned copy & CTAs
 *   below on #11100E so text never obscures the watch dial, balanced slide tabs & 2x2 budget grid.
 * - On tablet/desktop (sm+): full-bleed photographic stage with directional scrim and right-lit dial.
 * Supports touch swipe, keyboard ArrowLeft/ArrowRight, hover/focus pause, and reduced motion.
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
      <div className="relative sm:min-h-[580px] lg:min-h-[660px] flex flex-col justify-between">
        {/* Image stage: unobstructed 16:10 frame on mobile, full-bleed background on sm+ */}
        <div className="relative w-full aspect-[16/10] sm:aspect-auto sm:absolute sm:inset-0 overflow-hidden bg-[#11100E]">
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
                  className="object-cover object-center sm:object-[68%_center]"
                />
              </div>
            );
          })}

          {/* Mobile subtle bottom blend into #11100E copy block */}
          <div
            aria-hidden="true"
            className="sm:hidden absolute inset-x-0 bottom-0 h-16 z-[1] bg-gradient-to-t from-[#11100E] to-transparent"
          />

          {/* Compact mobile slide controls tucked cleanly at bottom-right of image */}
          {slides.length > 1 && (
            <div className="sm:hidden flex items-center gap-1.5 absolute bottom-3 right-3 z-20">
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous slide"
                className="w-9 h-9 rounded-full border border-white/25 bg-[#11100E]/60 backdrop-blur-sm text-white flex items-center justify-center active:bg-white active:text-[#11100E]"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next slide"
                className="w-9 h-9 rounded-full border border-white/25 bg-[#11100E]/60 backdrop-blur-sm text-white flex items-center justify-center active:bg-white active:text-[#11100E]"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Desktop/tablet directional scrims */}
        <div
          aria-hidden="true"
          className="hidden sm:block absolute inset-0 z-[1] bg-gradient-to-r from-[#11100E]/92 via-[#11100E]/58 to-transparent"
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
        <div className="relative z-10 atelier-container flex-1 flex flex-col justify-center pt-3 pb-6 sm:py-16 lg:py-20">
          <div
            key={activeBanner.id}
            className="w-full sm:max-w-[540px] flex flex-col items-start text-left space-y-3.5 sm:space-y-6"
          >
            <h1 className="font-editorial text-[clamp(2rem,8.5vw,2.6rem)] sm:text-[clamp(3.25rem,6vw,5.1rem)] leading-[1.02] tracking-[-0.03em] text-white">
              {activeBanner.title}
            </h1>

            {activeBanner.description && (
              <p className="max-w-[44ch] text-[15px] sm:text-lg leading-relaxed text-[#E9E4D9]">
                {activeBanner.description}
              </p>
            )}

            <div className="w-full sm:w-auto flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-5 pt-1.5">
              <Link
                href={activeBanner.ctaHref || "/shop"}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[48px] sm:min-h-[50px] rounded-full bg-[#FFC815] hover:bg-[#EBB300] text-[#11100E] px-7 py-3 text-[15px] font-bold transition-colors shadow-[0_10px_24px_-10px_rgba(0,0,0,0.45)]"
              >
                {activeBanner.ctaLabel || "Shop all watches"}
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>

              {secondaryBanner && (
                <Link
                  href={secondaryBanner.ctaHref || "/shop"}
                  className="inline-flex items-center justify-start min-h-[42px] px-1 text-sm font-semibold text-white/90 hover:text-[#FFC815] underline underline-offset-4 decoration-white/35 hover:decoration-[#FFC815] transition-colors"
                >
                  {secondaryBanner.ctaLabel || "Explore more"}
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Bottom aligned bar: slide switcher + budget buttons */}
        <div className="relative z-10 border-t border-white/12 bg-[#11100E]/85 sm:bg-[#11100E]/80 backdrop-blur-md">
          <div className="atelier-container py-4 flex flex-col-reverse lg:flex-row lg:items-center lg:justify-between gap-4">
            {/* Budget chips: crisp 2x2 grid on phones, inline row on sm+ */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
              <span className="text-[12px] sm:text-[13px] font-medium text-white/70 shrink-0 sm:pr-1">
                Shop by budget
              </span>
              <div className="grid grid-cols-2 sm:flex sm:flex-nowrap items-center gap-2">
                {tiers.map((t) => (
                  <Link
                    key={t.value}
                    href={`/shop?budget=${t.value}`}
                    className="inline-flex items-center justify-center min-h-[40px] sm:min-h-[38px] rounded-full border border-white/22 bg-white/8 hover:bg-[#FFC815] hover:border-[#FFC815] hover:text-[#11100E] text-white px-3.5 sm:px-4 text-[13px] font-semibold tabular-nums transition-colors whitespace-nowrap"
                  >
                    {t.label}
                  </Link>
                ))}
              </div>
            </div>

            {/* Slide tabs: balanced full-width 2-col on mobile, compact inline on desktop */}
            {slides.length > 1 && (
              <div
                className="grid grid-cols-2 sm:flex sm:items-center gap-3 sm:gap-5 shrink-0"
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
                      className={`group flex flex-col items-start gap-1.5 min-h-[38px] justify-center text-left min-w-0 transition-colors ${
                        isActive ? "text-white" : "text-white/55 hover:text-white/90"
                      }`}
                    >
                      <span className="text-[12px] sm:text-[13px] font-semibold truncate w-full">
                        {slide.subtitle || slide.title}
                      </span>
                      <span className="relative block h-[2.5px] w-full sm:min-w-[84px] rounded-full bg-white/20 overflow-hidden">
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
