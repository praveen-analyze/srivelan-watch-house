"use client";

import { useEffect, useRef, useState } from "react";
import { Crop as CropIcon, Loader2, Upload, X } from "lucide-react";
import { ImageCropperModal } from "@/components/admin/ImageCropperModal";

interface ImageUploaderProps {
  label?: string;
  value: string;
  onChange: (url: string) => void;
  compact?: boolean;
  placeholder?: string;
  defaultAspect?: number | null;
}

const MAX_DIMENSION = 1600;
const COMPRESS_THRESHOLD = 1.6 * 1024 * 1024; // 1.6 MB

async function prepareImageFile(file: File): Promise<File> {
  // Leave small files, GIFs, and already-compact WebPs untouched
  if (file.type === "image/gif" || file.size <= COMPRESS_THRESHOLD) {
    return file;
  }

  return new Promise((resolve) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const scale = Math.min(1, MAX_DIMENSION / Math.max(img.width, img.height));
      const width = Math.max(1, Math.round(img.width * scale));
      const height = Math.max(1, Math.round(img.height * scale));

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(file);
        return;
      }

      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          if (!blob || blob.size >= file.size) {
            resolve(file);
            return;
          }
          const baseName = file.name.replace(/\.[^.]+$/, "") || "watch";
          resolve(new File([blob], `${baseName}.webp`, { type: "image/webp" }));
        },
        "image/webp",
        0.86
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };

    img.src = objectUrl;
  });
}

export function ImageUploader({
  label = "Image",
  value,
  onChange,
  compact = false,
  placeholder = "Or paste image path (optional)",
  defaultAspect = null,
}: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cropTarget, setCropTarget] = useState<{
    src: string;
    fileName: string;
    originalFile?: File;
    revokeOnClose: boolean;
  } | null>(null);

  useEffect(() => {
    return () => {
      if (cropTarget?.revokeOnClose) {
        URL.revokeObjectURL(cropTarget.src);
      }
    };
  }, [cropTarget]);

  const closeCropper = () => {
    setCropTarget(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  const uploadFile = async (rawFile: File) => {
    setError(null);
    setUploading(true);
    try {
      const prepared = await prepareImageFile(rawFile);
      const formData = new FormData();
      formData.append("file", prepared);

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const json = await res.json();
      if (!res.ok || !json.url) {
        setError(json.error || "Upload failed. Please try a smaller image.");
        return;
      }
      onChange(json.url);
    } catch {
      setError("Could not upload image. Please check your connection and try again.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const handleFile = async (rawFile: File | undefined) => {
    if (!rawFile) return;
    if (!rawFile.type.startsWith("image/")) {
      setError("Please select an image file (JPG, PNG, WEBP, GIF, or AVIF).");
      return;
    }

    setError(null);
    // Keep animated GIFs uncropped so animation isn't lost
    if (rawFile.type === "image/gif") {
      await uploadFile(rawFile);
      return;
    }

    const objectUrl = URL.createObjectURL(rawFile);
    setCropTarget({
      src: objectUrl,
      fileName: rawFile.name,
      originalFile: rawFile,
      revokeOnClose: true,
    });
  };

  const openExistingCropper = () => {
    if (!value) return;
    setError(null);
    const name = value.split("/").pop()?.split("?")[0] || "watch-image";
    setCropTarget({
      src: value,
      fileName: name,
      revokeOnClose: false,
    });
  };

  return (
    <div className="space-y-1.5">
      {label && (
        <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#4F4A42]">
          {label}
        </label>
      )}

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragActive(false);
          void handleFile(e.dataTransfer.files?.[0]);
        }}
        className={`flex items-center gap-3 bg-white border border-dashed transition-colors ${
          compact ? "p-2" : "p-3"
        } ${
          dragActive ? "border-[#D9361A] bg-[#FFFDF6]" : "border-[#CCCCCC]"
        }`}
      >
        {value ? (
          <div
            className={`relative shrink-0 bg-[#F1EDE3] border border-[#E7E1D5] overflow-hidden ${
              compact ? "w-11 h-11" : "w-16 h-16"
            }`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={value}
              alt="Preview"
              className="w-full h-full object-cover"
            />
          </div>
        ) : (
          <div
            className={`shrink-0 bg-[#F6F3EC] border border-[#E7E1D5] flex items-center justify-center text-[#999999] ${
              compact ? "w-11 h-11" : "w-16 h-16"
            }`}
          >
            <Upload className={compact ? "w-4 h-4" : "w-5 h-5"} />
          </div>
        )}

        <div className="flex-1 min-w-0 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={inputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif,image/avif,image/*"
              className="hidden"
              onChange={(e) => void handleFile(e.target.files?.[0])}
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#17140F] hover:bg-[#2E2924] disabled:opacity-50 text-white text-[11px] font-medium uppercase tracking-wider transition-colors"
            >
              {uploading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="w-3.5 h-3.5 text-[#D9361A]" />
                  {value ? "Change Image" : "Upload from Device"}
                </>
              )}
            </button>

            {value && !uploading && (
              <>
                <button
                  type="button"
                  onClick={openExistingCropper}
                  title="Crop image"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-[#E7E1D5] text-[10px] font-medium uppercase tracking-wider text-[#333333] hover:text-[#17140F] hover:border-[#17140F]"
                >
                  <CropIcon className="w-3 h-3 text-[#D9361A]" />
                  Crop
                </button>
                <button
                  type="button"
                  onClick={() => onChange("")}
                  title="Remove image"
                  className="inline-flex items-center gap-1 px-2 py-1.5 border border-[#E7E1D5] text-[10px] text-[#5E584F] hover:text-red-700 hover:border-red-300"
                >
                  <X className="w-3 h-3" />
                  Remove
                </button>
              </>
            )}
          </div>

          {!compact && (
            <input
              type="text"
              placeholder={placeholder}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              className="w-full px-2.5 py-1 text-[11px] text-[#444444] bg-[#FAF8F3] border border-[#E7E1D5] outline-none focus:border-[#17140F]"
            />
          )}
        </div>
      </div>

      {error && <p className="text-[11px] text-red-700">{error}</p>}

      {cropTarget && (
        <ImageCropperModal
          src={cropTarget.src}
          fileName={cropTarget.fileName}
          defaultAspect={defaultAspect}
          onCancel={closeCropper}
          onSkipCrop={
            cropTarget.originalFile
              ? () => {
                  const file = cropTarget.originalFile!;
                  closeCropper();
                  void uploadFile(file);
                }
              : undefined
          }
          onConfirm={(croppedFile) => {
            closeCropper();
            void uploadFile(croppedFile);
          }}
        />
      )}
    </div>
  );
}
