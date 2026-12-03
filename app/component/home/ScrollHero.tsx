"use client";
import { useEffect, useRef, useState } from "react";
import { motion, transform, useScroll, useTransform } from "framer-motion";
import { pointer } from "../../lib/pointer";

/* Put your images in /public/images. Missing files fall back to purple gradients. */
const FIGURE = "/images/hero-figure.svg"; // transparent cut-out (PNG/SVG), subject at the bottom
const PILLS = [
  { src: "/images/work-1.svg", tint: "from-violet-900 to-indigo-700" },
  { src: "/images/work-2.svg", tint: "from-fuchsia-900 to-purple-700" },
  { src: "/images/work-3.svg", tint: "from-purple-950 to-violet-600" },
  { src: "/images/work-4.svg", tint: "from-indigo-900 to-fuchsia-700" },
  { src: "/images/work-5.svg", tint: "from-violet-950 to-purple-600" },
  { src: "/images/work-6.svg", tint: "from-fuchsia-950 to-violet-700" },
  { src: "/images/work-7.svg", tint: "from-purple-900 to-indigo-600" },
];
const WORD = "DIGITAL WOLF";
const MONO = "font-[family-name:var(--font-mono)] text-[11px] uppercase leading-[1.5] tracking-wide text-white";
const DIM = "text-white/55";

function Pill({ src, tint, w, h }: { src: string; tint: string; w: number; h: number }) {
  return (
    <div className={`relative shrink-0 overflow-hidden rounded-[999px] bg-gradient-to-br ${tint}`} style={{ width: w, height: h }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" className="absolute inset-0 h-full w-full object-cover" onError={(e) => (e.currentTarget.style.display = "none")} />
    </div>
  );
}

/* n pills from the list, starting at offset (cycles) */
const cyc = (n: number, o = 0) => Array.from({ length: n }, (_, i) => PILLS[(i + o) % PILLS.length]);

export function BrandPill({ w, h }: { w: number; h: number }) {
  return (
    <div
      className="relative flex shrink-0 items-center justify-center gap-[3%] overflow-hidden rounded-[999px] bg-gradient-to-br from-violet-500 to-fuchsia-600 text-white shadow-[0_0_90px_rgba(139,92,246,.45)]"
      style={{ width: w, height: h, fontSize: w * 0.12 }}
    >
      <svg width="1em" height="1em" viewBox="0 0 32 32" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none">
        <path d="M16 2v28M2 16h28M6 6l20 20M26 6 6 26" />
      </svg>
      <span className="tracking-tight">VOLTRA</span>
    </div>
  );
}

export default function ScrollHero() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });

  // viewport size drives the final pill size, so everything stays responsive
  const [vp, setVp] = useState({ w: 1440, h: 900 });
  useEffect(() => {
    const f = () => setVp({ w: innerWidth, h: innerHeight });
    f();
    addEventListener("resize", f);
    return () => removeEventListener("resize", f);
  }, []);
  /* ---- letter-weight text animation (the cursor itself lives in <Cursor />) ---- */
  const letters = useRef<HTMLSpanElement[]>([]);
  useEffect(() => {
    const wts = letters.current.map(() => 400);
    let id = 0;
    const loop = () => {
      const R = Math.max(140, innerWidth * 0.13); // letters swell inside this radius
      letters.current.forEach((el, i) => {
        if (!el) return;
        const b = el.getBoundingClientRect();
        const k = Math.max(0, 1 - Math.hypot(pointer.x - (b.left + b.width / 2), pointer.y - (b.top + b.height / 2)) / R);
        wts[i] += (400 + 500 * k * k - wts[i]) * 0.18;
        el.style.fontVariationSettings = `'wght' ${wts[i].toFixed(0)}`;
        el.style.textShadow = k > 0.05 ? `0 0 ${(k * 40).toFixed(0)}px rgba(167,139,250,${(k * 0.7).toFixed(2)})` : "none";
      });
      id = requestAnimationFrame(loop);
    };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, []);

  const pillW = vp.w < 768 ? vp.w * 0.64 : Math.min(vp.w * 0.24, 460);
  const end = pillW / vp.w; // final scale of the hero frame
  const pillH = vp.h * end;
  const gap = Math.max(12, pillW * 0.05);

  /* ---- scroll timeline (0 → 1) ---- */
  const scale = useTransform(p, (v) => transform(v, [0, 0.3, 0.6], [1, 0.93, end])); // full screen → card → pill
  const radius = useTransform(p, [0, 0.3, 0.6], [0, 40, 1200]);
  const glow = useTransform(p, [0, 0.3, 0.5], [1, 0.5, 0]);
  const textOp = useTransform(p, [0, 0.18], [1, 0]);
  const yUp = useTransform(p, [0, 0.18], [0, -40]);
  const yDown = useTransform(p, [0, 0.18], [0, 40]);
  const wordY = useTransform(p, [0, 0.28], ["34vh", "0vh"]); // word glides to the center
  const wordOp = useTransform(p, [0.42, 0.56], [1, 0]);
  const galleryOp = useTransform(p, [0.5, 0.64, 0.94, 1], [0, 1, 1, 0]);
  const frameOp = useTransform(p, [0.94, 1], [1, 0]);
  const rowA = useTransform(p, (v) => transform(v, [0.6, 1], [vp.w * 0.1, -vp.w * 0.2]));
  const rowB = useTransform(p, (v) => transform(v, [0.6, 1], [vp.w * 0.04, -vp.w * 0.24]));
  const rowM = useTransform(p, (v) => transform(v, [0.6, 1], [0, vp.w * 0.1])); // middle row + hero pill drift together

  return (
    <section ref={ref} className="relative h-[520vh] bg-[#07050d]">
      {/* NAV */}
      <header className="fixed inset-x-0 top-0 z-50">
        <div className="mx-auto flex max-w-[1320px] items-center justify-between px-6 py-5">
          <a href="#" className="flex items-center gap-2 text-xl tracking-tight text-white">
            <svg width="30" height="30" viewBox="0 0 32 32" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M16 2v28M2 16h28M6 6l20 20M26 6 6 26" />
            </svg>
            VOLTRA
          </a>
          <nav className={`${MONO} ${DIM} hidden gap-10 md:flex`}>
            {["Work", "Services", "Studio", "Journal", "Contact"].map((l) => (
              <a key={l} href="#" className="hover:text-white">{l}</a>
            ))}
          </nav>
          <a href="#" className={`${MONO} rounded-[3px] bg-violet-600 px-4 py-2.5 hover:bg-violet-500`}>● Start a campaign</a>
        </div>
      </header>

      <div className="sticky top-0 h-screen overflow-hidden">
        {/* GALLERY (revealed behind the shrinking hero) */}
        <motion.div style={{ opacity: galleryOp, gap }} className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.div style={{ x: rowA, gap }} className="flex w-max">
            {cyc(9, 0).map((x, i) => <Pill key={i} {...x} w={pillW} h={pillH} />)}
          </motion.div>
          <motion.div style={{ x: rowM, gap }} className="flex w-max">
            {cyc(5, 5).map((x, i) => <Pill key={i} {...x} w={pillW} h={pillH} />)}
            <div className="shrink-0" style={{ width: pillW, height: pillH }} /> {/* slot: the hero pill lands here */}
            {cyc(1, 2).map((x, i) => <Pill key={i} {...x} w={pillW} h={pillH} />)}
            <BrandPill w={pillW} h={pillH} />
            {cyc(3, 1).map((x, i) => <Pill key={i} {...x} w={pillW} h={pillH} />)}
          </motion.div>
          <motion.div style={{ x: rowB, gap }} className="flex w-max">
            {cyc(9, 3).map((x, i) => <Pill key={i} {...x} w={pillW} h={pillH} />)}
          </motion.div>
        </motion.div>

        {/* HERO FRAME: scales down into the center pill */}
        <motion.div style={{ scale, borderRadius: radius, x: rowM, opacity: frameOp }} className="absolute inset-0 overflow-hidden bg-[#0b0712] will-change-transform">
          <motion.div
            style={{ opacity: glow }}
            className="absolute inset-0 bg-[linear-gradient(to_top,#ede9fe_0%,#c4b5fd_6%,#a855f7_16%,#6d28d9_32%,rgba(76,29,149,.35)_52%,transparent_70%)]"
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={FIGURE} alt="" className="absolute bottom-0 left-1/2 z-10 h-[82%] w-auto -translate-x-1/2 object-contain" onError={(e) => (e.currentTarget.style.display = "none")} />

          {/* corner copy */}
          <motion.div style={{ opacity: textOp }} className="absolute inset-0 z-20 mx-auto max-w-[1320px] px-6">
            <motion.p style={{ y: yUp }} className={`${MONO} absolute left-6 top-24 max-w-[220px] font-semibold md:top-28`}>
              Performance marketing agency<br />India / Kolkata<br />Est. 2016
            </motion.p>
            <motion.p style={{ y: yUp }} className={`${MONO} absolute left-1/2 top-28 hidden w-[300px] -translate-x-1/2 md:block ${DIM}`}>
              <b className="font-semibold text-white">Voltra is a digital marketing agency for ambitious brands.</b> We run SEO, paid media, social and content that turn attention into revenue.
            </motion.p>
            <motion.div style={{ y: yUp }} className={`${MONO} absolute right-6 top-28 hidden w-[300px] md:block`}>
              <p className="font-semibold">SEO, paid ads, social, email, content &amp; analytics.</p>
              <p className={`mt-4 ${DIM}`}>A small senior team. Every campaign is led by a strategist, not handed off.</p>
            </motion.div>
            <motion.p style={{ y: yDown }} className={`${MONO} absolute bottom-[30%] left-6 max-w-[300px] font-semibold md:bottom-[28%]`}>
              This year we are focused on brands that refuse to be skipped — <span className={DIM}>sharp positioning, scroll-stopping creative and funnels that convert.</span>
            </motion.p>
            <motion.div style={{ y: yDown }} className="absolute bottom-24 right-6 md:bottom-[24%]">
              <p className={`${MONO} mb-4 hidden md:block`}>Currently booking Q1 2027<br />hello@voltra.agency</p>
              <div className="flex gap-3">
                <a href="#" className={`${MONO} rounded-[3px] bg-violet-600 px-4 py-3 hover:bg-violet-500`}>● See our work</a>
                <a href="#" className={`${MONO} rounded-[3px] bg-white px-4 py-3 !text-black hover:bg-violet-100`}>● Book a call</a>
              </div>
            </motion.div>
          </motion.div>

          {/* THE WORD */}
          <div className="pointer-events-none absolute inset-0 z-20 grid place-items-center">
            <motion.h1 data-cursor-word aria-label={WORD} style={{ y: wordY, opacity: wordOp }} className="select-none whitespace-nowrap text-[12.4vw] leading-none tracking-[-0.03em] text-zinc-200">
              {WORD.split("").map((c, i) => (
                <span key={i} aria-hidden ref={(el) => { if (el) letters.current[i] = el; }} className="inline-block" style={{ fontVariationSettings: "'wght' 400" }}>{c === " " ? "\u00A0" : c}</span>
              ))}
            </motion.h1>
          </div>
        </motion.div>
      </div>

    </section>
  );
}
