import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  BadgeCheck,
  Clock,
  Lock,
  MapPin,
  Phone,
  RefreshCw,
  ShieldCheck,
  Star,
  Truck,
  Wrench,
} from "lucide-react";
import { getHomepageData } from "@/lib/catalog";
import { formatINR, getEffectivePrice } from "@/lib/format";
import { WatchCard } from "@/components/ui/WatchCard";
import { HeroCarousel } from "@/components/home/HeroCarousel";
import { TrendingTabsSection } from "@/components/home/TrendingTabsSection";
import { WatchServicesForm } from "@/components/home/WatchServicesForm";
import { NewsletterForm } from "@/components/home/NewsletterForm";

export const dynamic = "force-dynamic";

const BUDGET_TIERS = [
  {
    label: "Under ₹5,000",
    subtitle: "Best Offer Essentials",
    href: "/shop?budget=under-5000",
    accent: "Everyday quartz & 200m sport",
  },
  {
    label: "Under ₹10,000",
    subtitle: "Value Chronographs",
    href: "/shop?budget=under-10000",
    accent: "Slim dress & steel chronos",
  },
  {
    label: "Under ₹20,000",
    subtitle: "Automatic & Eco-Drive",
    href: "/shop?budget=under-20000",
    accent: "Sapphire glass & solar racers",
  },
  {
    label: "Under ₹30,000",
    subtitle: "Swiss Mechanicals",
    href: "/shop?budget=under-30000",
    accent: "Powermatic 80 & Prospex divers",
  },
  {
    label: "Premium Edit",
    subtitle: "₹30,000 & Above",
    href: "/shop?budget=premium",
    accent: "High-tech ceramic & collector icons",
  },
];

export default async function HomePage() {
  const {
    heroBanners,
    discoverCards,
    shopFeed,
    brands,
    products,
    reviews,
    stores,
    blogPosts,
  } = await getHomepageData();

  const featuredCollections = [
    {
      title: "Tissot Collection",
      description:
        "Swiss watchmaking heritage since 1853—featuring 80-hour Powermatic automatics and Le Locle dress editions.",
      href: "/shop?brand=tissot",
      items: products.filter((p) => p.brand.slug === "tissot").slice(0, 4),
    },
    {
      title: "Seiko Collection",
      description:
        "Japanese in-house calibers engineered for Prospex diving and heritage solar timing.",
      href: "/shop?brand=seiko",
      items: products.filter((p) => p.brand.slug === "seiko").slice(0, 4),
    },
    {
      title: "Citizen & Casio Collection",
      description:
        "Light-powered Eco-Drive innovation alongside resilient Edifice and 200m Duro icons.",
      href: "/shop?brand=citizen,casio",
      items: products
        .filter((p) => p.brand.slug === "citizen" || p.brand.slug === "casio")
        .slice(0, 4),
    },
    {
      title: "Luxury Heritage Collection",
      description:
        "Collector-grade Rado high-tech ceramic, Longines elegance, and Master Chronometer Omega icons.",
      href: "/shop?luxury=true",
      items: products.filter((p) => p.isLuxury).slice(0, 4),
    },
  ].filter((col) => col.items.length > 0);

  const trustPillars = [
    {
      icon: BadgeCheck,
      title: "100% Authentic Watches",
      desc: "Supplied directly through authorized channels with factory serial verification.",
    },
    {
      icon: ShieldCheck,
      title: "Official Brand Warranty",
      desc: "Stamped international manufacturer warranty card included with every purchase.",
    },
    {
      icon: Lock,
      title: "GPay / UPI Payments",
      desc: "Pay instantly and securely with Google Pay (UPI) at checkout.",
    },
    {
      icon: Truck,
      title: "Insured Express Delivery",
      desc: "Tamper-evident packaging with full transit insurance across India.",
    },
    {
      icon: RefreshCw,
      title: "14-Day Easy Returns",
      desc: "Straightforward returns and exchanges on unworn watches with intact seals.",
    },
    {
      icon: Award,
      title: "In-House Watchmakers",
      desc: "Dedicated sales and servicing technicians for sizing, batteries, and overhauls.",
    },
  ];

  return (
    <div className="bg-white">
      {/* SECTION 3 – HERO BANNER */}
      <HeroCarousel banners={heroBanners} />

      {/* SECTION 4 – EXPLORE WATCH BRANDS (Hairline Architectural Matrix) */}
      <section className="py-16 sm:py-20 border-b border-[#E3DFD4]">
        <div className="atelier-container">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <h2 className="font-editorial text-3xl sm:text-4xl font-medium text-[#0B1B34]">
              Explore Watch Brands
            </h2>
            <Link
              href="/shop"
              className="text-xs font-semibold tracking-[0.16em] uppercase text-[#0B1B34] hover:text-[#876314] inline-flex items-center gap-1.5 transition-colors"
            >
              View All Brands <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 border-t border-l border-[#E3DFD4]">
            {brands.slice(0, 10).map((brand) => (
              <Link
                key={brand.id}
                href={`/shop?brand=${brand.slug}`}
                className="group bg-[#FAF8F3] hover:bg-[#0B1B34] border-r border-b border-[#E3DFD4] px-4 py-7 text-center transition-colors duration-300"
              >
                <span className="block font-editorial text-xl sm:text-2xl font-semibold tracking-[0.1em] uppercase text-[#0B1B34] group-hover:text-white transition-colors">
                  {brand.name}
                </span>
                <span className="block text-[11px] tracking-[0.16em] uppercase text-[#434E61] group-hover:text-[#DFC073] mt-1.5 transition-colors">
                  {brand.country || "Authorized"}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 5 – DISCOVER YOUR WATCH */}
      <section className="py-20 sm:py-24">
        <div className="atelier-container">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="font-editorial text-3xl sm:text-4xl lg:text-[2.75rem] font-medium text-[#0B1B34]">
                Discover Your Watch
              </h2>
              <p className="text-sm sm:text-base text-[#434E61] mt-2 max-w-xl">
                Curated edits tailored by wrist proportion, mechanical heritage, and everyday versatility.
              </p>
            </div>
            <Link
              href="/shop"
              className="text-xs font-semibold tracking-[0.16em] uppercase text-[#0B1B34] hover:text-[#876314] shrink-0"
            >
              Browse Full Catalog →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {discoverCards.map((card) => (
              <Link
                key={card.id}
                href={card.ctaHref || "/shop"}
                className="group relative block aspect-[3/4] overflow-hidden bg-[#071224]"
              >
                <Image
                  src={card.imageUrl || "/images/collection-mens.jpg"}
                  alt={card.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#071224]/92 via-[#071224]/30 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-7 text-white">
                  <h3 className="font-editorial text-3xl font-medium">
                    {card.title}
                  </h3>
                  {card.description && (
                    <p className="text-sm text-white/85 mt-2 line-clamp-2">
                      {card.description}
                    </p>
                  )}
                  <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.16em] uppercase text-[#DFC073] mt-4 group-hover:translate-x-1 transition-transform">
                    {card.ctaLabel || "Explore Collection"}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 6 – TRENDING LUXURY WATCHES */}
      <TrendingTabsSection products={products} />

      {/* SECTION 7 – FEATURED WATCH COLLECTIONS */}
      <section className="py-20 sm:py-24 space-y-20">
        {featuredCollections.map((collection) => (
          <div key={collection.title} className="atelier-container">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 mb-8 border-b border-[#E3DFD4]">
              <div>
                <h2 className="font-editorial text-3xl sm:text-4xl font-medium text-[#0B1B34]">
                  {collection.title}
                </h2>
                <p className="text-sm sm:text-base text-[#434E61] mt-1.5 max-w-2xl">
                  {collection.description}
                </p>
              </div>
              <Link
                href={collection.href}
                className="inline-flex items-center gap-2 px-5 py-3 border border-[#0B1B34] text-[#0B1B34] hover:bg-[#0B1B34] hover:text-white text-xs font-semibold tracking-[0.15em] uppercase transition-colors shrink-0"
              >
                View Collection
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {collection.items.length <= 2 ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-stretch">
                <div className="lg:col-span-4 bg-[#071224] text-white p-8 flex flex-col justify-between border border-[#C9A44C]/30">
                  <div className="space-y-3">
                    <h3 className="font-editorial text-3xl font-medium leading-tight text-[#DFC073]">
                      {collection.title}
                    </h3>
                    <p className="text-sm text-white/80 leading-relaxed">
                      {collection.description}
                    </p>
                  </div>
                  <Link
                    href={collection.href}
                    className="mt-8 inline-flex items-center gap-2 text-xs font-semibold tracking-[0.16em] uppercase text-[#DFC073] hover:text-white"
                  >
                    Explore Full Lineup <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
                <div className="lg:col-span-8 grid grid-cols-2 gap-4 sm:gap-6">
                  {collection.items.map((product) => (
                    <WatchCard key={product.id} product={product} />
                  ))}
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                {collection.items.map((product) => (
                  <WatchCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        ))}
      </section>

      {/* SECTION 8 – SHOP BY BUDGET */}
      <section className="py-20 sm:py-24 bg-[#071224] text-white">
        <div className="atelier-container">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="font-editorial text-3xl sm:text-4xl lg:text-[2.75rem] font-medium text-white">
                Shop by Budget
              </h2>
              <p className="text-sm sm:text-base text-white/75 mt-2 max-w-xl">
                Best Offer pricing across every tier—filtered directly from our live catalog.
              </p>
            </div>
            <Link
              href="/shop?sort=price-asc"
              className="text-xs font-semibold tracking-[0.16em] uppercase text-[#DFC073] hover:text-white shrink-0"
            >
              Sort Lowest Price First →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 border-t border-l border-white/15">
            {BUDGET_TIERS.map((tier) => (
              <Link
                key={tier.href}
                href={tier.href}
                className="group p-6 sm:p-7 bg-[#0B1B34]/70 hover:bg-[#102648] border-r border-b border-white/15 flex flex-col justify-between min-h-[180px] transition-colors"
              >
                <div>
                  <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#DFC073]">
                    {tier.subtitle}
                  </p>
                  <h3 className="font-editorial text-2xl font-medium mt-2 text-white tabular-nums">
                    {tier.label}
                  </h3>
                  <p className="text-xs text-white/75 mt-2">{tier.accent}</p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-white/90 group-hover:text-[#DFC073] mt-6 transition-colors">
                  Shop Tier <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 9 – SHOP THE FEED */}
      <section className="py-20 sm:py-24 bg-white">
        <div className="atelier-container">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="font-editorial text-3xl sm:text-4xl font-medium text-[#0B1B34]">
                Shop the Feed
              </h2>
              <p className="text-sm sm:text-base text-[#434E61] mt-1.5">
                Inspect featured wristwear looks and open each reference directly.
              </p>
            </div>
            <Link
              href="/shop"
              className="text-xs font-semibold tracking-[0.16em] uppercase text-[#0B1B34] hover:text-[#876314]"
            >
              Explore All Looks →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {shopFeed.map((item) => (
              <div
                key={item.id}
                className="group border border-[#E3DFD4] bg-[#FAF8F3] flex flex-col overflow-hidden"
              >
                <div className="relative aspect-[4/5] shrink-0 overflow-hidden bg-[#071224]">
                  <Image
                    src={item.imageUrl || "/images/lifestyle-feed.jpg"}
                    alt={item.title}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                  />
                  <div className="absolute inset-x-0 bottom-0 px-4 py-3 h-20 flex flex-col justify-end bg-gradient-to-t from-[#071224]/95 via-[#071224]/60 to-transparent text-white">
                    <p className="text-[11px] leading-tight tracking-[0.14em] uppercase text-[#DFC073] truncate">
                      {item.subtitle || "@sreevelanwatchhouse"}
                    </p>
                    <p className="text-sm leading-tight font-medium mt-1 truncate">
                      {item.title}
                    </p>
                  </div>
                </div>

                {item.product ? (
                  <div className="p-4 bg-white flex-1 flex items-center justify-between gap-3 border-t border-[#E3DFD4]">
                    <div className="min-w-0">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#876314]">
                        {item.product.brandName}
                      </p>
                      <p className="text-xs font-semibold text-[#0F172A] truncate">
                        {item.product.name}
                      </p>
                      <p className="tabular-nums text-xs font-bold text-[#0B1B34] mt-0.5">
                        {formatINR(
                          getEffectivePrice(
                            item.product.price,
                            item.product.discountPrice
                          )
                        )}
                      </p>
                    </div>
                    <Link
                      href={`/watches/${item.product.slug}`}
                      className="px-3 py-2 bg-[#0B1B34] text-white text-[10px] font-semibold tracking-[0.14em] uppercase shrink-0 hover:bg-[#C9A44C] hover:text-[#071224] transition-colors"
                    >
                      View
                    </Link>
                  </div>
                ) : (
                  <div className="p-4 bg-white border-t border-[#E3DFD4]">
                    <Link
                      href={item.ctaHref || "/shop"}
                      className="block text-center py-2.5 bg-[#0B1B34] text-white text-[10px] font-semibold tracking-[0.16em] uppercase"
                    >
                      Shop Now
                    </Link>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 10 – BRAND STORY */}
      <section className="py-20 sm:py-24 bg-[#FAF8F3] border-y border-[#E3DFD4]">
        <div className="atelier-container grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-6 relative aspect-[16/10] overflow-hidden border border-[#C9A44C]/50 bg-[#0B1B34] shadow-[0_20px_48px_rgba(11,27,52,0.12)]">
            <Image
              src="/images/sree-velan-logo.jpg"
              alt="Sree Velan Watch House Sales and Service"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>

          <div className="lg:col-span-6 space-y-5 max-w-xl">
            <h2 className="font-editorial text-3xl sm:text-5xl font-medium text-[#0B1B34] leading-[1.08]">
              Sree Velan Watch House: Sales &amp; Service
            </h2>
            <p className="text-base text-[#0F172A] leading-relaxed">
              Your trusted horological destination for authentic Swiss, Japanese, and everyday wristwatches at Best Offer prices. Every timepiece is verified before dispatch and supplied with official manufacturer warranty cards.
            </p>
            <p className="text-sm text-[#434E61] leading-relaxed">
              Beyond sales, our dedicated watch service bench handles precision battery &amp; seal replacements, strap fitting, and complete mechanical restoration.
            </p>
            <div className="pt-2 flex flex-wrap gap-3.5">
              <Link
                href="/about"
                className="inline-flex items-center gap-2 bg-[#0B1B34] hover:bg-[#13294D] text-white text-xs font-semibold tracking-[0.16em] uppercase px-7 py-4 transition-colors"
              >
                About Us <ArrowRight className="w-4 h-4 text-[#DFC073]" />
              </Link>
              <Link
                href="/stores"
                className="inline-flex items-center gap-2 border border-[#0B1B34] text-[#0B1B34] text-xs font-semibold tracking-[0.16em] uppercase px-7 py-4 hover:bg-white transition-colors"
              >
                Visit Our Salons
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 11 – WHY SHOP WITH US? (Editorial Hairline Ledger — zero boxed icon-card grid) */}
      <section id="trust" className="py-20 sm:py-24 bg-white">
        <div className="atelier-container grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <div className="lg:col-span-4 space-y-4">
            <h2 className="font-editorial text-3xl sm:text-4xl font-medium text-[#0B1B34]">
              Why Shop With Us?
            </h2>
            <p className="text-sm sm:text-base text-[#434E61] leading-relaxed">
              Direct authenticity, transparent offer pricing, and full lifecycle servicing under one roof.
            </p>
          </div>

          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-8 border-t border-[#E3DFD4] pt-8 lg:border-t-0 lg:pt-0">
            {trustPillars.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex items-start gap-4 pb-6 border-b border-[#EEEAE0]"
                >
                  <div className="w-10 h-10 bg-[#0B1B34] text-[#DFC073] flex items-center justify-center shrink-0 mt-0.5">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-semibold text-[#0B1B34]">
                      {item.title}
                    </h3>
                    <p className="text-sm text-[#434E61] leading-relaxed mt-1">
                      {item.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 12 – WATCH SERVICES */}
      <section id="services" className="py-20 sm:py-24 bg-[#FAF8F3] border-y border-[#E3DFD4]">
        <div className="atelier-container grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <div className="lg:col-span-5 space-y-5">
            <h2 className="font-editorial text-3xl sm:text-4xl font-medium text-[#0B1B34]">
              Precision Watch Servicing &amp; Restoration
            </h2>
            <p className="text-sm sm:text-base text-[#434E61] leading-relaxed">
              Protect the accuracy and water resistance of your watch at our equipped servicing ateliers.
            </p>

            <ul className="space-y-3.5 pt-2 text-sm text-[#0F172A]">
              {[
                "Full Mechanical Movement Overhaul & Lubrication",
                "Original Manufacturer Battery & Gasket Replacement",
                "Custom Leather, Steel & Ceramic Strap Replacement",
                "Ultrasonic Case & Bracelet Refinishing",
                "Dry-Vacuum Water Resistance Pressure Testing",
              ].map((service) => (
                <li key={service} className="flex items-center gap-3">
                  <Wrench className="w-4 h-4 text-[#876314] shrink-0" />
                  <span>{service}</span>
                </li>
              ))}
            </ul>

            <Link
              href="/services"
              className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.16em] uppercase text-[#0B1B34] hover:text-[#876314] pt-2"
            >
              Explore Service Center Details <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="lg:col-span-7">
            <WatchServicesForm
              stores={stores.map((s) => `${s.city} — ${s.name}`)}
            />
          </div>
        </div>
      </section>

      {/* SECTION 13 – STORE LOCATIONS */}
      <section className="py-20 sm:py-24 bg-white">
        <div className="atelier-container">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="font-editorial text-3xl sm:text-4xl font-medium text-[#0B1B34]">
                Experience Our Showrooms
              </h2>
              <p className="text-sm sm:text-base text-[#434E61] mt-1.5">
                Visit in person for wrist sizing, private viewing, and authorized service drop-off.
              </p>
            </div>
            <Link
              href="/stores"
              className="inline-flex items-center gap-2 px-5 py-3 bg-[#0B1B34] text-white text-xs font-semibold tracking-[0.16em] uppercase shrink-0"
            >
              Find a Store <MapPin className="w-3.5 h-3.5 text-[#DFC073]" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {stores.slice(0, 4).map((store) => (
              <div
                key={store.id}
                className="border border-[#E3DFD4] bg-white flex flex-col justify-between overflow-hidden"
              >
                <div className="relative aspect-[4/3] bg-[#F4F1EA]">
                  <Image
                    src={store.imageUrl || "/images/boutique-showroom.jpg"}
                    alt={store.name}
                    fill
                    sizes="(max-width: 640px) 100vw, 25vw"
                    className="object-cover"
                  />
                  {store.isFlagship && (
                    <span className="absolute top-3 left-3 bg-[#0B1B34] text-[#DFC073] text-[10px] font-semibold tracking-[0.16em] uppercase px-2.5 py-1">
                      Flagship
                    </span>
                  )}
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#876314]">
                      {store.city}, {store.state}
                    </p>
                    <h3 className="font-editorial text-xl font-medium text-[#0B1B34]">
                      {store.name}
                    </h3>
                    <p className="text-xs text-[#434E61] leading-relaxed">
                      {store.address}
                    </p>
                    <p className="tabular-nums text-xs text-[#0F172A] flex items-center gap-1.5 pt-1">
                      <Phone className="w-3.5 h-3.5 text-[#876314]" />
                      {store.phone}
                    </p>
                    <p className="text-xs text-[#434E61] flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-[#876314]" />
                      {store.hours}
                    </p>
                  </div>

                  <a
                    href={store.mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-auto block text-center py-2.5 border border-[#E3DFD4] hover:border-[#0B1B34] text-[11px] font-semibold tracking-[0.14em] uppercase text-[#0B1B34] transition-colors"
                  >
                    Google Maps Directions →
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 14 – LATEST WATCH STORIES */}
      <section className="py-20 sm:py-24 bg-[#FAF8F3] border-t border-[#E3DFD4]">
        <div className="atelier-container">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <h2 className="font-editorial text-3xl sm:text-4xl font-medium text-[#0B1B34]">
              Latest Watch Stories
            </h2>
            <Link
              href="/blog"
              className="text-xs font-semibold tracking-[0.16em] uppercase text-[#0B1B34] hover:text-[#876314]"
            >
              Read All Articles →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {blogPosts.map((post) => (
              <Link
                key={post.id}
                href={`/blog/${post.slug}`}
                className="group bg-white border border-[#E3DFD4] hover:border-[#0B1B34] flex flex-col justify-between overflow-hidden transition-colors"
              >
                <div className="relative aspect-[4/3] bg-[#F4F1EA] overflow-hidden">
                  <Image
                    src={post.coverImage}
                    alt={post.title}
                    fill
                    sizes="(max-width: 640px) 100vw, 25vw"
                    className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between text-[11px] tracking-[0.14em] uppercase text-[#876314] font-semibold">
                      <span>{post.category}</span>
                      <span className="text-[#434E61]">{post.readTime}</span>
                    </div>
                    <h3 className="font-editorial text-xl font-medium text-[#0B1B34] mt-2 group-hover:text-[#876314] line-clamp-2 transition-colors">
                      {post.title}
                    </h3>
                    <p className="text-xs text-[#434E61] mt-2 line-clamp-3 leading-relaxed">
                      {post.excerpt}
                    </p>
                  </div>
                  <span className="inline-block text-[11px] font-semibold tracking-[0.15em] uppercase text-[#0B1B34] mt-4">
                    Read Story →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 15 – CUSTOMER REVIEWS */}
      <section className="py-20 sm:py-24 bg-white border-t border-[#E3DFD4]">
        <div className="atelier-container">
          <div className="mb-10">
            <h2 className="font-editorial text-3xl sm:text-4xl font-medium text-[#0B1B34]">
              Verified Client Testimonials
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {reviews.slice(0, 4).map((rev) => (
              <div
                key={rev.id}
                className="p-6 border border-[#E3DFD4] bg-[#FAF8F3] flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-1 text-[#C9A44C] mb-3">
                    {Array.from({ length: rev.rating }).map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5" fill="currentColor" />
                    ))}
                  </div>
                  {rev.title && (
                    <h3 className="text-sm font-semibold text-[#0B1B34] mb-1.5">
                      &ldquo;{rev.title}&rdquo;
                    </h3>
                  )}
                  <p className="text-xs text-[#434E61] leading-relaxed">
                    {rev.comment}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#E3DFD4]">
                  <p className="text-xs font-semibold text-[#0B1B34]">
                    {rev.authorName}
                  </p>
                  <p className="text-[11px] uppercase tracking-wider text-[#876314] mt-0.5 font-medium">
                    Verified Buyer
                    {rev.productName ? ` • ${rev.productName}` : ""}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 16 – NEWSLETTER */}
      <section className="py-20 sm:py-24 bg-[#FAF8F3] border-t border-[#E3DFD4]">
        <div className="atelier-container max-w-3xl text-center space-y-4">
          <h2 className="font-editorial text-3xl sm:text-4xl font-medium text-[#0B1B34]">
            Join Sree Velan Watch House Updates
          </h2>
          <p className="text-sm sm:text-base text-[#434E61] max-w-xl mx-auto pb-2">
            Receive best offer alerts, new watch arrivals, and care reminders from our watchmaking team.
          </p>
          <NewsletterForm />
        </div>
      </section>
    </div>
  );
}
