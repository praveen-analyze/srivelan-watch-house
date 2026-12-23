"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, SlidersHorizontal } from "lucide-react";

export interface TechnicalSpecsDraft {
  movement: string;
  caliber: string;
  powerReserve: string;
  caseMaterial: string;
  caseDiameter: string;
  caseThickness: string;
  dialColor: string;
  strapMaterial: string;
  strapColor: string;
  claspType: string;
  glassType: string;
  waterResistance: string;
  warranty: string;
}

export const DEFAULT_TECH_SPECS: TechnicalSpecsDraft = {
  movement: "Quartz",
  caliber: "",
  powerReserve: "",
  caseMaterial: "Alloy",
  caseDiameter: "40 mm",
  caseThickness: "",
  dialColor: "Black",
  strapMaterial: "Synthetic Leather",
  strapColor: "",
  claspType: "",
  glassType: "Mineral Glass",
  waterResistance: "Splash resistant",
  warranty: "Store warranty",
};

interface TechnicalSpecsFieldsProps {
  values: TechnicalSpecsDraft;
  onChange: (patch: Partial<TechnicalSpecsDraft>) => void;
  defaultOpen?: boolean;
}

const FIELDS: Array<{
  key: keyof TechnicalSpecsDraft;
  label: string;
  placeholder: string;
  suggestions?: string[];
}> = [
  {
    key: "movement",
    label: "Movement",
    placeholder: "e.g. Quartz, Automatic, Digital",
    suggestions: ["Quartz", "Automatic", "Digital", "Analog-Digital", "Manual Winding"],
  },
  {
    key: "caliber",
    label: "Caliber",
    placeholder: "e.g. Manufacturer Caliber / Miyota 2035",
  },
  {
    key: "powerReserve",
    label: "Power Reserve",
    placeholder: "e.g. Standard, 2 Years Battery, 40 Hours",
  },
  {
    key: "caseMaterial",
    label: "Case Material",
    placeholder: "e.g. Alloy, Stainless Steel, Resin",
    suggestions: ["Alloy", "Stainless Steel", "Resin", "Brass", "Plastic"],
  },
  {
    key: "caseDiameter",
    label: "Case Diameter",
    placeholder: "e.g. 40 mm",
  },
  {
    key: "caseThickness",
    label: "Case Thickness",
    placeholder: "e.g. 9.5 mm",
  },
  {
    key: "dialColor",
    label: "Dial Colour",
    placeholder: "e.g. Black, Blue, White, Gold",
  },
  {
    key: "strapMaterial",
    label: "Strap Material",
    placeholder: "e.g. Synthetic Leather, Stainless Steel, Silicone",
    suggestions: ["Synthetic Leather", "Genuine Leather", "Stainless Steel", "Silicone", "Nylon", "Mesh"],
  },
  {
    key: "strapColor",
    label: "Strap Colour",
    placeholder: "e.g. Black, Brown, Silver",
  },
  {
    key: "claspType",
    label: "Clasp Type",
    placeholder: "e.g. Pin Buckle, Folding Clasp, Magnetic",
  },
  {
    key: "glassType",
    label: "Crystal / Glass Type",
    placeholder: "e.g. Mineral Glass, Hardlex, Acrylic",
    suggestions: ["Mineral Glass", "Acrylic", "Hardlex", "Sapphire"],
  },
  {
    key: "waterResistance",
    label: "Water Resistance",
    placeholder: "e.g. Splash resistant, 30 m, 50 m",
    suggestions: ["Splash resistant", "30 m (3 ATM)", "50 m (5 ATM)", "100 m (10 ATM)", "Not water resistant"],
  },
  {
    key: "warranty",
    label: "Warranty",
    placeholder: "e.g. Store warranty, 6 Months, 1 Year",
    suggestions: ["Store warranty", "6 Months Store Warranty", "1 Year Store Warranty", "No warranty"],
  },
];

export function TechnicalSpecsFields({
  values,
  onChange,
  defaultOpen = true,
}: TechnicalSpecsFieldsProps) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="bg-white border border-[#E7E1D5]">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between gap-2 px-4 py-3 text-left hover:bg-[#FAF8F3] transition-colors"
      >
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-[#D9361A] shrink-0" />
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#17140F]">
              Technical Specifications
            </p>
            <p className="text-[11px] text-[#5E584F]">
              Shown in the Technical Specifications table on the watch product page
            </p>
          </div>
        </div>
        {open ? (
          <ChevronUp className="w-4 h-4 text-[#5E584F] shrink-0" />
        ) : (
          <ChevronDown className="w-4 h-4 text-[#5E584F] shrink-0" />
        )}
      </button>

      {open && (
        <div className="px-4 pb-4 pt-2 border-t border-[#EEE9DF] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {FIELDS.map((field) => {
            const listId = field.suggestions ? `spec-list-${field.key}` : undefined;
            return (
              <div key={field.key} className="space-y-1">
                <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#4F4A42]">
                  {field.label}
                </label>
                <input
                  type="text"
                  list={listId}
                  value={values[field.key]}
                  placeholder={field.placeholder}
                  onChange={(e) => onChange({ [field.key]: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-[#FAF8F3] border border-[#E7E1D5] outline-none focus:border-[#17140F]"
                />
                {listId && field.suggestions && (
                  <datalist id={listId}>
                    {field.suggestions.map((opt) => (
                      <option key={opt} value={opt} />
                    ))}
                  </datalist>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
