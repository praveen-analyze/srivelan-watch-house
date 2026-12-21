"use client";

import { usePresence } from "@/lib/use-presence";
import { useState } from "react";
import Link from "next/link";
import {
  Heart,
  Menu,
  Search,
  ShoppingCart,
  Sparkles,
  User,
  X,
} from "lucide-react";
import { BUDGET_TIERS } from "@/lib/budget";
import { useStore } from "@/components/providers/StoreProvider";
import { BrandLogo } from "@/components/ui/BrandLogo";

export function SiteHeader() {
  const {
    cartCount,
    wishlistIds,
    setCartDrawerOpen,
    setSearchOpen,
    setAssistantOpen,
  } = useStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const { value: drawerShown, closing: drawerClosing } = usePresence(menuOpen);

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
    <header className="sticky top-0 z-50 bg-white border-b border-[#E8E5DF]">
      <div className="scroll-progress" aria-hidden="true" />
      <div className="atelier-container h-16 sm:h-[72px] flex items-center justify-between gap-4">
        {/* Left: Brand Logo */}
        <Link href="/" className="shrink-0" aria-label="Sree Velan Watch House Home">
          <BrandLogo tone="dark" size="md" />
        </Link>

        {/* Right: Icon action bar (Heart, Search, Account, Menu, Cart) */}
        <div className="flex items-center gap-0.5 sm:gap-2">
          <Link
            href="/wishlist"
            aria-label="Wishlist"
            className="relative w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center text-[#111111] hover:opacity-65 transition-opacity"
          >
            <Heart className="w-[21px] h-[21px]" strokeWidth={1.7} />
            {wishlistIds.length > 0 && (
              <span className="tabular-nums absolute top-1 right-0.5 min-w-4 h-4 px-1 rounded-full bg-[#111111] text-white text-[10px] font-semibold flex items-center justify-center">
                {wishlistIds.length}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Search watches"
            className="w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center text-[#111111] hover:opacity-65 transition-opacity"
          >
            <Search className="w-[21px] h-[21px]" strokeWidth={1.7} />
          </button>

          <Link
            href="/account"
            aria-label="My account"
            className="w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center text-[#111111] hover:opacity-65 transition-opacity"
          >
            <User className="w-[21px] h-[21px]" strokeWidth={1.7} />
          </Link>

          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
            className="w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center text-[#111111] hover:opacity-65 transition-opacity"
          >
            <Menu className="w-[23px] h-[23px]" strokeWidth={1.7} />
          </button>

          <button
            type="button"
            onClick={() => setCartDrawerOpen(true)}
            aria-label="Shopping cart"
            className="relative w-9 h-9 sm:w-10 sm:h-10 -mr-1.5 flex items-center justify-center text-[#111111] hover:opacity-65 transition-opacity"
          >
            <ShoppingCart className="w-[22px] h-[22px]" strokeWidth={1.7} />
            {cartCount > 0 && (
              <span
                key={cartCount}
                className="m-bump tabular-nums absolute top-1 right-0 min-w-4 h-4 px-1 rounded-full bg-[#C8102E] text-white text-[10px] font-bold flex items-center justify-center"
              >
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Slide-out Navigation Drawer (Desktop & Mobile) */}
      {drawerShown && (
        <div className="fixed inset-0 z-[90] flex justify-end">
          <div
            data-closing={drawerClosing}
            className="m-backdrop fixed inset-0 bg-[#111111]/55 backdrop-blur-xs"
            onClick={() => setMenuOpen(false)}
          />
          <div
            data-closing={drawerClosing}
            className="m-drawer-r relative w-80 max-w-[85vw] bg-white h-full overflow-y-auto p-6 flex flex-col justify-between z-10 border-l border-[#E6E6E6]"
          >
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-[#E6E6E6]">
                <BrandLogo tone="dark" size="sm" />
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Close menu"
                  className="w-9 h-9 flex items-center justify-center hover:opacity-65"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="mt-6 space-y-1 text-sm font-semibold uppercase tracking-wider text-[#111111]">
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMenuOpen(false)}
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
                      onClick={() => setMenuOpen(false)}
                      className="py-2 px-3 bg-[#F7F7F7] border border-[#E6E6E6] text-[#111111] font-medium hover:border-[#111111]"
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
                  setMenuOpen(false);
                  setAssistantOpen(true);
                }}
                className="w-full py-3 bg-[#111111] text-white text-xs font-semibold tracking-[0.16em] uppercase flex items-center justify-center gap-2 hover:bg-[#2B2B2B] transition-colors"
              >
                <Sparkles className="w-4 h-4 text-[#E0A526]" />
                Ask AI Watch Helper
              </button>
              <Link
                href="/wishlist"
                onClick={() => setMenuOpen(false)}
                className="block w-full py-3 text-center border border-[#E6E6E6] text-[#111111] text-xs font-semibold tracking-[0.16em] uppercase hover:border-[#111111]"
              >
                Wishlist
              </Link>
              <Link
                href="/account"
                onClick={() => setMenuOpen(false)}
                className="block w-full py-3 text-center border border-[#111111] text-[#111111] text-xs font-semibold tracking-[0.16em] uppercase hover:bg-[#F7F7F7]"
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
