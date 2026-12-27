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

      <aside data-closing={closing} className="m-drawer-r relative z-10 w-full max-w-md bg-white h-full flex flex-col justify-between shadow-2xl border-l border-[#E7E1D5]">
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#E7E1D5] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#635D54]" />
            <h2 className="font-editorial text-2xl font-medium tracking-wide text-[#17140F]">
              Shopping Bag
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setCartDrawerOpen(false)}
            aria-label="Close bag"
            className="w-9 h-9 flex items-center justify-center text-[#4F4A42] hover:text-[#17140F]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Shipping Meter */}
        <div className="px-6 py-3 bg-[#F6F3EC] border-b border-[#E7E1D5] text-xs text-[#4F4A42]">
          {remaining === 0 ? (
            <span className="text-[#17140F] font-semibold">
              ✓ Complimentary insured express shipping unlocked.
            </span>
          ) : (
            <span className="tabular-nums">
              Add <strong className="text-[#17140F]">{formatINR(remaining)}</strong> more for complimentary insured delivery.
            </span>
          )}
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <ShoppingBag className="w-10 h-10 text-[#D9361A]/60 mb-3" />
              <p className="font-editorial text-2xl text-[#17140F]">
                Your bag is currently empty
              </p>
              <p className="text-xs text-[#5E584F] mt-1 max-w-xs">
                Browse our watches. Every watch is between ₹50 and ₹500.
              </p>
              <Link
                href="/shop"
                onClick={() => setCartDrawerOpen(false)}
                className="mt-6 px-6 py-3 bg-[#17140F] text-white text-xs tracking-[0.18em] uppercase"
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
                  className="flex gap-4 pb-5 border-b border-[#EEE9DF]"
                >
                  <Link
                    href={`/watches/${item.slug}`}
                    onClick={() => setCartDrawerOpen(false)}
                    className="relative w-20 aspect-[3/4] bg-[#F6F3EC] border border-[#E7E1D5] shrink-0 overflow-hidden"
                  >
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      unoptimized={isDynamicImage(item.image)}
                      className="object-contain"
                      sizes="80px"
                    />
                  </Link>

                  <div className="flex-1 min-w-0">
                    <p className="text-[11px] font-medium text-[#524C43]">
                      {item.brandName}
                    </p>
                    <Link
                      href={`/watches/${item.slug}`}
                      onClick={() => setCartDrawerOpen(false)}
                      className="text-sm font-medium text-[#17140F] line-clamp-1 hover:text-[#635D54]"
                    >
                      {item.name}
                    </Link>
                    {item.colorName && (
                      <p className="inline-flex items-center gap-1.5 text-[11px] text-[#4F4A42] mt-0.5">
                        <span
                          className="w-2.5 h-2.5 rounded-full border border-black/25 shrink-0"
                          style={{ backgroundColor: item.colorHex || "#17140F" }}
                        />
                        {item.colorName}
                      </p>
                    )}
                    <p className="text-xs font-semibold text-[#17140F] mt-1">
                      {formatINR(unit * item.quantity)}
                    </p>

                    <div className="flex items-center justify-between mt-3">
                      <div className="inline-flex items-center border border-[#E7E1D5]">
                        <button
                          type="button"
                          onClick={() =>
                            updateCartQuantity(item.productId, item.quantity - 1, item.colorName)
                          }
                          aria-label="Decrease quantity"
                          className="w-7 h-7 flex items-center justify-center hover:bg-[#F6F3EC]"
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
                          className="w-7 h-7 flex items-center justify-center hover:bg-[#F6F3EC]"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeFromCart(item.productId, item.colorName)}
                        aria-label="Remove item"
                        className="text-[#7D776D] hover:text-red-700 p-1"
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
          <div className="p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] border-t border-[#E4DED2] bg-[#F2EFE8] space-y-4">
            <div className="flex items-center justify-between tabular-nums">
              <span className="text-xs uppercase tracking-[0.14em] text-[#4F4A42]">
                Subtotal (Incl. GST)
              </span>
              <span className="text-lg font-bold text-[#17140F]">
                {formatINR(cartSubtotal)}
              </span>
            </div>

            <div className="flex items-center gap-2 text-xs text-[#4F4A42]">
              <ShieldCheck className="w-4 h-4 text-[#635D54] shrink-0" />
              <span>Insured courier delivery &amp; official stamped warranty included</span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Link
                href="/cart"
                onClick={() => setCartDrawerOpen(false)}
                className="flex items-center justify-center min-h-[48px] rounded-full text-center border border-[#11100E] text-[#11100E] text-sm font-bold hover:bg-white transition-colors"
              >
                View bag
              </Link>
              <Link
                href="/checkout"
                onClick={() => setCartDrawerOpen(false)}
                className="flex items-center justify-center min-h-[48px] rounded-full text-center bg-[#FFC815] text-[#11100E] text-sm font-bold hover:bg-[#EBB300] transition-colors"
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
