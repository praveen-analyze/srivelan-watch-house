"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { StorefrontBanner } from "@/lib/types";

export function AnnouncementBar({
  announcements,
}: {
  announcements: StorefrontBanner[];
}) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (announcements.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((i) => (i + 1) % announcements.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [announcements.length]);

  if (!announcements.length) return null;
  const current = announcements[index % announcements.length];

  return (
    <div className="bg-[#17140F] text-white border-b border-[#D9361A]/25">
      <div className="atelier-container h-9 flex items-center justify-between gap-4 text-[11px] tracking-[0.14em] uppercase">
        <button
          type="button"
          onClick={() =>
            setIndex((i) => (i - 1 + announcements.length) % announcements.length)
          }
          aria-label="Previous announcement"
          className="w-7 h-7 flex items-center justify-center text-white/75 hover:text-[#FFFFFF] transition-colors shrink-0"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
        </button>

        <div className="flex items-center justify-center gap-3 text-center truncate">
          <span className="text-white/95 truncate">{current.title}</span>
          {current.ctaLabel && current.ctaHref && (
            <Link
              href={current.ctaHref}
              className="hidden sm:inline-block text-[#FFFFFF] hover:text-white underline underline-offset-4 font-semibold shrink-0 transition-colors"
            >
              {current.ctaLabel}
            </Link>
          )}
        </div>

        <button
          type="button"
          onClick={() => setIndex((i) => (i + 1) % announcements.length)}
          aria-label="Next announcement"
          className="w-7 h-7 flex items-center justify-center text-white/75 hover:text-[#FFFFFF] transition-colors shrink-0"
        >
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
