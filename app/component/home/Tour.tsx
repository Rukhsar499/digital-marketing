"use client";
import { useEffect, useRef, useState } from "react";
import { easeIn, easeInOut, easeOut, motion, transform, useScroll, useTransform, MotionValue } from "framer-motion";

const MONO = "font-[family-name:var(--font-mono)] uppercase tracking-wide";

/* ───────── YOUR IMAGES (put files in /public/images) ─────────
   A) ONE photo  : set DOOR_IMG to your office photo and leave INSIDE_IMG = null.
   B) TWO photos : DOOR_IMG = entrance photo, INSIDE_IMG = interior photo.            */
const DOOR_IMG = "/images/office.jpg";
const INSIDE_IMG: string | null = null; // e.g. "/images/office-inside.jpg"
const FOCUS = "50% 47%";
const ZOOM = INSIDE_IMG ? 4 : 9;

/* ───────── COPY ───────── */
const HEAD_1 = "Welcome to";
const HEAD_2 = "Digital Wolf";
const DESCRIPTION =
  "We are a digital studio that designs, builds and grows brands online, from the first sketch to results you can measure.";

const SERVICES = [
  {
    title: "Web design & development",
    icon: "web" as const,
    text: "Fast, conversion-focused websites and web apps built to scale with your business.",
    tags: ["UI / UX", "Next.js", "E-commerce"],
    bg: "from-violet-600 to-purple-950",
  },
  {
    title: "Brand identity",
    icon: "brand" as const,
    text: "Logos, visual systems and a voice that make you instantly recognisable.",
    tags: ["Logo", "Guidelines", "Motion"],
    bg: "from-fuchsia-600 to-violet-950",
  },
  {
    title: "SEO & content",
    icon: "seo" as const,
    text: "Rank where your customers are searching, and keep that traffic coming.",
    tags: ["Technical SEO", "Content", "Analytics"],
    bg: "from-indigo-500 to-violet-950",
  },
  {
    title: "Performance marketing",
    icon: "ads" as const,
    text: "Paid and social campaigns tied to revenue, not vanity metrics.",
    tags: ["Google & Meta Ads", "Social", "CRO"],
    bg: "from-purple-500 to-fuchsia-900",
  },
];

/*
  Scroll timeline (p = 0 → 1 over the pinned phase, section is 900vh):
   0    – 0.50  office tour (same as before: text grows, card opens, zoom into the door, light floods)
   0.45 – 0.50  "Welcome to Digital Wolf" rises in letter by letter
   0.54 – 0.66  headline slides to the left (letters ripple as it moves)
   0.64 – 0.76  short description fades in word by word under it
   0.76 – 0.98  service cards slide in from below on the right and stack / overlap
*/
const TOUR_END = 0.5;

const cl = (v: number) => Math.min(1, Math.max(0, v));

/* one letter: rises out of a mask on reveal, then does a small wave while the headline travels left */
function Char({ ch, i, n, prog, mv }: { ch: string; i: number; n: number; prog: MotionValue<number>; mv: MotionValue<number> }) {
  const s = (i / n) * 0.65;
  const e = s + 0.35;
  const a = (i / n) * 0.5;
  const y = useTransform([prog, mv], ([pv, m]: number[]) => {
    const rise = Math.pow(1 - cl((pv - s) / (e - s)), 3) * 115;
    const wave = -Math.sin(cl((m - a) / 0.5) * Math.PI) * 16;
    return `${rise + wave}%`;
  });
  const opacity = useTransform(prog, (pv) => cl(((pv - s) / (e - s)) * 1.5));
  return (
    <motion.span aria-hidden style={{ y, opacity }} className="inline-block whitespace-pre will-change-transform">
      {ch}
    </motion.span>
  );
}

function Line({
  text, prog, mv, offset, color, innerRef,
}: {
  text: string; prog: MotionValue<number>; mv: MotionValue<number>; offset: number;
  color: MotionValue<string>; innerRef: React.RefObject<HTMLDivElement | null>;
}) {
  // while centred, the shorter line is nudged so both lines look centred; it eases to 0 (left aligned)
  const x = useTransform(mv, [0, 1], [offset, 0]);
  return (
    <motion.div style={{ x }} className="-my-[0.16em] w-max overflow-hidden py-[0.16em]">
      <motion.div ref={innerRef} style={{ color }} className="w-max">
        {Array.from(text).map((c, i) => (
          <Char key={i} ch={c} i={i} n={text.length} prog={prog} mv={mv} />
        ))}
      </motion.div>
    </motion.div>
  );
}

function Word({ w, i, n, prog }: { w: string; i: number; n: number; prog: MotionValue<number> }) {
  const s = (i / n) * 0.65;
  const e = s + 0.35;
  const opacity = useTransform(prog, [s, e], [0, 1]);
  const y = useTransform(prog, [s, e], ["0.7em", "0em"]);
  const filter = useTransform(prog, [s, e], ["blur(8px)", "blur(0px)"]);
  return (
    <motion.span style={{ opacity, y, filter }} className="inline-block will-change-transform">
      {w}
    </motion.span>
  );
}

/* soft line illustration that fills the middle of each card */
function Glyph({ kind }: { kind: "web" | "brand" | "seo" | "ads" }) {
  const common = { fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg viewBox="0 0 160 120" className="h-full max-h-[260px] w-auto text-white/45" aria-hidden>
      {kind === "web" && (
        <g {...common}>
          <rect x="14" y="12" width="132" height="96" rx="10" />
          <path d="M14 34h132" />
          <circle cx="28" cy="23" r="2" /><circle cx="38" cy="23" r="2" /><circle cx="48" cy="23" r="2" />
          <path d="M62 62l-14 12 14 12M98 62l14 12-14 12M86 58l-12 32" />
        </g>
      )}
      {kind === "brand" && (
        <g {...common}>
          <circle cx="62" cy="60" r="38" />
          <rect x="62" y="22" width="76" height="76" rx="12" />
          <path d="M62 22v76M24 60h76" strokeDasharray="3 5" />
        </g>
      )}
      {kind === "seo" && (
        <g {...common}>
          <circle cx="66" cy="52" r="34" />
          <path d="M91 77l40 34" />
          <path d="M46 62l14-12 12 8 16-20" />
          <path d="M80 38h8v8" />
        </g>
      )}
      {kind === "ads" && (
        <g {...common}>
          <circle cx="76" cy="62" r="46" />
          <circle cx="76" cy="62" r="30" />
          <circle cx="76" cy="62" r="14" />
          <path d="M76 62L130 12M114 12h16v16" />
        </g>
      )}
    </svg>
  );
}

/* service card: slides up from below, then shrinks / dims as the next card lands on top of it */
function Card({ i, n, c, data }: { i: number; n: number; c: MotionValue<number>; data: (typeof SERVICES)[number] }) {
  const L = 1 / n;
  const s = i * L;
  const e = s + L * 0.95;
  const behind = n - 1 - i; // how many cards will land on top of this one
  const sign = i % 2 ? 1 : -1;

  const enter = useTransform(c, [s, e], [0, 1], { ease: easeOut });
  const y = useTransform(enter, [0, 1], ["105vh", `${-behind * 2.8}vh`]);
  const rotate = useTransform(enter, [0, 1], [sign * 9, sign * behind * 1.1]);
  const scale = useTransform(c, [e, 1], [1, 1 - behind * 0.04]);
  const dim = useTransform(c, [e, 1], [0, behind * 0.12]);
  const sheen = useTransform(enter, [0, 1], ["-130%", "130%"]);
  const sheenOp = useTransform(enter, [0, 0.15, 0.85, 1], [0, 0.35, 0.35, 0]);
  const glyphY = useTransform(enter, [0, 1], [50, 0]);
  const glyphRot = useTransform(c, [s, 1], [-8, 8]);

  return (
    <motion.div
      style={{ y, rotate, scale, transformOrigin: "50% 0%", zIndex: i }}
      className={`absolute inset-0 overflow-hidden rounded-[28px] border border-white/15 bg-gradient-to-br ${data.bg} p-6 shadow-[0_30px_80px_rgba(0,0,0,.55)] will-change-transform md:p-10`}
    >
      <div className="pointer-events-none absolute -right-12 -top-12 h-52 w-52 rounded-full bg-white/10 blur-2xl" />
      <div className="pointer-events-none absolute inset-0 rounded-[28px] shadow-[inset_0_1px_0_rgba(255,255,255,.35)]" />
      <motion.div style={{ x: sheen, opacity: sheenOp }} className="pointer-events-none absolute inset-y-0 left-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/30 to-transparent" />
      <div className="relative flex h-full flex-col justify-between">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-[clamp(24px,2.8vw,42px)] font-medium leading-tight tracking-[-0.02em] text-white">{data.title}</h3>
            <p className="mt-3 max-w-[30ch] text-[clamp(14px,1.25vw,20px)] leading-relaxed text-white/75">{data.text}</p>
          </div>
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/30 bg-white/10 text-white">
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M7 17L17 7M8 7h9v9" />
            </svg>
          </span>
        </div>
        <motion.div style={{ y: glyphY, rotate: glyphRot }} className="grid min-h-0 flex-1 place-items-center py-2">
          <Glyph kind={data.icon} />
        </motion.div>
        <div className="flex flex-wrap gap-2">
          {data.tags.map((t) => (
            <span key={t} className="rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-sm text-white/85 backdrop-blur-sm">
              {t}
            </span>
          ))}
        </div>
      </div>
      <motion.div style={{ opacity: dim }} className="pointer-events-none absolute inset-0 bg-black" />
    </motion.div>
  );
}

export default function Tour() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] }); // pinned phase (whole timeline)
  const { scrollYProgress: pIn } = useScroll({ target: ref, offset: ["start end", "start start"] }); // slide-in phase
  const [mobile, setMobile] = useState(false);
  useEffect(() => {
    const f = () => setMobile(innerWidth < 768);
    f();
    addEventListener("resize", f);
    return () => removeEventListener("resize", f);
  }, []);

  const two = !!INSIDE_IMG;
  const END = two ? 0.7 : 0.95;

  /* t = progress of the original tour part only (0 → 1 while p goes 0 → TOUR_END) */
  const t = useTransform(p, [0, TOUR_END], [0, 1]);

  const from = mobile ? "inset(26vh 7vw 26vh 7vw round 28px)" : "inset(18vh 21vw 18vh 21vw round 36px)";
  const clip = useTransform(t, (v) => transform(v, [0, 0.32], [from, "inset(0vh 0vw 0vh 0vw round 0px)"], { ease: easeInOut }));
  const doorScale = useTransform(t, [0, 0.32, END], [1.05, 1.2, ZOOM], { ease: [easeInOut, easeIn] });
  const doorOp = useTransform(t, two ? [0.6, 0.72] : [0, 1], two ? [1, 0] : [1, 1]);
  const insideScale = useTransform(t, [0.62, 0.95], [1.5, 1]);
  const insideOp = useTransform(t, [0.6, 0.72], [0, 1]);
  const flash = useTransform(t, two ? [0.56, 0.66, 0.76] : [0, 0.5, 1], two ? [0, 0.9, 0] : [0, 0, 0]);
  const shade = useTransform(t, [0, 0.3], [0.5, 0]);
  const endShade = useTransform(t, [0.88, 1], [0, two ? 0.5 : 0]);

  const tScale = useTransform(t, [0, 0.3], [1, 18], { ease: easeIn });
  const tOut = useTransform(t, [0.02, 0.12, 0.28], [1, 1, 0]);
  const tIn = useTransform(pIn, [0.15, 0.7], [0, 1]);
  const tOp = useTransform([tOut, tIn], ([a, b]: number[]) => a * b);

  const hintOp = useTransform(t, [0, 0.08], [1, 0]);
  const flood = useTransform(t, [0.86, 1], two ? [0, 0] : [0, 1]);
  const radius = useTransform(p, [0, 0.03], ["40px 40px 0px 0px", "0px 0px 0px 0px"]);
  const hide = (e: React.SyntheticEvent<HTMLImageElement>) => (e.currentTarget.style.display = "none");

  /* ───── Digital Wolf scene ───── */
  const reveal = useTransform(t, two ? [0.86, 0.97] : [0.9, 1], [0, 1]); // letters rise in
  const move = useTransform(p, [0.54, 0.66], [0, 1], { ease: easeInOut }); // headline travels left
  const descP = useTransform(p, [0.64, 0.76], [0, 1]); // description words
  const ctaOp = useTransform(descP, [0.75, 1], [0, 1]);
  const ctaY = useTransform(descP, [0.75, 1], [16, 0]);
  const ctaPE = useTransform(descP, (v) => (v > 0.9 ? "auto" : "none"));
  const cardsP = useTransform(p, [0.76, 0.98], [0, 1]); // service cards

  const dark = useTransform(p, [TOUR_END, 0.62], [0, 1]); // dark violet scene fades in over the light flood
  const color1 = useTransform(p, [0.52, 0.62], two ? ["#ffffff", "#ffffff"] : ["#1a0b33", "#ffffff"]);
  const color2 = useTransform(p, [0.52, 0.62], two ? ["#c4b5fd", "#c4b5fd"] : ["#6d28d9", "#c4b5fd"]);

  const left = useTransform(move, [0, 1], ["50%", mobile ? "7%" : "6%"]);
  const [box, setBox] = useState({ start: 400, end: 300 });
  const top = useTransform(move, [0, 1], [box.start, box.end]);
  const xPct = useTransform(move, [0, 1], ["-50%", "0%"]);
  const track = useTransform(move, [0, 1], ["0.02em", "-0.035em"]);

  /* measure both lines so the shorter one can be centred while the headline is in the middle */
  const stickyRef = useRef<HTMLDivElement>(null);
  const spacerRef = useRef<HTMLHeadingElement>(null);
  const l1 = useRef<HTMLDivElement>(null);
  const l2 = useRef<HTMLDivElement>(null);
  const [off, setOff] = useState({ a: 0, b: 0 });
  useEffect(() => {
    const m = () => {
      const w1 = l1.current?.offsetWidth ?? 0;
      const w2 = l2.current?.offsetWidth ?? 0;
      setOff({ a: Math.max(0, (w2 - w1) / 2), b: Math.max(0, (w1 - w2) / 2) });
      const st = stickyRef.current?.getBoundingClientRect();
      const sp = spacerRef.current?.getBoundingClientRect();
      if (st && sp) setBox({ start: st.height / 2, end: sp.top - st.top + sp.height / 2 });
    };
    m();
    addEventListener("resize", m);
    document.fonts?.ready.then(m);
    return () => removeEventListener("resize", m);
  }, []);

  const words = DESCRIPTION.split(" ");

  return (
    <section ref={ref} className="relative z-20 -mt-[100vh] h-[900vh]">
      <motion.div ref={stickyRef} style={{ borderRadius: radius }} className="sticky top-0 h-screen overflow-hidden border-t border-violet-300/40 bg-gradient-to-b from-[#1d0f42] via-[#0e0620] to-[#07050d] shadow-[0_-30px_120px_rgba(139,92,246,.55)]">
        <div className="absolute left-1/2 top-1/2 h-[50vh] w-[60vw] -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-700/25 blur-[120px]" />
        <div className="absolute left-1/2 top-3 z-10 h-1 w-12 -translate-x-1/2 rounded-full bg-white/30" />

        {/* the photo(s): framed card -> full screen -> zoom into the door */}
        <motion.div style={{ clipPath: clip }} className="absolute inset-0 bg-gradient-to-br from-violet-900 via-purple-800 to-fuchsia-700">
          {INSIDE_IMG && (
            <motion.div style={{ scale: insideScale, opacity: insideOp }} className="absolute inset-0 will-change-transform">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={INSIDE_IMG} alt="Inside the office" className="h-full w-full object-cover" onError={hide} />
            </motion.div>
          )}
          <motion.div style={{ opacity: doorOp }} className="absolute inset-0">
            <motion.div style={{ scale: doorScale, transformOrigin: FOCUS }} className="absolute inset-0 will-change-transform">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={DOOR_IMG} alt="The office entrance" className="h-full w-full object-cover" onError={hide} />
            </motion.div>
          </motion.div>
          <motion.div style={{ opacity: flash }} className="absolute inset-0 bg-[radial-gradient(circle_at_50%_47%,#fff_0%,#e9d5ff_45%,#8b5cf6_100%)]" />
          <motion.div style={{ opacity: shade }} className="absolute inset-0 bg-black" />
          <motion.div style={{ opacity: endShade }} className="absolute inset-0 bg-black" />
        </motion.div>

        {/* small text that grows huge and disappears */}
        <motion.p
          style={{ scale: tScale, opacity: tOp }}
          className={`${MONO} pointer-events-none absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap text-[clamp(13px,1.3vw,18px)] tracking-[0.3em] text-white will-change-transform`}
        >
          ● Take an office tour
        </motion.p>

        <motion.div style={{ opacity: hintOp }} className={`${MONO} absolute bottom-8 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-2 text-[11px] text-white/60`}>
          Scroll
          <span className="h-8 w-px bg-gradient-to-b from-white/60 to-transparent" />
        </motion.div>

        {/* arriving inside */}
        <motion.div style={{ opacity: flood }} className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_47%,#ffffff_0%,#e9d5ff_30%,#7c3aed_70%,#07050d_100%)]" />

        {/* dark scene that takes over once the light has flooded in */}
        <motion.div style={{ opacity: dark }} className="pointer-events-none absolute inset-0 z-[5] bg-gradient-to-b from-[#1d0f42] via-[#0e0620] to-[#07050d]">
          <div className="absolute right-[2vw] top-1/2 h-[60vh] w-[45vw] -translate-y-1/2 rounded-full bg-violet-600/30 blur-[130px]" />
          <div className="absolute left-[-8vw] top-[25%] h-[40vh] w-[35vw] rounded-full bg-fuchsia-700/20 blur-[120px]" />
        </motion.div>

        {/* Welcome to Digital Wolf: rises in at the centre, then slides to the left */}
        <motion.h2
          aria-label={`${HEAD_1} ${HEAD_2}`}
          style={{ left, top, x: xPct, y: "-50%", letterSpacing: track }}
          className="pointer-events-none absolute z-10 w-max text-[clamp(34px,6vw,100px)] font-medium leading-[1.02]"
        >
          <Line text={HEAD_1} prog={reveal} mv={move} offset={off.a} color={color1} innerRef={l1} />
          <Line text={HEAD_2} prog={reveal} mv={move} offset={off.b} color={color2} innerRef={l2} />
        </motion.h2>

        {/* left column: headline spot (invisible spacer) + description + button, centred as one group */}
        <div className="pointer-events-none absolute left-[7%] top-[8%] z-10 flex w-[86vw] flex-col md:left-[6%] md:top-1/2 md:w-[min(38vw,600px)] md:-translate-y-1/2">
          <h2 ref={spacerRef} aria-hidden className="invisible w-max text-[clamp(34px,6vw,100px)] font-medium leading-[1.02] tracking-[-0.035em]">
            <div>{HEAD_1}</div>
            <div>{HEAD_2}</div>
          </h2>
          <p className="mt-6 flex flex-wrap gap-x-[0.28em] text-[clamp(16px,1.5vw,22px)] leading-relaxed text-violet-100/80 md:mt-8">
            {words.map((w, i) => (
              <Word key={i} w={w} i={i} n={words.length} prog={descP} />
            ))}
          </p>
          <motion.a
            href="#contact"
            style={{ opacity: ctaOp, y: ctaY, pointerEvents: ctaPE }}
            className="group mt-7 inline-flex w-fit items-center gap-2 rounded-full bg-violet-600 px-6 py-3 text-sm font-medium text-white shadow-[0_10px_40px_rgba(124,58,237,.5)] transition-colors hover:bg-violet-500 md:mt-9"
          >
            Start a project
            <svg viewBox="0 0 24 24" className="h-4 w-4 transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </motion.a>
        </div>

        {/* service cards, right side, stacking on top of each other */}
        <div className="pointer-events-none absolute left-[6vw] right-[6vw] top-[56%] z-10 h-[38vh] md:left-auto md:right-[3vw] md:top-[calc(50%+4vh)] md:h-[min(64vh,560px)] md:w-[min(48vw,780px)] md:-translate-y-1/2">
          {SERVICES.map((s, i) => (
            <Card key={s.title} i={i} n={SERVICES.length} c={cardsP} data={s} />
          ))}
        </div>
      </motion.div>
    </section>
  );
}
