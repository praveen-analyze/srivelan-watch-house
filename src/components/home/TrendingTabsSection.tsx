"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { WatchCategory, WatchProduct } from "@/lib/types";
import { WatchCard } from "@/components/ui/WatchCard";

export function TrendingTabsSection({
  products,
  categories,
}: {
  products: WatchProduct[];
  categories: WatchCategory[];
}) {
  const [selectedTab, setSelectedTab] = useState("all");

  const tabs = [{ label: "All", slug: "all" }, ...categories.map((c) => ({ label: c.name, slug: c.slug }))];

  const filtered = useMemo(() => {
    const list =
      selectedTab === "all"
        ? [...products].sort((a, b) => Number(b.isTrending) - Number(a.isTrending) || Number(b.isFeatured) - Number(a.isFeatured))
        : products.filter((p) => p.category.slug === selectedTab);
    return list.slice(0, 8);
  }, [products, selectedTab]);

  return (
    <section className="py-14 sm:py-16 bg-[#FAF8F3] border-y border-[#E3DFD4]">
      <div className="atelier-container">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <h2 className="font-editorial text-3xl sm:text-4xl font-medium text-[#0B1B34]">Our Watches</h2>
          <Link
            href={selectedTab === "all" ? "/shop" : `/shop?category=${selectedTab}`}
            className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.16em] uppercase text-[#0B1B34] hover:text-[#876314] shrink-0 transition-colors"
          >
            View All
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-5 mb-6 border-b border-[#E3DFD4]">
          {tabs.map((tab) => {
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

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {filtered.map((product) => (
            <WatchCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}
