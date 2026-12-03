"use client";
import { useRef, useState } from "react";
import { motion, MotionValue, useScroll, useTransform } from "framer-motion";

const MONO = "font-[family-name:var(--font-mono)] uppercase tracking-wide";

/* hover images: swap for real article covers in /public/images */
const ARTICLES = [
  { date: "Nov 12, 2026", tag: "SEO", title: "Why most SEO audits never get implemented", read: "6 min read", img: "/images/work-1.svg" },
  { date: "Oct 21, 2026", tag: "Paid media", title: "Building ad accounts you can actually scale", read: "8 min read", img: "/images/work-5.svg" },
  { date: "Sep 18, 2026", tag: "Creative", title: "The case for fewer, better ad concepts", read: "5 min read", img: "/images/work-6.svg" },
  { date: "Aug 6, 2026", tag: "Social", title: "Short-form video is the new landing page", read: "7 min read", img: "/images/work-3.svg" },
  { date: "Jul 14, 2026", tag: "Strategy", title: "Positioning before performance", read: "9 min read", img: "/images/work-7.svg" },
];

function Row({ a, i, p, hover, setHover }: { a: (typeof ARTICLES)[number]; i: number; p: MotionValue<number>; hover: number | null; setHover: (n: number | null) => void }) {
  const s = 0.18 + i * 0.12; // rows arrive one after another
  const op = useTransform(p, [s, s + 0.1], [0, 1]);
  const y = useTransform(p, [s, s + 0.1], [48, 0]);
  const pe = useTransform(op, (v) => (v < 0.6 ? "none" : "auto"));
  const on = hover === i, dim = hover !== null && !on;
  return (
    <motion.li
      style={{ opacity: op, y, pointerEvents: pe as unknown as "auto" }}
      onPointerEnter={() => setHover(i)}
      onPointerLeave={() => setHover(null)}
      className={`relative border-t transition-colors duration-300 last:border-b ${on ? "border-white/60" : "border-white/10"}`}
    >
      {/* hover image: fixed spot on the right of the title (does not follow the cursor) */}
      <div
        className={`pointer-events-none absolute right-[205px] top-1/2 z-10 hidden h-24 w-[150px] -translate-y-1/2 overflow-hidden rounded-lg border border-white/10 bg-gradient-to-br from-violet-900 to-fuchsia-800 shadow-[0_12px_36px_-8px_rgba(124,58,237,.6)] transition-all duration-300 ease-out [@media(hover:hover)]:md:block ${on ? "scale-100 rotate-[-3deg] opacity-100" : "scale-90 rotate-[-9deg] opacity-0"}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={a.img} alt="" className="h-full w-full object-cover" />
      </div>

      <div className={`grid gap-2 py-[clamp(12px,2.6vh,24px)] transition-all duration-300 md:grid-cols-[minmax(220px,300px)_1fr_auto] md:items-center md:gap-6 ${on ? "pl-4 md:pl-5" : "pl-0"}`}>
        <div className={`${MONO} flex items-center gap-4 text-[11px] transition-colors duration-300 ${on ? "text-white" : dim ? "text-white/20" : "text-white/45"}`}>
          <span>{a.date}</span>
          <span className={`size-1 rounded-full ${on ? "bg-violet-400" : "bg-violet-500/60"}`} />
          <span className={on ? "text-violet-400" : "text-violet-400/60"}>{a.tag}</span>
        </div>
        <a href="#" className={`text-[clamp(17px,1.7vw,24px)] font-normal uppercase leading-[1.1] tracking-[-0.015em] transition-colors duration-300 md:pr-44 ${on ? "text-white" : dim ? "text-white/25" : "text-white/75"}`}>
          {a.title}
        </a>
        <div className={`${MONO} flex items-center gap-8 text-[11px] md:justify-end`}>
          <span className={`transition-colors duration-300 ${on ? "text-white/60" : "text-white/25"}`}>{a.read}</span>
          <a href="#" className={`border-b pb-0.5 transition-colors duration-300 ${on ? "border-white text-white" : "border-white/30 text-white/50"}`}>Read more</a>
        </div>
      </div>
    </motion.li>
  );
}

export default function Journal() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const [hover, setHover] = useState<number | null>(null);
  const headOp = useTransform(p, [0, 0.12], [0, 1]);
  const headY = useTransform(p, [0, 0.12], [40, 0]);

  return (
    <section ref={ref} className="relative h-[360vh] bg-[#07050d]">
      <div className="sticky top-0 flex h-screen flex-col justify-center overflow-hidden">
        <div className="mx-auto w-full max-w-[1320px] px-6">
          <motion.div style={{ opacity: headOp, y: headY }} className="mb-[clamp(16px,4vh,40px)] flex items-end justify-between gap-6">
            <div>
              <p className={`${MONO} mb-4 flex items-center gap-2 text-[11px] text-violet-400`}><span className="size-1.5 rounded-full bg-violet-500" />Journal</p>
              <h2 className="text-[clamp(26px,3.2vw,46px)] font-normal uppercase leading-[1] tracking-[-0.025em] text-zinc-100">
                Notes from<br /><span className="text-white/40">the studio.</span>
              </h2>
            </div>
            <a href="#" className={`${MONO} shrink-0 rounded-[3px] bg-zinc-100 px-4 py-3 text-[12px] text-black hover:bg-violet-200`}>● All articles</a>
          </motion.div>
          <ul>
            {ARTICLES.map((a, i) => <Row key={a.title} a={a} i={i} p={p} hover={hover} setHover={setHover} />)}
          </ul>
        </div>
      </div>
    </section>
  );
}
