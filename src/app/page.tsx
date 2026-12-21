import Image from "next/image";
import { blurFor } from "@/lib/blur-data";
import Link from "next/link";
import { BadgeCheck, Lock, RefreshCw, Star, Truck } from "lucide-react";
import { getHomepageData } from "@/lib/catalog";
import { BUDGET_TIERS } from "@/lib/budget";
import { FREE_SHIPPING_ABOVE } from "@/lib/shipping";
import { formatINR, getEffectivePrice } from "@/lib/format";
import type { WatchProduct } from "@/lib/types";
import { ScrollHero } from "@/components/home/ScrollHero";
import { TrendingTabsSection } from "@/components/home/TrendingTabsSection";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { NewsletterForm } from "@/components/home/NewsletterForm";

export const dynamic = "force-dynamic";

const TRUST_POINTS = [
  { icon: BadgeCheck, title: "Honest Prices", desc: "₹50 to ₹500 only" },
  { icon: Lock, title: "GPay / UPI", desc: "Quick & safe payment" },
  { icon: Truck, title: "Free Delivery", desc: `On orders ${formatINR(FREE_SHIPPING_ABOVE)}+` },
  { icon: RefreshCw, title: "Easy Support", desc: "We help with any problem" },
];

function imageOf(p?: WatchProduct) {
  return p?.images.find((i) => i.isPrimary)?.url ?? p?.images[0]?.url ?? "/images/watch-steel-blue.jpg";
}

export default async function HomePage() {
  const { heroBanners, discoverCards, categories, products, reviews } = await getHomepageData();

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
      <section className="border-b border-[#EEEEEE]">
        <div data-stagger className="atelier-container py-6 sm:py-8 grid grid-cols-2 md:grid-cols-4 gap-y-6 gap-x-4">
          {TRUST_POINTS.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex flex-col items-center text-center gap-2">
              <span className="w-11 h-11 rounded-full border border-[#111111] flex items-center justify-center">
                <Icon className="w-5 h-5 text-[#111111]" />
              </span>
              <h3 className="font-sans text-[11px] sm:text-xs font-bold uppercase tracking-[0.12em] text-[#111111]">{title}</h3>
              <p className="text-[11px] sm:text-xs text-[#6B6B6B] -mt-1">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Shop by category (circles) */}
      {categoryCircles.length > 0 && (
        <section className="pt-10 sm:pt-14">
          <div className="atelier-container">
            <SectionTitle>Shop by Category</SectionTitle>
            <div data-stagger className="mt-6 flex sm:justify-center gap-5 sm:gap-10 overflow-x-auto no-scrollbar pb-2 -mx-5 px-5 sm:mx-0 sm:px-0">
              {categoryCircles.map((c) => (
                <Link key={c.id} href={`/shop?category=${c.slug}`} className="group shrink-0 flex flex-col items-center gap-3 w-[88px] sm:w-32">
                  <span className="relative block w-[88px] h-[88px] sm:w-32 sm:h-32 rounded-full overflow-hidden border border-[#E6E6E6] bg-[#F3F3F3]">
                    <Image src={c.image} alt={c.name} fill sizes="128px" placeholder="blur" blurDataURL={blurFor(c.image)} className="object-cover group-hover:scale-110 transition-transform duration-500" />
                  </span>
                  <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.14em] text-[#111111]">{c.name}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Shop by price */}
      <section className="pt-12 sm:pt-16">
        <div className="atelier-container">
          <SectionTitle>Shop by Price</SectionTitle>
          <div data-stagger className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {tierTiles.map((t) => (
              <Link
                key={t.value}
                href={`/shop?budget=${t.value}`}
                className="group relative flex items-center justify-between overflow-hidden bg-[#111111] text-white h-24 sm:h-32"
              >
                <span className="relative z-10 pl-4 sm:pl-6 leading-tight">
                  <span className="block text-[10px] sm:text-xs tracking-[0.2em] uppercase text-white/70">Under</span>
                  <span className="block font-editorial text-3xl sm:text-5xl font-bold tabular-nums">₹{t.max}</span>
                </span>
                <span className="relative h-full w-[45%]">
                  <Image src={t.image} alt="" fill sizes="(min-width:1024px) 15vw, 25vw" placeholder="blur" blurDataURL={blurFor(t.image)} className="object-cover opacity-80 group-hover:opacity-100 group-hover:scale-[1.06] group-hover:-translate-x-2 transition-all duration-500" />
                  <span className="absolute inset-0 bg-gradient-to-r from-[#111111] to-transparent" />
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

      {/* Shop for everyone */}
      {discoverCards.length > 0 && (
        <section className="pb-12 sm:pb-16">
          <div className="atelier-container">
            <SectionTitle>Shop for Everyone</SectionTitle>
            <div data-stagger className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
              {discoverCards.map((card) => (
                <Link key={card.id} data-parallax-card href={card.ctaHref || "/shop"} className="group relative block aspect-[4/3] sm:aspect-[3/4] overflow-hidden bg-[#111111]">
                  {card.imageUrl && (
                    <Image src={card.imageUrl} alt={card.title} fill sizes="(min-width: 640px) 33vw, 100vw" placeholder="blur" blurDataURL={blurFor(card.imageUrl)} className="object-cover" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
                  <div className="absolute bottom-0 inset-x-0 p-5 text-center text-white">
                    <h3 className="font-editorial text-2xl sm:text-3xl font-bold uppercase tracking-[0.06em]">{card.title}</h3>
                    {card.description && <p className="text-xs text-white/80 mt-1">{card.description}</p>}
                    <span className="inline-block mt-3 border-b border-white text-[11px] tracking-[0.2em] uppercase">Shop now</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Reviews (only when real ones exist) */}
      {reviews.length > 0 && (
        <section className="py-12 sm:py-16 bg-[#F7F7F7]">
          <div className="atelier-container">
            <SectionTitle>Loved by Customers</SectionTitle>
            <div data-stagger className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {reviews.slice(0, 4).map((rev) => (
                <div key={rev.id} className="p-6 bg-white border border-[#E6E6E6] text-center space-y-3">
                  <div className="flex items-center justify-center gap-1 text-[#E0A526]">
                    {Array.from({ length: rev.rating }).map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5" fill="currentColor" />
                    ))}
                  </div>
                  <p className="text-sm text-[#555555] leading-relaxed">{rev.comment}</p>
                  <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#111111]">{rev.authorName}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Newsletter */}
      <section className="py-12 sm:py-16 bg-[#F3F3F3] text-[#111111]">
        <div data-reveal className="atelier-container max-w-2xl text-center space-y-3">
          <h2 className="font-editorial text-2xl sm:text-3xl font-bold uppercase tracking-[0.08em]">Get the Latest News</h2>
          <p className="text-sm text-[#6B6B6B] pb-3">Be the first to know about new watches and offers.</p>
          <NewsletterForm />
        </div>
      </section>
    </div>
  );
}
