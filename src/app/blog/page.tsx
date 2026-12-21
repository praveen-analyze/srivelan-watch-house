import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { getAllBlogPosts } from "@/lib/catalog";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Watch Stories & Buying Guides",
  description:
    "Editorial stories, mechanical movement comparisons, and watch maintenance guides from Sree Velan Watch House.",
};

export default async function BlogIndexPage() {
  const posts = await getAllBlogPosts();

  return (
    <div className="bg-white min-h-screen py-14">
      <div className="atelier-container space-y-10">
        <div className="pb-6 border-b border-[#E3DFD4]">
          <h1 className="font-editorial text-4xl sm:text-5xl font-medium text-[#0B1B34]">
            Watch Stories &amp; Buying Guides
          </h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {posts.map((post) => (
            <Link
              key={post.id}
              href={`/blog/${post.slug}`}
              className="group border border-[#E5E2DC] bg-[#FAF8F5] flex flex-col overflow-hidden hover:border-[#C5A059]"
            >
              <div className="relative aspect-[16/10] overflow-hidden">
                <Image
                  src={post.coverImage}
                  alt={post.title}
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>
              <div className="p-6 space-y-2.5 flex-1 flex flex-col justify-between bg-white">
                <div>
                  <div className="flex items-center justify-between text-[10px] tracking-[0.18em] uppercase text-[#C5A059] font-semibold">
                    <span>{post.category}</span>
                    <span className="text-[#888888]">{post.readTime}</span>
                  </div>
                  <h2 className="font-editorial text-2xl font-medium text-[#111111] mt-2 group-hover:text-[#A6823E]">
                    {post.title}
                  </h2>
                  <p className="text-sm text-[#666666] mt-2 leading-relaxed">
                    {post.excerpt}
                  </p>
                </div>
                <span className="pt-3 text-xs font-semibold tracking-[0.16em] uppercase text-[#111111]">
                  Read Full Article →
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
