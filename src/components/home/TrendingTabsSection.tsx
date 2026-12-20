"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { WatchProduct } from "@/lib/types";
import { WatchCard } from "@/components/ui/WatchCard";

const TAB_OPTIONS = [
  { label: "All Trending", slug: "all" },
  { label: "Tissot", slug: "tissot" },
  { label: "Seiko", slug: "seiko" },
  { label: "Citizen", slug: "citizen" },
  { label: "Casio", slug: "casio" },
];

export function TrendingTabsSection({ products }: { products: WatchProduct[] }) {
  const [selectedTab, setSelectedTab] = useState("all");

  const filtered = useMemo(() => {
    if (selectedTab === "all") {
      const trending = products.filter((p) => p.isTrending);
      return (trending.length ? trending : products).slice(0, 4);
    }
    return products
      .filter((p) => p.brand.slug === selectedTab)
      .slice(0, 4);
  }, [products, selectedTab]);

  return (
    <section className="py-20 sm:py-24 bg-[#FAF8F3] border-y border-[#E3DFD4]">
      <div className="atelier-container">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div className="max-w-xl">
            <h2 className="font-editorial text-3xl sm:text-4xl lg:text-[2.75rem] font-medium text-[#0B1B34] leading-tight">
              Trending Timepieces
            </h2>
            <p className="text-sm sm:text-base text-[#434E61] mt-2.5">
              Select a watch house to inspect our most-requested models at Best Offer prices.
            </p>
          </div>

          <Link
            href={
              selectedTab === "all"
                ? "/shop?trending=true"
                : `/shop?brand=${selectedTab}`
            }
            className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.16em] uppercase text-[#0B1B34] hover:text-[#876314] shrink-0 transition-colors"
          >
            View All
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Brand Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-5 mb-7 border-b border-[#E3DFD4]">
          {TAB_OPTIONS.map((tab) => {
            const active = selectedTab === tab.slug;
            return (
              <button
                key={tab.slug}
                type="button"
                onClick={() => setSelectedTab(tab.slug)}
                className={`px-5 py-2.5 text-xs font-semibold tracking-[0.14em] uppercase whitespace-nowrap border transition-colors ${
                  active
                    ? "bg-[#0B1B34] text-[#DFC073] border-[#0B1B34]"
                    : "bg-white text-[#434E61] border-[#E3DFD4] hover:border-[#0B1B34] hover:text-[#0B1B34]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {filtered.map((product) => (
            <WatchCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}
