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
    <section className="py-12 sm:py-16 bg-white">
      <div className="atelier-container">
        <div data-reveal className="mb-6">
          <SectionTitle>Popular right now</SectionTitle>
          <p className="section-sub">Popular picks, all between ₹50 and ₹500</p>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2 mb-6 -mx-5 px-5 sm:mx-0 sm:px-0">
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
                aria-pressed={active}
                className={`px-5 py-2.5 text-sm font-semibold whitespace-nowrap border-2 transition-colors ${
                  active
                    ? "bg-[#17140F] text-white border-[#17140F]"
                    : "bg-white text-[#17140F] border-[#E7E1D5] hover:border-[#17140F]"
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
            className="inline-flex items-center gap-2 px-8 py-3.5 bg-[#17140F] text-white hover:bg-[#2E2924] text-sm font-bold transition-colors"
          >
            See all watches
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
