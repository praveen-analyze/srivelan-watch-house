"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import type { WatchReview } from "@/lib/types";

export function ProductReviewsSection({
  productId,
  initialReviews,
}: {
  productId: string;
  initialReviews: WatchReview[];
}) {
  const [reviews, setReviews] = useState<WatchReview[]>(initialReviews);
  const [authorName, setAuthorName] = useState("");
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setMsg(null);

    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          authorName,
          rating,
          title,
          comment,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMsg({ ok: false, text: data.error || "Unable to submit review." });
      } else {
        setMsg({
          ok: true,
          text: "Thank you. Your review has been submitted for verification.",
        });
        if (data.review && data.review.isApproved) {
          setReviews((prev) => [data.review, ...prev]);
        }
        setAuthorName("");
        setTitle("");
        setComment("");
      }
    } catch {
      setMsg({ ok: false, text: "Network error submitting review." });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="pt-14 border-t border-[#E5E2DC]">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7 space-y-5">
          <div>
            <h2 className="font-editorial text-3xl font-medium text-[#0B1B34]">
              Customer Reviews ({reviews.length})
            </h2>
          </div>

          {reviews.length === 0 ? (
            <p className="text-sm text-[#666666] py-6 border border-[#E5E2DC] bg-[#FAF8F5] px-5">
              Be the first collector to review this timepiece.
            </p>
          ) : (
            <div className="space-y-4">
              {reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="p-5 border border-[#E5E2DC] bg-[#FAF8F5]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1 text-[#C5A059]">
                      {Array.from({ length: rev.rating }).map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5" fill="currentColor" />
                      ))}
                    </div>
                    {rev.isVerified && (
                      <span className="text-[10px] uppercase tracking-widest text-emerald-700 font-semibold">
                        Verified Owner
                      </span>
                    )}
                  </div>
                  {rev.title && (
                    <h3 className="text-sm font-semibold text-[#111111] mt-2">
                      {rev.title}
                    </h3>
                  )}
                  <p className="text-sm text-[#444444] mt-1.5 leading-relaxed">
                    {rev.comment}
                  </p>
                  <p className="text-[11px] text-[#777777] mt-3">
                    — {rev.authorName}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5">
          <form
            onSubmit={handleSubmit}
            className="p-6 border border-[#E5E2DC] bg-white space-y-4"
          >
            <h3 className="font-editorial text-2xl font-medium">
              Write a Review
            </h3>
            <input
              type="text"
              required
              placeholder="Your Name *"
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-[#E5E2DC] outline-none focus:border-[#111111]"
            />
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-[#666666] mb-1.5">
                Rating
              </label>
              <select
                value={rating}
                onChange={(e) => setRating(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 text-sm border border-[#E5E2DC] bg-white outline-none"
              >
                <option value={5}>5 Stars — Exceptional</option>
                <option value={4}>4 Stars — Very Good</option>
                <option value={3}>3 Stars — Good</option>
                <option value={2}>2 Stars — Fair</option>
                <option value={1}>1 Star — Needs Improvement</option>
              </select>
            </div>
            <input
              type="text"
              placeholder="Headline (e.g., Exceptional dial finishing)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-[#E5E2DC] outline-none focus:border-[#111111]"
            />
            <textarea
              rows={3}
              required
              placeholder="Share your ownership experience *"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-[#E5E2DC] outline-none focus:border-[#111111]"
            />
            {msg && (
              <p
                className={`text-xs ${
                  msg.ok ? "text-emerald-700" : "text-red-700"
                }`}
              >
                {msg.text}
              </p>
            )}
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 bg-[#111111] text-white text-xs tracking-[0.18em] uppercase disabled:opacity-50"
            >
              {submitting ? "Submitting..." : "Submit Review"}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
