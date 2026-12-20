import type { MetadataRoute } from "next";
import { getAllBlogPosts, queryShopProducts } from "@/lib/catalog";

export const revalidate = 600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "https://aureliahorology.com";
  const [{ products }, posts] = await Promise.all([
    queryShopProducts({ limit: 48 }),
    getAllBlogPosts(),
  ]);

  const staticRoutes = [
    "",
    "/shop",
    "/about",
    "/services",
    "/stores",
    "/blog",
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

  const blogRoutes = posts.map((post) => ({
    url: `${base}/blog/${post.slug}`,
    lastModified: new Date(post.publishedAt),
  }));

  return [...staticRoutes, ...watchRoutes, ...blogRoutes];
}
