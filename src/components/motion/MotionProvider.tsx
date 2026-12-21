"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MOTION, staggerFor } from "@/lib/motion";

gsap.registerPlugin(ScrollTrigger);
// Finish animations in real time even on slow devices, so content never stays half-hidden.
gsap.ticker.lagSmoothing(0);

/**
 * Scroll motion for the whole storefront, driven by data attributes:
 *   data-reveal          fade + rise when scrolled into view
 *   data-stagger         children of this element arrive one after another
 *   data-parallax-card   the <img> inside drifts slowly while the card scrolls past
 *
 * Content is visible by default. Nothing runs for visitors who prefer reduced
 * motion, and only transform/opacity are animated.
 */
export function MotionProvider() {
  const pathname = usePathname();

  // Header gets a soft shadow once the page has scrolled (state feedback).
  useEffect(() => {
    const header = document.querySelector("header");
    if (!header) return;
    const update = () => {
      header.style.boxShadow = window.scrollY > 8 ? "0 6px 24px rgba(0,0,0,0.06)" : "none";
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      let ctx: gsap.Context | undefined;

      // Wait one frame so the new route's DOM is in place.
      const raf = requestAnimationFrame(() => {
        ctx = gsap.context(() => {
          // This runs after the page is interactive, so anything already on screen is left alone
          // (no hide-then-reveal flash); only content further down animates in as it is reached.
          const belowFold = (el: HTMLElement) => el.getBoundingClientRect().top > window.innerHeight * 0.92;

          gsap.utils.toArray<HTMLElement>("[data-reveal]").filter(belowFold).forEach((el) => {
            gsap.from(el, {
              y: MOTION.travel,
              opacity: 0,
              duration: MOTION.dur.enter,
              ease: MOTION.easeOut,
              scrollTrigger: { trigger: el, start: "top 90%", once: true },
            });
          });

          // Section titles: the text rises out of its mask, same move as the hero headline.
          gsap.utils.toArray<HTMLElement>("[data-mask]").filter(belowFold).forEach((el) => {
            const inner = el.querySelector("[data-mask-inner]");
            if (!inner) return;
            gsap.from(inner, {
              yPercent: 110,
              duration: MOTION.dur.hero,
              ease: MOTION.easeOut,
              scrollTrigger: { trigger: el, start: "top 90%", once: true },
            });
          });

          gsap.utils.toArray<HTMLElement>("[data-stagger]").filter(belowFold).forEach((el) => {
            const kids = Array.from(el.children) as HTMLElement[];
            if (!kids.length) return;
            gsap.from(kids, {
              y: MOTION.travel,
              opacity: 0,
              duration: MOTION.dur.enter,
              ease: MOTION.easeOut,
              // dense grids get a tighter rhythm; the whole group never exceeds ~0.6s of stagger
              stagger: staggerFor(kids.length, kids.length > 6 ? MOTION.stagger.grid : MOTION.stagger.list),
              scrollTrigger: { trigger: el, start: "top 88%", once: true },
            });
          });

          gsap.utils.toArray<HTMLElement>("[data-parallax-card]").forEach((card) => {
            const img = card.querySelector("img");
            if (!img) return;
            gsap.fromTo(
              img,
              { yPercent: -6, scale: 1.12 },
              {
                yPercent: 6,
                scale: 1.12,
                ease: "none",
                scrollTrigger: { trigger: card, start: "top bottom", end: "bottom top", scrub: 0.6 },
              }
            );
          });
        });
        ScrollTrigger.refresh();
      });

      return () => {
        cancelAnimationFrame(raf);
        ctx?.revert();
      };
    });

    return () => mm.revert();
  }, [pathname]);

  return null;
}
