"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Heart,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Truck,
  Zap,
} from "lucide-react";
import type { WatchColorVariant, WatchProduct } from "@/lib/types";
import { useStore } from "@/components/providers/StoreProvider";

export function ProductDetailActions({
  product,
  selectedColor = null,
}: {
  product: WatchProduct;
  selectedColor?: WatchColorVariant | null;
}) {
  const router = useRouter();
  const { addToCart, isWishlisted, toggleWishlist } = useStore();
  const [quantity, setQuantity] = useState(1);
  const [pincode, setPincode] = useState("");
  const [deliveryInfo, setDeliveryInfo] = useState<string | null>(null);

  const wishlisted = isWishlisted(product.id);
  const effectiveStock =
    selectedColor && selectedColor.stock !== null && selectedColor.stock !== undefined
      ? selectedColor.stock
      : product.stock;
  const inStock = effectiveStock > 0;
  const maxQty = Math.max(1, effectiveStock);

  const handleBuyNow = async () => {
    if (!inStock) return;
    await addToCart(product, quantity, selectedColor);
    // Express path: straight to the compact GPay checkout.
    router.push("/checkout?express=1");
  };

  const checkDelivery = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = pincode.trim();
    if (!/^\d{6}$/.test(cleaned)) {
      setDeliveryInfo("Please enter a valid 6-digit Indian PIN code.");
      return;
    }
    const metroPrefixes = ["11", "40", "50", "56", "60", "70", "41"];
    const isMetro = metroPrefixes.some((p) => cleaned.startsWith(p));
    setDeliveryInfo(
      isMetro
        ? `Insured Express Delivery available to ${cleaned} within 1–2 business days. GPay eligible.`
        : `Insured Delivery available to ${cleaned} within 3–5 business days. GPay eligible.`
    );
  };

  return (
    <div className="space-y-6">
      {/* Stock Status */}
      <div className="flex items-center gap-2 text-xs">
        <span
          className={`inline-block w-2 h-2 rounded-full ${
            inStock ? "bg-emerald-600" : "bg-red-600"
          }`}
        />
        {inStock ? (
          <span className="text-[#111111] font-medium">
            In Stock ({effectiveStock <= 3 ? `Only ${effectiveStock} left` : "Ready for Dispatch"})
          </span>
        ) : (
          <span className="text-red-700 font-medium">Currently Out of Stock</span>
        )}
      </div>

      {/* Quantity & Primary CTAs */}
      <div className="space-y-3">
        <div className="flex items-center gap-3">
          <div className="inline-flex items-center border border-[#E6E6E6] h-12">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              aria-label="Decrease quantity"
              className="w-11 h-full flex items-center justify-center hover:bg-[#F7F7F7]"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="w-12 text-center text-sm font-medium">{quantity}</span>
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
              aria-label="Increase quantity"
              className="w-11 h-full flex items-center justify-center hover:bg-[#F7F7F7]"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            disabled={!inStock}
            onClick={() => addToCart(product, quantity, selectedColor)}
            className="flex-1 h-12 bg-[#111111] hover:bg-[#2B2B2B] disabled:bg-[#AAAAAA] text-white text-xs font-semibold tracking-[0.16em] uppercase flex items-center justify-center gap-2 transition-colors"
          >
            <ShoppingBag className="w-4 h-4 text-[#FFFFFF]" />
            Add to Bag
          </button>

          <button
            type="button"
            onClick={() => toggleWishlist(product.id, product.name)}
            aria-label="Toggle wishlist"
            className={`w-12 h-12 border flex items-center justify-center transition-colors ${
              wishlisted
                ? "border-[#111111] bg-[#111111] text-[#FFFFFF]"
                : "border-[#E6E6E6] hover:border-[#111111]"
            }`}
          >
            <Heart className="w-4 h-4" fill={wishlisted ? "currentColor" : "none"} />
          </button>
        </div>

        <button
          type="button"
          disabled={!inStock}
          onClick={handleBuyNow}
          className="w-full h-12 bg-[#E0A526] hover:bg-[#FFFFFF] disabled:opacity-50 text-[#111111] text-xs font-bold tracking-[0.18em] uppercase flex items-center justify-center gap-2 transition-colors"
        >
          <Zap className="w-4 h-4" />
          Buy Now with GPay
        </button>
      </div>

      {/* Delivery Availability Checker */}
      <div className="p-4 bg-[#F7F7F7] border border-[#E6E6E6] space-y-2.5">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#111111]">
          <Truck className="w-4 h-4 text-[#E0A526]" />
          Check Insured Delivery Availability
        </div>
        <form onSubmit={checkDelivery} className="flex gap-2">
          <input
            type="text"
            maxLength={6}
            value={pincode}
            onChange={(e) => setPincode(e.target.value)}
            placeholder="Enter 6-digit PIN code (e.g. 560001)"
            className="flex-1 px-3 py-2 text-xs bg-white border border-[#E6E6E6] outline-none focus:border-[#111111]"
          />
          <button
            type="submit"
            className="px-4 py-2 bg-[#111111] text-white text-[11px] uppercase tracking-wider"
          >
            Check
          </button>
        </form>
        {deliveryInfo && (
          <p className="text-xs text-[#333333] flex items-start gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
            <span>{deliveryInfo}</span>
          </p>
        )}
      </div>

      {/* Authenticity & Warranty */}
      <div className="flex items-start gap-3 text-xs text-[#555555] pt-2 border-t border-[#E6E6E6]">
        <ShieldCheck className="w-5 h-5 text-[#E0A526] shrink-0" />
        <div>
          <p className="font-semibold text-[#111111]">{product.warranty}</p>
          <p className="mt-0.5">
            Supplied in original brand presentation box with stamped warranty card & GST tax invoice.
          </p>
        </div>
      </div>
    </div>
  );
}
