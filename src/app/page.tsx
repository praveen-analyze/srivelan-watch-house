import Image from "next/image";
import { blurFor } from "@/lib/blur-data";
import Link from "next/link";
import { ArrowRight, BadgeCheck, Lock, Star, Truck } from "lucide-react";
import { getHomepageData } from "@/lib/catalog";
import { BUDGET_TIERS } from "@/lib/budget";
import { FREE_SHIPPING_ABOVE } from "@/lib/shipping";
import { formatINR, getEffectivePrice } from "@/lib/format";
import type { WatchProduct } from "@/lib/types";
import { ScrollHero } from "@/components/home/ScrollHero";
import { TrendingTabsSection } from "@/components/home/TrendingTabsSection";
import { SectionTitle } from "@/components/ui/SectionTitle";

export const dynamic = "force-dynamic";

const TRUST_POINTS = [
  { icon: BadgeCheck, title: "Honest Prices", desc: "₹50 to ₹500 only" },
  { icon: Lock, title: "GPay / UPI", desc: "Quick & safe payment" },
  { icon: Truck, title: "Free Delivery", desc: `On orders ${formatINR(FREE_SHIPPING_ABOVE)}+` },
];

function imageOf(p?: WatchProduct) {
  return p?.images.find((i) => i.isPrimary)?.url ?? p?.images[0]?.url ?? "/images/watch-steel-blue.jpg";
}

export default async function HomePage() {
  const { heroBanners, categories, products, reviews } = await getHomepageData();

  const categoryCircles = categories.map((c) => ({
    ...c,
    image: imageOf(products.find((p) => p.category.slug === c.slug)),
  }));

  const tierTiles = BUDGET_TIERS.map((t) => {
    const inTier = products
      .filter((p) => getEffectivePrice(p.price, p.discountPrice) <= t.max)
      .sort((a, b) => getEffectivePrice(b.price, b.discountPrice) - getEffectivePrice(a.price, a.discountPrice));
    return { ...t, image: imageOf(inTier[0]) };
  });

  return (
    <div className="bg-white">
      {heroBanners[0] && <ScrollHero banner={heroBanners[0]} tiers={BUDGET_TIERS} />}

      {/* Trust strip */}
      <section className="bg-[#17140F] text-white">
        <div className="atelier-container py-4 sm:py-5 grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-6">
          {TRUST_POINTS.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex items-center gap-3 sm:justify-center">
              <span className="w-9 h-9 shrink-0 rounded-full bg-[#FFCD1F] flex items-center justify-center">
                <Icon className="w-[18px] h-[18px] text-[#17140F]" />
              </span>
              <p className="text-sm leading-tight">
                <span className="block font-bold">{title}</span>
                <span className="block text-white/70">{desc}</span>
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Shop by category */}
      {categoryCircles.length > 0 && (
        <section className="pt-12 sm:pt-16">
          <div className="atelier-container">
            <div className="flex items-end justify-between gap-4">
              <SectionTitle>Shop by type</SectionTitle>
              <Link href="/shop" className="hidden sm:inline-flex items-center gap-1.5 text-sm font-semibold text-[#17140F] underline underline-offset-4 decoration-2 decoration-[#FFCD1F] hover:decoration-[#17140F]">
                See every watch <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div data-stagger className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-5">
              {categoryCircles.map((c) => (
                <Link key={c.id} href={`/shop?category=${c.slug}`} className="group relative block aspect-[4/5] overflow-hidden rounded-[20px] bg-[#F1EDE3]">
                  <Image src={c.image} alt="" fill sizes="(min-width:640px) 25vw, 50vw" placeholder="blur" blurDataURL={blurFor(c.image)} className="object-cover transition-transform duration-500 group-hover:scale-105" />
                  <span className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#17140F]/80 to-transparent" />
                  <span className="absolute left-3 right-3 bottom-3 flex items-center justify-between gap-2 text-white">
                    <span className="font-editorial text-xl sm:text-2xl leading-none">{c.name}</span>
                    <span className="w-8 h-8 shrink-0 rounded-full bg-[#FFCD1F] text-[#17140F] flex items-center justify-center transition-transform group-hover:translate-x-0.5">
                      <ArrowRight className="w-4 h-4" />
                    </span>
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Shop by price */}
      <section className="pt-12 sm:pt-16">
        <div className="atelier-container">
          <SectionTitle>Shop by price</SectionTitle>
          <p className="section-sub">Set a budget and see only what fits it.</p>
          <div data-stagger className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {tierTiles.map((t, i) => (
              <Link
                key={t.value}
                href={`/shop?budget=${t.value}`}
                className={`group relative flex items-center justify-between overflow-hidden rounded-[20px] h-28 sm:h-36 ${
                  i % 2 === 0 ? "bg-[#FFCD1F] text-[#17140F]" : "bg-[#17140F] text-white"
                }`}
              >
                <span className="relative z-10 pl-4 sm:pl-6 leading-none">
                  <span className="block text-sm font-semibold opacity-80">Under</span>
                  <span className="mt-1 block font-editorial text-[1.9rem] sm:text-5xl xl:text-6xl tabular-nums">₹{t.max}</span>
                </span>
                <span className="relative h-full w-[38%] shrink-0">
                  <Image src={t.image} alt="" fill sizes="(min-width:1024px) 12vw, 22vw" placeholder="blur" blurDataURL={blurFor(t.image)} className="object-cover transition-transform duration-500 group-hover:scale-[1.06]" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Our watches (tabbed) */}
      <div className="mt-6 sm:mt-10">
        <TrendingTabsSection products={products} categories={categories} />
      </div>

      {/* Reviews (only when real ones exist) */}
      {reviews.length > 0 && (
        <section className="py-12 sm:py-16 bg-[#F6F3EC]">
          <div className="atelier-container">
            <SectionTitle>Loved by customers</SectionTitle>
            <div data-stagger className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {reviews.slice(0, 4).map((rev) => (
                <div key={rev.id} className="p-6 bg-white rounded-[20px] space-y-3">
                  <div className="flex items-center gap-1 text-[#F5B800]">
                    {Array.from({ length: rev.rating }).map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5" fill="currentColor" />
                    ))}
                  </div>
                  <p className="text-sm text-[#4F4A42] leading-relaxed">{rev.comment}</p>
                  <p className="text-sm font-bold text-[#17140F]">{rev.authorName}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
