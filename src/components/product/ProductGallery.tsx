"use client";

import { useState } from "react";
import Image from "next/image";
import { ZoomIn } from "lucide-react";

interface GalleryImage {
  id: string;
  url: string;
  alt: string | null;
}

export function ProductGallery({
  images,
  productName,
}: {
  images: GalleryImage[];
  productName: string;
}) {
  const safeImages = images.length
    ? images
    : [{ id: "default", url: "/images/watch-steel-blue.jpg", alt: productName }];
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [zoomActive, setZoomActive] = useState(false);
  const [origin, setOrigin] = useState({ x: 50, y: 50 });

  const current = safeImages[selectedIdx] ?? safeImages[0];

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setOrigin({ x, y });
  };

  return (
    <div className="space-y-4">
      <div
        className="relative aspect-square bg-[#F7F5F2] border border-[#E5E2DC] overflow-hidden cursor-zoom-in"
        onMouseEnter={() => setZoomActive(true)}
        onMouseLeave={() => setZoomActive(false)}
        onMouseMove={handleMouseMove}
        onClick={() => setZoomActive((z) => !z)}
      >
        <Image
          src={current.url}
          alt={current.alt || productName}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 50vw"
          style={{
            transformOrigin: `${origin.x}% ${origin.y}%`,
          }}
          className={`object-cover transition-transform duration-300 ${
            zoomActive ? "scale-150" : "scale-100"
          }`}
        />
        <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/90 border border-[#E5E2DC] text-[10px] uppercase tracking-wider text-[#111111] pointer-events-none">
          <ZoomIn className="w-3.5 h-3.5 text-[#C5A059]" />
          {zoomActive ? "Zoomed" : "Hover to Zoom"}
        </span>
      </div>

      {safeImages.length > 1 && (
        <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
          {safeImages.map((img, idx) => (
            <button
              key={img.id}
              type="button"
              onClick={() => setSelectedIdx(idx)}
              className={`relative aspect-square bg-[#F7F5F2] border overflow-hidden transition-colors ${
                idx === selectedIdx
                  ? "border-[#111111] ring-1 ring-[#111111]"
                  : "border-[#E5E2DC] hover:border-[#C5A059]"
              }`}
            >
              <Image
                src={img.url}
                alt={img.alt || `${productName} view ${idx + 1}`}
                fill
                sizes="120px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
