"use client";
import { useEffect, useRef } from "react";
import { pointer } from "../../lib/pointer";

/* Glowing dot + trailing ring. Ring grows over links/buttons and over [data-cursor-word] text. Mount once in page.tsx. */
export default function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const ringIn = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const fine = matchMedia("(pointer: fine)").matches;
    const d = { x: -999, y: -999 }, r = { x: -999, y: -999 };
    let mode = "", id = 0, first = true;
    const onMove = (e: PointerEvent) => {
      pointer.x = e.clientX; pointer.y = e.clientY;
      if (!fine) return;
      if (first) { d.x = r.x = pointer.x; d.y = r.y = pointer.y; first = false; }
      const hot = (e.target as HTMLElement).closest?.("a,button,[data-cursor-hot]");
      let inWord = false;
      document.querySelectorAll<HTMLElement>("[data-cursor-word]").forEach((el) => {
        const b = el.getBoundingClientRect();
        if (pointer.x > b.left && pointer.x < b.right && pointer.y > b.top && pointer.y < b.bottom && +getComputedStyle(el).opacity > 0.3) inWord = true;
      });
      const next = hot ? "link" : inWord ? "word" : "";
      if (next !== mode && ringIn.current) { mode = next; ringIn.current.dataset.mode = next; }
    };
    const loop = () => {
      d.x += (pointer.x - d.x) * 0.4; d.y += (pointer.y - d.y) * 0.4; // dot: snappy
      r.x += (pointer.x - r.x) * 0.14; r.y += (pointer.y - r.y) * 0.14; // ring: trails
      if (dot.current) dot.current.style.transform = `translate3d(${d.x}px,${d.y}px,0)`;
      if (ring.current) ring.current.style.transform = `translate3d(${r.x}px,${r.y}px,0)`;
      id = requestAnimationFrame(loop);
    };
    addEventListener("pointermove", onMove);
    if (fine) id = requestAnimationFrame(loop);
    return () => { removeEventListener("pointermove", onMove); cancelAnimationFrame(id); };
  }, []);
  return (
    <>
      <div ref={ring} className="pointer-events-none fixed left-0 top-0 z-[59] hidden [@media(pointer:fine)]:block">
        <div ref={ringIn} className="-ml-5 -mt-5 size-10 rounded-full border border-violet-300/60 transition-[transform,background-color,border-color] duration-300 ease-out data-[mode=link]:scale-[1.8] data-[mode=link]:bg-violet-500/25 data-[mode=word]:scale-[2.8] data-[mode=word]:border-white/25 data-[mode=word]:bg-white/5" />
      </div>
      <div ref={dot} className="pointer-events-none fixed left-0 top-0 z-[60] hidden [@media(pointer:fine)]:block">
        <div className="-ml-[3px] -mt-[3px] size-1.5 rounded-full bg-white shadow-[0_0_14px_3px_#a855f7]" />
      </div>
    </>
  );
}
