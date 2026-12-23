"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import type { WatchProduct } from "@/lib/types";
import { WatchCard } from "@/components/ui/WatchCard";

export default function WishlistPage() {
  const { wishlistIds } = useStore();
  const [products, setProducts] = useState<WatchProduct[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/products?limit=48")
      .then((r) => r.json())
      .then((data) => {
        const all: WatchProduct[] = data.products ?? [];
        setProducts(all.filter((p) => wishlistIds.includes(p.id)));
      })
      .finally(() => setLoading(false));
  }, [wishlistIds]);

  return (
    <div className="bg-white min-h-screen py-12">
      <div className="atelier-container">
        <div className="pb-6 border-b border-[#E7E1D5] mb-8">
          <h1 className="font-editorial text-4xl font-medium text-[#17140F]">
            Saved Wishlist
          </h1>
        </div>

        {loading ? (
          <p className="text-sm text-[#5E584F]">Loading saved watches...</p>
        ) : products.length === 0 ? (
          <div className="border border-[#E7E1D5] bg-[#F6F3EC] p-12 text-center space-y-4">
            <Heart className="w-8 h-8 text-[#D9361A] mx-auto" />
            <h2 className="font-editorial text-2xl">No Saved Watches Yet</h2>
            <p className="text-xs text-[#5E584F]">
              Tap the heart icon on any watch to save it here.
            </p>
            <Link
              href="/shop"
              className="inline-block px-6 py-3 bg-[#17140F] text-white text-xs uppercase tracking-widest"
            >
              Explore Catalog
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            {products.map((p) => (
              <WatchCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
