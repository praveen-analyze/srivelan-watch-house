"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Check,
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
  const [added, setAdded] = useState(false);
  const [pincode, setPincode] = useState("");
  const [deliveryInfo, setDeliveryInfo] = useState<string | null>(null);
  const addedTimer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (addedTimer.current) window.clearTimeout(addedTimer.current);
    };
  }, []);

  const wishlisted = isWishlisted(product.id);
  const effectiveStock =
    selectedColor && selectedColor.stock !== null && selectedColor.stock !== undefined
      ? selectedColor.stock
      : product.stock;
  const inStock = effectiveStock > 0;
  const maxQty = Math.max(1, effectiveStock);

  const handleAdd = async () => {
    if (!inStock) return;
    await addToCart(product, quantity, selectedColor);
    setAdded(true);
    if (addedTimer.current) window.clearTimeout(addedTimer.current);
    addedTimer.current = window.setTimeout(() => setAdded(false), 1400);
  };

  const handleBuyNow = async () => {
    if (!inStock) return;
    await addToCart(product, quantity, selectedColor);
    router.push("/checkout?express=1");
  };

  const checkDelivery = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = pincode.trim();
    if (!/^\d{6}$/.test(cleaned)) {
      setDeliveryInfo("Enter a valid 6-digit Indian PIN code.");
      return;
    }
    const metroPrefixes = ["11", "40", "50", "56", "60", "70", "41"];
    const isMetro = metroPrefixes.some((p) => cleaned.startsWith(p));
    setDeliveryInfo(
      isMetro
        ? `Express delivery available to ${cleaned} in 1–2 business days. UPI eligible.`
        : `Delivery available to ${cleaned} in 3–5 business days. UPI eligible.`
    );
  };

  return (
    <div className="space-y-5">
      {/* Stock status */}
      <div className="flex items-center gap-2 text-sm">
        <span
          className={`inline-block w-2.5 h-2.5 rounded-full ${
            inStock ? "bg-emerald-600" : "bg-red-600"
          }`}
        />
        {inStock ? (
          <span className="text-[#11100E] font-medium">
            In stock{effectiveStock <= 3 ? ` — only ${effectiveStock} left` : ", ready to dispatch"}
          </span>
        ) : (
          <span className="text-red-700 font-medium">Currently out of stock</span>
        )}
      </div>

      {/* Quantity & CTAs (all >= 48px touch height) */}
      <div className="space-y-3">
        <div className="flex items-center gap-2.5">
          <div className="inline-flex items-center rounded-full border border-[#E4DED2] bg-white h-12 shrink-0">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              aria-label="Decrease quantity"
              className="w-11 h-full flex items-center justify-center rounded-l-full hover:bg-[#F2EFE8]"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="w-9 text-center text-sm font-bold tabular-nums">{quantity}</span>
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
              aria-label="Increase quantity"
              className="w-11 h-full flex items-center justify-center rounded-r-full hover:bg-[#F2EFE8]"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            disabled={!inStock}
            onClick={() => void handleAdd()}
            className={`flex-1 h-12 rounded-full text-sm font-bold flex items-center justify-center gap-2 transition-colors ${
              !inStock
                ? "bg-[#F2EFE8] text-[#7A7368]"
                : added
                ? "bg-emerald-700 text-white"
                : "bg-[#11100E] hover:bg-[#2A2620] text-white"
            }`}
          >
            {added ? (
              <>
                <Check className="w-4 h-4" /> Added to bag
              </>
            ) : (
              <>
                <ShoppingBag className="w-4 h-4" /> Add to bag
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => toggleWishlist(product.id, product.name)}
            aria-label={wishlisted ? "Remove from saved" : "Save watch"}
            aria-pressed={wishlisted}
            className={`w-12 h-12 rounded-full border shrink-0 flex items-center justify-center transition-colors ${
              wishlisted
                ? "border-[#11100E] bg-[#11100E] text-white"
                : "border-[#E4DED2] bg-white hover:border-[#11100E] text-[#11100E]"
            }`}
          >
            <Heart className="w-[18px] h-[18px]" fill={wishlisted ? "currentColor" : "none"} />
          </button>
        </div>

        <button
          type="button"
          disabled={!inStock}
          onClick={() => void handleBuyNow()}
          className="w-full h-12 rounded-full bg-[#FFC815] hover:bg-[#EBB300] disabled:opacity-50 text-[#11100E] text-[15px] font-bold flex items-center justify-center gap-2 transition-colors"
        >
          <Zap className="w-4 h-4" />
          Buy now with UPI
        </button>
      </div>

      {/* PIN delivery check */}
      <div className="p-4 sm:p-5 rounded-[18px] bg-[#F2EFE8] border border-[#E4DED2] space-y-3">
        <div className="flex items-center gap-2 text-sm font-bold text-[#11100E]">
          <Truck className="w-4 h-4" />
          Check delivery availability
        </div>
        <form onSubmit={checkDelivery} className="flex gap-2">
          <input
            type="text"
            inputMode="numeric"
            maxLength={6}
            value={pincode}
            onChange={(e) => setPincode(e.target.value.replace(/\D/g, ""))}
            placeholder="6-digit PIN code"
            className="flex-1 min-h-[44px] px-4 text-sm rounded-xl bg-white border border-[#E4DED2] outline-none focus:border-[#11100E]"
          />
          <button
            type="submit"
            className="min-h-[44px] px-5 rounded-full bg-[#11100E] text-white text-sm font-semibold hover:bg-[#2A2620]"
          >
            Check
          </button>
        </form>
        {deliveryInfo && (
          <p className="text-sm text-[#3B362E] flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
            <span>{deliveryInfo}</span>
          </p>
        )}
      </div>

      {/* Warranty */}
      <div className="flex items-start gap-3 text-sm text-[#514B42] pt-3 border-t border-[#E4DED2]">
        <ShieldCheck className="w-5 h-5 text-[#11100E] shrink-0 mt-0.5" />
        <div>
          <p className="font-semibold text-[#11100E]">{product.warranty}</p>
          <p className="mt-0.5 text-[13px]">
            Packed in a protective box with warranty card and tax invoice.
          </p>
        </div>
      </div>
    </div>
  );
}
