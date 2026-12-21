"use client";

import { useState } from "react";

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    setFeedback(null);

    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ ok: false, msg: data.error || "Please enter a valid email address." });
      } else {
        setFeedback({
          ok: true,
          msg: data.message || "Welcome to Sree Velan Watch House Collector Updates.",
        });
        setEmail("");
      }
    } catch {
      setFeedback({ ok: false, msg: "Subscription unavailable right now." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto">
      <form
        onSubmit={handleSubscribe}
        className="flex flex-col sm:flex-row gap-2.5"
      >
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email address"
          aria-label="Email address for newsletter"
          className="flex-1 px-4 py-3.5 text-sm bg-white border border-[#E6E6E6] text-[#111111] placeholder:text-[#555555] outline-none focus:border-[#111111]"
        />
        <button
          type="submit"
          disabled={loading}
          className="bg-[#111111] hover:bg-[#2B2B2B] disabled:opacity-50 text-white text-xs font-semibold tracking-[0.16em] uppercase px-8 py-3.5 transition-colors shrink-0"
        >
          {loading ? "Subscribing..." : "Subscribe"}
        </button>
      </form>
      {feedback && (
        <p
          className={`mt-3 text-xs font-medium ${
            feedback.ok ? "text-emerald-800" : "text-red-700"
          }`}
        >
          {feedback.msg}
        </p>
      )}
    </div>
  );
}
