"use client";

import { useState, ViewTransition } from "react";
import Image from "next/image";
import { blurFor } from "@/lib/blur-data";
import { isDynamicImage } from "@/lib/format";
import { ZoomIn } from "lucide-react";

interface GalleryImage {
  id: string;
  url: string;
  alt: string | null;
}

export function ProductGallery({
  images,
  productName,
  viewName,
  activeImageUrl,
  activeToken = null,
}: {
  images: GalleryImage[];
  productName: string;
  viewName?: string;
  activeImageUrl?: string | null;
  activeToken?: string | null;
}) {
  const safeImages = images.length
    ? images
    : [{ id: "default", url: "/images/watch-steel-blue.jpg", alt: productName }];
  const matchedIdx = activeImageUrl
    ? safeImages.findIndex((i) => i.url === activeImageUrl)
    : -1;
  const fallbackIdx = matchedIdx >= 0 ? matchedIdx : 0;

  const [selection, setSelection] = useState<{ token: string | null; idx: number }>({
    token: activeToken,
    idx: fallbackIdx,
  });
  const [zoomActive, setZoomActive] = useState(false);
  const [origin, setOrigin] = useState({ x: 50, y: 50 });

  const userPickedThisToken = selection.token === activeToken;
  const effectiveIdx = userPickedThisToken ? selection.idx : fallbackIdx;
  const showOverride =
    Boolean(activeImageUrl) && matchedIdx < 0 && !userPickedThisToken;
  const current = showOverride && activeImageUrl
    ? { id: `override-${activeImageUrl}`, url: activeImageUrl, alt: productName }
    : (safeImages[effectiveIdx] ?? safeImages[0]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setOrigin({ x, y });
  };

  return (
    <div className="space-y-4">
      <ViewTransition name={viewName} share="morph" default="none">
      <div
        className="relative aspect-[3/4] bg-[#F6F3EC] border border-[#E7E1D5] overflow-hidden cursor-zoom-in"
        onMouseEnter={() => setZoomActive(true)}
        onMouseLeave={() => setZoomActive(false)}
        onMouseMove={handleMouseMove}
        onClick={() => setZoomActive((z) => !z)}
      >
        <Image
          src={current.url}
          alt={current.alt || productName}
          fill
          preload
          fetchPriority="high"
          unoptimized={isDynamicImage(current.url)}
          placeholder={isDynamicImage(current.url) ? "empty" : "blur"}
          blurDataURL={isDynamicImage(current.url) ? undefined : blurFor(current.url)}
          sizes="(max-width: 1024px) 100vw, 50vw"
          style={{
            transformOrigin: `${origin.x}% ${origin.y}%`,
          }}
          className={`object-contain transition-transform duration-300 ${
            zoomActive ? "scale-150" : "scale-100"
          }`}
        />
        <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/90 border border-[#E7E1D5] text-[10px] uppercase tracking-wider text-[#17140F] pointer-events-none">
          <ZoomIn className="w-3.5 h-3.5 text-[#D9361A]" />
          {zoomActive ? "Zoomed" : "Hover to Zoom"}
        </span>
      </div>
      </ViewTransition>

      {safeImages.length > 1 && (
        <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
          {safeImages.map((img, idx) => (
            <button
              key={img.id}
              type="button"
              onClick={() => {
                setSelection({ token: activeToken, idx });
              }}
              className={`relative aspect-[3/4] bg-[#F6F3EC] border overflow-hidden transition-colors ${
                !showOverride && idx === effectiveIdx
                  ? "border-[#17140F] ring-1 ring-[#17140F]"
                  : "border-[#E7E1D5] hover:border-[#D9361A]"
              }`}
            >
              <Image
                src={img.url}
                alt={img.alt || `${productName} view ${idx + 1}`}
                fill
                unoptimized={isDynamicImage(img.url)}
                sizes="120px"
                className="object-contain"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
