"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { SlidersHorizontal, X } from "lucide-react";
import type { ShopFacets } from "@/lib/catalog";

interface ShopSidebarProps {
  facets: ShopFacets;
  total: number;
}

const BUDGET_OPTIONS = [
  { label: "Under ₹5,000", value: "under-5000" },
  { label: "Under ₹10,000", value: "under-10000" },
  { label: "Under ₹20,000", value: "under-20000" },
  { label: "Under ₹30,000", value: "under-30000" },
  { label: "Premium (₹30,000+)", value: "premium" },
];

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

  const activeBrands = (searchParams.get("brand") ?? "")
    .split(",")
    .filter(Boolean);

  const toggleBrand = (slug: string) => {
    const next = activeBrands.includes(slug)
      ? activeBrands.filter((s) => s !== slug)
      : [...activeBrands, slug];
    updateParam("brand", next.length ? next.join(",") : null);
  };

  const currentSort = searchParams.get("sort") ?? "featured";
  const currentGender = searchParams.get("gender") ?? "";
  const currentCategory = searchParams.get("category") ?? "";
  const currentBudget = searchParams.get("budget") ?? "";
  const currentMovement = searchParams.get("movement") ?? "";
  const currentStrap = searchParams.get("strapMaterial") ?? "";
  const currentCase = searchParams.get("caseMaterial") ?? "";
  const currentDial = searchParams.get("dialColor") ?? "";
  const currentWR = searchParams.get("waterResistance") ?? "";
  const inStockOnly = searchParams.get("inStock") === "true";

  const hasFilters = Array.from(searchParams.keys()).some((k) => k !== "sort" && k !== "page");

  const FilterContent = (
    <div className="space-y-6 text-sm">
      <div className="flex items-center justify-between pb-3 border-b border-[#E3DFD4]">
        <span className="text-xs font-semibold tracking-[0.16em] uppercase text-[#0B1B34]">
          Refine Selection
        </span>
        {hasFilters && (
          <button
            type="button"
            onClick={clearAll}
            className="text-xs font-semibold uppercase tracking-wider text-[#876314] hover:text-[#0B1B34]"
          >
            Reset
          </button>
        )}
      </div>

      {/* Availability */}
      <div>
        <label className="flex items-center gap-2.5 cursor-pointer text-xs font-semibold text-[#0B1B34]">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) =>
              updateParam("inStock", e.target.checked ? "true" : null)
            }
            className="accent-[#0B1B34] w-4 h-4"
          />
          In Stock Only
        </label>
      </div>

      {/* Gender */}
      <div className="space-y-2">
        <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#434E61]">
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
                  ? "bg-[#0B1B34] text-[#DFC073] border-[#0B1B34]"
                  : "bg-white text-[#0F172A] border-[#E3DFD4] hover:border-[#0B1B34]"
              }`}
            >
              {g.label}
            </button>
          ))}
        </div>
      </div>

      {/* Budget / Price Range */}
      <div className="space-y-2">
        <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#434E61]">
          Budget Tier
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
                  ? "bg-[#0B1B34] text-[#DFC073] border-[#0B1B34]"
                  : "bg-[#FAF8F3] text-[#0F172A] border-[#E3DFD4] hover:border-[#0B1B34]"
              }`}
            >
              {b.label}
            </button>
          ))}
        </div>
      </div>

      {/* Brands */}
      <div className="space-y-2">
        <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#434E61]">
          Brands
        </p>
        <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
          {facets.brands.map((b) => (
            <label
              key={b.slug}
              className="flex items-center gap-2.5 text-xs text-[#0F172A] cursor-pointer"
            >
              <input
                type="checkbox"
                checked={activeBrands.includes(b.slug)}
                onChange={() => toggleBrand(b.slug)}
                className="accent-[#0B1B34] w-3.5 h-3.5"
              />
              <span>{b.name}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Category */}
      <div className="space-y-1.5">
        <label className="block text-[11px] font-semibold tracking-[0.14em] uppercase text-[#434E61]">
          Watch Category
        </label>
        <select
          value={currentCategory}
          onChange={(e) => updateParam("category", e.target.value || null)}
          className="w-full px-3 py-2.5 text-xs border border-[#E3DFD4] bg-white outline-none focus:border-[#0B1B34]"
        >
          <option value="">All Categories</option>
          {facets.categories.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {/* Movement */}
      <div className="space-y-1.5">
        <label className="block text-[11px] font-semibold tracking-[0.14em] uppercase text-[#434E61]">
          Movement
        </label>
        <select
          value={currentMovement}
          onChange={(e) => updateParam("movement", e.target.value || null)}
          className="w-full px-3 py-2.5 text-xs border border-[#E3DFD4] bg-white outline-none focus:border-[#0B1B34]"
        >
          <option value="">All Movements</option>
          {facets.movements.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
      </div>

      {/* Strap Material */}
      <div className="space-y-1.5">
        <label className="block text-[11px] font-semibold tracking-[0.14em] uppercase text-[#434E61]">
          Strap Material
        </label>
        <select
          value={currentStrap}
          onChange={(e) => updateParam("strapMaterial", e.target.value || null)}
          className="w-full px-3 py-2.5 text-xs border border-[#E3DFD4] bg-white outline-none focus:border-[#0B1B34]"
        >
          <option value="">All Straps</option>
          {facets.strapMaterials.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {/* Case Material */}
      <div className="space-y-1.5">
        <label className="block text-[11px] font-semibold tracking-[0.14em] uppercase text-[#434E61]">
          Case Material
        </label>
        <select
          value={currentCase}
          onChange={(e) => updateParam("caseMaterial", e.target.value || null)}
          className="w-full px-3 py-2.5 text-xs border border-[#E3DFD4] bg-white outline-none focus:border-[#0B1B34]"
        >
          <option value="">All Case Materials</option>
          {facets.caseMaterials.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {/* Dial Colour */}
      <div className="space-y-1.5">
        <label className="block text-[11px] font-semibold tracking-[0.14em] uppercase text-[#434E61]">
          Dial Colour
        </label>
        <select
          value={currentDial}
          onChange={(e) => updateParam("dialColor", e.target.value || null)}
          className="w-full px-3 py-2.5 text-xs border border-[#E3DFD4] bg-white outline-none focus:border-[#0B1B34]"
        >
          <option value="">All Dial Colours</option>
          {facets.dialColors.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
      </div>

      {/* Water Resistance */}
      <div className="space-y-1.5">
        <label className="block text-[11px] font-semibold tracking-[0.14em] uppercase text-[#434E61]">
          Water Resistance
        </label>
        <select
          value={currentWR}
          onChange={(e) => updateParam("waterResistance", e.target.value || null)}
          className="w-full px-3 py-2.5 text-xs border border-[#E3DFD4] bg-white outline-none focus:border-[#0B1B34]"
        >
          <option value="">Any Rating</option>
          {facets.waterResistances.map((w) => (
            <option key={w} value={w}>
              {w}
            </option>
          ))}
        </select>
      </div>
    </div>
  );

  return (
    <>
      <div className="lg:hidden w-full flex items-center justify-between gap-3 pb-4 border-b border-[#E3DFD4]">
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#0B1B34] text-[#0B1B34] text-xs font-semibold uppercase tracking-wider"
        >
          <SlidersHorizontal className="w-4 h-4" />
          Filters ({total})
        </button>

        <select
          value={currentSort}
          onChange={(e) => updateParam("sort", e.target.value)}
          aria-label="Sort watches"
          className="px-3 py-2.5 text-xs border border-[#E3DFD4] bg-white outline-none"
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
      <aside className="hidden lg:block w-64 shrink-0 pr-7 border-r border-[#E3DFD4] lg:sticky lg:top-24">
        {FilterContent}
      </aside>

      {/* Mobile Filter Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[100] lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#071224]/60"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 w-80 max-w-[85vw] bg-white h-full overflow-y-auto p-6">
            <div className="flex items-center justify-between mb-5">
              <span className="font-editorial text-xl font-medium text-[#0B1B34]">Filters</span>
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
      className="hidden lg:block px-4 py-2.5 text-xs font-medium border border-[#E3DFD4] bg-white text-[#0B1B34] outline-none focus:border-[#0B1B34]"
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
