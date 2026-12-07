"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { animate, motion, useMotionValue, useMotionValueEvent, useScroll, useTransform } from "framer-motion";
import { useStepScroll } from "./useStepScroll";

/* ───────── ADD YOUR PROJECTS HERE ─────────
   One object per project = one notebook spread. Add as many as you like, the section gets longer automatically.
   images  : up to 2 paths from /public (e.g. "/images/work/moople-1.jpg"). Missing ones show a violet placeholder.
   url     : where "open project" / "view project" go.
   tagline : caption under the 2nd image (defaults to the first sentence of text).                              */
type Project = {
  name: string;
  category: string;
  year: string;
  text: string;
  tagline?: string;
  images?: string[];
  url?: string;
};

const PROJECTS: Project[] = [
  {
    name: "Northwind Coffee",
    category: "Web design",
    year: "2024",
    text: "A rebrand and online ordering site for a roastery with six cafes. Warm type, fast checkout and a menu that is easy to update.",
    images: ["/images/work/northwind-1.jpg", "/images/work/northwind-2.jpg"],
    url: "#",
  },
  {
    name: "Atlas Logistics",
    category: "Web design",
    year: "2024",
    text: "A website redesign and lead funnel for a freight company. Clear service pages and a quote form that actually gets filled in.",
    images: ["/images/work/atlas-1.jpg", "/images/work/atlas-2.jpg"],
    url: "#",
  },
  {
    name: "Bloom Skincare",
    category: "E-commerce",
    year: "2023",
    text: "A store build and paid social launch for a new skincare line. Soft visuals, quick pages and campaigns tied to sales.",
    images: ["/images/work/bloom-1.jpg", "/images/work/bloom-2.jpg"],
    url: "#",
  },
  {
    name: "Helix Health",
    category: "Brand & UI",
    year: "2023",
    text: "A patient portal interface and brand system for a clinic group. Calm colours, large type and booking in three taps.",
    images: ["/images/work/helix-1.jpg", "/images/work/helix-2.jpg"],
    url: "#",
  },
  {
    name: "Kite Finance",
    category: "Marketing",
    year: "2022",
    text: "A product site and performance campaigns for a fintech app. Clear message, tested ads and a steady drop in cost per signup.",
    images: ["/images/work/kite-1.jpg", "/images/work/kite-2.jpg"],
    url: "#",
  },
];

/* ───────── COPY ───────── */
const TITLE_A = "Pages from our";
const TITLE_B = "best work";
const INTRO = "Flip through the brands we have designed, built and grown. Every page is a real project with a real result.";
const HINT = "Scroll once to turn the page";

const SP = 24; // vh of page position between two pages. One scroll gesture glides the page from one step to the next: one scroll = one page turn, and it cannot skip one
const TURN_SECONDS = 0.8; // how long one full page turn takes
const TAIL = 100; // vh kept at the end while the footer slides over this section. Leave at 100 to match the footer's -mt-[100vh]

/*
  How the page turn works:
  The notebook stays pinned. A "leaf" (the right page) is hinged at the spine. Its front is the current right page
  and its back is the next left page, so rotating it 0 -> -180deg turns the page.
  The turn is time-based, not scroll-linked: each scroll gesture glides the page to the next step (one scroll = one
  page, never skipping one), and each time that happens the page turns by itself in under a second.
  Scrolling back turns it back. On phones the notebook shows one page at a time.
*/

const TYPE = "font-[family-name:var(--font-mono)]";
const DOTS = "radial-gradient(rgba(196,181,253,0.30) 1px, transparent 1.4px)";
const FACE = "absolute inset-0 [backface-visibility:hidden] [-webkit-backface-visibility:hidden]";
const hue = (n: number) => (262 + n * 28) % 360;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/* one paper page: dark violet paper, dotted grid, shaded near the spine. Text sizes use em so they scale with the page */
function Page({ side, k, children }: { side: "left" | "right"; k: number; children?: ReactNode }) {
  return (
    <div className="h-full w-full [container-type:inline-size]">
      <div
        className="relative h-full w-full overflow-hidden bg-[#1b1038] text-violet-50"
        style={{ fontSize: `calc(2.5cqw * ${k})`, backgroundImage: DOTS, backgroundSize: "2.2em 2.2em", backgroundPosition: "1.1em 1.1em" }}
      >
        {children}
        <div className={`pointer-events-none absolute inset-y-0 w-[14%] from-black/55 to-transparent ${side === "left" ? "right-0 bg-gradient-to-l" : "left-0 bg-gradient-to-r"}`} />
      </div>
    </div>
  );
}

function LeftContent({ p, n, no, wide }: { p: Project; n: number; no: number; wide: boolean }) {
  const w = wide ? "w-[80%]" : "w-[66%]";
  return (
    <>
      <div className={`absolute left-[9%] top-[9%] ${w} -rotate-2 bg-violet-100 px-[1.3em] py-[1em] text-[#1a0b33] shadow-[0_0.5em_1.2em_rgba(0,0,0,.5)]`}>
        <span aria-hidden className="absolute -top-[0.9em] left-[32%] h-[1.8em] w-[5.5em] rotate-3 bg-fuchsia-300/60" />
        <p className={`${TYPE} text-[0.8em] uppercase tracking-[0.12em] text-violet-900/70`}>
          No. {String(n + 1).padStart(2, "0")} — {p.category}
        </p>
        <h3 className="mt-[0.4em] text-[2.3em] font-medium leading-[1.05] tracking-[-0.02em]">{p.name}</h3>
      </div>
      <p className={`${TYPE} absolute left-[9%] top-[36%] ${w} text-[1em] leading-[1.65] text-violet-100/85`}>{p.text}</p>
      <a
        href={p.url ?? "#"}
        className={`${TYPE} absolute bottom-[8%] left-[9%] text-[1em] text-violet-300 underline decoration-violet-400/70 decoration-2 underline-offset-[0.4em] transition-colors hover:text-white`}
      >
        open project →
      </a>
      <span className={`${TYPE} absolute bottom-[6.5%] right-[10%] -rotate-3 rounded-[50%] border-2 border-fuchsia-400/80 px-[1.1em] py-[0.35em] text-[1em] text-fuchsia-300`}>{p.year}</span>
      <span className={`${TYPE} absolute bottom-[3.5%] left-[3.5%] text-[0.75em] text-violet-300/50`}>{no}</span>
    </>
  );
}

function Fig({ src, caption, h, flex }: { src?: string; caption: string; h: number; flex: number }) {
  return (
    <figure className="flex min-h-0 flex-col" style={{ flex }}>
      <div
        className="relative min-h-0 flex-1 overflow-hidden rounded-[0.3em] border border-white/10 shadow-[0_0.6em_1.4em_rgba(0,0,0,.45)]"
        style={{ background: `linear-gradient(135deg, hsl(${h} 60% 32%), hsl(${(h + 40) % 360} 70% 16%))` }}
      >
        {src && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={src} alt={caption} className="absolute inset-0 h-full w-full object-cover" onError={(e) => (e.currentTarget.style.display = "none")} />
        )}
        <div className="pointer-events-none absolute inset-0 bg-violet-900/20 mix-blend-multiply" />
      </div>
      <figcaption className={`${TYPE} mt-[0.5em] text-center text-[0.8em] text-violet-200/70`}>{caption}</figcaption>
    </figure>
  );
}

function RightContent({ p, n, no }: { p: Project; n: number; no: number }) {
  return (
    <>
      <div className="absolute bottom-[11%] left-[9%] right-[9%] top-[7%] flex flex-col gap-[1em]">
        <Fig src={p.images?.[0]} h={hue(n)} flex={1.45} caption={`${p.name}, ${p.category}, ${p.year}`} />
        <Fig src={p.images?.[1]} h={hue(n + 3)} flex={1} caption={p.tagline ?? p.text.split(".")[0]} />
      </div>
      <a
        href={p.url ?? "#"}
        className={`${TYPE} absolute bottom-[4%] left-[9%] text-[1em] text-violet-300 underline decoration-violet-400/70 decoration-2 underline-offset-[0.4em] transition-colors hover:text-white`}
      >
        view project ↗
      </a>
      <span className={`${TYPE} absolute bottom-[3.5%] right-[3.5%] text-[0.75em] text-violet-300/50`}>{no}</span>
    </>
  );
}

export default function Portfolio() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const [mobile, setMobile] = useState(false);
  useEffect(() => {
    const f = () => setMobile(innerWidth < 768);
    f();
    addEventListener("resize", f);
    return () => removeEventListener("resize", f);
  }, []);

  const N = PROJECTS.length;
  const F = Math.max(1, mobile ? N * 2 - 1 : N - 1); // number of page turns
  const k = mobile ? 1.4 : 1;
  const RANGE = F * SP + TAIL; // total pinned scroll in vh
  const PAGES_END = (F * SP) / RANGE; // progress where the last page sits and the footer starts sliding over
  useStepScroll(ref, F + 1, SP, RANGE); // one scroll = one page, forwards and backwards

  /* turn runs 0 → F by time. Each whole number = one page fully turned */
  const turn = useMotionValue(0);
  const t = useTransform(turn, (v) => {
    const i = Math.min(F - 1, Math.floor(v));
    const r = clamp01(v - i);
    return r < 0.5 ? 4 * r * r * r : 1 - Math.pow(-2 * r + 2, 3) / 2; // ease in/out for each page
  });
  const rotate = useTransform(t, [0, 1], [0, -180]);
  const shade = useTransform(t, (v) => 0.55 * Math.sin(Math.PI * v)); // page darkens while standing up
  const shadeR = useTransform(t, (v) => 0.5 * (1 - v)); // page being revealed
  const shadeL = useTransform(t, (v) => 0.5 * v); // page being covered
  const leafOp = useTransform(t, [0.55, 1], [1, 0]); // phones: leaf fades as it leaves
  const prog = useTransform(turn, (v) => v / F);
  const recede = useTransform(p, [PAGES_END, 1], [1, 0.9]); // shrinks as the footer slides over it
  const dim = useTransform(p, [PAGES_END, 1], [0, 0.65]);

  const [i, setI] = useState(0); // which page is turning
  const [flipped, setFlipped] = useState(false);
  useMotionValueEvent(turn, "change", (v) => setI(Math.min(F - 1, Math.floor(v))));
  useMotionValueEvent(t, "change", (v) => setFlipped(v > 0.5));

  /* scroll decides the target page; the turn itself is animated by time */
  const target = useRef(0);
  const anim = useRef<ReturnType<typeof animate> | null>(null);
  const pageAt = (v: number) => Math.min(F, Math.max(0, Math.round((v * RANGE) / SP)));
  const goTo = (idx: number) => {
    if (idx === target.current) return;
    target.current = idx;
    anim.current?.stop();
    const dist = Math.abs(idx - turn.get());
    anim.current = animate(turn, idx, { duration: Math.min(2.6, TURN_SECONDS * dist), ease: "linear" });
  };
  useMotionValueEvent(p, "change", (v) => goTo(pageAt(v)));
  useEffect(() => {
    // on load / resize jump straight to the right page without animating
    anim.current?.stop();
    const idx = pageAt(p.get());
    target.current = idx;
    turn.set(idx);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [F]);

  /* page builders */
  const left = (n: number) => (
    <Page side="left" k={k}>
      <LeftContent p={PROJECTS[n]} n={n} no={n * 2 + 1} wide={false} />
    </Page>
  );
  const right = (n: number) => (
    <Page side="right" k={k}>
      <RightContent p={PROJECTS[n]} n={n} no={n * 2 + 2} />
    </Page>
  );
  const single = (idx: number) => {
    const n = Math.floor(idx / 2);
    return (
      <Page side="right" k={k}>
        {idx % 2 === 0 ? <LeftContent p={PROJECTS[n]} n={n} no={idx + 1} wide /> : <RightContent p={PROJECTS[n]} n={n} no={idx + 1} />}
      </Page>
    );
  };

  const current = mobile ? Math.floor((i + (flipped ? 1 : 0)) / 2) + 1 : i + (flipped ? 1 : 0) + 1;
  const bookW = mobile ? "min(88vw, calc((100vh - 340px) * 0.72), 440px)" : "min(92vw, calc((100vh - 370px) * 1.42), 1180px)";

  const overlay = (o: typeof shade) => <motion.div style={{ opacity: o }} className="pointer-events-none absolute inset-0 bg-black" />;

  return (
    <section ref={ref} id="work" className="relative z-30 bg-[#07050d]" style={{ height: `${100 + RANGE}vh` }}>
      <motion.div style={{ scale: recede, transformOrigin: "50% 30%" }} className="sticky top-0 flex h-screen flex-col items-center justify-center gap-4 overflow-hidden px-[4vw]">
        <div className="pointer-events-none absolute left-1/2 top-1/2 h-[60vh] w-[70vw] -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-700/25 blur-[140px]" />

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-10%" }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="relative mx-auto max-w-3xl text-center"
        >
          <h2 className="text-[clamp(32px,5vw,76px)] font-medium leading-[1.05] tracking-[-0.03em] text-white">
            {TITLE_A}{" "}
            <span className="bg-gradient-to-r from-violet-300 via-fuchsia-300 to-violet-400 bg-clip-text text-transparent">{TITLE_B}</span>
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-[clamp(14px,1.3vw,19px)] leading-relaxed text-violet-100/70">{INTRO}</p>
        </motion.div>

        {/* notebook cover */}
        <div
          className="relative rounded-[14px] border border-violet-300/20 bg-gradient-to-br from-[#5b21b6] via-[#3b1478] to-[#240b52] shadow-[0_40px_120px_rgba(88,28,135,.65)]"
          style={{ width: bookW, aspectRatio: mobile ? 0.72 : 1.42, padding: mobile ? "2%" : "0.8%" }}
        >
          <div className="relative h-full w-full [perspective:2400px]">
            {mobile ? (
              <>
                <div className="absolute inset-0">
                  {single(Math.min(2 * N - 1, i + 1))}
                  {overlay(shadeR)}
                </div>
                <motion.div style={{ rotateY: rotate, opacity: leafOp, transformOrigin: "0% 50%", transformStyle: "preserve-3d" }} className="absolute inset-0">
                  <div className={FACE}>
                    {single(i)}
                    {overlay(shade)}
                  </div>
                  <div className={`${FACE} [transform:rotateY(180deg)]`}>
                    <Page side="left" k={k} />
                    {overlay(shade)}
                  </div>
                </motion.div>
              </>
            ) : (
              <>
                <div className="absolute left-0 top-0 h-full w-1/2">
                  {left(i)}
                  {overlay(shadeL)}
                </div>
                <div className="absolute right-0 top-0 h-full w-1/2">
                  {right(Math.min(N - 1, i + 1))}
                  {overlay(shadeR)}
                </div>
                <div className="pointer-events-none absolute left-1/2 top-0 h-full w-[3%] -translate-x-1/2 bg-gradient-to-r from-transparent via-black/45 to-transparent" />
                <motion.div style={{ rotateY: rotate, transformOrigin: "0% 50%", transformStyle: "preserve-3d" }} className="absolute right-0 top-0 h-full w-1/2">
                  <div className={FACE}>
                    {right(i)}
                    {overlay(shade)}
                  </div>
                  <div className={`${FACE} [transform:rotateY(180deg)]`}>
                    {left(Math.min(N - 1, i + 1))}
                    {overlay(shade)}
                  </div>
                </motion.div>
              </>
            )}
          </div>
        </div>

        {/* counter + progress */}
        <div className="relative flex w-[min(92vw,420px)] flex-col items-center gap-2">
          <p className={`${TYPE} text-xs tracking-[0.2em] text-violet-200/70`}>
            {String(current).padStart(2, "0")} / {String(N).padStart(2, "0")}
          </p>
          <div className="h-px w-full bg-white/10">
            <motion.div style={{ scaleX: prog }} className="h-px origin-left bg-violet-400" />
          </div>
          <p className="text-[clamp(13px,1.1vw,16px)] text-violet-100/60">{HINT}</p>
        </div>
        <motion.div style={{ opacity: dim }} className="pointer-events-none absolute inset-0 z-30 bg-black" />
      </motion.div>
    </section>
  );
}
