"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ChevronDown,
  Heart,
  Menu,
  Search,
  ShoppingBag,
  Sparkles,
  User,
  X,
} from "lucide-react";
import type { WatchBrand, WatchCategory } from "@/lib/types";
import { useStore } from "@/components/providers/StoreProvider";

interface SiteHeaderProps {
  brands: WatchBrand[];
  categories: WatchCategory[];
}

export function SiteHeader({ brands, categories }: SiteHeaderProps) {
  const {
    cartCount,
    wishlistIds,
    setCartDrawerOpen,
    setSearchOpen,
    setAssistantOpen,
  } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeMega, setActiveMega] = useState<"brands" | "collections" | null>(
    null
  );

  const navLinks = [
    { label: "Home", href: "/" },
    { label: "Shop", href: "/shop" },
    { label: "Men's", href: "/shop?gender=MEN" },
    { label: "Women's", href: "/shop?gender=WOMEN" },
    { label: "Luxury", href: "/shop?luxury=true" },
  ];

  return (
    <header
      className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-[#E3DFD4]"
      onMouseLeave={() => setActiveMega(null)}
    >
      <div className="atelier-container h-20 grid grid-cols-[1fr_auto] lg:grid-cols-[auto_1fr_auto] items-center gap-4 xl:gap-8">
        {/* Left: Mobile menu + Brand Crest */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
            className="lg:hidden w-10 h-10 -ml-2 flex items-center justify-center text-[#0B1B34]"
          >
            <Menu className="w-5 h-5" />
          </button>

          <Link href="/" className="flex items-center gap-3 leading-none group min-w-0">
            <div className="relative w-11 h-11 rounded-full overflow-hidden border border-[#C9A44C]/80 bg-[#0B1B34] shadow-xs shrink-0">
              <Image
                src="/images/sree-velan-emblem.jpg"
                alt="Sree Velan Watch House"
                fill
                sizes="44px"
                className="object-cover"
              />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-editorial text-xl sm:text-2xl font-semibold tracking-[0.08em] text-[#0B1B34] uppercase truncate">
                Sree Velan
              </span>
              <span className="text-[9px] tracking-[0.22em] uppercase text-[#876314] font-semibold mt-0.5 truncate">
                Watch House • Sales &amp; Service
              </span>
            </div>
          </Link>
        </div>

        {/* Center: Primary Navigation */}
        <nav
          aria-label="Main navigation"
          className="hidden lg:flex items-center justify-center gap-5 xl:gap-7 text-[12px] font-semibold tracking-[0.11em] uppercase text-[#0B1B34]"
        >
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onMouseEnter={() => setActiveMega(null)}
              className="relative py-7 hover:text-[#876314] transition-colors whitespace-nowrap"
            >
              {link.label}
            </Link>
          ))}

          <button
            type="button"
            onMouseEnter={() => setActiveMega("brands")}
            onClick={() =>
              setActiveMega((m) => (m === "brands" ? null : "brands"))
            }
            className={`inline-flex items-center gap-1 py-7 transition-colors whitespace-nowrap ${
              activeMega === "brands" ? "text-[#876314]" : "hover:text-[#876314]"
            }`}
          >
            Brands
            <ChevronDown className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onMouseEnter={() => setActiveMega("collections")}
            onClick={() =>
              setActiveMega((m) => (m === "collections" ? null : "collections"))
            }
            className={`inline-flex items-center gap-1 py-7 transition-colors whitespace-nowrap ${
              activeMega === "collections" ? "text-[#876314]" : "hover:text-[#876314]"
            }`}
          >
            Collections
            <ChevronDown className="w-3.5 h-3.5" />
          </button>

          <Link
            href="/contact"
            onMouseEnter={() => setActiveMega(null)}
            className="py-7 hover:text-[#876314] transition-colors whitespace-nowrap"
          >
            Contact
          </Link>
        </nav>

        {/* Right: Utility Actions */}
        <div className="flex items-center justify-end gap-1 sm:gap-1.5">
          <button
            type="button"
            onClick={() => setAssistantOpen(true)}
            title="AI Watch Concierge"
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 h-9 bg-[#0B1B34] hover:bg-[#13294D] text-white text-[11px] font-semibold tracking-[0.12em] uppercase transition-colors mr-1"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#DFC073]" />
            Concierge
          </button>

          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Search watches"
            className="w-10 h-10 flex items-center justify-center text-[#0B1B34] hover:text-[#876314] transition-colors"
          >
            <Search className="w-[19px] h-[19px]" />
          </button>

          <Link
            href="/account"
            aria-label="My account"
            className="w-10 h-10 flex items-center justify-center text-[#0B1B34] hover:text-[#876314] transition-colors"
          >
            <User className="w-[19px] h-[19px]" />
          </Link>

          <Link
            href="/wishlist"
            aria-label="Wishlist"
            className="relative w-10 h-10 flex items-center justify-center text-[#0B1B34] hover:text-[#876314] transition-colors"
          >
            <Heart className="w-[19px] h-[19px]" />
            {wishlistIds.length > 0 && (
              <span className="tabular-nums absolute top-1.5 right-1 min-w-4 h-4 px-1 rounded-full bg-[#0B1B34] text-[#DFC073] text-[10px] font-semibold flex items-center justify-center">
                {wishlistIds.length}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setCartDrawerOpen(true)}
            aria-label="Shopping bag"
            className="relative w-10 h-10 flex items-center justify-center text-[#0B1B34] hover:text-[#876314] transition-colors"
          >
            <ShoppingBag className="w-[19px] h-[19px]" />
            {cartCount > 0 && (
              <span className="tabular-nums absolute top-1.5 right-1 min-w-4 h-4 px-1 rounded-full bg-[#C9A44C] text-[#071224] text-[10px] font-bold flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Desktop Mega Menu */}
      {activeMega && (
        <div className="hidden lg:block absolute inset-x-0 top-full bg-white border-b border-[#E3DFD4] shadow-[0_24px_48px_rgba(11,27,52,0.12)]">
          <div className="atelier-container py-9">
            {activeMega === "brands" ? (
              <div className="grid grid-cols-12 gap-10">
                <div className="col-span-8">
                  <h3 className="font-editorial text-xl font-medium text-[#0B1B34] mb-4">
                    Authorized Watch Houses
                  </h3>
                  <div className="grid grid-cols-3 gap-x-8 gap-y-2.5">
                    {brands.map((b) => (
                      <Link
                        key={b.id}
                        href={`/shop?brand=${b.slug}`}
                        onClick={() => setActiveMega(null)}
                        className="group flex items-baseline justify-between py-2 border-b border-[#EEEAE0] hover:border-[#0B1B34] transition-colors"
                      >
                        <span className="text-sm font-medium text-[#0F172A] group-hover:text-[#876314]">
                          {b.name}
                        </span>
                        <span className="text-[11px] uppercase tracking-wider text-[#434E61]">
                          {b.country}
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
                <div className="col-span-4 bg-[#0B1B34] text-white p-7 flex flex-col justify-between border border-[#C9A44C]/30">
                  <div>
                    <h3 className="font-editorial text-2xl font-medium text-[#DFC073]">
                      Best Offer Prices, Official Warranty
                    </h3>
                    <p className="text-sm text-white/80 mt-2.5 leading-relaxed">
                      Every watch ships factory-sealed with stamped manufacturer warranty and pan-India insured courier protection.
                    </p>
                  </div>
                  <Link
                    href="/shop"
                    onClick={() => setActiveMega(null)}
                    className="mt-6 inline-block text-xs font-semibold uppercase tracking-[0.16em] text-[#DFC073] hover:text-white"
                  >
                    Browse All Timepieces →
                  </Link>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-12 gap-10">
                <div className="col-span-4">
                  <h3 className="font-editorial text-xl font-medium text-[#0B1B34] mb-4">
                    By Complication &amp; Style
                  </h3>
                  <div className="space-y-2.5">
                    {categories.map((cat) => (
                      <Link
                        key={cat.id}
                        href={`/shop?category=${cat.slug}`}
                        onClick={() => setActiveMega(null)}
                        className="block py-1 text-sm font-medium text-[#0F172A] hover:text-[#876314]"
                      >
                        {cat.name}
                      </Link>
                    ))}
                  </div>
                </div>
                <div className="col-span-4">
                  <h3 className="font-editorial text-xl font-medium text-[#0B1B34] mb-4">
                    By Budget Tier
                  </h3>
                  <div className="space-y-2.5 text-sm">
                    <Link href="/shop?budget=under-5000" onClick={() => setActiveMega(null)} className="block py-1 text-[#0F172A] hover:text-[#876314]">Under ₹5,000</Link>
                    <Link href="/shop?budget=under-10000" onClick={() => setActiveMega(null)} className="block py-1 text-[#0F172A] hover:text-[#876314]">Under ₹10,000</Link>
                    <Link href="/shop?budget=under-20000" onClick={() => setActiveMega(null)} className="block py-1 text-[#0F172A] hover:text-[#876314]">Under ₹20,000</Link>
                    <Link href="/shop?budget=under-30000" onClick={() => setActiveMega(null)} className="block py-1 text-[#0F172A] hover:text-[#876314]">Under ₹30,000</Link>
                    <Link href="/shop?budget=premium" onClick={() => setActiveMega(null)} className="block py-1 font-semibold text-[#876314] hover:text-[#0B1B34]">Premium Collection (₹30,000+)</Link>
                  </div>
                </div>
                <div className="col-span-4 bg-[#FAF8F3] p-7 border border-[#E3DFD4] flex flex-col justify-between">
                  <div>
                    <h3 className="font-editorial text-2xl text-[#0B1B34]">
                      Trending Watch Edit
                    </h3>
                    <p className="text-sm text-[#434E61] mt-2 leading-relaxed">
                      Explore top-rated Powermatic 80 automatics, solar Speedtimers, and 200m divers.
                    </p>
                  </div>
                  <Link
                    href="/shop?trending=true"
                    onClick={() => setActiveMega(null)}
                    className="mt-6 inline-block text-xs font-semibold uppercase tracking-[0.16em] text-[#0B1B34] hover:text-[#876314]"
                  >
                    View Trending Watches →
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[90] lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#071224]/60 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative w-80 max-w-[85vw] bg-white h-full overflow-y-auto p-6 flex flex-col justify-between z-10 border-r border-[#E3DFD4]">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-[#E3DFD4]">
                <span className="font-editorial text-lg font-semibold tracking-[0.1em] uppercase text-[#0B1B34]">
                  Sree Velan Watch House
                </span>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close menu"
                  className="w-9 h-9 flex items-center justify-center"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="mt-6 space-y-1 text-sm font-semibold uppercase tracking-wider text-[#0B1B34]">
                {[
                  ...navLinks,
                  { label: "Watch Services", href: "/services" },
                  { label: "Our Showrooms", href: "/stores" },
                  { label: "Watch Stories", href: "/blog" },
                  { label: "Contact", href: "/contact" },
                ].map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className="block py-3 border-b border-[#F2EFE7] hover:text-[#876314]"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>

              <div className="mt-6">
                <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#876314] mb-3">
                  Featured Brands
                </p>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {brands.slice(0, 8).map((b) => (
                    <Link
                      key={b.id}
                      href={`/shop?brand=${b.slug}`}
                      onClick={() => setMobileOpen(false)}
                      className="py-2 px-3 bg-[#FAF8F3] border border-[#E3DFD4] text-[#0B1B34] font-medium"
                    >
                      {b.name}
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-6 mt-6 border-t border-[#E3DFD4] space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  setAssistantOpen(true);
                }}
                className="w-full py-3 bg-[#0B1B34] text-white text-xs font-semibold tracking-[0.16em] uppercase flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4 text-[#DFC073]" />
                AI Watch Concierge
              </button>
              <Link
                href="/account"
                onClick={() => setMobileOpen(false)}
                className="block w-full py-3 text-center border border-[#0B1B34] text-[#0B1B34] text-xs font-semibold tracking-[0.16em] uppercase"
              >
                Account &amp; Orders
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
