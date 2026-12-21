"use client";

import { usePresence } from "@/lib/use-presence";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Search, Sparkles, X } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import type { WatchProduct } from "@/lib/types";
import { formatINR, getEffectivePrice, isDynamicImage } from "@/lib/format";

export function SearchOverlay() {
  const { searchOpen, setSearchOpen } = useStore();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [smartMode, setSmartMode] = useState(false);
  const [results, setResults] = useState<WatchProduct[]>([]);
  const [smartSummary, setSmartSummary] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!searchOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSearchOpen(false);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [searchOpen, setSearchOpen]);

  useEffect(() => {
    if (!searchOpen) return;
    const trimmed = query.trim();
    const controller = new AbortController();

    const timer = setTimeout(async () => {
      if (!trimmed) {
        setResults([]);
        setSmartSummary(null);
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
        // Superseded requests are aborted by the cleanup below.
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, trimmed ? 280 : 0);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, smartMode, searchOpen]);

  const { value: shown, closing } = usePresence(searchOpen);
  if (!shown) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setSearchOpen(false);
    router.push(`/shop?q=${encodeURIComponent(query.trim())}`);
  };

  const quickPrompts = [
    "Men analog watch under ₹300",
    "Tissot PRX",
    "200m diver watch",
    "Gold dress watch for women",
  ];

  return (
    <div
      data-closing={closing}
      className="m-backdrop fixed inset-0 z-[100] bg-black/60 backdrop-blur-xs flex items-start justify-center pt-16 sm:pt-24 px-4"
      onClick={() => setSearchOpen(false)}
    >
      <div
        data-closing={closing}
        className="m-pop w-full max-w-3xl bg-white border border-[#E6E6E6] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-3 px-5 py-4 border-b border-[#E6E6E6]"
        >
          <Search className="w-5 h-5 text-[#666666] shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              smartMode
                ? 'Ask naturally: "black digital watch under ₹200"'
                : "Search watches by name, type, colour..."
            }
            className="flex-1 text-sm sm:text-base outline-none text-[#111111] placeholder:text-[#999999]"
          />
          <button
            type="button"
            onClick={() => setSmartMode((s) => !s)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider border transition-colors ${
              smartMode
                ? "bg-[#111111] text-[#FFFFFF] border-[#111111]"
                : "bg-[#F7F7F7] text-[#111111] border-[#E6E6E6]"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            AI Search
          </button>
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            aria-label="Close search"
            className="p-1.5 text-[#666666] hover:text-[#111111]"
          >
            <X className="w-5 h-5" />
          </button>
        </form>

        <div className="p-5 max-h-[65vh] overflow-y-auto">
          {!query.trim() ? (
            <div>
              <p className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#888888] mb-3">
                Popular Searches
              </p>
              <div className="flex flex-wrap gap-2">
                {quickPrompts.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => {
                      if (p.includes("under")) setSmartMode(true);
                      setQuery(p);
                    }}
                    className="px-3.5 py-2 text-xs bg-[#F7F7F7] border border-[#E6E6E6] hover:border-[#E0A526] text-[#111111]"
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          ) : loading ? (
            <p className="text-sm text-[#666666] py-6 text-center">
              Searching watches...
            </p>
          ) : (
            <div className="space-y-4">
              {smartSummary && (
                <div className="p-3 bg-[#F7F7F7] border border-[#E0A526]/40 text-xs text-[#333333]">
                  <span className="font-semibold text-[#6B6B6B] uppercase tracking-wider mr-2">
                    AI Filter Match:
                  </span>
                  {smartSummary}
                </div>
              )}

              {results.length === 0 ? (
                <p className="text-sm text-[#666666] py-6 text-center">
                  No watches matched &ldquo;{query}&rdquo;. Try another brand or dial colour.
                </p>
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
                        className="flex items-center gap-3 p-2.5 border border-[#E6E6E6] hover:border-[#E0A526] transition-colors"
                      >
                        <div className="relative w-16 h-16 bg-[#F7F7F7] shrink-0">
                          <Image src={img} alt={p.name} fill unoptimized={isDynamicImage(img)} className="object-cover" sizes="64px" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[10px] uppercase tracking-widest text-[#E0A526] font-semibold">
                            {p.brand.name}
                          </p>
                          <p className="text-sm font-medium text-[#111111] truncate">
                            {p.name}
                          </p>
                          <p className="text-xs font-semibold text-[#111111] mt-0.5">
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
                  className="w-full py-2.5 bg-[#111111] text-white text-xs tracking-[0.18em] uppercase flex items-center justify-center gap-2"
                >
                  View All Results in Shop
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
