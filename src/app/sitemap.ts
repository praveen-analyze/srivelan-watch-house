import type { MetadataRoute } from "next";
import { queryShopProducts } from "@/lib/catalog";

export const revalidate = 600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  // Never let a database problem fail the build or the sitemap: fall back to static routes.
  let products: Awaited<ReturnType<typeof queryShopProducts>>["products"] = [];
  try {
    ({ products } = await queryShopProducts({ limit: 48 }));
  } catch (err) {
    console.warn("Sitemap: catalog unavailable, emitting static routes only:", err instanceof Error ? err.message : err);
  }

  const staticRoutes = [
    "",
    "/shop",
    "/about",
    "/contact",
    "/faq",
    "/orders/track",
  ].map((path) => ({
    url: `${base}${path}`,
    lastModified: new Date(),
  }));

  const watchRoutes = products.map((p) => ({
    url: `${base}/watches/${p.slug}`,
    lastModified: new Date(),
  }));

  return [...staticRoutes, ...watchRoutes];
}
