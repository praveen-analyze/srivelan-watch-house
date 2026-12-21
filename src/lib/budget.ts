/** Price range for this budget watch store, and the budget filter buckets. */
export const PRICE_MIN = 50;
export const PRICE_MAX = 500;

export const BUDGET_TIERS = [
  { value: "under-100", label: "Under ₹100", max: 100 },
  { value: "under-200", label: "Under ₹200", max: 200 },
  { value: "under-300", label: "Under ₹300", max: 300 },
  { value: "under-500", label: "Under ₹500", max: 500 },
] as const;

export function budgetMax(value?: string | null): number | undefined {
  return BUDGET_TIERS.find((t) => t.value === value)?.max;
}

export function budgetLabel(value?: string | null): string | undefined {
  return BUDGET_TIERS.find((t) => t.value === value)?.label;
}
