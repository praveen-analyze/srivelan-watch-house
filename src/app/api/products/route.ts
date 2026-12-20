import { NextRequest, NextResponse } from "next/server";
import { queryShopProducts } from "@/lib/catalog";

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const result = await queryShopProducts({
    q: sp.get("q") ?? undefined,
    brand: sp.get("brand") ?? undefined,
    category: sp.get("category") ?? undefined,
    gender: sp.get("gender") ?? undefined,
    budget: sp.get("budget") ?? undefined,
    minPrice: sp.get("minPrice") ? Number(sp.get("minPrice")) : undefined,
    maxPrice: sp.get("maxPrice") ? Number(sp.get("maxPrice")) : undefined,
    movement: sp.get("movement") ?? undefined,
    strapMaterial: sp.get("strapMaterial") ?? undefined,
    caseMaterial: sp.get("caseMaterial") ?? undefined,
    dialColor: sp.get("dialColor") ?? undefined,
    waterResistance: sp.get("waterResistance") ?? undefined,
    inStock: sp.get("inStock") === "true",
    trending: sp.get("trending") === "true",
    luxury: sp.get("luxury") === "true",
    sort: sp.get("sort") ?? undefined,
    page: sp.get("page") ? Number(sp.get("page")) : 1,
    limit: sp.get("limit") ? Number(sp.get("limit")) : 12,
  });

  return NextResponse.json(result);
}

