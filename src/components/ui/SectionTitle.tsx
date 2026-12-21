/**
 * Section heading whose text rises out of a mask when scrolled to (same move as the hero headline).
 * The text is plain, visible HTML; MotionProvider animates [data-mask-inner] only when motion is allowed.
 */
export function SectionTitle({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <h2 className={`section-title ${className}`} data-mask>
      <span className="block overflow-hidden pb-[0.12em] -mb-[0.12em]">
        <span data-mask-inner className="inline-block">
          {children}
        </span>
      </span>
    </h2>
  );
}
