"use client";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import OrbitImages from "./OrbitImages"; // OrbitImages.tsx in the same folder (Tailwind only, no CSS file)

/* ───────── ADD YOUR CLIENTS HERE ─────────
   One object per client. Add as many as you like, the orbit spreads them evenly.
   logo : path to the logo in /public (e.g. "/images/clients/acme.png"). PNG / SVG / WebP, any shape.
          Leave it out and a coloured initials tile is used until you have the logo.
   url  : optional link, shows a "View work" button when the client is selected.            */
type Client = { name: string; industry: string; note: string; logo?: string; url?: string };


  const CLIENTS: Client[] = [
  { name: "Northwind Coffee", industry: "Food & beverage", note: "Rebrand and online ordering site.", logo: "/images/clients/moople.jpg" },
  { name: "Atlas Logistics", industry: "Transport", note: "Website redesign and lead funnel.", logo: "/images/clients/george.jpg" },
  { name: "Bloom Skincare", industry: "Beauty", note: "Store build and paid social launch.", logo: "/images/clients/hitech.jpg" },
  { name: "Helix Health", industry: "Healthcare", note: "Patient portal UI and brand system.", logo: "/images/clients/narayana.avif" },
  { name: "Orbit Fitness", industry: "Wellness", note: "App landing pages and SEO.", logo: "/images/clients/adamas.jpg" },
  { name: "Kite Finance", industry: "Fintech", note: "Product site and performance campaigns.", logo: "/images/clients/saya.png" },
  { name: "Verde Homes", industry: "Real estate", note: "Listings platform and content strategy.", logo: "/images/clients/ilead.jpg" },
  { name: "Pixel Academy", industry: "Education", note: "Course platform and brand identity.", logo: "/images/clients/zuari.png" },
   { name: "Pixel Academy", industry: "Education", note: "Course platform and brand identity.", logo: "/images/clients/sbhim.jpg" },
];


/* ───────── COPY ───────── */
const TITLE = "Brands that grew with us";
const SUBTITLE = "From first-time founders to established companies, here are some of the teams we have built with.";

/* coloured initials tile, used when a client has no logo yet */
const initials = (n: string) => n.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();
const placeholder = (name: string, i: number) => {
  const hue = (262 + i * 23) % 360;
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' fill='hsl(${hue} 80% 93%)'/><text x='50' y='50' text-anchor='middle' dominant-baseline='central' font-family='sans-serif' font-size='34' font-weight='600' fill='hsl(${hue} 55% 32%)'>${initials(name)}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

export default function Clients() {
  const [mobile, setMobile] = useState(false);
  const [active, setActive] = useState<number | null>(null);
  useEffect(() => {
    const f = () => setMobile(innerWidth < 768);
    f();
    addEventListener("resize", f);
    return () => removeEventListener("resize", f);
  }, []);

  const images = useMemo(
    () => CLIENTS.map((c, i) => ({ src: c.logo ?? placeholder(c.name, i), alt: `${c.name} logo` })),
    []
  );
  const industries = useMemo(() => new Set(CLIENTS.map((c) => c.industry)).size, []);
  const client = active !== null ? CLIENTS[active] : null;

  const center = (
    <div className="grid place-items-center px-2 text-center">
      <AnimatePresence mode="wait" initial={false}>
        {client ? (
          <motion.div
            key={active}
            initial={{ opacity: 0, y: 14, filter: "blur(8px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -10, filter: "blur(8px)" }}
            transition={{ duration: 0.35 }}
            className="max-w-[min(42vw,320px)] md:max-w-[340px]"
          >
            <p className="text-xs text-violet-300 md:text-sm">{client.industry}</p>
            <h3 className="mt-1 text-[clamp(18px,2.6vw,36px)] font-medium leading-tight tracking-[-0.02em] text-white">{client.name}</h3>
            <p className="mt-2 hidden text-sm leading-relaxed text-violet-100/70 md:block">{client.note}</p>
            <div className="mt-3 flex items-center justify-center gap-2 md:mt-4">
              {client.url && (
                <a
                  href={client.url}
                  className="rounded-full bg-violet-600 px-4 py-2 text-xs font-medium text-white shadow-[0_8px_30px_rgba(124,58,237,.5)] transition-colors hover:bg-violet-500 md:text-sm"
                >
                  View work
                </a>
              )}
              <button
                type="button"
                onClick={() => setActive(null)}
                className="rounded-full border border-white/25 px-4 py-2 text-xs text-white/80 transition-colors hover:bg-white/10 md:text-sm"
              >
                Show all
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="all"
            initial={{ opacity: 0, y: 14, filter: "blur(8px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -10, filter: "blur(8px)" }}
            transition={{ duration: 0.35 }}
          >
            <p className="text-[clamp(30px,7vw,80px)] font-medium leading-none tracking-[-0.04em] text-white">{CLIENTS.length}+</p>
            <p className="mt-2 text-[clamp(12px,1.3vw,18px)] text-violet-100/70">brands trust Digital Wolf</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );

  return (
    <section id="clients" className="relative z-30 overflow-hidden bg-[#07050d] px-[5vw] py-[14vh]">
      <div className="pointer-events-none absolute left-1/2 top-[55%] h-[50vh] w-[70vw] -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-700/25 blur-[140px]" />
      <div className="pointer-events-none absolute -left-[10vw] top-[10%] h-[40vh] w-[35vw] rounded-full bg-fuchsia-700/15 blur-[120px]" />

      <motion.div
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-15%" }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="relative mx-auto max-w-3xl text-center"
      >
        <h2 className="text-[clamp(32px,5vw,76px)] font-medium leading-[1.05] tracking-[-0.03em] text-white">{TITLE}</h2>
        <p className="mx-auto mt-5 max-w-xl text-[clamp(15px,1.3vw,19px)] leading-relaxed text-violet-100/70">{SUBTITLE}</p>
      </motion.div>

      <div className="relative mx-auto mt-[6vh] w-full max-w-[1300px]">
        <OrbitImages
          images={images}
          shape={mobile ? "circle" : "ellipse"}
          radius={330}
          radiusX={560}
          radiusY={150}
          rotation={mobile ? 0 : -6}
          itemSize={mobile ? 170 : 125}
          itemRadius={mobile ? 34 : 26}
          duration={45}
          depth={0.65}
          shadow={0.55}
          hoverScale={1.1}
          hoverSpeed={0.2}
          showPath
          pathColor="rgba(196,181,253,0.28)"
          pathDash={0}
          onItemClick={(i) => setActive(i)}
          centerContent={center}
          itemClassName="bg-white p-[14%]"
          imageClassName="object-contain"
        />
      </div>

      <div className="relative mx-auto mt-[4vh] flex max-w-3xl flex-wrap items-center justify-center gap-x-10 gap-y-4 text-center">
        <div>
          <p className="text-3xl font-medium tracking-tight text-white">{CLIENTS.length}+</p>
          <p className="text-sm text-violet-100/60">clients</p>
        </div>
        <div>
          <p className="text-3xl font-medium tracking-tight text-white">{industries}</p>
          <p className="text-sm text-violet-100/60">industries</p>
        </div>
        <p className="w-full text-sm text-violet-100/50 sm:w-auto">Drag the orbit or tap a logo to see the work.</p>
      </div>
    </section>
  );
}
