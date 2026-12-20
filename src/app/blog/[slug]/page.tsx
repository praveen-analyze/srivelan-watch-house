import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getBlogPostBySlug } from "@/lib/catalog";

export const revalidate = 300;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getBlogPostBySlug(slug);
  if (!post) return { title: "Article Not Found" };
  return {
    title: post.seoTitle || post.title,
    description: post.seoDescription || post.excerpt,
    alternates: { canonical: `/blog/${post.slug}` },
  };
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getBlogPostBySlug(slug);
  if (!post) notFound();

  return (
    <article className="bg-white py-12 sm:py-16">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="space-y-3">
          <Link
            href="/blog"
            className="text-xs uppercase tracking-[0.18em] text-[#C5A059] font-semibold"
          >
            ← Back to Watch Stories
          </Link>
          <p className="text-[11px] tracking-[0.2em] uppercase text-[#777777] pt-2">
            {post.category} • {post.readTime} • By {post.authorName}
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl font-medium text-[#111111] leading-tight">
            {post.title}
          </h1>
          <p className="text-base text-[#555555] leading-relaxed">{post.excerpt}</p>
        </div>

        <div className="relative aspect-[16/9] border border-[#E5E2DC]">
          <Image
            src={post.coverImage}
            alt={post.title}
            fill
            priority
            className="object-cover"
          />
        </div>

        <div className="space-y-5 text-base text-[#333333] leading-relaxed whitespace-pre-line">
          {post.content}
        </div>

        <div className="p-6 border border-[#E5E2DC] bg-[#FAF8F5] flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <p className="font-editorial text-2xl text-[#111111]">
              Ready to explore these timepieces?
            </p>
            <p className="text-xs text-[#666666]">
              Browse our curated collection with official warranty.
            </p>
          </div>
          <Link
            href="/shop"
            className="px-6 py-3 bg-[#111111] text-white text-xs tracking-[0.18em] uppercase shrink-0"
          >
            Shop Watches
          </Link>
        </div>
      </div>
    </article>
  );
}
