"use client";
import { useEffect, type RefObject } from "react";

/* Makes a pinned section move in steps: ONE scroll gesture = ONE step, forwards and backwards.
   Used by Team (one member per step) and Portfolio (one page per step).

   How it works
   - The section is tall and its content is sticky. Step k sits at scroll position  top + k * spVh  (k = 0 … count-1)
     and the very end of the section (where the next section has fully slid over) sits at  top + rangeVh.
   - When the visitor reaches the section the page glides to step 0. From then on every scroll gesture
     (mouse wheel, trackpad, finger swipe, arrow / page keys) glides the page to the next or previous step.
     Extra scrolling from the same gesture is ignored, so a step can never be skipped.
   - On the last step, one more scroll glides to the end of the section and the page then scrolls normally.
     On step 0, scrolling up simply continues to the section above.
   - The page position itself is moved, so everything that reads the scroll position (framer-motion useScroll,
     the next section sliding over, etc.) keeps working. It is also captured before smooth-scroll libraries. */

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const EPS = 3;

export function useStepScroll(ref: RefObject<HTMLElement | null>, count: number, spVh: number, rangeVh: number) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    let engaged = false;
    let tweening = false;
    let raf = 0;
    let lastEvt = 0;
    let lastAbs = 0;
    let lastStepAt = 0;
    let lastY = window.scrollY;
    let touchY = 0;
    let touchAcc = 0;
    let touchDone = false;

    /* the scroll position of every stop: steps 0 … count-1, then the end of the section */
    const points = () => {
      const vh = window.innerHeight;
      const top = el.getBoundingClientRect().top + window.scrollY;
      const list: number[] = [];
      for (let k = 0; k < count; k++) list.push(top + ((k * spVh) / 100) * vh);
      list.push(top + (rangeVh / 100) * vh);
      return list;
    };
    const nearest = (list: number[], y: number) => {
      let best = 0;
      for (let k = 1; k < list.length; k++) if (Math.abs(list[k] - y) < Math.abs(list[best] - y)) best = k;
      return best;
    };
    const block = (e: Event) => {
      if (e.cancelable) e.preventDefault();
      e.stopPropagation();
    };
    const jump = (y: number) => window.scrollTo({ top: y, behavior: "instant" as ScrollBehavior });

    const glideTo = (y1: number) => {
      cancelAnimationFrame(raf);
      tweening = true;
      lastStepAt = performance.now();
      const y0 = window.scrollY;
      const t0 = performance.now();
      const dur = Math.min(1100, 550 + (Math.abs(y1 - y0) / window.innerHeight) * 500);
      const tick = (now: number) => {
        const k = Math.min(1, (now - t0) / dur);
        jump(y0 + (y1 - y0) * ease(k));
        if (k < 1) {
          raf = requestAnimationFrame(tick);
        } else {
          tweening = false;
          lastY = window.scrollY;
          const list = points();
          if (Math.abs(window.scrollY - list[list.length - 1]) <= EPS + 1) engaged = false; // reached the end: scroll normally
        }
      };
      raf = requestAnimationFrame(tick);
    };

    /* move one step; returns false when the gesture should leave the section instead */
    const stepBy = (dir: 1 | -1) => {
      const list = points();
      const next = nearest(list, window.scrollY) + dir;
      if (next < 0 || next > list.length - 1) {
        engaged = false;
        return false;
      }
      glideTo(list[next]);
      return true;
    };

    /* the visitor has just reached the section: glide to the first step (from above) or the last step (from below) */
    const engage = (dir: 1 | -1) => {
      const list = points();
      const vh = window.innerHeight;
      const y = window.scrollY;
      engaged = true;
      if (dir > 0 && y <= list[0] + 0.6 * vh) glideTo(list[0]);
      else if (dir < 0 && y >= list[list.length - 1] - 0.6 * vh) glideTo(list[count - 1]);
      else glideTo(list[nearest(list, y)]);
    };
    const insideFromAbove = (y: number, list: number[]) => y >= list[0] - EPS && y < list[list.length - 1] - EPS;
    const insideFromBelow = (y: number, list: number[]) => y <= list[list.length - 1] + EPS && y > list[0] + EPS;

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey) return;
      const raw = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaMode === 2 ? e.deltaY * window.innerHeight : e.deltaY;
      if (Math.abs(raw) < 1) return;
      const dir: 1 | -1 = raw > 0 ? 1 : -1;
      const now = performance.now();
      const y = window.scrollY;

      if (!engaged) {
        const list = points();
        if ((dir > 0 && insideFromAbove(y, list)) || (dir < 0 && insideFromBelow(y, list))) {
          block(e);
          lastEvt = now;
          lastAbs = Math.abs(raw);
          engage(dir);
        }
        return;
      }

      const fresh = now - lastEvt > 120 || Math.abs(raw) > lastAbs * 1.3 || now - lastStepAt > 900; // a new swipe, not the tail of the last one
      lastEvt = now;
      lastAbs = Math.abs(raw);
      if (tweening || !fresh) {
        block(e);
        return;
      }
      if (stepBy(dir)) block(e); // otherwise the gesture leaves the section and the page scrolls on
    };

    const onScroll = () => {
      const y = window.scrollY;
      const prev = lastY;
      lastY = y;
      if (tweening) return;
      const list = points();
      const vh = window.innerHeight;
      if (engaged) {
        const near = list[nearest(list, y)];
        if (Math.abs(y - near) > 0.45 * vh) engaged = false; // the visitor jumped away on purpose (link, scrollbar)
        else if (Math.abs(y - near) > EPS) jump(near); // leftover momentum: sit exactly on the step
        return;
      }
      // reached the section by touch momentum, scrollbar or keyboard
      if (prev < list[0] && y >= list[0] && y - list[0] < 0.6 * vh) engage(1);
      else if (prev > list[list.length - 1] && y <= list[list.length - 1] && list[list.length - 1] - y < 0.6 * vh) engage(-1);
    };

    const onTouchStart = (e: TouchEvent) => {
      touchY = e.touches[0].clientY;
      touchAcc = 0;
      touchDone = false;
    };
    const onTouchMove = (e: TouchEvent) => {
      const y = e.touches[0].clientY;
      const dy = touchY - y; // positive = swiping up = next step
      touchY = y;
      if (!engaged) return;
      block(e);
      if (tweening || touchDone) return;
      touchAcc += dy;
      if (Math.abs(touchAcc) < 36) return;
      touchDone = true; // one step per swipe
      stepBy(touchAcc > 0 ? 1 : -1);
    };

    const onKey = (e: KeyboardEvent) => {
      if (!engaged) return;
      const down = e.key === "ArrowDown" || e.key === "PageDown" || (e.key === " " && !e.shiftKey);
      const up = e.key === "ArrowUp" || e.key === "PageUp" || (e.key === " " && e.shiftKey);
      if (!down && !up) return;
      if (tweening) {
        block(e);
        return;
      }
      if (stepBy(down ? 1 : -1)) block(e);
    };

    window.addEventListener("wheel", onWheel, { passive: false, capture: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true, capture: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false, capture: true });
    window.addEventListener("keydown", onKey, { capture: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("wheel", onWheel, true);
      window.removeEventListener("touchstart", onTouchStart, true);
      window.removeEventListener("touchmove", onTouchMove, true);
      window.removeEventListener("keydown", onKey, true);
      window.removeEventListener("scroll", onScroll);
    };
  }, [ref, count, spVh, rangeVh]);
}
