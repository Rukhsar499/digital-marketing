"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useTransform } from "framer-motion";

const MONO = "font-[family-name:var(--font-mono)] uppercase tracking-wide";
const ic = (d: React.ReactNode) => (
  <svg width="46%" height="46%" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{d}</svg>
);

/* member i <-> badge i. Swap names, roles and /public/images/team-*.svg for real people. */
const TEAM = [
  { name: "Aarav", role: "Digital Marketing Lead", field: "Digital marketing", img: "/images/subhajit.webp", grad: "from-fuchsia-400 to-purple-700", pos: "left-[16%] top-[24%] md:left-[34%] md:top-[26%]", rot: -12,
    icon: ic(<><path d="M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1z" /><path d="M15 9a4 4 0 0 1 0 6" /><path d="M18 6a8 8 0 0 1 0 12" /></>) },
  { name: "Mira", role: "Senior Web Developer", field: "Web development", img: "/images/abhilash.jpg", grad: "from-cyan-300 to-blue-600", pos: "left-[84%] top-[22%] md:left-[73%] md:top-[24%]", rot: 14,
    icon: ic(<path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14" />) },
  { name: "Rohan", role: "Brand & Graphic Designer", field: "Graphic design", img: "/images/sourav.webp", grad: "from-pink-400 to-violet-700", pos: "left-[10%] top-[52%] md:left-[29%] md:top-[50%]", rot: 8,
    icon: ic(<><path d="m12 19 7-7 3 3-7 7z" /><path d="m18 13-1.5-7.5L2 2l3.5 14.5L13 18z" /><path d="m2 2 7.6 7.6" /><circle cx="11" cy="11" r="2" /></>) },
  { name: "Sana", role: "Socail Media", field: "Meta ads", img: "/images/banasree.webp", grad: "from-indigo-400 to-purple-800", pos: "left-[90%] top-[52%] md:left-[78%] md:top-[50%]", rot: -10,
    icon: ic(<path d="M12 12c-2-2.5-4-4-6-4a4 4 0 0 0 0 8c2 0 4-1.5 6-4zm0 0c2 2.5 4 4 6 4a4 4 0 0 0 0-8c-2 0-4 1.5-6 4z" />) },
  { name: "Dev", role: "Google Ads & SEO Expert", field: "Google ads", img: "/images/abhishek.jpg", grad: "from-teal-300 to-cyan-700", pos: "left-[18%] top-[80%] md:left-[35%] md:top-[80%]", rot: -6,
    icon: <span className="text-[clamp(22px,2.8vw,40px)] font-black leading-none">G</span> },
  { name: "Anika", role: "App Developer", field: "App development", img: "/images/sahele.jpeg", grad: "from-violet-400 to-fuchsia-700", pos: "left-[82%] top-[80%] md:left-[72%] md:top-[80%]", rot: 12,
    icon: ic(<><rect x="7" y="2" width="10" height="20" rx="2.5" /><path d="M11 18h2" /></>) },
];

/* ───────── SCROLL FEEL ─────────
   The section sticks to the screen and the page snaps from one team member to the next.
   One scroll (wheel notch, trackpad swipe or finger swipe) = exactly one member, and it cannot skip over one.
   After the last member the next scroll lets your next section slide over this one, like before.
   SP   : vh of scrolling between two members (smaller = a lighter scroll is enough to change member).
   TAIL : vh at the end while the next section slides over this one. Leave at 100 so it matches
          the next section's -mt-[100vh] overlap.                                                          */
const SP = 24;
const TAIL = 100;
const N = TEAM.length;
const RANGE = (N - 1) * SP + TAIL; // total pinned scroll in vh
const MEMBERS_END = ((N - 1) * SP) / RANGE; // progress where the last member sits and the slide-over begins

export default function Team() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const [idx, setIdx] = useState(0);
  useMotionValueEvent(p, "change", (v) => setIdx(Math.min(N - 1, Math.max(0, Math.round((v * RANGE) / SP)))));
  const m = TEAM[idx];
  const recede = useTransform(p, [MEMBERS_END, 1], [1, 0.9]); // shrinks as the next section slides over it
  const dim = useTransform(p, [MEMBERS_END, 1], [0, 0.65]);

  /* Snap points are switched on only while this section is on screen, so the rest of the page scrolls normally. */
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const root = document.documentElement;
    let on = false;
    const update = () => {
      const y = window.scrollY;
      const vh = window.innerHeight;
      const top = el.getBoundingClientRect().top + y;
      const endY = top + (RANGE / 100) * vh;
      let next = on;
      if (!on && y > top - 0.25 * vh && y < endY - 0.55 * vh) next = true; // reached the section (from above or below)
      else if (on && (y < top - 0.3 * vh || y >= endY - 2)) next = false; // left the section
      if (next !== on) {
        on = next;
        root.style.scrollSnapType = on ? "y mandatory" : "";
      }
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      root.style.scrollSnapType = "";
    };
  }, []);

  return (
    <section ref={ref} className="relative bg-[#07050d]" style={{ height: `${100 + RANGE}vh` }}>
      {/* invisible snap points: one per member, plus one just above the section and one at the very end */}
      <span aria-hidden className="pointer-events-none absolute left-0 h-px w-full [scroll-snap-align:start]" style={{ top: "-50vh" }} />
      {TEAM.map((t, i) => (
        <span key={t.name} aria-hidden className="pointer-events-none absolute left-0 h-px w-full [scroll-snap-align:start] [scroll-snap-stop:always]" style={{ top: `${i * SP}vh` }} />
      ))}
      <span aria-hidden className="pointer-events-none absolute left-0 h-px w-full [scroll-snap-align:start]" style={{ top: `${RANGE}vh` }} />
      <motion.div style={{ scale: recede, transformOrigin: "50% 30%" }} className="sticky top-0 flex h-screen flex-col items-center justify-center overflow-hidden pt-14">
        <div className="pointer-events-none absolute left-1/2 top-1/2 h-[60vh] w-[60vw] -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-700/25 blur-[130px]" />

        {/* BIG MOVING TEXT behind the photo */}
        <div className="pointer-events-none absolute inset-x-0 top-1/2 z-0 -translate-y-1/2 overflow-hidden">
          <motion.div
            className="flex w-max items-center whitespace-nowrap"
            animate={{ x: ["0%", "-50%"] }}
            transition={{ duration: 26, ease: "linear", repeat: Infinity }}
          >
            {[0, 1].map((k) => (
              <div key={k} className="flex shrink-0 items-center">
                {[0, 1, 2].map((j) => (
                  <span key={j} className="flex items-center text-[clamp(100px,15vw,250px)] font-black uppercase leading-none tracking-[-0.04em] text-zinc-200">
                    MEET OUR TEAM
                    <span className="mx-[3vw] size-[0.16em] shrink-0 rounded-full bg-violet-500 shadow-[0_0_40px_6px_rgba(139,92,246,.7)]" />
                  </span>
                ))}
              </div>
            ))}
          </motion.div>
        </div>

        {/* FLOATING SKILL BADGES */}
        {TEAM.map((t, i) => {
          const on = i === idx;
          return (
            <motion.div key={t.field} animate={{ scale: on ? 1.3 : 1 }} transition={{ type: "spring", stiffness: 200, damping: 16 }} className={`absolute z-10 -translate-x-1/2 -translate-y-1/2 ${t.pos}`}>
              <motion.div
                animate={{ y: [0, -12, 0], rotate: [t.rot - 4, t.rot + 4, t.rot - 4] }}
                transition={{ duration: 4 + i * 0.6, ease: "easeInOut", repeat: Infinity }}
                className={`relative flex size-[clamp(52px,7vw,104px)] items-center justify-center rounded-[28%] bg-gradient-to-br text-white ${t.grad} transition-shadow duration-500 ${on ? "shadow-[0_0_60px_8px_rgba(168,85,247,.65)]" : "shadow-[0_24px_40px_-12px_rgba(0,0,0,.8)]"}`}
              >
                <span className="absolute inset-0 rounded-[28%] bg-[radial-gradient(circle_at_28%_20%,rgba(255,255,255,.6),transparent_45%)]" />
                <span className="relative flex h-full w-full items-center justify-center">{t.icon}</span>
              </motion.div>
              <span className={`${MONO} absolute left-1/2 top-full mt-3 -translate-x-1/2 whitespace-nowrap rounded bg-white/10 px-2 py-1 text-[10px] text-white backdrop-blur transition-opacity duration-300 ${on ? "opacity-100" : "opacity-0"}`}>{t.field}</span>
            </motion.div>
          );
        })}

        {/* CENTER STACK: text above, photo, clients, CTA */}
        <div className="relative z-20 flex flex-col items-center text-center">
          <AnimatePresence mode="wait">
            <motion.div key={idx} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -18 }} transition={{ duration: 0.25 }}>
              <h2 className="text-[clamp(26px,3.2vw,50px)] font-normal leading-none tracking-[-0.02em] text-white">
                Hi, I&rsquo;m <em className="font-serif font-bold italic">{m.name}</em>!
              </h2>
              <p className="mt-2 text-[clamp(13px,1.1vw,16px)] text-white/60">{m.role}</p>
            </motion.div>
          </AnimatePresence>

          <div className="relative mt-4 aspect-square w-[clamp(150px,min(19vw,30vh),280px)] shadow-[0_30px_60px_-15px_rgba(0,0,0,.9)] [border-radius:22%]">
            <AnimatePresence>
              <motion.img
                key={idx}
                src={m.img}
                alt={`${m.name}, ${m.role}`}
                initial={{ opacity: 0, scale: 0.9, rotate: -9 }}
                animate={{ opacity: 1, scale: 1, rotate: -2 }}
                exit={{ opacity: 0, scale: 1.08, rotate: 5 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-0 h-full w-full object-cover [border-radius:22%]"
              />
            </AnimatePresence>
          </div>

          <div className="mt-5 flex items-center gap-3">
            <div className="flex -space-x-2">
              {TEAM.slice(0, 3).map((t) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={t.img} src={t.img} alt="" className="size-7 rounded-full object-cover ring-2 ring-[#07050d]" />
              ))}
            </div>
            <span className="text-[13px] text-white/60">80+ Happy Clients</span>
          </div>
          <a href="#" className="mt-4 rounded-full border-[5px] border-violet-400/25 bg-white px-8 py-3 text-[15px] font-semibold text-black transition-transform hover:scale-105">Let&rsquo;s Work Together!</a>
        </div>

        {/* progress dots */}
        <div className="absolute right-4 top-1/2 z-20 flex -translate-y-1/2 flex-col gap-2 md:right-8">
          {TEAM.map((t, i) => <span key={t.name} className={`w-1.5 rounded-full transition-all duration-300 ${i === idx ? "h-6 bg-violet-400" : "h-1.5 bg-white/25"}`} />)}
        </div>
      <motion.div style={{ opacity: dim }} className="pointer-events-none absolute inset-0 z-30 bg-black" />
      </motion.div>
    </section>
  );
}
