"use client";

import { usePresence } from "@/lib/use-presence";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Send, Sparkles, X } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import type { WatchProduct } from "@/lib/types";
import { formatINR, getEffectivePrice, isDynamicImage } from "@/lib/format";

interface AssistantMessage {
  role: "user" | "assistant";
  content: string;
  products?: WatchProduct[];
}

export function WatchAssistantDrawer() {
  const { assistantOpen, setAssistantOpen } = useStore();
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<AssistantMessage[]>([
    {
      role: "assistant",
      content:
        "Welcome to Sree Velan Watch House. Tell me your budget (₹50 to ₹500), who the watch is for, or the style you like, and I will suggest watches from our shop.",
    },
  ]);

  const { value: shown, closing } = usePresence(assistantOpen);
  if (!shown) return null;

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const nextHistory = [...messages, { role: "user" as const, content: trimmed }];
    setMessages(nextHistory);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/ai/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          history: nextHistory.slice(-6).map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            data.reply ??
            "Here are a few watches from our shop that match what you asked for.",
          products: data.products ?? [],
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "I could not reach the helper right now. Please try again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const quickChips = [
    "Best automatic under ₹30,000",
    "Formal wedding watch for men",
    "Gift watch for women under ₹300",
    "Analog vs digital watch, which is better?",
  ];

  return (
    <div className="fixed inset-0 z-[105] flex justify-end">
      <div
        data-closing={closing}
        className="m-backdrop fixed inset-0 bg-black/50 backdrop-blur-xs"
        onClick={() => setAssistantOpen(false)}
      />

      <aside data-closing={closing} className="m-drawer-r relative z-10 w-full max-w-md bg-white h-full flex flex-col justify-between shadow-2xl border-l border-[#E7E1D5]">
        <div className="px-6 py-4 bg-[#17140F] text-white flex items-center justify-between border-b border-[#D9361A]/30">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 text-[#FFFFFF]" />
            <div>
              <h2 className="font-editorial text-xl font-medium">
                Sree Velan Watch Helper
              </h2>
              <p className="text-[10px] tracking-[0.18em] uppercase text-white/75">
                Personalized Watch Advisory
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setAssistantOpen(false)}
            aria-label="Close AI assistant"
            className="p-1 text-white/70 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-[#F6F3EC]">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex flex-col ${
                msg.role === "user" ? "items-end" : "items-start"
              }`}
            >
              <div
                className={`max-w-[88%] px-4 py-3 text-sm leading-relaxed ${
                  msg.role === "user"
                    ? "bg-[#17140F] text-white"
                    : "bg-white border border-[#E7E1D5] text-[#17140F]"
                }`}
              >
                {msg.content}
              </div>

              {msg.products && msg.products.length > 0 && (
                <div className="mt-2.5 w-full space-y-2">
                  {msg.products.map((p) => {
                    const img =
                      p.images.find((i) => i.isPrimary)?.url ??
                      p.images[0]?.url ??
                      "/images/watch-steel-blue.jpg";
                    return (
                      <Link
                        key={p.id}
                        href={`/watches/${p.slug}`}
                        onClick={() => setAssistantOpen(false)}
                        className="flex items-center gap-3 p-2.5 bg-white border border-[#E7E1D5] hover:border-[#D9361A]"
                      >
                        <div className="relative w-14 h-14 bg-[#F6F3EC] shrink-0">
                          <Image src={img} alt={p.name} fill unoptimized={isDynamicImage(img)} className="object-cover" sizes="56px" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-[10px] uppercase tracking-widest text-[#D9361A] font-semibold">
                            {p.brand.name}
                          </p>
                          <p className="text-xs font-medium text-[#17140F] truncate">
                            {p.name}
                          </p>
                          <p className="text-xs font-semibold text-[#17140F] mt-0.5">
                            {formatINR(getEffectivePrice(p.price, p.discountPrice))}
                          </p>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="text-xs text-[#5E584F] italic">
              Consulting Sree Velan watch catalog...
            </div>
          )}
        </div>

        <div className="p-4 bg-white border-t border-[#E7E1D5] space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {quickChips.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => sendMessage(chip)}
                className="text-[11px] px-2.5 py-1 bg-[#F6F3EC] border border-[#E7E1D5] hover:border-[#D9361A] text-[#333333]"
              >
                {chip}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about budget, occasions, or specs..."
              className="flex-1 px-3.5 py-2.5 text-sm border border-[#E7E1D5] outline-none focus:border-[#17140F]"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send message"
              className="p-2.5 bg-[#17140F] text-white disabled:opacity-40"
            >
              <Send className="w-4 h-4 text-[#D9361A]" />
            </button>
          </form>
        </div>
      </aside>
    </div>
  );
}
