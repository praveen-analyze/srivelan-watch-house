"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Check, Crop as CropIcon, RotateCcw, RotateCw, X } from "lucide-react";

type Corner = "nw" | "ne" | "sw" | "se";
type Edge = "n" | "s" | "e" | "w";

interface NormRect {
  x: number; // 0..1 relative to rotated image width
  y: number; // 0..1 relative to rotated image height
  w: number; // 0..1
  h: number; // 0..1
}

interface DragState {
  mode: "move" | Corner | Edge;
  startClientX: number;
  startClientY: number;
  startRect: NormRect;
  boxW: number;
  boxH: number;
}

const ASPECT_PRESETS: Array<{ label: string; value: number | null }> = [
  { label: "Free", value: null },
  { label: "1:1", value: 1 },
  { label: "4:5", value: 4 / 5 },
  { label: "4:3", value: 4 / 3 },
  { label: "16:9", value: 16 / 9 },
];

const MIN_NORM_SIZE = 0.08;
const MAX_OUTPUT_DIMENSION = 1600;

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

function fitRectForAspect(imgW: number, imgH: number, aspect: number | null): NormRect {
  if (!aspect || imgW <= 0 || imgH <= 0) {
    // Free ratio: start with the whole image selected.
    return { x: 0, y: 0, w: 1, h: 1 };
  }
  const imgAspect = imgW / imgH;
  if (imgAspect > aspect) {
    // Image is wider than target -> constrain width
    const h = 1;
    const w = clamp((h * imgH * aspect) / imgW, MIN_NORM_SIZE, 1);
    return { x: (1 - w) / 2, y: (1 - h) / 2, w, h };
  } else {
    // Image is taller than target -> constrain height
    const w = 1;
    const h = clamp((w * imgW) / (imgH * aspect), MIN_NORM_SIZE, 1);
    return { x: (1 - w) / 2, y: (1 - h) / 2, w, h };
  }
}

interface ImageCropperModalProps {
  src: string;
  fileName?: string;
  defaultAspect?: number | null;
  onCancel: () => void;
  onSkipCrop?: () => void;
  onConfirm: (croppedFile: File) => void;
}

export function ImageCropperModal({
  src,
  fileName = "watch-image",
  defaultAspect = 1,
  onCancel,
  onSkipCrop,
  onConfirm,
}: ImageCropperModalProps) {
  const sourceImgRef = useRef<HTMLImageElement | null>(null);
  const rotatedCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<DragState | null>(null);

  const [loaded, setLoaded] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [rotation, setRotation] = useState(0); // 0, 90, 180, 270
  const [rotatedUrl, setRotatedUrl] = useState<string | null>(null);
  const [imgSize, setImgSize] = useState({ w: 0, h: 0 });
  const [aspect, setAspect] = useState<number | null>(defaultAspect);
  const [crop, setCrop] = useState<NormRect>({ x: 0, y: 0, w: 1, h: 1 });
  const [exporting, setExporting] = useState(false);

  const buildRotatedCanvas = useCallback(
    (img: HTMLImageElement, deg: number, targetAspect: number | null, resetBox: boolean) => {
      const normalizedDeg = ((deg % 360) + 360) % 360;
      const swap = normalizedDeg === 90 || normalizedDeg === 270;
      const cw = swap ? img.naturalHeight : img.naturalWidth;
      const ch = swap ? img.naturalWidth : img.naturalHeight;

      const canvas = document.createElement("canvas");
      canvas.width = cw;
      canvas.height = ch;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      ctx.translate(cw / 2, ch / 2);
      ctx.rotate((normalizedDeg * Math.PI) / 180);
      ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);

      rotatedCanvasRef.current = canvas;
      setImgSize({ w: cw, h: ch });

      // Generate lightweight preview URL (cap preview size for crisp, fast UI)
      const prevScale = Math.min(1, 1200 / Math.max(cw, ch));
      if (prevScale < 1) {
        const prev = document.createElement("canvas");
        prev.width = Math.max(1, Math.round(cw * prevScale));
        prev.height = Math.max(1, Math.round(ch * prevScale));
        const pctx = prev.getContext("2d");
        pctx?.drawImage(canvas, 0, 0, prev.width, prev.height);
        setRotatedUrl(prev.toDataURL("image/jpeg", 0.9));
      } else {
        setRotatedUrl(canvas.toDataURL("image/jpeg", 0.92));
      }

      if (resetBox) {
        setCrop(fitRectForAspect(cw, ch, targetAspect));
      }
    },
    []
  );

  // Load source image
  useEffect(() => {
    let active = true;
    const img = new Image();
    img.crossOrigin = "anonymous";

    img.onload = () => {
      if (!active) return;
      sourceImgRef.current = img;
      setLoadError(null);
      setLoaded(true);
      buildRotatedCanvas(img, 0, defaultAspect, true);
    };

    img.onerror = () => {
      if (!active) return;
      setLoadError(
        "Unable to load this image for cropping. If it is from an external website, please download it first and upload from your device."
      );
    };

    img.src = src;
    return () => {
      active = false;
    };
  }, [src, defaultAspect, buildRotatedCanvas]);

  // Escape key closes modal
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onCancel]);

  const handleRotate = (delta: number) => {
    const img = sourceImgRef.current;
    if (!img) return;
    const next = (rotation + delta + 360) % 360;
    setRotation(next);
    buildRotatedCanvas(img, next, aspect, true);
  };

  const handleAspectChange = (nextAspect: number | null) => {
    setAspect(nextAspect);
    if (imgSize.w > 0 && imgSize.h > 0) {
      setCrop(fitRectForAspect(imgSize.w, imgSize.h, nextAspect));
    }
  };

  const handleReset = () => {
    const img = sourceImgRef.current;
    setRotation(0);
    setAspect(defaultAspect);
    if (img) {
      buildRotatedCanvas(img, 0, defaultAspect, true);
    }
  };

  const handleOriginalRatio = () => {
    if (imgSize.w > 0 && imgSize.h > 0) {
      setAspect(imgSize.w / imgSize.h);
      setCrop({ x: 0, y: 0, w: 1, h: 1 });
    }
  };

  const beginDrag = (e: React.PointerEvent, mode: "move" | Corner | Edge) => {
    e.preventDefault();
    e.stopPropagation();
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    // Dragging a side edge always means a free-form crop.
    if (mode === "n" || mode === "s" || mode === "e" || mode === "w") setAspect(null);
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    dragRef.current = {
      mode,
      startClientX: e.clientX,
      startClientY: e.clientY,
      startRect: { ...crop },
      boxW: rect.width,
      boxH: rect.height,
    };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    const d = dragRef.current;
    if (!d) return;

    const dx = (e.clientX - d.startClientX) / d.boxW;
    const dy = (e.clientY - d.startClientY) / d.boxH;
    const s = d.startRect;

    if (d.mode === "move") {
      setCrop({
        x: clamp(s.x + dx, 0, 1 - s.w),
        y: clamp(s.y + dy, 0, 1 - s.h),
        w: s.w,
        h: s.h,
      });
      return;
    }

    if (d.mode === "n" || d.mode === "s" || d.mode === "e" || d.mode === "w") {
      let left = s.x;
      let right = s.x + s.w;
      let top = s.y;
      let bottom = s.y + s.h;
      if (d.mode === "w") left = clamp(s.x + dx, 0, right - MIN_NORM_SIZE);
      if (d.mode === "e") right = clamp(s.x + s.w + dx, left + MIN_NORM_SIZE, 1);
      if (d.mode === "n") top = clamp(s.y + dy, 0, bottom - MIN_NORM_SIZE);
      if (d.mode === "s") bottom = clamp(s.y + s.h + dy, top + MIN_NORM_SIZE, 1);
      setCrop({ x: left, y: top, w: right - left, h: bottom - top });
      return;
    }

    // Resize from corner while keeping opposite corner anchored
    const anchorX = d.mode === "nw" || d.mode === "sw" ? s.x + s.w : s.x;
    const anchorY = d.mode === "nw" || d.mode === "ne" ? s.y + s.h : s.y;

    let rawW = d.mode === "nw" || d.mode === "sw" ? s.w - dx : s.w + dx;
    let rawH = d.mode === "nw" || d.mode === "ne" ? s.h - dy : s.h + dy;

    const maxW = d.mode === "nw" || d.mode === "sw" ? anchorX : 1 - anchorX;
    const maxH = d.mode === "nw" || d.mode === "ne" ? anchorY : 1 - anchorY;

    rawW = clamp(rawW, MIN_NORM_SIZE, Math.max(MIN_NORM_SIZE, maxW));
    rawH = clamp(rawH, MIN_NORM_SIZE, Math.max(MIN_NORM_SIZE, maxH));

    if (aspect && imgSize.w > 0 && imgSize.h > 0) {
      // Normalized ratio: (w * imgW) / (h * imgH) = aspect => h = (w * imgW) / (imgH * aspect)
      const normFactor = imgSize.w / (imgSize.h * aspect);
      let nextW = rawW;
      let nextH = nextW * normFactor;
      if (nextH > maxH) {
        nextH = maxH;
        nextW = nextH / normFactor;
      }
      if (nextW > maxW) {
        nextW = maxW;
        nextH = nextW * normFactor;
      }
      rawW = clamp(nextW, Math.min(MIN_NORM_SIZE, maxW), maxW);
      rawH = clamp(rawH, Math.min(MIN_NORM_SIZE, maxH), maxH);
    }

    const x = d.mode === "nw" || d.mode === "sw" ? anchorX - rawW : anchorX;
    const y = d.mode === "nw" || d.mode === "ne" ? anchorY - rawH : anchorY;

    setCrop({
      x: clamp(x, 0, 1 - rawW),
      y: clamp(y, 0, 1 - rawH),
      w: rawW,
      h: rawH,
    });
  };

  const endDrag = () => {
    dragRef.current = null;
  };

  const handleConfirm = async () => {
    const sourceCanvas = rotatedCanvasRef.current;
    if (!sourceCanvas) return;

    setExporting(true);
    try {
      const sx = Math.max(0, Math.round(crop.x * sourceCanvas.width));
      const sy = Math.max(0, Math.round(crop.y * sourceCanvas.height));
      const sw = Math.max(1, Math.min(sourceCanvas.width - sx, Math.round(crop.w * sourceCanvas.width)));
      const sh = Math.max(1, Math.min(sourceCanvas.height - sy, Math.round(crop.h * sourceCanvas.height)));

      const scale = Math.min(1, MAX_OUTPUT_DIMENSION / Math.max(sw, sh));
      const outW = Math.max(1, Math.round(sw * scale));
      const outH = Math.max(1, Math.round(sh * scale));

      const outCanvas = document.createElement("canvas");
      outCanvas.width = outW;
      outCanvas.height = outH;
      const ctx = outCanvas.getContext("2d");
      if (!ctx) throw new Error("Canvas context unavailable");

      ctx.drawImage(sourceCanvas, sx, sy, sw, sh, 0, 0, outW, outH);

      const blob = await new Promise<Blob | null>((resolve) =>
        outCanvas.toBlob(resolve, "image/webp", 0.9)
      );
      const fallbackBlob =
        blob ||
        (await new Promise<Blob | null>((resolve) =>
          outCanvas.toBlob(resolve, "image/jpeg", 0.9)
        ));

      if (!fallbackBlob) {
        setLoadError("Could not export cropped image. Please try again.");
        return;
      }

      const ext = fallbackBlob.type === "image/webp" ? "webp" : "jpg";
      const base = (fileName || "watch").replace(/\.[^.]+$/, "").replace(/[^a-zA-Z0-9_-]+/g, "-") || "watch";
      const croppedFile = new File([fallbackBlob], `${base}-cropped.${ext}`, {
        type: fallbackBlob.type,
      });
      onConfirm(croppedFile);
    } catch {
      setLoadError("Failed to crop this image (it may be blocked by cross-origin restrictions).");
    } finally {
      setExporting(false);
    }
  };

  const outPxW = Math.max(1, Math.round(crop.w * imgSize.w));
  const outPxH = Math.max(1, Math.round(crop.h * imgSize.h));
  const displayOutScale = Math.min(1, MAX_OUTPUT_DIMENSION / Math.max(outPxW, outPxH, 1));
  const finalW = Math.round(outPxW * displayOutScale);
  const finalH = Math.round(outPxH * displayOutScale);

  return (
    <div
      className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Crop Image"
    >
      <div className="bg-white border border-[#E7E1D5] w-full max-w-2xl max-h-[94vh] flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#E7E1D5] bg-[#17140F] text-white">
          <div className="flex items-center gap-2">
            <CropIcon className="w-4 h-4 text-[#D9361A]" />
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em]">
              Crop &amp; Adjust Photo
            </h3>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close cropper"
            className="p-1 text-white/70 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 border-b border-[#E7E1D5] bg-[#F6F3EC]">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#5E584F] mr-1">
              Ratio:
            </span>
            <button
              type="button"
              onClick={handleOriginalRatio}
              className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider border bg-white text-[#333333] border-[#DDDDDD] hover:border-[#17140F]"
            >
              Original
            </button>
            {ASPECT_PRESETS.map((p) => {
              const active = aspect === p.value;
              return (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => handleAspectChange(p.value)}
                  className={`px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider border transition-colors ${
                    active
                      ? "bg-[#17140F] text-[#D9361A] border-[#17140F]"
                      : "bg-white text-[#333333] border-[#DDDDDD] hover:border-[#17140F]"
                  }`}
                >
                  {p.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => handleRotate(-90)}
              title="Rotate left 90°"
              className="p-1.5 bg-white border border-[#DDDDDD] hover:border-[#17140F] text-[#222222]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => handleRotate(90)}
              title="Rotate right 90°"
              className="p-1.5 bg-white border border-[#DDDDDD] hover:border-[#17140F] text-[#222222]"
            >
              <RotateCw className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider bg-white border border-[#DDDDDD] hover:border-[#17140F] text-[#444444]"
            >
              Reset
            </button>
          </div>
        </div>

        {/* Interactive Crop Stage */}
        <div className="flex-1 min-h-[260px] max-h-[58vh] bg-[#221E19] flex items-center justify-center p-4 overflow-hidden select-none">
          {loadError ? (
            <div className="max-w-md text-center p-6 bg-white/10 text-white text-xs space-y-2 border border-white/20">
              <p>{loadError}</p>
            </div>
          ) : !loaded || !rotatedUrl ? (
            <p className="text-xs text-white/70">Loading image...</p>
          ) : (
            <div
              ref={stageRef}
              className="relative inline-block overflow-hidden touch-none"
              style={{ maxWidth: "100%", maxHeight: "52vh" }}
              onPointerMove={handlePointerMove}
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={rotatedUrl}
                alt="Crop target"
                draggable={false}
                className="block max-w-full max-h-[52vh] w-auto h-auto pointer-events-none select-none"
              />

              {/* Crop Selection Overlay */}
              <div
                onPointerDown={(e) => beginDrag(e, "move")}
                className="absolute cursor-move border-2 border-[#D9361A] touch-none"
                style={{
                  left: `${crop.x * 100}%`,
                  top: `${crop.y * 100}%`,
                  width: `${crop.w * 100}%`,
                  height: `${crop.h * 100}%`,
                  boxShadow: "0 0 0 9999px rgba(0, 0, 0, 0.58)",
                }}
              >
                {/* Rule of thirds grid */}
                <div className="absolute inset-0 pointer-events-none">
                  <div className="absolute left-1/3 top-0 bottom-0 w-px bg-white/35" />
                  <div className="absolute left-2/3 top-0 bottom-0 w-px bg-white/35" />
                  <div className="absolute top-1/3 left-0 right-0 h-px bg-white/35" />
                  <div className="absolute top-2/3 left-0 right-0 h-px bg-white/35" />
                </div>

                {/* Corner resize handles */}
                {(
                  [
                    { corner: "nw", cls: "top-0 left-0 cursor-nwse-resize" },
                    { corner: "ne", cls: "top-0 right-0 cursor-nesw-resize" },
                    { corner: "sw", cls: "bottom-0 left-0 cursor-nesw-resize" },
                    { corner: "se", cls: "bottom-0 right-0 cursor-nwse-resize" },
                  ] as const
                ).map(({ corner, cls }) => (
                  <button
                    key={corner}
                    type="button"
                    aria-label={`Resize ${corner}`}
                    onPointerDown={(e) => beginDrag(e, corner)}
                    className={`absolute ${cls} w-5 h-5 !rounded-sm bg-[#FFCD1F] border-2 border-[#17140F] shadow-sm touch-none`}
                  />
                ))}

                {/* Edge resize handles (free-form) */}
                {(
                  [
                    { edge: "n", cls: "top-0 left-1/2 -translate-x-1/2 w-10 h-3 cursor-ns-resize" },
                    { edge: "s", cls: "bottom-0 left-1/2 -translate-x-1/2 w-10 h-3 cursor-ns-resize" },
                    { edge: "w", cls: "left-0 top-1/2 -translate-y-1/2 h-10 w-3 cursor-ew-resize" },
                    { edge: "e", cls: "right-0 top-1/2 -translate-y-1/2 h-10 w-3 cursor-ew-resize" },
                  ] as const
                ).map(({ edge, cls }) => (
                  <button
                    key={edge}
                    type="button"
                    aria-label={`Resize ${edge} edge`}
                    onPointerDown={(e) => beginDrag(e, edge)}
                    className={`absolute ${cls} !rounded-sm bg-[#FFCD1F] border-2 border-[#17140F] shadow-sm touch-none`}
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-t border-[#E7E1D5] bg-white">
          <div className="text-[11px] text-[#5E584F]">
            {loaded && imgSize.w > 0 ? (
              <span>
                Output: <strong className="text-[#17140F]">{finalW} × {finalH} px</strong> • Drag the box, corners or edges to crop
              </span>
            ) : (
              <span>Adjust your image before uploading</span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onCancel}
              disabled={exporting}
              className="px-4 py-2 border border-[#CCCCCC] text-xs uppercase tracking-wider text-[#333333] hover:border-[#17140F]"
            >
              Cancel
            </button>
            {onSkipCrop && (
              <button
                type="button"
                onClick={onSkipCrop}
                disabled={exporting}
                className="px-4 py-2 border border-[#17140F] text-xs uppercase tracking-wider text-[#17140F] hover:bg-[#F1EDE3]"
              >
                Upload Original
              </button>
            )}
            <button
              type="button"
              disabled={!loaded || Boolean(loadError) || exporting}
              onClick={handleConfirm}
              className="inline-flex items-center gap-1.5 px-5 py-2 bg-[#17140F] text-white text-xs font-medium uppercase tracking-wider hover:bg-[#2E2924] disabled:opacity-50"
            >
              <Check className="w-3.5 h-3.5 text-[#D9361A]" />
              {exporting ? "Cropping..." : "Crop & Upload"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
