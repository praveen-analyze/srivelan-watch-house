"use client";

import { Plus, Trash2 } from "lucide-react";
import { ImageUploader } from "@/components/admin/ImageUploader";

export interface ColorVariantDraft {
  id: string;
  colorName: string;
  colorHex: string;
  imageUrl: string;
  stock: string;
}

const COLOR_PRESETS: Array<{ name: string; hex: string }> = [
  { name: "Black", hex: "#111111" },
  { name: "Silver", hex: "#C0C0C0" },
  { name: "Gold", hex: "#D4AF37" },
  { name: "Rose Gold", hex: "#B76E79" },
  { name: "Blue", hex: "#1D4ED8" },
  { name: "White", hex: "#FFFFFF" },
  { name: "Brown", hex: "#6B4423" },
  { name: "Green", hex: "#15803D" },
  { name: "Red", hex: "#B91C1C" },
  { name: "Pink", hex: "#EC4899" },
];

export function createEmptyVariant(preset?: { name: string; hex: string }): ColorVariantDraft {
  const id =
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : `v-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  return {
    id,
    colorName: preset?.name ?? "",
    colorHex: preset?.hex ?? "#111111",
    imageUrl: "",
    stock: "",
  };
}

interface ColorVariantsEditorProps {
  variants: ColorVariantDraft[];
  onChange: (next: ColorVariantDraft[]) => void;
}

export function ColorVariantsEditor({ variants, onChange }: ColorVariantsEditorProps) {
  const update = (id: string, patch: Partial<ColorVariantDraft>) => {
    onChange(variants.map((v) => (v.id === id ? { ...v, ...patch } : v)));
  };

  const remove = (id: string) => {
    onChange(variants.filter((v) => v.id !== id));
  };

  const addPreset = (preset: { name: string; hex: string }) => {
    onChange([...variants, createEmptyVariant(preset)]);
  };

  return (
    <div className="p-4 bg-white border border-[#E6E6E6] space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#111111]">
            Same Watch — Different Colours (Optional)
          </p>
          <p className="text-[11px] text-[#666666] mt-0.5">
            Add multiple colour photos for this watch so shoppers can switch colours on one page.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onChange([...variants, createEmptyVariant()])}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#111111] text-[11px] font-medium uppercase tracking-wider hover:bg-[#111111] hover:text-white transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Colour
        </button>
      </div>

      {/* Quick preset chips */}
      <div className="flex flex-wrap gap-1.5">
        {COLOR_PRESETS.map((preset) => (
          <button
            key={preset.name}
            type="button"
            onClick={() => addPreset(preset)}
            className="inline-flex items-center gap-1.5 px-2 py-1 text-[10px] border border-[#E6E6E6] bg-[#FAFAFA] hover:border-[#111111] transition-colors"
          >
            <span
              className="w-2.5 h-2.5 rounded-full border border-black/20 shrink-0"
              style={{ backgroundColor: preset.hex }}
            />
            + {preset.name}
          </button>
        ))}
      </div>

      {variants.length > 0 && (
        <div className="space-y-3 pt-1">
          {variants.map((variant, idx) => (
            <div
              key={variant.id}
              className="p-3 bg-[#F7F7F7] border border-[#E6E6E6] space-y-2.5"
            >
              <div className="grid grid-cols-1 sm:grid-cols-[auto_1fr_110px_auto] gap-2.5 items-center">
                <label className="flex items-center gap-1.5 text-[10px] text-[#555555]">
                  <input
                    type="color"
                    value={variant.colorHex}
                    onChange={(e) => update(variant.id, { colorHex: e.target.value })}
                    title="Pick colour swatch"
                    className="w-8 h-8 border border-[#CCCCCC] bg-white cursor-pointer p-0.5"
                  />
                </label>

                <input
                  required
                  placeholder={`Colour name (e.g. Black, Rose Gold) *`}
                  value={variant.colorName}
                  onChange={(e) => update(variant.id, { colorName: e.target.value })}
                  className="px-3 py-2 text-xs bg-white border border-[#E6E6E6]"
                />

                <input
                  type="number"
                  min={0}
                  placeholder="Stock (opt.)"
                  value={variant.stock}
                  onChange={(e) => update(variant.id, { stock: e.target.value })}
                  className="px-3 py-2 text-xs bg-white border border-[#E6E6E6]"
                />

                <button
                  type="button"
                  onClick={() => remove(variant.id)}
                  aria-label={`Remove colour ${variant.colorName || idx + 1}`}
                  className="w-8 h-8 flex items-center justify-center text-red-700 border border-[#E6E6E6] bg-white hover:border-red-300"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <ImageUploader
                label={`Photo for ${variant.colorName || `Colour ${idx + 1}`}`}
                value={variant.imageUrl}
                onChange={(url) => update(variant.id, { imageUrl: url })}
                compact
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
