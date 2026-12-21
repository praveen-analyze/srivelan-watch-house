"use client";

import { usePresence } from "@/lib/use-presence";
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
  const { value: drawerShown, closing: drawerClosing } = usePresence(mobileOpen);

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
    <header className="sticky top-0 z-50 bg-white border-b border-[#E6E6E6]">
      <div className="scroll-progress" aria-hidden="true" />
      <div className="atelier-container h-14 sm:h-16 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
        {/* Left: menu (mobile) / search + AI (desktop) */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
            className="lg:hidden w-10 h-10 -ml-2 flex items-center justify-center text-[#111111]"
          >
            <Menu className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Search watches"
            className="hidden lg:inline-flex items-center gap-2 h-10 text-[12px] tracking-[0.1em] uppercase text-[#555555] hover:text-[#111111] transition-colors"
          >
            <Search className="w-[18px] h-[18px]" />
            Search
          </button>
          <button
            type="button"
            onClick={() => setAssistantOpen(true)}
            title="Ask our AI watch helper"
            className="hidden lg:inline-flex items-center gap-1.5 ml-4 h-10 text-[12px] tracking-[0.1em] uppercase text-[#555555] hover:text-[#111111] transition-colors"
          >
            <Sparkles className="w-4 h-4" />
            Ask AI
          </button>
        </div>

        {/* Center: logo */}
        <Link href="/" className="flex items-center gap-2.5 leading-none min-w-0 justify-self-center">
          <div className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-full overflow-hidden border border-[#E6E6E6] bg-[#111111] shrink-0">
            <Image
              src="/images/sree-velan-emblem.jpg"
              alt="Sree Velan Watch House"
              fill
              sizes="40px"
              className="object-cover"
            />
          </div>
          <div className="flex flex-col">
            <span className="font-editorial text-[1.15rem] sm:text-2xl font-bold tracking-[0.14em] text-[#111111] uppercase whitespace-nowrap">
              Sree Velan
            </span>
            <span className="hidden sm:block text-[8px] tracking-[0.3em] uppercase text-[#6B6B6B] mt-0.5 text-center">
              Watch House
            </span>
          </div>
        </Link>

        {/* Right: actions */}
        <div className="flex items-center justify-end">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Search watches"
            className="lg:hidden w-10 h-10 flex items-center justify-center text-[#111111]"
          >
            <Search className="w-5 h-5" />
          </button>
          <Link
            href="/account"
            aria-label="My account"
            className="hidden sm:flex w-10 h-10 items-center justify-center text-[#111111] hover:text-[#6B6B6B] transition-colors"
          >
            <User className="w-5 h-5" />
          </Link>
          <Link
            href="/wishlist"
            aria-label="Wishlist"
            className="relative hidden sm:flex w-10 h-10 items-center justify-center text-[#111111] hover:text-[#6B6B6B] transition-colors"
          >
            <Heart className="w-5 h-5" />
            {wishlistIds.length > 0 && (
              <span className="tabular-nums absolute top-1 right-0.5 min-w-4 h-4 px-1 rounded-full bg-[#111111] text-white text-[10px] font-semibold flex items-center justify-center">
                {wishlistIds.length}
              </span>
            )}
          </Link>
          <button
            type="button"
            onClick={() => setCartDrawerOpen(true)}
            aria-label="Shopping bag"
            className="relative w-10 h-10 -mr-2 sm:mr-0 flex items-center justify-center text-[#111111] hover:text-[#6B6B6B] transition-colors"
          >
            <ShoppingBag className="w-5 h-5" />
            {cartCount > 0 && (
              <span key={cartCount} className="m-bump tabular-nums absolute top-1 right-0 min-w-4 h-4 px-1 rounded-full bg-[#C8102E] text-white text-[10px] font-bold flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Desktop navigation row */}
      <nav
        aria-label="Main navigation"
        className="hidden lg:block border-t border-[#EEEEEE]"
      >
        <div className="atelier-container flex items-center justify-center gap-9 h-11 text-[12px] font-medium tracking-[0.14em] uppercase text-[#111111]">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="relative whitespace-nowrap hover:text-[#6B6B6B] transition-colors after:absolute after:left-0 after:-bottom-1 after:h-px after:w-0 after:bg-[#111111] hover:after:w-full after:transition-all"
            >
              {link.label}
            </Link>
          ))}
        </div>
      </nav>

      {/* Mobile Navigation Drawer */}
      {drawerShown && (
        <div className="fixed inset-0 z-[90] lg:hidden flex">
          <div
            data-closing={drawerClosing}
            className="m-backdrop fixed inset-0 bg-[#111111]/60 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div data-closing={drawerClosing} className="m-drawer-l relative w-80 max-w-[85vw] bg-white h-full overflow-y-auto p-6 flex flex-col justify-between z-10 border-r border-[#E6E6E6]">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-[#E6E6E6]">
                <span className="font-editorial text-lg font-semibold tracking-[0.1em] uppercase text-[#111111]">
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

              <div className="mt-6 space-y-1 text-sm font-semibold uppercase tracking-wider text-[#111111]">
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className="block py-3 border-b border-[#EEEEEE] hover:text-[#6B6B6B]"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>

              <div className="mt-6">
                <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#6B6B6B] mb-3">
                  Shop by Price
                </p>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {BUDGET_TIERS.map((t) => (
                    <Link
                      key={t.value}
                      href={`/shop?budget=${t.value}`}
                      onClick={() => setMobileOpen(false)}
                      className="py-2 px-3 bg-[#F7F7F7] border border-[#E6E6E6] text-[#111111] font-medium"
                    >
                      {t.label}
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-6 mt-6 border-t border-[#E6E6E6] space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  setAssistantOpen(true);
                }}
                className="w-full py-3 bg-[#111111] text-white text-xs font-semibold tracking-[0.16em] uppercase flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4 text-[#FFFFFF]" />
                Ask AI Watch Helper
              </button>
              <Link
                href="/wishlist"
                onClick={() => setMobileOpen(false)}
                className="block w-full py-3 text-center border border-[#E6E6E6] text-[#111111] text-xs font-semibold tracking-[0.16em] uppercase"
              >
                Wishlist
              </Link>
              <Link
                href="/account"
                onClick={() => setMobileOpen(false)}
                className="block w-full py-3 text-center border border-[#111111] text-[#111111] text-xs font-semibold tracking-[0.16em] uppercase"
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
