"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { WatchCategory, WatchProduct } from "@/lib/types";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { WatchCard } from "@/components/ui/WatchCard";

export function TrendingTabsSection({
  products,
  categories,
}: {
  products: WatchProduct[];
  categories: WatchCategory[];
}) {
  const [selectedTab, setSelectedTab] = useState("all");
  // Becomes true after the first tab switch; the new set of watches then slides in (CSS, .m-grid-in).
  const [switched, setSwitched] = useState(false);

  const tabs = [{ label: "All", slug: "all" }, ...categories.map((c) => ({ label: c.name, slug: c.slug }))];

  const filtered = useMemo(() => {
    const list =
      selectedTab === "all"
        ? [...products].sort((a, b) => Number(b.isTrending) - Number(a.isTrending) || Number(b.isFeatured) - Number(a.isFeatured))
        : products.filter((p) => p.category.slug === selectedTab);
    return list.slice(0, 8);
  }, [products, selectedTab]);

  return (
    <section className="py-10 sm:py-14 bg-white">
      <div className="atelier-container">
        <div data-reveal className="mb-6">
          <SectionTitle>Our Watches</SectionTitle>
          <p className="section-sub">Popular picks, all between ₹50 and ₹500</p>
        </div>

        <div className="flex items-center sm:justify-center gap-2 overflow-x-auto no-scrollbar pb-5 mb-6 border-b border-[#E6E6E6]">
          {tabs.map((tab) => {
            const active = selectedTab === tab.slug;
            return (
              <button
                key={tab.slug}
                type="button"
                onClick={() => {
                  setSelectedTab(tab.slug);
                  setSwitched(true);
                }}
                className={`px-4 sm:px-5 py-2 text-[11px] font-semibold tracking-[0.14em] uppercase whitespace-nowrap border transition-colors ${
                  active
                    ? "bg-[#111111] text-[#FFFFFF] border-[#111111]"
                    : "bg-white text-[#555555] border-[#E6E6E6] hover:border-[#111111] hover:text-[#111111]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div key={selectedTab} data-stagger={switched ? undefined : ""} className={`${switched ? "m-grid-in " : ""}grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6`}>
          {filtered.map((product) => (
            <WatchCard key={product.id} product={product} />
          ))}
        </div>

        <div className="mt-8 text-center">
          <Link
            href={selectedTab === "all" ? "/shop" : `/shop?category=${selectedTab}`}
            className="inline-flex items-center gap-2 px-8 py-3 border border-[#111111] text-[#111111] hover:bg-[#111111] hover:text-white text-xs font-semibold tracking-[0.16em] uppercase transition-colors"
          >
            View all
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
