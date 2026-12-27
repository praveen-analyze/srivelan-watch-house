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
  const gender = params.gender?.toUpperCase();
  if (gender === "MEN") {
    return { title: "Men's Watches", description: "Analog, digital and sports watches for men." };
  }
  if (gender === "WOMEN") {
    return { title: "Women's Watches", description: "Slim straps and bracelet styles for women." };
  }
  if (gender === "UNISEX") {
    return { title: "Unisex Watches", description: "Everyday watches designed to suit everyone." };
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
    category: filterInput.category,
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
    <div className="bg-[#FAF9F6] min-h-screen">
      {/* Collection Header */}
      <div className="bg-[#F2EFE8] border-b border-[#E4DED2] py-8 sm:py-12">
        <div className="atelier-container">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-[13px] font-medium text-[#514B42] mb-2.5"
          >
            <Link href="/" className="hover:text-[#11100E]">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-[#8A8275]" />
            <span className="text-[#11100E]">Shop</span>
          </nav>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h1 className="font-editorial text-[clamp(2rem,5vw,3.25rem)] leading-[1.02] text-[#11100E]">
                {heading.title}
              </h1>
              <p className="text-[15px] sm:text-base text-[#514B42] mt-2 max-w-2xl">
                {heading.description}
              </p>
            </div>

            <div className="flex items-center gap-4 shrink-0">
              <span className="tabular-nums text-sm font-semibold text-[#514B42]">
                {total} {total === 1 ? "watch" : "watches"}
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
            <div className="rounded-2xl border border-[#E5DFD3] bg-[#F5F2EB] p-12 text-center space-y-3">
              <h2 className="font-editorial text-2xl text-[#17140F]">
                No watches match those filters
              </h2>
              <p className="text-sm text-[#524C43]">
                Try removing one or more filters to browse more styles.
              </p>
              <Link
                href="/shop"
                className="inline-flex items-center justify-center min-h-[46px] mt-3 px-7 rounded-full bg-[#11100E] text-white text-sm font-bold hover:bg-[#2A2620] transition-colors"
              >
                Reset filters
              </Link>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-x-6 gap-y-10">
                {products.map((product) => (
                  <WatchCard key={product.id} product={product} />
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="mt-12 pt-6 border-t border-[#E5DFD3] flex items-center justify-center gap-2 tabular-nums">
                  {page > 1 && (
                    <Link
                      href={buildPageHref(page - 1)}
                      className="px-4 py-2 rounded-full border border-[#E5DFD3] text-sm font-medium text-[#17140F] hover:border-[#17140F]"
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
                        className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-semibold border ${
                          p === page
                            ? "bg-[#17140F] text-white border-[#17140F]"
                            : "border-[#E5DFD3] text-[#17140F] hover:border-[#17140F]"
                        }`}
                      >
                        {p}
                      </Link>
                    );
                  })}
                  {page < totalPages && (
                    <Link
                      href={buildPageHref(page + 1)}
                      className="px-4 py-2 rounded-full border border-[#E5DFD3] text-sm font-medium text-[#17140F] hover:border-[#17140F]"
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
