type AddressLike = {
  fullName?: string | null;
  phone?: string | null;
  addressLine1?: string | null;
  addressLine2?: string | null;
  city?: string | null;
  state?: string | null;
  postalCode?: string | null;
};

const norm = (v?: string | null) => (v ?? "").toLowerCase().replace(/\s+/g, " ").trim();

/** Same delivery address typed twice (any spacing or capitalisation) gives the same key. */
export function addressKey(a: AddressLike): string {
  return [a.fullName, a.phone, a.addressLine1, a.addressLine2, a.city, a.state, a.postalCode]
    .map(norm)
    .join("|");
}

/** Keeps the first of each identical address (lists are newest/default first), hiding old duplicates. */
export function dedupeAddresses<T extends AddressLike>(list: T[]): T[] {
  const seen = new Set<string>();
  return list.filter((a) => {
    const key = addressKey(a);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
