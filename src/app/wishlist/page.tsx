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
    <div className="bg-white min-h-screen">
      <div className="bg-[#F5F2EB] border-b border-[#E5DFD3] py-10 sm:py-14">
        <div className="atelier-container">
          <h1 className="font-editorial text-3xl sm:text-5xl text-[#17140F]">
            Saved watches
          </h1>
          <p className="text-sm sm:text-base text-[#524C43] mt-2">
            Watches you saved for later.
          </p>
        </div>
      </div>

      <div className="atelier-container py-10 sm:py-12">
        {loading ? (
          <p className="text-sm text-[#524C43]">Loading saved watches...</p>
        ) : products.length === 0 ? (
          <div className="rounded-2xl border border-[#E5DFD3] bg-[#F5F2EB] p-12 text-center space-y-4">
            <Heart className="w-8 h-8 text-[#C83217] mx-auto" />
            <h2 className="font-editorial text-2xl text-[#17140F]">No saved watches yet</h2>
            <p className="text-sm text-[#524C43]">
              Tap the heart icon on any watch to keep it here.
            </p>
            <Link
              href="/shop"
              className="inline-block px-7 py-3 bg-[#17140F] text-white text-sm font-semibold hover:bg-[#2E2924] transition-colors"
            >
              Browse watches
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-x-6 gap-y-10">
            {products.map((p) => (
              <WatchCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
