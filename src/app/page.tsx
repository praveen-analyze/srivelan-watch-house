import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgeCheck, Lock, RefreshCw, Star, Truck } from "lucide-react";
import { getHomepageData } from "@/lib/catalog";
import { BUDGET_TIERS } from "@/lib/budget";
import { FREE_SHIPPING_ABOVE } from "@/lib/shipping";
import { formatINR } from "@/lib/format";
import { HeroCarousel } from "@/components/home/HeroCarousel";
import { TrendingTabsSection } from "@/components/home/TrendingTabsSection";
import { NewsletterForm } from "@/components/home/NewsletterForm";

export const dynamic = "force-dynamic";

const TRUST_POINTS = [
  { icon: BadgeCheck, title: "Honest prices", desc: "Every watch is between ₹50 and ₹500. No hidden charges." },
  { icon: Lock, title: "GPay / UPI payment", desc: "Pay quickly and safely with Google Pay or any UPI app." },
  { icon: Truck, title: "Delivery across India", desc: `Free delivery on orders of ${formatINR(FREE_SHIPPING_ABOVE)} or more.` },
  { icon: RefreshCw, title: "Easy returns", desc: "Problem with your watch? Contact us and we will help." },
];

export default async function HomePage() {
  const { heroBanners, discoverCards, categories, products, reviews } = await getHomepageData();

  return (
    <div className="bg-white">
      <HeroCarousel banners={heroBanners} />

      {/* Shop by price */}
      <section className="py-14 sm:py-16 bg-[#071224] text-white">
        <div className="atelier-container">
          <h2 className="font-editorial text-3xl sm:text-4xl font-medium">Shop by Price</h2>
          <p className="text-sm text-white/75 mt-2">Pick a budget. Every watch is ₹50 to ₹500.</p>
          <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-px bg-white/15 border border-white/15">
            {BUDGET_TIERS.map((tier) => (
              <Link
                key={tier.value}
                href={`/shop?budget=${tier.value}`}
                className="group bg-[#0B1B34] hover:bg-[#102648] p-6 sm:p-8 flex items-center justify-between transition-colors"
              >
                <span className="font-editorial text-xl sm:text-2xl tabular-nums">{tier.label}</span>
                <ArrowRight className="w-4 h-4 text-[#DFC073] group-hover:translate-x-1 transition-transform" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Shop by who it's for */}
      {discoverCards.length > 0 && (
        <section className="py-14 sm:py-16">
          <div className="atelier-container">
            <h2 className="font-editorial text-3xl sm:text-4xl font-medium text-[#0B1B34] mb-8">Shop for Everyone</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              {discoverCards.map((card) => (
                <Link
                  key={card.id}
                  href={card.ctaHref || "/shop"}
                  className="group relative block aspect-[4/3] overflow-hidden bg-[#0B1B34]"
                >
                  {card.imageUrl && (
                    <Image
                      src={card.imageUrl}
                      alt={card.title}
                      fill
                      sizes="(min-width: 640px) 33vw, 100vw"
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#071224]/85 via-[#071224]/20 to-transparent" />
                  <div className="absolute bottom-0 left-0 p-5 text-white">
                    <h3 className="font-editorial text-2xl">{card.title}</h3>
                    {card.description && <p className="text-xs text-white/80 mt-1">{card.description}</p>}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Popular watches, by category */}
      <TrendingTabsSection products={products} categories={categories} />

      {/* Why shop with us */}
      <section id="trust" className="py-14 sm:py-16">
        <div className="atelier-container">
          <h2 className="font-editorial text-3xl sm:text-4xl font-medium text-[#0B1B34] mb-8">Why Shop With Us</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {TRUST_POINTS.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="border-t border-[#0B1B34] pt-4">
                <Icon className="w-5 h-5 text-[#876314] mb-3" />
                <h3 className="text-sm font-semibold text-[#0B1B34]">{title}</h3>
                <p className="text-xs text-[#434E61] mt-1.5 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Customer reviews: only shown once real reviews exist */}
      {reviews.length > 0 && (
        <section className="py-14 sm:py-16 border-t border-[#E3DFD4]">
          <div className="atelier-container">
            <h2 className="font-editorial text-3xl sm:text-4xl font-medium text-[#0B1B34] mb-8">What Customers Say</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              {reviews.slice(0, 4).map((rev) => (
                <div key={rev.id} className="p-6 border border-[#E3DFD4] bg-[#FAF8F3] space-y-3">
                  <div className="flex items-center gap-1 text-[#C9A44C]">
                    {Array.from({ length: rev.rating }).map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5" fill="currentColor" />
                    ))}
                  </div>
                  <p className="text-xs text-[#434E61] leading-relaxed">{rev.comment}</p>
                  <p className="text-xs font-semibold text-[#0B1B34]">{rev.authorName}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Newsletter */}
      <section className="py-14 sm:py-16 bg-[#FAF8F3] border-t border-[#E3DFD4]">
        <div className="atelier-container max-w-3xl text-center space-y-4">
          <h2 className="font-editorial text-3xl sm:text-4xl font-medium text-[#0B1B34]">Get New Watch Alerts</h2>
          <p className="text-sm text-[#434E61] max-w-xl mx-auto pb-2">Be the first to know about new arrivals and offers.</p>
          <NewsletterForm />
        </div>
      </section>
    </div>
  );
}
