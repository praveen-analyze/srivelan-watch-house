"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, Home, Search, ShoppingBag, Store } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";

/**
 * Thumb-zone bottom navigation bar for phones & small tablets (< lg).
 * Respects iOS/Android safe-area insets and hides automatically on desktop.
 */
export function MobileBottomNav() {
  const pathname = usePathname();
  const { cartCount, wishlistIds, setCartDrawerOpen, setSearchOpen } = useStore();

  // Hide on admin/checkout focused flows so task controls own the bottom edge.
  if (pathname.startsWith("/admin") || pathname.startsWith("/checkout")) {
    return null;
  }

  const isHome = pathname === "/";
  const isShop = pathname.startsWith("/shop") || pathname.startsWith("/watches");
  const isWishlist = pathname.startsWith("/wishlist");

  const itemClass = (active: boolean) =>
    `relative flex flex-col items-center justify-center gap-0.5 min-h-[52px] min-w-[44px] flex-1 text-[11px] font-semibold transition-colors ${
      active ? "text-[#11100E]" : "text-[#514B42]"
    }`;

  return (
    <nav
      aria-label="Mobile navigation"
      className="lg:hidden fixed inset-x-0 bottom-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E4DED2] pb-[env(safe-area-inset-bottom)]"
    >
      <div className="flex items-stretch justify-around max-w-lg mx-auto">
        <Link href="/" aria-current={isHome ? "page" : undefined} className={itemClass(isHome)}>
          {isHome && (
            <span aria-hidden="true" className="absolute top-0 h-[2.5px] w-8 rounded-full bg-[#FFC815]" />
          )}
          <Home className="w-[20px] h-[20px]" strokeWidth={isHome ? 2.2 : 1.75} />
          <span>Home</span>
        </Link>

        <Link href="/shop" aria-current={isShop ? "page" : undefined} className={itemClass(isShop)}>
          {isShop && (
            <span aria-hidden="true" className="absolute top-0 h-[2.5px] w-8 rounded-full bg-[#FFC815]" />
          )}
          <Store className="w-[20px] h-[20px]" strokeWidth={isShop ? 2.2 : 1.75} />
          <span>Shop</span>
        </Link>

        <button
          type="button"
          onClick={() => setSearchOpen(true)}
          aria-label="Search watches"
          className={itemClass(false)}
        >
          <Search className="w-[20px] h-[20px]" strokeWidth={1.75} />
          <span>Search</span>
        </button>

        <Link href="/wishlist" aria-current={isWishlist ? "page" : undefined} className={itemClass(isWishlist)}>
          {isWishlist && (
            <span aria-hidden="true" className="absolute top-0 h-[2.5px] w-8 rounded-full bg-[#FFC815]" />
          )}
          <span className="relative">
            <Heart className="w-[20px] h-[20px]" strokeWidth={isWishlist ? 2.2 : 1.75} />
            {wishlistIds.length > 0 && (
              <span className="tabular-nums absolute -top-1.5 -right-2 min-w-[16px] h-[16px] px-1 rounded-full bg-[#11100E] text-white text-[10px] font-bold flex items-center justify-center">
                {wishlistIds.length}
              </span>
            )}
          </span>
          <span>Saved</span>
        </Link>

        <button
          type="button"
          onClick={() => setCartDrawerOpen(true)}
          aria-label="Open bag"
          className={itemClass(false)}
        >
          <span className="relative">
            <ShoppingBag className="w-[20px] h-[20px]" strokeWidth={1.75} />
            {cartCount > 0 && (
              <span
                key={cartCount}
                className="m-bump tabular-nums absolute -top-1.5 -right-2 min-w-[16px] h-[16px] px-1 rounded-full bg-[#D63318] text-white text-[10px] font-bold flex items-center justify-center"
              >
                {cartCount}
              </span>
            )}
          </span>
          <span>Bag</span>
        </button>
      </div>
    </nav>
  );
}
