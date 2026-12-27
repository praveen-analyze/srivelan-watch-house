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
  const [switched, setSwitched] = useState(false);

  const tabs = [{ label: "All", slug: "all" }, ...categories.map((c) => ({ label: c.name, slug: c.slug }))];

  const filtered = useMemo(() => {
    const list =
      selectedTab === "all"
        ? [...products].sort(
            (a, b) => Number(b.isTrending) - Number(a.isTrending) || Number(b.isFeatured) - Number(a.isFeatured)
          )
        : products.filter((p) => p.category.slug === selectedTab);
    return list.slice(0, 6);
  }, [products, selectedTab]);

  return (
    <section className="py-12 sm:py-16 lg:py-20 bg-[#FAF9F6]">
      <div className="atelier-container">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-7 sm:mb-9">
          <div>
            <SectionTitle>Popular right now</SectionTitle>
            <p className="section-sub">Tap a category to filter watches immediately.</p>
          </div>

          <div
            className="flex items-center gap-2 overflow-x-auto no-scrollbar snap-x snap-mandatory -mx-4 px-4 md:mx-0 md:px-0 pb-1"
            role="tablist"
            aria-label="Filter popular watches by type"
          >
            {tabs.map((tab) => {
              const active = selectedTab === tab.slug;
              return (
                <button
                  key={tab.slug}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setSelectedTab(tab.slug);
                    setSwitched(true);
                  }}
                  className={`snap-start shrink-0 min-h-[42px] px-5 rounded-full text-sm font-semibold whitespace-nowrap border transition-colors ${
                    active
                      ? "bg-[#11100E] text-white border-[#11100E]"
                      : "bg-white text-[#514B42] border-[#E4DED2] hover:border-[#11100E] hover:text-[#11100E]"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div
          key={selectedTab}
          className={`${switched ? "m-grid-in " : ""}grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10`}
        >
          {filtered.map((product) => (
            <WatchCard key={product.id} product={product} />
          ))}
        </div>

        <div className="mt-12 text-center">
          <Link
            href={selectedTab === "all" ? "/shop" : `/shop?category=${selectedTab}`}
            className="inline-flex items-center justify-center gap-2 min-h-[50px] rounded-full border border-[#11100E] bg-white px-8 text-[15px] font-bold text-[#11100E] hover:bg-[#11100E] hover:text-white transition-colors"
          >
            View all watches
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
