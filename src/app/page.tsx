import Image from "next/image";
import { blurFor } from "@/lib/blur-data";
import Link from "next/link";
import { ArrowRight, BadgeCheck, Lock, Star, Truck } from "lucide-react";
import { getHomepageData } from "@/lib/catalog";
import { BUDGET_TIERS } from "@/lib/budget";
import { SHIPPING_FEE } from "@/lib/shipping";
import { formatINR, getEffectivePrice } from "@/lib/format";
import type { WatchProduct } from "@/lib/types";
import { ScrollHero } from "@/components/home/ScrollHero";
import { TrendingTabsSection } from "@/components/home/TrendingTabsSection";
import { SectionTitle } from "@/components/ui/SectionTitle";

export const dynamic = "force-dynamic";

const TRUST_POINTS = [
  { icon: BadgeCheck, title: "Honest prices", desc: "Affordable watches + shipping" },
  { icon: Lock, title: "UPI QR & Apps", desc: "GPay, PhonePe, Paytm & more" },
  { icon: Truck, title: "India-wide shipping", desc: `Flat ${formatINR(SHIPPING_FEE)} from Panruti` },
];

function imageOf(p?: WatchProduct) {
  return p?.images.find((i) => i.isPrimary)?.url ?? p?.images[0]?.url ?? "/images/watch-steel-blue.jpg";
}

export default async function HomePage() {
  const { heroBanners, categories, products, reviews } = await getHomepageData();

  const categoryTiles = categories.map((c) => ({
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
    <div className="bg-[#FAF9F6]">
      {heroBanners.length > 0 && <ScrollHero banners={heroBanners} tiers={BUDGET_TIERS} />}

      {/* Hairline store promise strip */}
      <section className="bg-[#11100E] border-t border-white/10 text-white">
        <div className="atelier-container py-4 sm:py-5 grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-8">
          {TRUST_POINTS.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex items-center gap-3 sm:justify-center">
              <Icon className="w-5 h-5 shrink-0 text-[#FFC815]" strokeWidth={1.8} />
              <p className="text-sm leading-tight">
                <span className="font-semibold text-white">{title}</span>
                <span className="text-white/65"> · {desc}</span>
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Shop by type: swipeable snap rail on phones, editorial grid on desktop */}
      {categoryTiles.length > 0 && (
        <section className="pt-12 sm:pt-16 lg:pt-20">
          <div className="atelier-container">
            <div className="flex items-end justify-between gap-4">
              <div>
                <SectionTitle>Shop by type</SectionTitle>
                <p className="section-sub">Analog, digital, sports and kids styles built for daily wear.</p>
              </div>
              <Link
                href="/shop"
                className="hidden sm:inline-flex items-center gap-1.5 text-sm font-semibold text-[#11100E] underline underline-offset-4 decoration-2 decoration-[#FFC815] hover:decoration-[#11100E] shrink-0"
              >
                See all watches <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="mt-6 sm:mt-8 flex sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5 overflow-x-auto sm:overflow-visible no-scrollbar snap-x snap-mandatory -mx-4 px-4 sm:mx-0 sm:px-0">
              {categoryTiles.map((c) => (
                <Link
                  key={c.id}
                  href={`/shop?category=${c.slug}`}
                  className="tile-card snap-start shrink-0 w-[68vw] max-w-[260px] sm:w-auto sm:max-w-none relative block aspect-[3/4] overflow-hidden rounded-[20px] bg-[#F2EFE8] border border-[#E4DED2]"
                >
                  <Image
                    src={c.image}
                    alt={c.name}
                    fill
                    sizes="(min-width:1024px) 25vw, (min-width:640px) 50vw, 70vw"
                    placeholder="blur"
                    blurDataURL={blurFor(c.image)}
                    className="tile-card-media object-cover transition-transform duration-500 ease-out"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-[#11100E]/82 via-[#11100E]/32 to-transparent"
                  />
                  <span className="absolute left-4 right-4 bottom-4 flex items-center justify-between gap-2 text-white">
                    <span className="font-editorial text-2xl leading-none">{c.name}</span>
                    <span className="w-9 h-9 shrink-0 rounded-full bg-white text-[#11100E] flex items-center justify-center transition-colors">
                      <ArrowRight className="w-4 h-4" />
                    </span>
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Shop by budget */}
      <section className="mt-12 sm:mt-16 lg:mt-20 py-12 sm:py-16 bg-[#F2EFE8] border-y border-[#E4DED2]">
        <div className="atelier-container">
          <SectionTitle>Shop by budget</SectionTitle>
          <p className="section-sub">Tap a price ceiling to see every watch that fits.</p>
          <div className="mt-6 sm:mt-8 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {tierTiles.map((t) => (
              <Link
                key={t.value}
                href={`/shop?budget=${t.value}`}
                className="tile-card group relative flex items-center justify-between overflow-hidden rounded-[20px] bg-white border border-[#E4DED2] hover:border-[#11100E] min-h-[104px] sm:h-36 transition-colors"
              >
                <span className="relative z-10 pl-4 sm:pl-6 leading-none">
                  <span className="block text-[13px] font-medium text-[#514B42]">Under</span>
                  <span className="mt-1 block font-editorial text-[clamp(1.65rem,3vw,2.75rem)] text-[#11100E] tabular-nums">
                    ₹{t.max}
                  </span>
                </span>
                <span className="relative h-full w-[42%] shrink-0 bg-[#FAF9F6] overflow-hidden self-stretch">
                  <Image
                    src={t.image}
                    alt=""
                    fill
                    sizes="(min-width:1024px) 12vw, 22vw"
                    placeholder="blur"
                    blurDataURL={blurFor(t.image)}
                    className="tile-card-media object-contain p-1.5 transition-transform duration-500 ease-out"
                  />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Popular watches */}
      <TrendingTabsSection products={products} categories={categories} />

      {/* Customer notes (only when approved reviews exist) */}
      {reviews.length > 0 && (
        <section className="py-12 sm:py-16 lg:py-20 bg-[#F2EFE8] border-t border-[#E4DED2]">
          <div className="atelier-container">
            <SectionTitle>Customer notes</SectionTitle>
            <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
              {reviews.slice(0, 4).map((rev) => (
                <div key={rev.id} className="p-6 bg-white rounded-[20px] border border-[#E4DED2] space-y-3">
                  <div className="flex items-center gap-0.5 text-[#EBB300]">
                    {Array.from({ length: rev.rating }).map((_, i) => (
                      <Star key={i} className="w-4 h-4" fill="currentColor" />
                    ))}
                  </div>
                  <p className="text-[15px] text-[#514B42] leading-relaxed">{rev.comment}</p>
                  <p className="text-sm font-bold text-[#11100E] pt-1">{rev.authorName}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
