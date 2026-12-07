"use client";
import { useEffect, type RefObject } from "react";

/* Shared helper for the "one scroll = one step" sections (Team, Portfolio).
   While the visitor is inside a section's pinned range it switches on mandatory scroll snapping for the page,
   and switches it off again when they leave, so the rest of the site scrolls normally.
   Several sections can use it at the same time without switching each other off.

   The section must contain invisible snap elements (scroll-snap-align: start): one just above the section
   (top: -50vh), one for every step, and one at the very end (top: rangeVh).                                   */
const active = new Set<string>();
const apply = () => {
  document.documentElement.style.scrollSnapType = active.size ? "y mandatory" : "";
};

export function useSnapZone(ref: RefObject<HTMLElement | null>, rangeVh: number, id: string) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let on = false;
    const update = () => {
      const y = window.scrollY;
      const vh = window.innerHeight;
      const top = el.getBoundingClientRect().top + y;
      const endY = top + (rangeVh / 100) * vh;
      let next = on;
      if (!on && y > top - 0.25 * vh && y < endY - 0.55 * vh) next = true; // reached the section (from above or below)
      else if (on && (y < top - 0.3 * vh || y >= endY - 2)) next = false; // left the section
      if (next !== on) {
        on = next;
        if (on) active.add(id);
        else active.delete(id);
        apply();
      }
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      active.delete(id);
      apply();
    };
  }, [ref, rangeVh, id]);
}
