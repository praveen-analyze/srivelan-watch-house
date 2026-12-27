"use client";

import { usePresence } from "@/lib/use-presence";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Search, Sparkles, X } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import type { WatchProduct } from "@/lib/types";
import { formatINR, getEffectivePrice, isDynamicImage } from "@/lib/format";
import { BUDGET_TIERS } from "@/lib/budget";

const QUICK_SEARCHES = [
  "Analog watch under ₹300",
  "Digital sports watch",
  "Kids watch",
  "Rose gold bracelet",
];

const QUICK_COLLECTIONS = [
  { label: "Men's watches", href: "/shop?gender=MEN" },
  { label: "Women's watches", href: "/shop?gender=WOMEN" },
  { label: "Kids watches", href: "/shop?category=kids" },
  { label: "All watches", href: "/shop" },
];

export function SearchOverlay() {
  const { searchOpen, setSearchOpen } = useStore();
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [smartMode, setSmartMode] = useState(false);
  const [results, setResults] = useState<WatchProduct[]>([]);
  const [smartSummary, setSmartSummary] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!searchOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSearchOpen(false);
    };
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [searchOpen, setSearchOpen]);

  useEffect(() => {
    if (!searchOpen) return;
    const trimmed = query.trim();
    const controller = new AbortController();

    const timer = setTimeout(async () => {
      if (!trimmed) {
        setResults([]);
        setSmartSummary(null);
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const endpoint = smartMode
          ? "/api/ai/smart-search"
          : `/api/products?q=${encodeURIComponent(trimmed)}&limit=6`;
        const options: RequestInit = { signal: controller.signal };
        if (smartMode) {
          options.method = "POST";
          options.headers = { "Content-Type": "application/json" };
          options.body = JSON.stringify({ query: trimmed });
        }
        const res = await fetch(endpoint, options);
        if (controller.signal.aborted) return;
        if (res.ok) {
          const data = await res.json();
          if (controller.signal.aborted) return;
          setResults(data.products ?? []);
          setSmartSummary(data.explanation ?? null);
        }
      } catch {
        // Superseded requests are aborted by cleanup.
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, trimmed ? 240 : 0);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, smartMode, searchOpen]);

  const { value: shown, closing } = usePresence(searchOpen);
  if (!shown) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    setSearchOpen(false);
    router.push(`/shop?q=${encodeURIComponent(trimmed)}`);
  };

  return (
    <div
      data-closing={closing}
      className="m-backdrop fixed inset-0 z-[100] bg-[#11100E]/65 backdrop-blur-sm flex items-start justify-center pt-3 sm:pt-16 lg:pt-20 px-3 sm:px-5"
      onClick={() => setSearchOpen(false)}
    >
      <div
        data-closing={closing}
        role="dialog"
        aria-modal="true"
        aria-label="Search watches"
        className="m-pop w-full max-w-2xl bg-white rounded-[22px] shadow-[0_32px_80px_rgba(17,16,14,0.34)] overflow-hidden flex flex-col max-h-[88vh] border border-[#E4DED2]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Seamless command-style search bar — zero nested border or inner focus box */}
        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-3 px-5 sm:px-6 h-[68px] border-b border-[#E4DED2] shrink-0 bg-white"
        >
          <Search
            className="w-5 h-5 text-[#11100E] shrink-0"
            strokeWidth={2}
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              smartMode
                ? "Try: black digital watch under ₹200"
                : "Search watches by name, type, or colour..."
            }
            className="flex-1 min-w-0 h-full bg-transparent text-[16px] sm:text-[17px] text-[#11100E] placeholder:text-[#7A7368] outline-none border-0 shadow-none ring-0 focus:outline-none focus-visible:outline-none"
          />

          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                inputRef.current?.focus();
              }}
              aria-label="Clear search"
              className="w-8 h-8 rounded-full flex items-center justify-center text-[#514B42] hover:bg-[#F2EFE8] hover:text-[#11100E] shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          )}

          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            aria-label="Close search"
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-full bg-[#F2EFE8] hover:bg-[#E4DED2] text-[#11100E] text-[12px] font-semibold shrink-0 transition-colors"
          >
            <span className="hidden sm:inline">Esc</span>
            <X className="w-4 h-4" />
          </button>
        </form>

        {/* Controls bar */}
        <div className="px-5 sm:px-6 py-2.5 bg-[#FAF9F6] border-b border-[#E4DED2] flex items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setSmartMode((s) => !s)}
            aria-pressed={smartMode}
            className={`inline-flex items-center gap-1.5 min-h-[34px] px-3.5 rounded-full text-[13px] font-semibold border transition-colors ${
              smartMode
                ? "bg-[#11100E] text-white border-[#11100E]"
                : "bg-white text-[#11100E] border-[#E4DED2] hover:border-[#11100E]"
            }`}
          >
            <Sparkles
              className={`w-3.5 h-3.5 ${smartMode ? "text-[#FFC815]" : "text-[#514B42]"}`}
              aria-hidden="true"
            />
            <span>{smartMode ? "AI search on" : "AI search"}</span>
          </button>

          {query.trim() && (
            <button
              type="button"
              onClick={handleSubmit}
              className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#11100E] hover:underline underline-offset-4"
            >
              Show all
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Content */}
        <div className="p-5 sm:p-6 overflow-y-auto flex-1 bg-white">
          {!query.trim() ? (
            <div className="space-y-6">
              <div className="space-y-3">
                <p className="text-[13px] font-semibold text-[#514B42]">
                  Popular searches
                </p>
                <div className="flex flex-wrap gap-2">
                  {QUICK_SEARCHES.map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => {
                        if (p.includes("under")) setSmartMode(true);
                        setQuery(p);
                        inputRef.current?.focus();
                      }}
                      className="inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-full text-sm font-medium bg-[#F2EFE8] hover:bg-[#11100E] hover:text-white text-[#11100E] transition-colors"
                    >
                      <Search className="w-3.5 h-3.5 opacity-60" aria-hidden="true" />
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-5 border-t border-[#E4DED2]">
                <div className="space-y-2.5">
                  <p className="text-[13px] font-semibold text-[#514B42]">
                    Browse by budget
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {BUDGET_TIERS.map((t) => (
                      <Link
                        key={t.value}
                        href={`/shop?budget=${t.value}`}
                        onClick={() => setSearchOpen(false)}
                        className="inline-flex items-center min-h-[38px] px-3.5 rounded-full border border-[#E4DED2] bg-white hover:border-[#11100E] text-[13px] font-semibold text-[#11100E] tabular-nums transition-colors"
                      >
                        {t.label}
                      </Link>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-[13px] font-semibold text-[#514B42]">
                    Quick links
                  </p>
                  <div className="grid grid-cols-2 gap-1.5">
                    {QUICK_COLLECTIONS.map((c) => (
                      <Link
                        key={c.href}
                        href={c.href}
                        onClick={() => setSearchOpen(false)}
                        className="inline-flex items-center justify-between gap-1 px-3 py-2 rounded-xl text-[13px] font-medium text-[#11100E] hover:bg-[#F2EFE8] transition-colors"
                      >
                        <span>{c.label}</span>
                        <ArrowUpRight className="w-3.5 h-3.5 text-[#635C52]" aria-hidden="true" />
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ) : loading ? (
            <div className="py-12 text-center space-y-2.5">
              <Search className="w-6 h-6 text-[#514B42] mx-auto animate-pulse" aria-hidden="true" />
              <p className="text-sm font-medium text-[#514B42]">Searching watches...</p>
            </div>
          ) : (
            <div className="space-y-4">
              {smartSummary && (
                <div className="rounded-2xl p-3.5 bg-[#F2EFE8] text-sm text-[#3B362E]">
                  <span className="font-semibold text-[#11100E] mr-1.5">AI match:</span>
                  {smartSummary}
                </div>
              )}

              {results.length === 0 ? (
                <div className="py-12 text-center space-y-1.5">
                  <p className="text-base font-semibold text-[#11100E]">
                    No watches matched &ldquo;{query}&rdquo;
                  </p>
                  <p className="text-sm text-[#514B42]">
                    Try analog, digital, kids, or a dial colour like black or gold.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {results.map((p) => {
                    const img =
                      p.images.find((i) => i.isPrimary)?.url ??
                      p.images[0]?.url ??
                      "/images/watch-steel-blue.jpg";
                    return (
                      <Link
                        key={p.id}
                        href={`/watches/${p.slug}`}
                        onClick={() => setSearchOpen(false)}
                        className="group flex items-center gap-3.5 p-2.5 rounded-2xl border border-[#E4DED2] bg-white hover:border-[#11100E] transition-colors"
                      >
                        <div className="relative w-16 aspect-[3/4] rounded-xl bg-[#F2EFE8] overflow-hidden shrink-0">
                          <Image
                            src={img}
                            alt={p.name}
                            fill
                            unoptimized={isDynamicImage(img)}
                            className="object-contain"
                            sizes="64px"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-[12px] font-medium text-[#514B42] truncate">
                            {p.brand.name}
                          </p>
                          <p className="text-sm font-semibold text-[#11100E] line-clamp-2 leading-snug group-hover:underline underline-offset-2 decoration-[#FFC815]">
                            {p.name}
                          </p>
                          <p className="text-sm font-bold text-[#11100E] tabular-nums mt-1">
                            {formatINR(getEffectivePrice(p.price, p.discountPrice))}
                          </p>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}

              {results.length > 0 && (
                <button
                  type="button"
                  onClick={handleSubmit}
                  className="w-full min-h-[48px] rounded-full bg-[#11100E] hover:bg-[#FFC815] hover:text-[#11100E] text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors"
                >
                  View all results in shop
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
