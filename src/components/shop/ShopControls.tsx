"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { SlidersHorizontal, X } from "lucide-react";
import { BUDGET_TIERS } from "@/lib/budget";
import type { ShopFacets } from "@/lib/catalog";

interface ShopSidebarProps {
  facets: ShopFacets;
  total: number;
}

const BUDGET_OPTIONS = BUDGET_TIERS.map((t) => ({ label: t.label, value: t.value }));

export function ShopControls({ facets, total }: ShopSidebarProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [mobileOpen, setMobileOpen] = useState(false);

  const updateParam = (key: string, value: string | null) => {
    const params = new URLSearchParams(searchParams.toString());
    if (!value) {
      params.delete(key);
    } else {
      params.set(key, value);
    }
    params.delete("page");
    router.push(`/shop?${params.toString()}`);
  };

  const clearAll = () => {
    router.push("/shop");
  };

  const currentSort = searchParams.get("sort") ?? "featured";
  const currentGender = searchParams.get("gender") ?? "";
  const currentCategory = searchParams.get("category") ?? "";
  const currentBudget = searchParams.get("budget") ?? "";
  const currentStrap = searchParams.get("strapMaterial") ?? "";
  const inStockOnly = searchParams.get("inStock") === "true";

  const hasFilters = Array.from(searchParams.keys()).some((k) => k !== "sort" && k !== "page");

  const FilterContent = (
    <div className="space-y-6 text-sm">
      <div className="flex items-center justify-between pb-3 border-b border-[#E7E1D5]">
        <span className="text-xs font-semibold tracking-[0.16em] uppercase text-[#17140F]">
          Refine Selection
        </span>
        {hasFilters && (
          <button
            type="button"
            onClick={clearAll}
            className="text-xs font-semibold uppercase tracking-wider text-[#635D54] hover:text-[#17140F]"
          >
            Reset
          </button>
        )}
      </div>

      {/* Availability */}
      <div>
        <label className="flex items-center gap-2.5 cursor-pointer text-xs font-semibold text-[#17140F]">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) =>
              updateParam("inStock", e.target.checked ? "true" : null)
            }
            className="accent-[#17140F] w-4 h-4"
          />
          In Stock Only
        </label>
      </div>

      {/* Gender */}
      <div className="space-y-2">
        <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#4F4A42]">
          Gender
        </p>
        <div className="grid grid-cols-2 gap-1.5">
          {[
            { label: "All", val: "" },
            { label: "Men", val: "MEN" },
            { label: "Women", val: "WOMEN" },
            { label: "Unisex", val: "UNISEX" },
          ].map((g) => (
            <button
              key={g.label}
              type="button"
              onClick={() => updateParam("gender", g.val || null)}
              className={`px-3 py-2 text-xs font-medium border transition-colors ${
                currentGender === g.val
                  ? "bg-[#17140F] text-[#FFFFFF] border-[#17140F]"
                  : "bg-white text-[#17140F] border-[#E7E1D5] hover:border-[#17140F]"
              }`}
            >
              {g.label}
            </button>
          ))}
        </div>
      </div>

      {/* Budget / Price Range */}
      <div className="space-y-2">
        <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#4F4A42]">
          Price
        </p>
        <div className="space-y-1.5">
          {BUDGET_OPTIONS.map((b) => (
            <button
              key={b.value}
              type="button"
              onClick={() =>
                updateParam("budget", currentBudget === b.value ? null : b.value)
              }
              className={`tabular-nums block w-full text-left px-3 py-2 text-xs font-medium border transition-colors ${
                currentBudget === b.value
                  ? "bg-[#17140F] text-[#FFFFFF] border-[#17140F]"
                  : "bg-[#F6F3EC] text-[#17140F] border-[#E7E1D5] hover:border-[#17140F]"
              }`}
            >
              {b.label}
            </button>
          ))}
        </div>
      </div>

      {/* Category */}
      <div className="space-y-1.5">
        <label className="block text-[11px] font-semibold tracking-[0.14em] uppercase text-[#4F4A42]">
          Watch Category
        </label>
        <select
          value={currentCategory}
          onChange={(e) => updateParam("category", e.target.value || null)}
          className="w-full px-3 py-2.5 text-xs border border-[#E7E1D5] bg-white outline-none focus:border-[#17140F]"
        >
          <option value="">All Categories</option>
          {facets.categories.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {/* Strap Material */}
      <div className="space-y-1.5">
        <label className="block text-[11px] font-semibold tracking-[0.14em] uppercase text-[#4F4A42]">
          Strap Material
        </label>
        <select
          value={currentStrap}
          onChange={(e) => updateParam("strapMaterial", e.target.value || null)}
          className="w-full px-3 py-2.5 text-xs border border-[#E7E1D5] bg-white outline-none focus:border-[#17140F]"
        >
          <option value="">All Straps</option>
          {facets.strapMaterials.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

    </div>
  );

  return (
    <>
      <div className="lg:hidden w-full flex items-center justify-between gap-3 pb-4 border-b border-[#E7E1D5]">
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#17140F] text-[#17140F] text-xs font-semibold uppercase tracking-wider"
        >
          <SlidersHorizontal className="w-4 h-4" />
          Filters ({total})
        </button>

        <select
          value={currentSort}
          onChange={(e) => updateParam("sort", e.target.value)}
          aria-label="Sort watches"
          className="px-3 py-2.5 text-xs border border-[#E7E1D5] bg-white outline-none"
        >
          <option value="featured">Sort: Featured</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
          <option value="rating">Highest Rated</option>
          <option value="discount">Biggest Savings</option>
          <option value="newest">Newest Arrivals</option>
        </select>
      </div>

      {/* Desktop Sticky Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 pr-7 border-r border-[#E7E1D5] lg:sticky lg:top-24">
        {FilterContent}
      </aside>

      {/* Mobile Filter Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[100] lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#17140F]/60"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 w-80 max-w-[85vw] bg-white h-full overflow-y-auto p-6">
            <div className="flex items-center justify-between mb-5">
              <span className="font-editorial text-xl font-medium text-[#17140F]">Filters</span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close filters"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {FilterContent}
          </div>
        </div>
      )}
    </>
  );
}

export function ShopSortSelect() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const currentSort = searchParams.get("sort") ?? "featured";

  const handleChange = (val: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("sort", val);
    params.delete("page");
    router.push(`/shop?${params.toString()}`);
  };

  return (
    <select
      value={currentSort}
      onChange={(e) => handleChange(e.target.value)}
      aria-label="Sort products"
      className="hidden lg:block px-4 py-2.5 text-xs font-medium border border-[#E7E1D5] bg-white text-[#17140F] outline-none focus:border-[#17140F]"
    >
      <option value="featured">Sort: Featured</option>
      <option value="price-asc">Price: Low to High</option>
      <option value="price-desc">Price: High to Low</option>
      <option value="rating">Highest Rated</option>
      <option value="discount">Biggest Savings</option>
      <option value="newest">Newest Arrivals</option>
    </select>
  );
}
