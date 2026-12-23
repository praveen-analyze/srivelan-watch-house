"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { WatchColorVariant, WatchProduct } from "@/lib/types";
import { getEffectivePrice } from "@/lib/format";

export interface CartDrawerItem {
  id: string;
  productId: string;
  slug: string;
  name: string;
  brandName: string;
  sku: string;
  image: string;
  price: number;
  discountPrice: number | null;
  quantity: number;
  stock: number;
  colorName?: string | null;
  colorHex?: string | null;
}

interface StoreContextValue {
  cart: CartDrawerItem[];
  cartCount: number;
  cartSubtotal: number;
  cartDrawerOpen: boolean;
  setCartDrawerOpen: (open: boolean) => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  assistantOpen: boolean;
  setAssistantOpen: (open: boolean) => void;
  quickViewProduct: WatchProduct | null;
  setQuickViewProduct: (product: WatchProduct | null) => void;
  wishlistIds: string[];
  isWishlisted: (productId: string) => boolean;
  toggleWishlist: (productId: string, productName?: string) => Promise<void>;
  addToCart: (product: WatchProduct, qty?: number, selectedColor?: WatchColorVariant | null) => Promise<void>;
  updateCartQuantity: (productId: string, qty: number, colorName?: string | null) => Promise<void>;
  removeFromCart: (productId: string, colorName?: string | null) => Promise<void>;
  clearCart: () => Promise<void>;
  toast: string | null;
  showToast: (msg: string) => void;
  refreshCart: () => Promise<void>;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const LOCAL_CART_KEY = "aurelia_cart_v1";
const LOCAL_WISHLIST_KEY = "aurelia_wishlist_v1";

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartDrawerItem[]>([]);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<WatchProduct | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3200);
  }, []);

  const refreshCart = useCallback(async () => {
    try {
      const res = await fetch("/api/cart", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.items) && !data.unconfigured) {
          setCart(data.items);
          localStorage.setItem(LOCAL_CART_KEY, JSON.stringify(data.items));
          return;
        }
      }
    } catch {
      // Fallback to local storage when offline/unconfigured
    }
    try {
      const saved = localStorage.getItem(LOCAL_CART_KEY);
      if (saved) setCart(JSON.parse(saved));
    } catch {
      // ignore
    }
  }, []);

  const refreshWishlist = useCallback(async () => {
    try {
      const res = await fetch("/api/wishlist", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.productIds)) {
          setWishlistIds(data.productIds);
          localStorage.setItem(LOCAL_WISHLIST_KEY, JSON.stringify(data.productIds));
          return;
        }
      }
    } catch {
      // ignore
    }
    try {
      const saved = localStorage.getItem(LOCAL_WISHLIST_KEY);
      if (saved) setWishlistIds(JSON.parse(saved));
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    const id = setTimeout(() => {
      void refreshCart();
      void refreshWishlist();
    }, 0);
    return () => clearTimeout(id);
  }, [refreshCart, refreshWishlist]);

  const addToCart = useCallback(
    async (product: WatchProduct, qty = 1, selectedColor?: WatchColorVariant | null) => {
      const colorName = selectedColor?.colorName ?? null;
      const colorHex = selectedColor?.colorHex ?? null;
      const primaryImage =
        selectedColor?.imageUrl ??
        product.images.find((i) => i.isPrimary)?.url ??
        product.images[0]?.url ??
        "/images/watch-steel-blue.jpg";
      const lineStock =
        selectedColor && selectedColor.stock !== null && selectedColor.stock !== undefined
          ? selectedColor.stock
          : product.stock || 10;

      // Optimistic update
      setCart((prev) => {
        const matchesLine = (i: CartDrawerItem) =>
          i.productId === product.id && (i.colorName ?? null) === colorName;
        const existing = prev.find(matchesLine);
        let next: CartDrawerItem[];
        if (existing) {
          next = prev.map((i) =>
            matchesLine(i)
              ? { ...i, quantity: Math.min(Math.max(1, i.stock || 10), i.quantity + qty) }
              : i
          );
        } else {
          next = [
            ...prev,
            {
              id: `local-${product.id}-${colorName ?? "default"}`,
              productId: product.id,
              slug: product.slug,
              name: product.name,
              brandName: product.brand.name,
              sku: product.sku,
              image: primaryImage,
              price: product.price,
              discountPrice: product.discountPrice,
              quantity: qty,
              stock: lineStock,
              colorName,
              colorHex,
            },
          ];
        }
        localStorage.setItem(LOCAL_CART_KEY, JSON.stringify(next));
        return next;
      });

      setCartDrawerOpen(true);
      showToast(
        colorName
          ? `Added ${product.name} (${colorName}) to your bag`
          : `Added ${product.name} to your bag`
      );

      try {
        const res = await fetch("/api/cart", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            productId: product.id,
            quantity: qty,
            colorName,
            colorHex,
            variantImage: selectedColor?.imageUrl ?? null,
          }),
        });
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data.items) && !data.unconfigured) {
            setCart(data.items);
            localStorage.setItem(LOCAL_CART_KEY, JSON.stringify(data.items));
          }
        }
      } catch {
        // local state remains active
      }
    },
    [showToast]
  );

  const updateCartQuantity = useCallback(
    async (productId: string, qty: number, colorName?: string | null) => {
      const normalizedColor = colorName ?? null;
      const matchesLine = (i: CartDrawerItem) =>
        i.productId === productId && (i.colorName ?? null) === normalizedColor;
      if (qty <= 0) {
        setCart((prev) => {
          const next = prev.filter((i) => !matchesLine(i));
          localStorage.setItem(LOCAL_CART_KEY, JSON.stringify(next));
          return next;
        });
      } else {
        setCart((prev) => {
          const next = prev.map((i) =>
            matchesLine(i) ? { ...i, quantity: qty } : i
          );
          localStorage.setItem(LOCAL_CART_KEY, JSON.stringify(next));
          return next;
        });
      }

      try {
        const res = await fetch("/api/cart", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId, quantity: qty, colorName: normalizedColor }),
        });
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data.items) && !data.unconfigured) {
            setCart(data.items);
            localStorage.setItem(LOCAL_CART_KEY, JSON.stringify(data.items));
          }
        }
      } catch {
        // ignore
      }
    },
    []
  );

  const removeFromCart = useCallback(
    async (productId: string, colorName?: string | null) => {
      await updateCartQuantity(productId, 0, colorName);
      showToast("Removed item from bag");
    },
    [updateCartQuantity, showToast]
  );

  const clearCart = useCallback(async () => {
    setCart([]);
    localStorage.removeItem(LOCAL_CART_KEY);
    try {
      await fetch("/api/cart", { method: "DELETE" });
    } catch {
      // ignore
    }
  }, []);

  const wishlistIdSet = useMemo(() => new Set(wishlistIds), [wishlistIds]);

  const isWishlisted = useCallback(
    (productId: string) => wishlistIdSet.has(productId),
    [wishlistIdSet]
  );

  const toggleWishlist = useCallback(
    async (productId: string, productName?: string) => {
      const exists = wishlistIds.includes(productId);
      const next = exists
        ? wishlistIds.filter((id) => id !== productId)
        : [...wishlistIds, productId];
      setWishlistIds(next);
      localStorage.setItem(LOCAL_WISHLIST_KEY, JSON.stringify(next));
      showToast(
        exists
          ? `Removed ${productName ?? "watch"} from wishlist`
          : `Saved ${productName ?? "watch"} to wishlist`
      );

      try {
        await fetch("/api/wishlist", {
          method: exists ? "DELETE" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId }),
        });
      } catch {
        // ignore
      }
    },
    [wishlistIds, showToast]
  );

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const cartSubtotal = useMemo(
    () =>
      cart.reduce(
        (sum, item) =>
          sum + getEffectivePrice(item.price, item.discountPrice) * item.quantity,
        0
      ),
    [cart]
  );

  const contextValue = useMemo<StoreContextValue>(
    () => ({
      cart,
      cartCount,
      cartSubtotal,
      cartDrawerOpen,
      setCartDrawerOpen,
      searchOpen,
      setSearchOpen,
      assistantOpen,
      setAssistantOpen,
      quickViewProduct,
      setQuickViewProduct,
      wishlistIds,
      isWishlisted,
      toggleWishlist,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      toast,
      showToast,
      refreshCart,
    }),
    [
      cart,
      cartCount,
      cartSubtotal,
      cartDrawerOpen,
      searchOpen,
      assistantOpen,
      quickViewProduct,
      wishlistIds,
      isWishlisted,
      toggleWishlist,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      toast,
      showToast,
      refreshCart,
    ]
  );

  return (
    <StoreContext.Provider value={contextValue}>
      {children}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[120] bg-[#17140F] text-white px-5 py-3 text-xs font-medium tracking-wider uppercase border border-[#D9361A]/60 shadow-2xl"
        >
          {toast}
        </div>
      )}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
