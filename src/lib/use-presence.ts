import { useEffect, useState } from "react";

/**
 * Keeps an overlay mounted for `exitMs` after it closes, so it can play an exit animation.
 * `value` is what the overlay shows (it keeps the last value during the exit); `closing` is true during the exit.
 * Exits are shorter than entrances (see lib/motion.ts).
 */
export function usePresence<T>(value: T, exitMs = 220): { value: T | null; closing: boolean } {
  const open = Boolean(value);
  const [held, setHeld] = useState<T | null>(open ? value : null);
  // Derived state: follow the live value while open.
  if (open && held !== value) setHeld(value);
  useEffect(() => {
    if (open) return;
    const t = setTimeout(() => setHeld(null), exitMs);
    return () => clearTimeout(t);
  }, [open, exitMs]);
  return { value: open ? value : held, closing: !open && held !== null };
}
