import Link from "next/link";
import type { Metadata } from "next";
import { ChevronRight } from "lucide-react";
import { queryShopProducts } from "@/lib/catalog";
import { budgetLabel } from "@/lib/budget";
import { WatchCard } from "@/components/ui/WatchCard";
import { ShopControls, ShopSortSelect } from "@/components/shop/ShopControls";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Shop Watches",
  description:
    "Budget friendly analog, digital, sports and kids watches. Every watch is between ₹50 and ₹500.",
};

function getCollectionHeading(params: Record<string, string | undefined>) {
  if (params.q) {
    return { title: `Search: "${params.q}"`, description: "Watches matching your search." };
  }
  if (params.category) {
    const name = params.category.replace(/-/g, " ");
    return {
      title: `${name.charAt(0).toUpperCase() + name.slice(1)} Watches`,
      description: "Budget friendly watches, all between ₹50 and ₹500.",
    };
  }
  if (params.gender === "MEN") {
    return { title: "Men's Watches", description: "Analog, digital and sports watches for men." };
  }
  if (params.gender === "WOMEN") {
    return { title: "Women's Watches", description: "Slim straps and bracelet styles for women." };
  }
  if (params.budget) {
    return {
      title: `Watches ${budgetLabel(params.budget)?.toLowerCase() ?? "in your budget"}`,
      description: "Watches that fit your budget.",
    };
  }
  return { title: "All Watches", description: "Every watch in our shop costs between ₹50 and ₹500." };
}

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const raw = await searchParams;
  const str = (k: string) => {
    const v = raw[k];
    return Array.isArray(v) ? v[0] : v;
  };

  const pageNum = Math.max(1, Number(str("page") ?? 1) || 1);

  const filterInput = {
    q: str("q"),
    brand: str("brand"),
    category: str("category"),
    gender: str("gender"),
    budget: str("budget"),
    movement: str("movement"),
    strapMaterial: str("strapMaterial"),
    caseMaterial: str("caseMaterial"),
    dialColor: str("dialColor"),
    waterResistance: str("waterResistance"),
    inStock: str("inStock") === "true",
    trending: str("trending") === "true",
    luxury: str("luxury") === "true",
    sort: str("sort"),
    page: pageNum,
    limit: 12,
  };

  const { products, total, page, totalPages, facets } =
    await queryShopProducts(filterInput);
  const heading = getCollectionHeading({
    q: filterInput.q,
    brand: filterInput.brand,
    gender: filterInput.gender,
    luxury: str("luxury"),
    budget: filterInput.budget,
  });

  const buildPageHref = (targetPage: number) => {
    const sp = new URLSearchParams();
    Object.entries(raw).forEach(([k, v]) => {
      if (v && k !== "page") sp.set(k, Array.isArray(v) ? v[0] : v);
    });
    sp.set("page", String(targetPage));
    return `/shop?${sp.toString()}`;
  };

  return (
    <div className="bg-white min-h-screen">
      {/* Collection Header */}
      <div className="bg-[#F7F7F7] border-b border-[#E6E6E6] py-10 sm:py-14">
        <div className="atelier-container">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-xs uppercase tracking-[0.14em] text-[#555555] mb-4"
          >
            <Link href="/" className="hover:text-[#111111]">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-[#111111] font-semibold">Shop</span>
          </nav>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
            <div>
              <h1 className="font-editorial text-3xl sm:text-5xl font-medium text-[#111111]">
                {heading.title}
              </h1>
              <p className="text-sm sm:text-base text-[#555555] mt-2 max-w-2xl">
                {heading.description}
              </p>
            </div>

            <div className="flex items-center gap-4 shrink-0">
              <span className="tabular-nums text-xs font-semibold uppercase tracking-[0.14em] text-[#555555]">
                {total} {total === 1 ? "Watch" : "Watches"}
              </span>
              <ShopSortSelect />
            </div>
          </div>
        </div>
      </div>

      {/* Main Content: Sticky Sidebar + Product Grid */}
      <div className="atelier-container py-10 sm:py-12 flex flex-col lg:flex-row gap-8 lg:gap-10 items-start">
        <ShopControls facets={facets} total={total} />

        <div className="flex-1 w-full">
          {products.length === 0 ? (
            <div className="border border-[#E6E6E6] bg-[#F7F7F7] p-12 text-center space-y-3">
              <h2 className="font-editorial text-2xl text-[#111111]">
                No watches match these exact filters
              </h2>
              <p className="text-sm text-[#555555]">
                Try clearing one or more filters to see more watches.
              </p>
              <Link
                href="/shop"
                className="inline-block mt-3 px-6 py-3 bg-[#111111] text-white text-xs font-semibold tracking-[0.16em] uppercase"
              >
                Reset Filters
              </Link>
            </div>
          ) : (
            <>
              <div data-stagger className="grid grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
                {products.map((product) => (
                  <WatchCard key={product.id} product={product} />
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="mt-12 pt-6 border-t border-[#E6E6E6] flex items-center justify-center gap-2 tabular-nums">
                  {page > 1 && (
                    <Link
                      href={buildPageHref(page - 1)}
                      className="px-4 py-2 border border-[#E6E6E6] text-xs font-semibold uppercase tracking-wider text-[#111111] hover:border-[#111111]"
                    >
                      Previous
                    </Link>
                  )}
                  {Array.from({ length: totalPages }).map((_, idx) => {
                    const p = idx + 1;
                    return (
                      <Link
                        key={p}
                        href={buildPageHref(p)}
                        className={`w-9 h-9 flex items-center justify-center text-xs font-semibold border ${
                          p === page
                            ? "bg-[#111111] text-[#FFFFFF] border-[#111111]"
                            : "border-[#E6E6E6] text-[#111111] hover:border-[#111111]"
                        }`}
                      >
                        {p}
                      </Link>
                    );
                  })}
                  {page < totalPages && (
                    <Link
                      href={buildPageHref(page + 1)}
                      className="px-4 py-2 border border-[#E6E6E6] text-xs font-semibold uppercase tracking-wider text-[#111111] hover:border-[#111111]"
                    >
                      Next
                    </Link>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
