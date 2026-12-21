"use client";

import { shippingFor } from "@/lib/shipping";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Minus, Plus, ShieldCheck, ShoppingBag, Trash2 } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { formatINR, getEffectivePrice, isDynamicImage } from "@/lib/format";

export default function CartPage() {
  const { cart, cartSubtotal, updateCartQuantity, removeFromCart } = useStore();
  const shipping = cartSubtotal === 0 ? 0 : shippingFor(cartSubtotal);
  const total = cartSubtotal + shipping;

  return (
    <div className="bg-white min-h-screen py-10 sm:py-14">
      <div className="atelier-container">
        <div className="pb-6 border-b border-[#E6E6E6] mb-8">
          <h1 className="font-editorial text-3xl sm:text-5xl font-medium text-[#111111]">
            Shopping Bag
          </h1>
        </div>

        {cart.length === 0 ? (
          <div className="border border-[#E6E6E6] bg-[#F7F7F7] p-14 text-center space-y-4">
            <ShoppingBag className="w-10 h-10 text-[#E0A526] mx-auto" />
            <h2 className="font-editorial text-3xl text-[#111111]">
              Your Shopping Bag is Empty
            </h2>
            <p className="text-sm text-[#666666] max-w-md mx-auto">
              Browse our watches. Every watch is between ₹50 and ₹500.
            </p>
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#111111] text-white text-xs tracking-[0.18em] uppercase"
            >
              Browse Watches <ArrowRight className="w-4 h-4 text-[#E0A526]" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-8 space-y-4">
              {cart.map((item) => {
                const unit = getEffectivePrice(item.price, item.discountPrice);
                return (
                  <div
                    key={`${item.productId}-${item.colorName ?? "default"}`}
                    className="flex flex-col sm:flex-row gap-5 p-5 border border-[#E6E6E6] bg-white"
                  >
                    <Link
                      href={`/watches/${item.slug}`}
                      className="relative block w-28 h-28 bg-[#F7F7F7] border border-[#E6E6E6] shrink-0"
                    >
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        unoptimized={isDynamicImage(item.image)}
                        className="object-cover"
                        sizes="112px"
                      />
                    </Link>

                    <div className="flex-1 flex flex-col justify-between gap-3">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#E0A526]">
                            {item.brandName}
                          </p>
                          <Link
                            href={`/watches/${item.slug}`}
                            className="font-editorial text-xl font-medium text-[#111111] hover:text-[#6B6B6B]"
                          >
                            {item.name}
                          </Link>
                          {item.colorName && (
                            <p className="inline-flex items-center gap-1.5 text-xs text-[#555555] mt-1">
                              <span
                                className="w-3 h-3 rounded-full border border-black/25 shrink-0"
                                style={{ backgroundColor: item.colorHex || "#111111" }}
                              />
                              Colour: {item.colorName}
                            </p>
                          )}
                          <p className="text-xs text-[#777777] mt-0.5">
                            SKU: {item.sku}
                          </p>
                        </div>
                        <span className="text-base font-semibold text-[#111111]">
                          {formatINR(unit * item.quantity)}
                        </span>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-[#EEEEEE]">
                        <div className="inline-flex items-center border border-[#E6E6E6]">
                          <button
                            type="button"
                            onClick={() =>
                              updateCartQuantity(item.productId, item.quantity - 1, item.colorName)
                            }
                            className="w-8 h-8 flex items-center justify-center hover:bg-[#F7F7F7]"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-10 text-center text-xs font-medium">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateCartQuantity(item.productId, item.quantity + 1, item.colorName)
                            }
                            className="w-8 h-8 flex items-center justify-center hover:bg-[#F7F7F7]"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeFromCart(item.productId, item.colorName)}
                          className="inline-flex items-center gap-1.5 text-xs text-[#777777] hover:text-red-700"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="lg:col-span-4">
              <div className="p-6 border border-[#E6E6E6] bg-[#F7F7F7] space-y-5 sticky top-24">
                <h2 className="font-editorial text-2xl font-medium">
                  Order Summary
                </h2>
                <div className="space-y-2.5 text-sm border-y border-[#E6E6E6] py-4">
                  <div className="flex justify-between">
                    <span className="text-[#666666]">Subtotal</span>
                    <span className="font-medium">{formatINR(cartSubtotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#666666]">Insured Shipping</span>
                    <span className="font-medium">
                      {shipping === 0 ? "Complimentary" : formatINR(shipping)}
                    </span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-[#E6E6E6] text-base font-semibold">
                    <span>Estimated Total</span>
                    <span>{formatINR(total)}</span>
                  </div>
                </div>

                <div className="flex items-start gap-2 text-xs text-[#555555]">
                  <ShieldCheck className="w-4 h-4 text-[#E0A526] shrink-0 mt-0.5" />
                  <span>
                    Every watch is packed carefully and delivered across India.
                  </span>
                </div>

                <Link
                  href="/checkout"
                  className="block w-full py-3.5 text-center bg-[#111111] hover:bg-[#1A1A1A] text-white text-xs font-medium tracking-[0.18em] uppercase"
                >
                  Proceed to Checkout
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
