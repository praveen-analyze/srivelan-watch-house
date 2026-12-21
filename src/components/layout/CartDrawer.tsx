"use client";

import { usePresence } from "@/lib/use-presence";
import { FREE_SHIPPING_ABOVE } from "@/lib/shipping";
import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, ShieldCheck, ShoppingBag, Trash2, X } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { formatINR, getEffectivePrice, isDynamicImage } from "@/lib/format";

export function CartDrawer() {
  const {
    cart,
    cartSubtotal,
    cartDrawerOpen,
    setCartDrawerOpen,
    updateCartQuantity,
    removeFromCart,
  } = useStore();

  const { value: shown, closing } = usePresence(cartDrawerOpen);
  if (!shown) return null;

  const freeShippingThreshold = FREE_SHIPPING_ABOVE;
  const remaining = Math.max(0, freeShippingThreshold - cartSubtotal);

  return (
    <div className="fixed inset-0 z-[100] flex justify-end">
      <div
        data-closing={closing}
        className="m-backdrop fixed inset-0 bg-black/55 backdrop-blur-xs"
        onClick={() => setCartDrawerOpen(false)}
      />

      <aside data-closing={closing} className="m-drawer-r relative z-10 w-full max-w-md bg-white h-full flex flex-col justify-between shadow-2xl border-l border-[#E6E6E6]">
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#E6E6E6] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#6B6B6B]" />
            <h2 className="font-editorial text-2xl font-medium tracking-wide text-[#111111]">
              Shopping Bag
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setCartDrawerOpen(false)}
            aria-label="Close bag"
            className="w-9 h-9 flex items-center justify-center text-[#555555] hover:text-[#111111]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Shipping Meter */}
        <div className="px-6 py-3 bg-[#F7F7F7] border-b border-[#E6E6E6] text-xs text-[#555555]">
          {remaining === 0 ? (
            <span className="text-[#111111] font-semibold">
              ✓ Complimentary insured express shipping unlocked.
            </span>
          ) : (
            <span className="tabular-nums">
              Add <strong className="text-[#111111]">{formatINR(remaining)}</strong> more for complimentary insured delivery.
            </span>
          )}
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <ShoppingBag className="w-10 h-10 text-[#E0A526]/60 mb-3" />
              <p className="font-editorial text-2xl text-[#111111]">
                Your bag is currently empty
              </p>
              <p className="text-xs text-[#666666] mt-1 max-w-xs">
                Browse our watches. Every watch is between ₹50 and ₹500.
              </p>
              <Link
                href="/shop"
                onClick={() => setCartDrawerOpen(false)}
                className="mt-6 px-6 py-3 bg-[#111111] text-white text-xs tracking-[0.18em] uppercase"
              >
                Shop Watches
              </Link>
            </div>
          ) : (
            cart.map((item) => {
              const unit = getEffectivePrice(item.price, item.discountPrice);
              return (
                <div
                  key={`${item.productId}-${item.colorName ?? "default"}`}
                  className="flex gap-4 pb-5 border-b border-[#EEEEEE]"
                >
                  <Link
                    href={`/watches/${item.slug}`}
                    onClick={() => setCartDrawerOpen(false)}
                    className="relative w-20 h-20 bg-[#F7F7F7] border border-[#E6E6E6] shrink-0"
                  >
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      unoptimized={isDynamicImage(item.image)}
                      className="object-cover"
                      sizes="80px"
                    />
                  </Link>

                  <div className="flex-1 min-w-0">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#E0A526]">
                      {item.brandName}
                    </p>
                    <Link
                      href={`/watches/${item.slug}`}
                      onClick={() => setCartDrawerOpen(false)}
                      className="text-sm font-medium text-[#111111] line-clamp-1 hover:text-[#6B6B6B]"
                    >
                      {item.name}
                    </Link>
                    {item.colorName && (
                      <p className="inline-flex items-center gap-1.5 text-[11px] text-[#555555] mt-0.5">
                        <span
                          className="w-2.5 h-2.5 rounded-full border border-black/25 shrink-0"
                          style={{ backgroundColor: item.colorHex || "#111111" }}
                        />
                        {item.colorName}
                      </p>
                    )}
                    <p className="text-xs font-semibold text-[#111111] mt-1">
                      {formatINR(unit * item.quantity)}
                    </p>

                    <div className="flex items-center justify-between mt-3">
                      <div className="inline-flex items-center border border-[#E6E6E6]">
                        <button
                          type="button"
                          onClick={() =>
                            updateCartQuantity(item.productId, item.quantity - 1, item.colorName)
                          }
                          aria-label="Decrease quantity"
                          className="w-7 h-7 flex items-center justify-center hover:bg-[#F7F7F7]"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-8 text-center text-xs font-medium">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateCartQuantity(item.productId, item.quantity + 1, item.colorName)
                          }
                          aria-label="Increase quantity"
                          className="w-7 h-7 flex items-center justify-center hover:bg-[#F7F7F7]"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeFromCart(item.productId, item.colorName)}
                        aria-label="Remove item"
                        className="text-[#888888] hover:text-red-700 p-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && (
          <div className="p-6 border-t border-[#E6E6E6] bg-[#F7F7F7] space-y-4">
            <div className="flex items-center justify-between tabular-nums">
              <span className="text-xs uppercase tracking-[0.14em] text-[#555555]">
                Subtotal (Incl. GST)
              </span>
              <span className="text-lg font-bold text-[#111111]">
                {formatINR(cartSubtotal)}
              </span>
            </div>

            <div className="flex items-center gap-2 text-xs text-[#555555]">
              <ShieldCheck className="w-4 h-4 text-[#6B6B6B] shrink-0" />
              <span>Insured courier delivery &amp; official stamped warranty included</span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Link
                href="/cart"
                onClick={() => setCartDrawerOpen(false)}
                className="py-3 text-center border border-[#111111] text-[#111111] text-xs font-semibold tracking-[0.14em] uppercase hover:bg-white transition-colors"
              >
                View Bag
              </Link>
              <Link
                href="/checkout"
                onClick={() => setCartDrawerOpen(false)}
                className="py-3 text-center bg-[#111111] text-white text-xs font-semibold tracking-[0.14em] uppercase hover:bg-[#2B2B2B] transition-colors"
              >
                Checkout
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
