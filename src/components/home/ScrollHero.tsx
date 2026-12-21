"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { blurFor } from "@/lib/blur-data";
import { isDynamicImage } from "@/lib/format";
import { HERO_POSTER, HERO_VIDEO } from "@/lib/hero-video";
import type { StorefrontBanner } from "@/lib/types";

interface Tier {
  value: string;
  label: string;
}

const DESKTOP = "(min-width: 768px)";
const MOTION_OK = "(prefers-reduced-motion: no-preference)";

/**
 * Hero. Everything here is real, visible content on first paint (poster, headline, buttons).
 * On screens 768px+ with motion allowed it becomes a pinned scroll scene:
 *   scroll  ->  the photo/video eases from a 1.1 zoom to 1, the headline lifts away,
 *               and the "shop by price" chips rise in from the bottom.
 * GSAP is loaded only in that case (dynamic import), so phones and reduced-motion visitors never download it.
 */
export function ScrollHero({ banner, tiers }: { banner: StorefrontBanner; tiers: readonly Tier[] }) {
  const sectionRef = useRef<HTMLElement>(null);
  const mediaRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const chipsRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoOn, setVideoOn] = useState(false);

  const poster = banner.imageUrl || HERO_POSTER;
  const hasVideo = Boolean(HERO_VIDEO.webm || HERO_VIDEO.mp4);

  // ---- Pinned scroll scene (desktop + motion allowed only) ----
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const query = window.matchMedia(`${DESKTOP} and ${MOTION_OK}`);
    let cancelled = false;
    let teardown: (() => void) | undefined;

    const start = async () => {
      if (teardown || !query.matches) return;
      const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      if (cancelled || teardown || !query.matches) return;
      gsap.registerPlugin(ScrollTrigger);

      const ctx = gsap.context(() => {
        const headerH = document.querySelector("header")?.getBoundingClientRect().height ?? 0;
        section.dataset.pinned = "true"; // reveals the chips row (hidden by default)
        gsap.set(chipsRef.current, { yPercent: 120, opacity: 0 });

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: section,
            start: `top top+=${Math.round(headerH)}`,
            end: () => `+=${Math.round(window.innerHeight * 0.9)}`,
            pin: true,
            scrub: 0.6,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });
        tl.fromTo(mediaRef.current, { scale: 1.1 }, { scale: 1, duration: 1 }, 0)
          .to(copyRef.current, { y: -60, opacity: 0, duration: 0.45 }, 0.3)
          .to(chipsRef.current, { yPercent: 0, opacity: 1, duration: 0.5 }, 0.5);
      }, section);
      ScrollTrigger.refresh();

      teardown = () => {
        ctx.revert();
        delete section.dataset.pinned;
        teardown = undefined;
      };
    };

    const onChange = () => {
      if (query.matches) void start();
      else teardown?.();
    };
    query.addEventListener("change", onChange);
    void start();

    return () => {
      cancelled = true;
      query.removeEventListener("change", onChange);
      teardown?.();
    };
  }, []);

  // ---- Background video: after the poster has painted, never for reduced motion / data-saver ----
  useEffect(() => {
    const video = videoRef.current;
    const section = sectionRef.current;
    if (!hasVideo || !video || !section) return;

    const conn = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    const blocked =
      !window.matchMedia(DESKTOP).matches ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      conn?.saveData === true ||
      /(^|-)2g$/.test(conn?.effectiveType ?? "");
    if (blocked) return;

    let observer: IntersectionObserver | undefined;
    let cancelled = false;
    const onVisibility = () => {
      if (document.hidden) video.pause();
      else if (section.getBoundingClientRect().bottom > 0) void video.play().catch(() => {});
    };

    const begin = () => {
      if (cancelled) return;
      const type = HERO_VIDEO.webm && video.canPlayType("video/webm") ? "webm" : "mp4";
      const src = type === "webm" ? HERO_VIDEO.webm : HERO_VIDEO.mp4 ?? HERO_VIDEO.webm;
      if (!src) return;
      video.src = src;
      video.addEventListener("playing", () => setVideoOn(true), { once: true });
      void video.play().catch(() => {});
      observer = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting && !document.hidden) void video.play().catch(() => {});
        else video.pause();
      });
      observer.observe(section);
      document.addEventListener("visibilitychange", onVisibility);
    };

    // Wait for the poster, then for an idle moment, so the video never competes with first paint.
    const img = section.querySelector("img");
    const afterPoster = () => {
      const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 500));
      idle(begin);
    };
    if (!img || img.complete) afterPoster();
    else img.addEventListener("load", afterPoster, { once: true });

    return () => {
      cancelled = true;
      observer?.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      video.pause();
    };
  }, [hasVideo]);

  return (
    <section
      ref={sectionRef}
      aria-label="Featured watches"
      className="hero-slide group/hero relative w-full overflow-hidden bg-[#111111] h-[460px] sm:h-[520px] md:h-[calc(100svh-9rem)] md:min-h-[520px] md:max-h-[780px]"
      data-active="true"
    >
      {/* Media: poster first, optional video fades in over it */}
      <div ref={mediaRef} className="absolute inset-0 will-change-transform">
        <Image
          src={poster}
          alt=""
          fill
          preload
          fetchPriority="high"
          unoptimized={isDynamicImage(poster)}
          placeholder={isDynamicImage(poster) ? "empty" : "blur"}
          blurDataURL={isDynamicImage(poster) ? undefined : blurFor(poster)}
          sizes="100vw"
          className="object-cover object-center"
        />
        {hasVideo && (
          <video
            ref={videoRef}
            muted
            loop
            playsInline
            preload="none"
            aria-hidden="true"
            tabIndex={-1}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
              videoOn ? "opacity-100" : "opacity-0"
            }`}
          />
        )}
      </div>
      <div className="absolute inset-0 bg-gradient-to-r from-[#111111]/85 via-[#111111]/45 to-[#111111]/10" />

      {/* Headline + buttons */}
      <div className="relative h-full atelier-container flex items-center">
        <div ref={copyRef} className="max-w-2xl text-white space-y-6">
          <h1
            className="font-editorial text-4xl sm:text-5xl lg:text-6xl font-bold uppercase leading-[1.05] tracking-[0.03em]"
            aria-label={banner.title}
          >
            {banner.title.split(" ").map((word, i) => (
              <span
                key={i}
                aria-hidden="true"
                className="inline-block overflow-hidden align-bottom pb-[0.12em] -mb-[0.12em] mr-[0.28em]"
              >
                <span className="hero-word inline-block" style={{ ["--i" as string]: i }}>
                  {word}
                </span>
              </span>
            ))}
          </h1>
          {banner.description && (
            <p
              className="hero-item text-base sm:text-lg text-white/85 leading-relaxed max-w-xl"
              style={{ ["--i" as string]: 0 }}
            >
              {banner.description}
            </p>
          )}
          <div className="hero-item flex flex-wrap items-center gap-3.5 pt-2" style={{ ["--i" as string]: 1 }}>
            <Link
              href={banner.ctaHref || "/shop"}
              className="inline-flex items-center gap-2.5 bg-white hover:bg-[#EEEEEE] text-[#111111] text-xs font-bold tracking-[0.16em] uppercase px-7 py-4 transition-colors"
            >
              {banner.ctaLabel || "Shop Now"}
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 border border-white/45 hover:border-[#FFFFFF] text-white text-xs font-semibold tracking-[0.16em] uppercase px-7 py-4 transition-colors"
            >
              Explore Collection
            </Link>
          </div>
        </div>
      </div>

      {/* Price chips: appear only in the pinned desktop scene (the Shop by Price section below serves everyone else) */}
      <div
        ref={chipsRef}
        className="hidden group-data-[pinned=true]/hero:flex absolute inset-x-0 bottom-0 z-10 bg-white/95 backdrop-blur-sm border-t border-[#E6E6E6]"
      >
        <div className="atelier-container w-full py-5 flex items-center justify-center gap-3 sm:gap-6">
          <span className="hidden lg:block text-[11px] font-semibold uppercase tracking-[0.2em] text-[#6B6B6B]">
            Shop by price
          </span>
          {tiers.map((t) => (
            <Link
              key={t.value}
              href={`/shop?budget=${t.value}`}
              className="px-5 py-2.5 border border-[#111111] text-[#111111] hover:bg-[#111111] hover:text-white text-xs font-semibold uppercase tracking-[0.14em] transition-colors"
            >
              {t.label}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
