/**
 * Motion language for the storefront: one easing family, one timing scale, one stagger rhythm.
 * Every animation in the site reads from here so it all feels like it came from one hand.
 *
 * Personality: "Corporate/Premium" (calm, sharp, no bounce). Entrances decelerate into place,
 * exits are faster than entrances, and nothing travels more than ~24px.
 *
 * Hierarchy: Hero = the hero headline reveal. Support = section reveals, card staggers,
 * overlays. Texture = the slow zoom on hero photos.
 */
export const MOTION = {
  easeOut: "expo.out", // entrances and landings  ~ cubic-bezier(0.16, 1, 0.3, 1)
  easeIn: "power3.in", // exits                   ~ cubic-bezier(0.32, 0, 0.67, 0)
  dur: { micro: 0.2, ui: 0.35, enter: 0.6, hero: 0.8 },
  travel: 24, // px, max distance for a rise-in
  stagger: { list: 0.06, grid: 0.04, maxTotal: 0.6 },
} as const;

/** Stagger that never makes a group take longer than `maxTotal` seconds. */
export function staggerFor(count: number, base: number = MOTION.stagger.list): number {
  return count > 0 ? Math.min(base, MOTION.stagger.maxTotal / count) : 0;
}
