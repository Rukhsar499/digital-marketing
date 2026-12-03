"use client";
import { useEffect, useMemo, useRef } from "react";
import { easeOut, motion, motionValue, transform, useScroll, useTransform, MotionValue } from "framer-motion";

const MONO = "font-[family-name:var(--font-mono)] uppercase tracking-wide";
const svg = (d: React.ReactNode) => (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">{d}</svg>
);
const ICONS = {
  rocket: svg(<><path d="M4.5 16.5c-1.5 1.3-2 5-2 5s3.7-.5 5-2c.7-.8.7-2.1-.1-2.9a2.2 2.2 0 0 0-2.9-.1z" /><path d="M12 15l-3-3a22 22 0 0 1 2-4A12.9 12.9 0 0 1 22 2c0 2.7-.8 7.5-6 11a22 22 0 0 1-4 2z" /><path d="M9 12H4s.5-3 2-4c1.6-1.1 5 0 5 0" /><path d="M12 15v5s3-.5 4-2c1.1-1.6 0-5 0-5" /></>),
  clock: svg(<><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>),
  bars: svg(<><path d="M3 21h18" /><rect x="5" y="12" width="3" height="7" /><rect x="10.5" y="8" width="3" height="11" /><rect x="16" y="4" width="3" height="15" /></>),
  target: svg(<><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1" /></>),
  bolt: svg(<path d="M13 2 4 14h7l-1 8 9-12h-7z" />),
};

/* rot / jx / jy = how messy each card sits in the gathered stack · z = stack order */
const CARDS = [
  { icon: ICONS.rocket, title: "+230% organic traffic", text: "Scale your reach with SEO-led content and automated indexing.", tint: true, z: 4, rot: -7, jx: -18, jy: -12, cls: "order-1 md:order-none" },
  { icon: ICONS.clock, title: "5x faster campaign launch", text: "Go from brief to live ads in days, not weeks, with ready-made creative workflows.", tint: false, z: 5, rot: 4, jx: 10, jy: 8, tall: true, cls: "order-3 col-span-2 md:order-none md:col-span-1 md:row-span-2" },
  { icon: ICONS.bars, title: "3.8x average ROAS", text: "Lift return on ad spend with always-on testing and smart budget shifts.", tint: true, z: 3, rot: 8, jx: 16, jy: -8, cls: "order-2 md:order-none" },
  { icon: ICONS.target, title: "Top 3 rankings", text: "Outrank competitors on high-value keywords with real-time SERP tracking.", tint: false, z: 2, rot: 6, jx: -12, jy: 14, cls: "order-4 md:order-none" },
  { icon: ICONS.bolt, title: "42% lower cost per lead", text: "Cut acquisition costs with sharper audiences and landing pages that convert.", tint: false, z: 1, rot: -5, jx: 14, jy: 12, cls: "order-5 md:order-none" },
];

type Off = { dx: MotionValue<number>; dy: MotionValue<number> };

function Card({ c, i, p, o, setRef }: { c: (typeof CARDS)[number]; i: number; p: MotionValue<number>; o: Off; setRef: (el: HTMLDivElement | null) => void }) {
  const a = 0.08 + i * 0.02, b = 0.66 + i * 0.02; // each card starts/ends slightly later
  const x = useTransform([p, o.dx], ([v, dx]: number[]) => transform(v, [a, b], [dx + c.jx, 0], { ease: easeOut }));
  const y = useTransform([p, o.dy], ([v, dy]: number[]) => transform(v, [a, b], [dy + c.jy, 0], { ease: easeOut }));
  const rotate = useTransform(p, (v) => transform(v, [a, b], [c.rot, 0], { ease: easeOut }));
  const scale = useTransform(p, (v) => transform(v, [a, b], [0.86, 1], { ease: easeOut }));
  return (
    <motion.div
      ref={setRef}
      style={{ x, y, rotate, scale, zIndex: c.z }}
      className={`relative flex flex-col overflow-hidden rounded-[22px] border p-4 backdrop-blur-sm will-change-transform md:rounded-[28px] md:p-8 ${c.tint ? "border-violet-400/20 bg-gradient-to-br from-violet-500/25 via-violet-900/20 to-violet-950/10" : "border-white/10 bg-white/[0.04]"} ${c.cls}`}
    >
      <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#0d0716] text-violet-300 shadow-[0_14px_30px_-6px_rgba(124,58,237,.6)] md:size-[62px]">{c.icon}</span>
      <div className={c.tall ? "mt-5 md:mt-6" : "mt-auto"}>
        <h3 className="text-[clamp(15px,1.55vw,22px)] font-normal tracking-[-0.01em] text-white">{c.title}</h3>
        <p className="mt-2 hidden text-[clamp(13px,1.05vw,15px)] leading-snug text-white/45 md:block">{c.text}</p>
      </div>
      {c.tall && (
        <div className="relative mt-5 hidden min-h-0 flex-1 overflow-hidden rounded-2xl bg-gradient-to-br from-violet-600 via-purple-600 to-fuchsia-500 md:block">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/hero-figure.svg" alt="" className="absolute inset-0 h-full w-full object-contain object-bottom p-3" />
        </div>
      )}
    </motion.div>
  );
}

export default function Impact() {
  const ref = useRef<HTMLElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const els = useRef<(HTMLDivElement | null)[]>([]);
  const offs = useMemo<Off[]>(() => CARDS.map(() => ({ dx: motionValue(0), dy: motionValue(0) })), []);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const headOp = useTransform(p, [0, 0.1], [0, 1]);
  const headY = useTransform(p, [0, 0.1], [30, 0]);

  /* distance from each card's final cell to the grid center = where the stack gathers (works at every breakpoint) */
  useEffect(() => {
    const measure = () => {
      const g = grid.current;
      if (!g) return;
      CARDS.forEach((_, i) => {
        const el = els.current[i];
        if (!el) return;
        offs[i].dx.set(g.offsetWidth / 2 - (el.offsetLeft + el.offsetWidth / 2));
        offs[i].dy.set(g.offsetHeight / 2 - (el.offsetTop + el.offsetHeight / 2));
      });
    };
    measure();
    const t = setTimeout(measure, 300);
    addEventListener("resize", measure);
    return () => { clearTimeout(t); removeEventListener("resize", measure); };
  }, [offs]);

  return (
    <section ref={ref} className="relative h-[320vh] bg-[#07050d]">
      <div className="sticky top-0 flex h-screen items-center overflow-hidden">
        <div className="pointer-events-none absolute left-1/2 top-[60%] h-[50vh] w-[70vw] -translate-x-1/2 rounded-full bg-violet-700/20 blur-[120px]" />
        <div className="relative mx-auto w-full max-w-[1320px] px-6 pt-16">
          <motion.div style={{ opacity: headOp, y: headY }}>
            <span className={`${MONO} inline-block rounded-md bg-violet-500/15 px-4 py-2 text-[11px] text-violet-200`}>Proof of impact</span>
            <h2 className="mt-4 max-w-[16ch] text-[clamp(28px,3.6vw,54px)] font-light leading-[1.05] tracking-[-0.03em] text-zinc-100">Results that speak for themselves</h2>
            <p className="mt-3 text-[clamp(14px,1.2vw,17px)] text-white/50">Real growth from real brands working with Voltra.</p>
          </motion.div>
          <div ref={grid} className="relative mt-[clamp(20px,4vh,48px)] grid auto-rows-[clamp(110px,17vh,170px)] grid-cols-2 gap-2 md:auto-rows-[clamp(150px,25vh,250px)] md:grid-cols-3">
            {CARDS.map((c, i) => <Card key={c.title} c={c} i={i} p={p} o={offs[i]} setRef={(el) => { els.current[i] = el; }} />)}
          </div>
        </div>
      </div>
    </section>
  );
}
