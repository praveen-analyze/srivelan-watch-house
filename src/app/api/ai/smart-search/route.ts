import { NextRequest, NextResponse } from "next/server";
import { rateLimit } from "@/lib/rate-limit";
import { queryShopProducts, type ShopFilterParams } from "@/lib/catalog";

function parseNaturalLanguageFilters(query: string): {
  filters: ShopFilterParams;
  explanation: string;
} {
  const lower = query.toLowerCase();
  const filters: ShopFilterParams = { limit: 6 };
  const notes: string[] = [];

  const kMatch = lower.match(/(?:under|below|within|less than|<)\s*(?:₹|rs\.?)?\s*(\d+)\s*k/);
  const numMatch = lower.match(/(?:under|below|within|less than|<)\s*(?:₹|rs\.?)?\s*([\d,]+)/);
  if (kMatch) {
    filters.maxPrice = Number(kMatch[1]) * 1000;
    notes.push(`Max ₹${filters.maxPrice.toLocaleString("en-IN")}`);
  } else if (numMatch) {
    filters.maxPrice = Number(numMatch[1].replace(/,/g, ""));
    notes.push(`Max ₹${filters.maxPrice.toLocaleString("en-IN")}`);
  }

  if (/\b(women|ladies|her)\b/.test(lower)) {
    filters.gender = "WOMEN";
    notes.push("Women's");
  } else if (/\b(men|mens|him)\b/.test(lower)) {
    filters.gender = "MEN";
    notes.push("Men's");
  }

  if (/\b(kid|kids|child|children)\b/.test(lower)) {
    filters.category = "kids";
    notes.push("Kids");
  } else if (lower.includes("digital")) {
    filters.category = "digital";
    notes.push("Digital");
  } else if (lower.includes("sport")) {
    filters.category = "sports";
    notes.push("Sports");
  } else if (lower.includes("analog") || lower.includes("analogue")) {
    filters.category = "analog";
    notes.push("Analog");
  }

  for (const colour of ["black", "blue", "brown", "silver", "gold", "pink"]) {
    if (lower.includes(colour)) {
      filters.q = colour.charAt(0).toUpperCase() + colour.slice(1);
      notes.push(`${filters.q} colour`);
      break;
    }
  }

  // Fallback keyword search if no structured facet matched
  if (notes.length === 0) {
    filters.q = query;
    notes.push(`Keyword: "${query}"`);
  }

  return {
    filters,
    explanation: notes.join(" • "),
  };
}

export async function POST(req: NextRequest) {
  const limited = rateLimit(req, "ai-search", 40, 10 * 60 * 1000);
  if (limited) return limited;
  try {
    const body = await req.json();
    const query = typeof body?.query === "string" ? body.query.slice(0, 200) : body?.query;
    if (!query || typeof query !== "string") {
      return NextResponse.json({ error: "Query is required" }, { status: 400 });
    }

    const { filters, explanation } = parseNaturalLanguageFilters(query);
    let result = await queryShopProducts(filters);

    if (result.products.length === 0 && filters.q) {
      const relaxed = { ...filters, q: undefined };
      result = await queryShopProducts(relaxed);
    }

    return NextResponse.json({
      products: result.products,
      explanation,
      total: result.total,
    });
  } catch {
    return NextResponse.json(
      { error: "Smart search failed." },
      { status: 500 }
    );
  }
}

