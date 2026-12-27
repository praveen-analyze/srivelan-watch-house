"use client";

import { useEffect, useState } from "react";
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

  // Lock background scroll while mobile filter sheet is open
  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [mobileOpen]);

  const updateParam = (key: string, value: string | null) => {
    const params = new URLSearchParams(searchParams.toString());
    if (!value) params.delete(key);
    else params.set(key, value);
    params.delete("page");
    router.push(`/shop?${params.toString()}`);
  };

  const clearAll = () => {
    router.push("/shop");
    setMobileOpen(false);
  };

  const currentSort = searchParams.get("sort") ?? "featured";
  const currentGender = (searchParams.get("gender") ?? "").toUpperCase();
  const currentCategory = searchParams.get("category") ?? "";
  const currentBudget = searchParams.get("budget") ?? "";
  const currentStrap = searchParams.get("strapMaterial") ?? "";
  const inStockOnly = searchParams.get("inStock") === "true";

  const activeChips: Array<{ key: string; label: string }> = [];
  if (inStockOnly) activeChips.push({ key: "inStock", label: "In stock" });
  if (currentGender) activeChips.push({ key: "gender", label: currentGender === "MEN" ? "Men" : currentGender === "WOMEN" ? "Women" : "Unisex" });
  if (currentBudget) {
    const found = BUDGET_OPTIONS.find((b) => b.value === currentBudget);
    activeChips.push({ key: "budget", label: found?.label ?? currentBudget });
  }
  if (currentCategory) {
    const found = facets.categories.find((c) => c.slug === currentCategory);
    activeChips.push({ key: "category", label: found?.name ?? currentCategory });
  }
  if (currentStrap) activeChips.push({ key: "strapMaterial", label: currentStrap });

  const FilterContent = (
    <div className="space-y-6 text-sm">
      <div className="flex items-center justify-between pb-3 border-b border-[#E4DED2]">
        <span className="text-[15px] font-bold text-[#11100E]">Filters</span>
        {activeChips.length > 0 && (
          <button
            type="button"
            onClick={clearAll}
            className="text-sm font-semibold text-[#514B42] hover:text-[#11100E] underline underline-offset-4"
          >
            Clear all
          </button>
        )}
      </div>

      {/* Availability */}
      <label className="flex items-center gap-3 min-h-[44px] cursor-pointer text-[15px] font-medium text-[#11100E]">
        <input
          type="checkbox"
          checked={inStockOnly}
          onChange={(e) => updateParam("inStock", e.target.checked ? "true" : null)}
          className="accent-[#11100E] w-5 h-5 rounded"
        />
        In stock only
      </label>

      {/* Gender */}
      <div className="space-y-2.5">
        <p className="text-sm font-bold text-[#11100E]">Gender</p>
        <div className="grid grid-cols-2 gap-2">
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
              aria-pressed={currentGender === g.val}
              className={`min-h-[44px] px-3 rounded-full text-sm font-semibold border transition-colors ${
                currentGender === g.val
                  ? "bg-[#11100E] text-white border-[#11100E]"
                  : "bg-white text-[#11100E] border-[#E4DED2] hover:border-[#11100E]"
              }`}
            >
              {g.label}
            </button>
          ))}
        </div>
      </div>

      {/* Budget */}
      <div className="space-y-2.5">
        <p className="text-sm font-bold text-[#11100E]">Budget</p>
        <div className="grid grid-cols-2 lg:grid-cols-1 gap-2">
          {BUDGET_OPTIONS.map((b) => {
            const active = currentBudget === b.value;
            return (
              <button
                key={b.value}
                type="button"
                aria-pressed={active}
                onClick={() => updateParam("budget", active ? null : b.value)}
                className={`tabular-nums min-h-[44px] text-center lg:text-left px-4 rounded-full text-sm font-semibold border transition-colors ${
                  active
                    ? "bg-[#11100E] text-white border-[#11100E]"
                    : "bg-[#F2EFE8] text-[#11100E] border-[#E4DED2] hover:border-[#11100E]"
                }`}
              >
                {b.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Category */}
      <div className="space-y-2">
        <label htmlFor="filter-category" className="block text-sm font-bold text-[#11100E]">
          Category
        </label>
        <select
          id="filter-category"
          value={currentCategory}
          onChange={(e) => updateParam("category", e.target.value || null)}
          className="w-full min-h-[46px] px-3.5 rounded-xl text-sm border border-[#E4DED2] bg-white outline-none focus:border-[#11100E]"
        >
          <option value="">All categories</option>
          {facets.categories.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {/* Strap Material */}
      <div className="space-y-2">
        <label htmlFor="filter-strap" className="block text-sm font-bold text-[#11100E]">
          Strap material
        </label>
        <select
          id="filter-strap"
          value={currentStrap}
          onChange={(e) => updateParam("strapMaterial", e.target.value || null)}
          className="w-full min-h-[46px] px-3.5 rounded-xl text-sm border border-[#E4DED2] bg-white outline-none focus:border-[#11100E]"
        >
          <option value="">All straps</option>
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
      {/* Mobile / tablet compact bar + active chips */}
      <div className="lg:hidden w-full space-y-3">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="inline-flex items-center gap-2 min-h-[44px] px-5 rounded-full bg-[#11100E] text-white text-sm font-semibold"
          >
            <SlidersHorizontal className="w-4 h-4" />
            Filters
            {activeChips.length > 0 && (
              <span className="ml-0.5 tabular-nums rounded-full bg-[#FFC815] text-[#11100E] px-2 py-0.5 text-[11px] font-bold">
                {activeChips.length}
              </span>
            )}
          </button>

          <select
            value={currentSort}
            onChange={(e) => updateParam("sort", e.target.value)}
            aria-label="Sort watches"
            className="min-h-[44px] px-3.5 rounded-full text-sm font-medium border border-[#E4DED2] bg-white text-[#11100E] outline-none focus:border-[#11100E]"
          >
            <option value="featured">Featured</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
            <option value="rating">Highest rated</option>
            <option value="discount">Biggest savings</option>
            <option value="newest">Newest</option>
          </select>
        </div>

        {activeChips.length > 0 && (
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {activeChips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={() => updateParam(chip.key, null)}
                className="shrink-0 inline-flex items-center gap-1.5 min-h-[34px] px-3.5 rounded-full bg-[#F2EFE8] border border-[#E4DED2] text-[13px] font-semibold text-[#11100E]"
              >
                {chip.label}
                <X className="w-3.5 h-3.5" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Desktop sticky sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 pr-7 border-r border-[#E4DED2] lg:sticky lg:top-24">
        {FilterContent}
      </aside>

      {/* Mobile bottom-sheet filter drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[100] lg:hidden flex flex-col justify-end">
          <div
            className="m-backdrop fixed inset-0 bg-[#11100E]/60 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Filter watches"
            className="m-sheet relative z-10 w-full max-h-[85vh] bg-white rounded-t-[24px] flex flex-col overflow-hidden border-t border-[#E4DED2]"
          >
            {/* Sheet grab handle */}
            <div className="flex justify-center pt-3 pb-1 shrink-0">
              <span className="h-1 w-10 rounded-full bg-[#D8D0C2]" aria-hidden="true" />
            </div>

            <div className="px-5 pb-3 flex items-center justify-between shrink-0">
              <span className="font-editorial text-2xl text-[#11100E]">Filter watches</span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close filters"
                className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-[#F2EFE8]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="px-5 pb-6 overflow-y-auto flex-1">{FilterContent}</div>

            <div className="px-5 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] border-t border-[#E4DED2] bg-white shrink-0">
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="w-full min-h-[50px] rounded-full bg-[#FFC815] text-[#11100E] text-[15px] font-bold"
              >
                Show {total} {total === 1 ? "watch" : "watches"}
              </button>
            </div>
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
      className="hidden lg:block min-h-[44px] px-4 rounded-full text-sm font-semibold border border-[#E4DED2] bg-white text-[#11100E] outline-none focus:border-[#11100E]"
    >
      <option value="featured">Sort: Featured</option>
      <option value="price-asc">Price: low to high</option>
      <option value="price-desc">Price: high to low</option>
      <option value="rating">Highest rated</option>
      <option value="discount">Biggest savings</option>
      <option value="newest">Newest arrivals</option>
    </select>
  );
}
