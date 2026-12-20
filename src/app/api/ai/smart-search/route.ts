import { NextRequest, NextResponse } from "next/server";
import { queryShopProducts, type ShopFilterParams } from "@/lib/catalog";

function parseNaturalLanguageFilters(query: string): {
  filters: ShopFilterParams;
  explanation: string;
} {
  const lower = query.toLowerCase();
  const filters: ShopFilterParams = { limit: 6 };
  const notes: string[] = [];

  const kMatch = lower.match(/(?:under|below|<)\s*â‚¹?\s*(\d+)\s*k/);
  const numMatch = lower.match(/(?:under|below|<)\s*â‚¹?\s*([\d,]+)/);
  if (kMatch) {
    filters.maxPrice = Number(kMatch[1]) * 1000;
    notes.push(`Max â‚¹${filters.maxPrice.toLocaleString("en-IN")}`);
  } else if (numMatch) {
    filters.maxPrice = Number(numMatch[1].replace(/,/g, ""));
    notes.push(`Max â‚¹${filters.maxPrice.toLocaleString("en-IN")}`);
  }

  for (const brand of ["tissot", "seiko", "citizen", "casio", "rado", "longines", "titan", "fossil", "michael-kors", "omega"]) {
    if (lower.includes(brand.replace("-", " "))) {
      filters.brand = brand;
      notes.push(`Brand: ${brand.toUpperCase()}`);
      break;
    }
  }

  if (/\b(women|ladies|her)\b/.test(lower)) {
    filters.gender = "WOMEN";
    notes.push("Women's");
  } else if (/\b(men|mens|him)\b/.test(lower)) {
    filters.gender = "MEN";
    notes.push("Men's");
  }

  if (lower.includes("automatic")) {
    filters.category = "automatic";
    notes.push("Automatic");
  } else if (lower.includes("diver")) {
    filters.category = "diver";
    notes.push("Diver");
  } else if (lower.includes("chrono")) {
    filters.category = "chronograph";
    notes.push("Chronograph");
  } else if (lower.includes("dress") || lower.includes("gold")) {
    filters.category = "dress";
    notes.push("Dress");
  }

  if (lower.includes("blue")) {
    filters.q = "Blue";
    notes.push("Blue Dial");
  } else if (lower.includes("black")) {
    filters.q = "Black";
    notes.push("Black Dial");
  }

  // Fallback keyword search if no structured facet matched
  if (notes.length === 0) {
    filters.q = query;
    notes.push(`Keyword: "${query}"`);
  }

  return {
    filters,
    explanation: notes.join(" â€¢ "),
  };
}

export async function POST(req: NextRequest) {
  try {
    const { query } = await req.json();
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

