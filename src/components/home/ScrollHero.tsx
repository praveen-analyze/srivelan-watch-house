import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgeIndianRupee, Truck } from "lucide-react";
import { blurFor } from "@/lib/blur-data";
import { isDynamicImage } from "@/lib/format";
import { HERO_POSTER } from "@/lib/hero-video";
import type { StorefrontBanner } from "@/lib/types";

interface Tier {
  value: string;
  label: string;
}

/**
 * Home hero: a sunflower-yellow shop board. The headline comes from the admin-managed banner;
 * the price tiers hang underneath as real price tags, so the first thing a shopper can do is
 * pick a budget. Everything is static HTML on first paint (no scroll pinning, no video).
 */
export function ScrollHero({ banner, tiers }: { banner: StorefrontBanner; tiers: readonly Tier[] }) {
  const poster = banner.imageUrl || HERO_POSTER;
  const [lead, ...rest] = banner.title.split("•").map((part) => part.trim()).filter(Boolean);
  const kicker = rest.join(" • ");

  return (
    <section
      aria-label="Featured watches"
      className="hero-slide relative overflow-hidden bg-[#FFCD1F]"
      data-active="true"
    >
      <div className="atelier-container grid items-center gap-8 lg:gap-12 py-10 sm:py-12 lg:py-14 md:grid-cols-[1.15fr_0.85fr]">
        <div className="space-y-6 sm:space-y-7">
          <h1 className="font-editorial text-[2.6rem] leading-[0.95] sm:text-6xl lg:text-[5.25rem] text-[#17140F]">
            <span className="hero-item block" style={{ ["--i" as string]: 0 }}>{lead ?? banner.title}</span>
            {kicker && (
              <span className="hero-item mt-2 block text-[1.6rem] sm:text-4xl lg:text-5xl text-[#B32A10]" style={{ ["--i" as string]: 1 }}>
                {kicker}
              </span>
            )}
          </h1>

          {banner.description && (
            <p className="hero-item max-w-lg text-base sm:text-lg text-[#3A342C]" style={{ ["--i" as string]: 2 }}>
              {banner.description}
            </p>
          )}

          <div className="hero-item space-y-3" style={{ ["--i" as string]: 2 }}>
            <p className="text-sm font-semibold text-[#3A342C]">Pick your budget</p>
            <div className="flex flex-wrap gap-2.5 sm:gap-3">
              {tiers.map((t) => (
                <Link
                  key={t.value}
                  href={`/shop?budget=${t.value}`}
                  style={{ ["--tag-hole" as string]: "#FFCD1F" }}
                  className="price-tag relative inline-flex items-center bg-[#17140F] text-white pr-4 sm:pr-5 py-2.5 sm:py-3 text-sm sm:text-base font-bold tabular-nums shadow-[0_6px_16px_-6px_rgba(23,20,15,0.55)] transition-transform hover:-translate-y-0.5 hover:-rotate-1"
                >
                  {t.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="hero-item flex flex-wrap items-center gap-x-6 gap-y-3 pt-1" style={{ ["--i" as string]: 3 }}>
            <Link
              href={banner.ctaHref || "/shop"}
              className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-bold text-[#17140F] shadow-[0_6px_16px_-8px_rgba(23,20,15,0.5)] hover:bg-[#FFF6D6] transition-colors"
            >
              {banner.ctaLabel || "Shop all watches"}
              <ArrowRight className="w-4 h-4" />
            </Link>
            <span className="inline-flex items-center gap-2 text-sm font-medium text-[#3A342C]">
              <BadgeIndianRupee className="w-4 h-4" /> Pay with GPay / UPI
            </span>
            <span className="inline-flex items-center gap-2 text-sm font-medium text-[#3A342C]">
              <Truck className="w-4 h-4" /> Delivery across India
            </span>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[300px] sm:max-w-[420px] md:max-w-none">
          <div className="relative aspect-[5/4] overflow-hidden rounded-[28px] bg-[#17140F] shadow-[0_24px_48px_-20px_rgba(23,20,15,0.55)] rotate-[1.5deg]">
            <Image
              src={poster}
              alt=""
              fill
              preload
              fetchPriority="high"
              unoptimized={isDynamicImage(poster)}
              placeholder={isDynamicImage(poster) ? "empty" : "blur"}
              blurDataURL={isDynamicImage(poster) ? undefined : blurFor(poster)}
              sizes="(min-width: 768px) 40vw, 90vw"
              className="object-cover"
            />
          </div>
          <span
            style={{ ["--tag-hole" as string]: "#FFCD1F" }}
            className="price-tag absolute -left-3 sm:-left-6 bottom-8 -rotate-6 bg-white text-[#17140F] pr-5 py-3 shadow-[0_10px_24px_-10px_rgba(23,20,15,0.6)]"
          >
            <span className="block text-xs font-semibold text-[#5E584F]">Starting at</span>
            <span className="block font-editorial text-3xl leading-none text-[#D9361A] tabular-nums">₹50</span>
          </span>
        </div>
      </div>
    </section>
  );
}
