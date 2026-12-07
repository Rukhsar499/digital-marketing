"use client";

import { useEffect, useRef, useState } from "react";
import { createMuseum, type MuseumController } from "@/lib/museum";
import { LAST_INDEX, WORKS } from "@/lib/works";

const NAV_ITEMS = ["Museum", "Collection", "About", "Services", "Journal", "Contact"] as const;

export default function MuseumCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const routeRef = useRef<SVGPathElement>(null);
  const dotRef = useRef<SVGCircleElement>(null);
  const controllerRef = useRef<MuseumController | null>(null);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    const route = routeRef.current;
    const dot = dotRef.current;
    if (!canvas || !route || !dot) return;

    const routeLength = route.getTotalLength();

    const controller = createMuseum(canvas, {
      onIndex: setIndex,
      onProgress: (progress) => {
        const pt = route.getPointAtLength(progress * routeLength);
        dot.setAttribute("cx", String(pt.x));
        dot.setAttribute("cy", String(pt.y));
      },
    });
    controllerRef.current = controller;

    return () => {
      controller.dispose();
      controllerRef.current = null;
    };
  }, []);

  const goTo = (i: number) => controllerRef.current?.goTo(Math.min(LAST_INDEX, Math.max(0, i)));

  return (
    <main className="fixed inset-0 overflow-hidden bg-sand">
      <canvas ref={canvasRef} className="absolute inset-0 block h-full w-full" />

      <div className="absolute left-5 top-3.5 text-xl font-semibold">Maren Holt</div>

      <nav className="absolute right-6 top-2 flex gap-[18px] bg-cream px-3.5 py-2.5 text-sm">
        {NAV_ITEMS.map((item) => (
          <span
            key={item}
            className={item === "Museum" ? "border-b border-ink pb-0.5" : "pb-0.5"}
          >
            {item}
          </span>
        ))}
      </nav>

      <aside className="absolute right-6 top-16 w-[248px] bg-cream p-3">
        <svg viewBox="0 0 200 60" className="block w-full" aria-hidden="true">
          <path
            ref={routeRef}
            d="M10 30 C 40 5, 70 55, 100 30 S 160 5, 190 30"
            fill="none"
            stroke="#1d1812"
            strokeWidth={1.2}
          />
          <circle ref={dotRef} r={4} fill="#1d1812" />
        </svg>
        <div className="mt-2.5 flex justify-between text-sm">
          <button
            type="button"
            onClick={() => goTo(index - 1)}
            className="cursor-pointer bg-transparent p-0 hover:underline"
          >
            Previous
          </button>
          <button
            type="button"
            onClick={() => goTo(index + 1)}
            className="cursor-pointer bg-transparent p-0 hover:underline"
          >
            Next
          </button>
        </div>
      </aside>

      <section className="absolute bottom-5 left-5 w-[430px] max-w-[calc(100%-2.5rem)] bg-cream p-6">
        <h1 className="mb-3 text-5xl font-medium leading-[1.05] tracking-tight">
          Maren Holt,
          <br />
          object designer
        </h1>
        <p className="mb-[18px] text-base">
          Twelve objects in three sunlit halls. Scroll to walk in and open any of them.
        </p>
        <button
          type="button"
          onClick={() => goTo(1)}
          className="bg-ink px-5 py-3.5 text-sm text-white transition-opacity hover:opacity-85"
        >
          Enter the museum
        </button>
      </section>

      <div className="absolute bottom-6 right-6 bg-cream px-3.5 py-2.5 text-sm" aria-live="polite">
        {WORKS[index]}
      </div>

      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-cream px-2.5 py-1.5 text-[13px] opacity-90">
        Scroll to walk through the museum
      </div>
    </main>
  );
}
