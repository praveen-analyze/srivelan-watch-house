"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Heart,
  Menu,
  Search,
  ShoppingBag,
  Sparkles,
  User,
  X,
} from "lucide-react";
import { BUDGET_TIERS } from "@/lib/budget";
import { useStore } from "@/components/providers/StoreProvider";

export function SiteHeader() {
  const {
    cartCount,
    wishlistIds,
    setCartDrawerOpen,
    setSearchOpen,
    setAssistantOpen,
  } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { label: "Home", href: "/" },
    { label: "Shop", href: "/shop" },
    { label: "Men's", href: "/shop?gender=MEN" },
    { label: "Women's", href: "/shop?gender=WOMEN" },
    { label: "Kids", href: "/shop?category=kids" },
    { label: "Under ₹200", href: "/shop?budget=under-200" },
    { label: "Contact", href: "/contact" },
  ];

  return (
    <header
      className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-[#E3DFD4]"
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
                Watch House • Budget Watches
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
              className="relative py-7 hover:text-[#876314] transition-colors whitespace-nowrap"
            >
              {link.label}
            </Link>
          ))}

        </nav>

        {/* Right: Utility Actions */}
        <div className="flex items-center justify-end gap-1 sm:gap-1.5">
          <button
            type="button"
            onClick={() => setAssistantOpen(true)}
            title="Ask our AI watch helper"
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 h-9 bg-[#0B1B34] hover:bg-[#13294D] text-white text-[11px] font-semibold tracking-[0.12em] uppercase transition-colors mr-1"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#DFC073]" />
            Ask AI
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
                {navLinks.map((link) => (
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
                  Shop by Price
                </p>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {BUDGET_TIERS.map((t) => (
                    <Link
                      key={t.value}
                      href={`/shop?budget=${t.value}`}
                      onClick={() => setMobileOpen(false)}
                      className="py-2 px-3 bg-[#FAF8F3] border border-[#E3DFD4] text-[#0B1B34] font-medium"
                    >
                      {t.label}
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
                Ask AI Watch Helper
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
