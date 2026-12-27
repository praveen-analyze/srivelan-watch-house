"use client";

import { usePresence } from "@/lib/use-presence";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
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
import { BrandLogo } from "@/components/ui/BrandLogo";

const NAV_LINKS = [
  { label: "Shop", href: "/shop" },
  { label: "Men's", href: "/shop?gender=MEN" },
  { label: "Women's", href: "/shop?gender=WOMEN" },
  { label: "Kids", href: "/shop?category=kids" },
  { label: "Under ₹200", href: "/shop?budget=under-200" },
  { label: "Contact", href: "/contact" },
];

export function SiteHeader() {
  const {
    cartCount,
    wishlistIds,
    setCartDrawerOpen,
    setSearchOpen,
    setAssistantOpen,
  } = useStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  const { value: drawerShown, closing: drawerClosing } = usePresence(menuOpen);

  // Lock body scroll & support Escape key while the mobile menu drawer is open.
  useEffect(() => {
    if (!menuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  return (
    <>
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-[#E4DED2]">
        <div className="scroll-progress" aria-hidden="true" />
        <div className="atelier-container h-16 lg:h-[72px] flex items-center justify-between gap-3">
          {/* Brand */}
          <Link href="/" className="shrink-0 min-h-[44px] flex items-center" aria-label="Sree Velan Watch House home">
            <BrandLogo tone="dark" size="md" />
          </Link>

          {/* Desktop navigation */}
          <nav aria-label="Main" className="hidden lg:flex items-center gap-1">
            {NAV_LINKS.map((link) => {
              const active = !link.href.includes("?") && pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={`relative px-3.5 py-2 rounded-full text-sm font-semibold transition-colors ${
                    active
                      ? "bg-[#11100E] text-white"
                      : "text-[#3B362E] hover:bg-[#F2EFE8] hover:text-[#11100E]"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-1 sm:gap-1.5">
            <button
              type="button"
              onClick={() => setAssistantOpen(true)}
              aria-label="Open watch helper"
              className="hidden md:inline-flex items-center gap-1.5 h-10 px-3.5 rounded-full border border-[#E4DED2] bg-[#FAF9F6] hover:border-[#11100E] text-[#11100E] text-sm font-semibold transition-colors"
            >
              <Sparkles className="w-4 h-4 text-[#11100E]" />
              <span>Helper</span>
            </button>

            <Link
              href="/wishlist"
              aria-label="Saved watches"
              className="hidden lg:flex relative w-11 h-11 items-center justify-center rounded-full text-[#11100E] hover:bg-[#F2EFE8] transition-colors"
            >
              <Heart className="w-5 h-5" strokeWidth={1.75} />
              {wishlistIds.length > 0 && (
                <span className="tabular-nums absolute top-1.5 right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-[#11100E] text-white text-[10px] font-bold flex items-center justify-center">
                  {wishlistIds.length}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search watches"
              className="flex w-10 h-10 lg:w-11 lg:h-11 items-center justify-center rounded-full border border-[#E4DED2] bg-[#FAF9F6] text-[#11100E] hover:border-[#11100E] hover:bg-[#F2EFE8] transition-colors"
            >
              <Search className="w-[18px] h-[18px]" strokeWidth={1.9} />
            </button>

            <Link
              href="/account"
              aria-label="My account"
              className="flex w-10 h-10 lg:w-11 lg:h-11 items-center justify-center rounded-full text-[#11100E] hover:bg-[#F2EFE8] transition-colors"
            >
              <User className="w-5 h-5" strokeWidth={1.75} />
            </Link>

            <button
              type="button"
              onClick={() => setCartDrawerOpen(true)}
              aria-label="Shopping bag"
              className="hidden lg:flex relative w-11 h-11 items-center justify-center rounded-full bg-[#11100E] text-white hover:bg-[#2A2620] transition-colors"
            >
              <ShoppingBag className="w-[18px] h-[18px]" strokeWidth={1.8} />
              {cartCount > 0 && (
                <span
                  key={cartCount}
                  className="m-bump tabular-nums absolute -top-1 -right-1 min-w-[19px] h-[19px] px-1 rounded-full bg-[#D63318] text-white text-[10px] font-bold flex items-center justify-center border-2 border-white"
                >
                  {cartCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              aria-expanded={menuOpen}
              className="lg:hidden flex w-10 h-10 items-center justify-center rounded-full text-[#11100E] hover:bg-[#F2EFE8] transition-colors"
            >
              <Menu className="w-[22px] h-[22px]" strokeWidth={1.8} />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile slide-out navigation drawer — rendered OUTSIDE <header> so backdrop-blur never traps position: fixed */}
      {drawerShown && (
        <div className="fixed inset-0 z-[110] flex justify-end">
          <div
            data-closing={drawerClosing}
            className="m-backdrop fixed inset-0 bg-[#11100E]/55 backdrop-blur-xs"
            onClick={() => setMenuOpen(false)}
          />
          <div
            data-closing={drawerClosing}
            role="dialog"
            aria-modal="true"
            aria-label="Navigation menu"
            className="m-drawer-r relative w-80 max-w-[86vw] bg-white h-full overflow-y-auto p-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] flex flex-col justify-between z-10 border-l border-[#E4DED2] shadow-2xl"
          >
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-[#E4DED2]">
                <BrandLogo tone="dark" size="sm" />
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Close menu"
                  className="w-11 h-11 flex items-center justify-center rounded-full hover:bg-[#F2EFE8]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="mt-4 space-y-1">
                {[{ label: "Home", href: "/" }, ...NAV_LINKS].map((link) => {
                  const active = pathname === link.href;
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setMenuOpen(false)}
                      className={`flex items-center min-h-[48px] px-4 rounded-xl text-base font-semibold transition-colors ${
                        active ? "bg-[#11100E] text-white" : "text-[#11100E] hover:bg-[#F2EFE8]"
                      }`}
                    >
                      {link.label}
                    </Link>
                  );
                })}
              </div>

              <div className="mt-6 pt-5 border-t border-[#E4DED2]">
                <p className="text-sm font-semibold text-[#514B42] mb-3 px-1">
                  Shop by budget
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {BUDGET_TIERS.map((t) => (
                    <Link
                      key={t.value}
                      href={`/shop?budget=${t.value}`}
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center justify-center min-h-[44px] rounded-full border border-[#E4DED2] bg-[#F2EFE8] text-sm font-semibold text-[#11100E] tabular-nums hover:border-[#11100E]"
                    >
                      {t.label}
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-6 mt-6 border-t border-[#E4DED2] space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  setAssistantOpen(true);
                }}
                className="w-full min-h-[48px] rounded-full bg-[#11100E] text-white text-sm font-semibold flex items-center justify-center gap-2 hover:bg-[#2A2620]"
              >
                <Sparkles className="w-4 h-4 text-[#FFC815]" />
                Watch helper
              </button>
              <Link
                href="/account"
                onClick={() => setMenuOpen(false)}
                className="flex items-center justify-center w-full min-h-[48px] rounded-full border border-[#11100E] text-[#11100E] text-sm font-semibold hover:bg-[#F2EFE8]"
              >
                Account &amp; orders
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
