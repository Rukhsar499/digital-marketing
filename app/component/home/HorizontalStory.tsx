"use client";
import { useEffect, useRef, useState } from "react";
import { animate, motion, transform, useInView, useScroll, useTransform } from "framer-motion";
import { BrandPill } from "./ScrollHero";

const MONO = "font-[family-name:var(--font-mono)] uppercase tracking-wide";
const STATS = [
  { n: 120, tag: "+", label: "Campaigns launched", note: "From D2C startups to enterprise brands." },
  { n: 14, tag: "Awards", label: "Growth awards", note: "Performance, creative and social wins." },
  { n: 9, tag: "Years", label: "Of craft", note: "One agency, zero templates." },
  { n: 97, tag: "%", label: "Clients who renew", note: "Most of our work is repeat work." },
];

function Count({ to }: { to: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { amount: 0.8, once: true });
  useEffect(() => {
    if (!seen) return;
    const c = animate(0, to, { duration: 1.6, ease: "easeOut", onUpdate: (v) => { if (ref.current) ref.current.textContent = String(Math.round(v)); } });
    return () => c.stop();
  }, [seen, to]);
  return <span ref={ref}>0</span>;
}

function Card({ s }: { s: (typeof STATS)[number] }) {
  return (
    <div className="flex h-[min(62vh,460px)] w-[72vw] shrink-0 flex-col justify-between rounded-xl border border-white/10 bg-gradient-to-b from-white/[0.06] to-white/[0.01] p-7 backdrop-blur-md md:w-[calc((min(1320px,100vw-48px)-24px)/4)]">
      <span className="size-2 rounded-full bg-violet-500 shadow-[0_0_12px_#8b5cf6]" />
      <div className="flex items-start gap-2 text-[clamp(72px,8vw,136px)] font-light leading-none tracking-tight text-white">
        <Count to={s.n} />
        <sup className={`${MONO} mt-[0.5em] text-[11px] font-normal text-white/60`}>{s.tag}</sup>
      </div>
      <div>
        <p className={`${MONO} text-[13px] font-bold text-white`}>{s.label}</p>
        <p className="mt-2 text-sm text-white/50">{s.note}</p>
      </div>
    </div>
  );
}

export default function HorizontalStory() {
  const ref = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const [vw, setVw] = useState(1440);
  const [dist, setDist] = useState(0); // how far the track must travel
  useEffect(() => {
    const f = () => { setVw(innerWidth); if (track.current) setDist(track.current.offsetWidth - innerWidth); };
    f();
    const t = setTimeout(f, 300);
    addEventListener("resize", f);
    return () => { removeEventListener("resize", f); clearTimeout(t); };
  }, []);
  const pillW = vw < 768 ? vw * 0.64 : Math.min(vw * 0.24, 460);

  /* 0–8% pill settles · 8–92% horizontal travel · 92–100% cards rest */
  const x = useTransform(p, (v) => transform(v, [0.08, 0.92], [0, -dist]));
  const textX = useTransform(p, (v) => transform(v, [0.08, 0.92], [0, -vw * 0.5])); // text travels faster than the track
  const pillOp = useTransform(p, [0, 0.08], [0, 1]);
  const pillScale = useTransform(p, [0, 0.08], [0.85, 1]);

  return (
    <section ref={ref} className="relative h-[620vh] bg-[#07050d]">
      <div className="sticky top-0 h-screen overflow-hidden">
        <motion.div ref={track} style={{ x }} className="flex h-full w-max items-center">
          {/* A: brand pill, centered, with glow underneath */}
          <div className="relative flex h-full w-screen shrink-0 items-center justify-center">
            <div className="absolute left-1/2 top-[58%] h-56 w-[30vw] -translate-x-1/2 rounded-full bg-violet-600/40 blur-[90px]" />
            <motion.div style={{ opacity: pillOp, scale: pillScale }} className="relative">
              <BrandPill w={pillW} h={pillW * 0.6} />
            </motion.div>
          </div>

          {/* B: statement text */}
          <div className="relative h-full w-[170vw] shrink-0">
            <motion.p
              data-cursor-word
              style={{ x: textX }}
              className="absolute left-0 top-1/2 -translate-y-1/2 select-none whitespace-nowrap text-[13vw] font-medium leading-none tracking-[-0.03em] text-zinc-200"
            >
              BUILT TO BE UNSKIPPABLE.
            </motion.p>
          </div>

          {/* C: stat cards (glass, sit above the text tail) */}
          <div className="relative z-10 flex shrink-0 gap-2 pr-[max(24px,calc((100vw-1320px)/2))]">
            {STATS.map((s) => <Card key={s.label} s={s} />)}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
