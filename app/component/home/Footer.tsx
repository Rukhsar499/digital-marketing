"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";

/* ───────── EDIT YOUR DETAILS HERE ───────── */
const BRAND = "Digital Wolf"; // the big watermark text at the bottom
const PHONE = "+91 98765 43210";
const EMAIL = "hello@digitalwolf.com";
const PAGES = [
  { label: "Home", href: "#" },
  { label: "About", href: "#about" },
  { label: "Services", href: "#services" },
  { label: "Work", href: "#work" },
  { label: "Contact", href: "#contact" },
];
const SOCIALS = [
  { label: "Instagram", href: "https://instagram.com" },
  { label: "LinkedIn", href: "https://linkedin.com" },
  { label: "X (Twitter)", href: "https://x.com" },
  { label: "Dribbble", href: "https://dribbble.com" },
];

const TYPE = "font-[family-name:var(--font-mono)]";
const BASE = "rgba(167,139,250,0.16)"; // watermark colour at rest
const HOT = "#c4b5fd"; // colour of the grains that fly off near the cursor
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/* Big watermark text made of tiny grains. Near the cursor the grains scatter like dust, then settle back. */
function GrainText({ text }: { text: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrapEl = wrap.current;
    const canvas = cv.current;
    const ctx = canvas?.getContext("2d");
    if (!wrapEl || !canvas || !ctx) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

    let HX = new Float32Array(0);
    let HY = new Float32Array(0);
    let X = new Float32Array(0);
    let Y = new Float32Array(0);
    let VX = new Float32Array(0);
    let VY = new Float32Array(0);
    let n = 0;
    let W = 0;
    let H = 0;
    let step = 3;
    let R = 90;
    let dpr = 1;
    let raf = 0;
    let alive = true;
    let visible = true;
    const mouse = { cx: -9999, cy: -9999 }; // client coordinates

    const draw = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      const s = step + 0.6;
      ctx.fillStyle = BASE;
      ctx.beginPath();
      for (let i = 0; i < n; i++) {
        if (Math.abs(X[i] - HX[i]) < 0.5 && Math.abs(Y[i] - HY[i]) < 0.5) ctx.rect(X[i], Y[i], s, s);
      }
      ctx.fill();
      ctx.fillStyle = HOT;
      const g = step * 0.55;
      for (let i = 0; i < n; i++) {
        const d = Math.hypot(X[i] - HX[i], Y[i] - HY[i]);
        if (d >= 0.5) {
          ctx.globalAlpha = Math.min(1, 0.25 + d / (R * 0.6));
          ctx.fillRect(X[i], Y[i], g, g);
        }
      }
      ctx.globalAlpha = 1;
    };

    const frame = () => {
      raf = 0;
      if (!alive || !visible) return;
      const rect = canvas.getBoundingClientRect();
      const px = mouse.cx - rect.left;
      const py = mouse.cy - rect.top;
      const R2 = R * R;
      let moving = false;
      for (let i = 0; i < n; i++) {
        const dx = X[i] - px;
        const dy = Y[i] - py;
        const d2 = dx * dx + dy * dy;
        if (d2 < R2 && d2 > 0.01) {
          const d = Math.sqrt(d2);
          const f = 1 - d / R;
          const push = f * f * 5;
          VX[i] += (dx / d) * push + (Math.random() - 0.5) * f * 1.4;
          VY[i] += (dy / d) * push + (Math.random() - 0.5) * f * 1.4;
        }
        VX[i] += (HX[i] - X[i]) * 0.045;
        VY[i] += (HY[i] - Y[i]) * 0.045;
        VX[i] *= 0.86;
        VY[i] *= 0.86;
        X[i] += VX[i];
        Y[i] += VY[i];
        if (!moving && (Math.abs(X[i] - HX[i]) > 0.2 || Math.abs(Y[i] - HY[i]) > 0.2 || Math.abs(VX[i]) > 0.06 || Math.abs(VY[i]) > 0.06)) moving = true;
      }
      draw();
      const near = px > -R && px < W + R && py > -R && py < H + R;
      if (moving || near) raf = requestAnimationFrame(frame);
    };
    const wake = () => {
      if (!raf && alive && visible && !reduce) raf = requestAnimationFrame(frame);
    };

    const build = () => {
      W = wrapEl.clientWidth;
      if (!W) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const family = getComputedStyle(wrapEl).fontFamily;
      const probe = document.createElement("canvas").getContext("2d");
      if (!probe) return;
      probe.font = `800 100px ${family}`;
      const size = (100 * W) / probe.measureText(text).width; // text fills the full width
      H = Math.ceil(size * 1.02);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      canvas.style.width = `${W}px`;
      canvas.style.height = `${H}px`;
      wrapEl.style.height = `${H}px`;

      const off = document.createElement("canvas");
      off.width = W;
      off.height = H;
      const o = off.getContext("2d", { willReadFrequently: true });
      if (!o) return;
      o.font = `800 ${size}px ${family}`;
      o.textBaseline = "alphabetic";
      o.fillStyle = "#000";
      o.fillText(text, 0, size * 0.8);
      const data = o.getImageData(0, 0, W, H).data;

      step = clamp(Math.round(W / 450), 2, 4);
      R = clamp(W * 0.075, 60, 130);
      const xs: number[] = [];
      const ys: number[] = [];
      for (let y = 0; y < H; y += step) {
        for (let x = 0; x < W; x += step) {
          const cx = Math.min(W - 1, x + (step >> 1));
          const cy = Math.min(H - 1, y + (step >> 1));
          if (data[(cy * W + cx) * 4 + 3] > 128) {
            xs.push(x);
            ys.push(y);
          }
        }
      }
      n = xs.length;
      HX = Float32Array.from(xs);
      HY = Float32Array.from(ys);
      X = Float32Array.from(xs);
      Y = Float32Array.from(ys);
      VX = new Float32Array(n);
      VY = new Float32Array(n);
      draw();
    };

    const onMove = (e: PointerEvent) => {
      mouse.cx = e.clientX;
      mouse.cy = e.clientY;
      wake();
    };
    const onLeave = () => {
      mouse.cx = -9999;
      mouse.cy = -9999;
      wake();
    };

    build();
    document.fonts?.ready.then(() => alive && build());
    const ro = new ResizeObserver(() => {
      build();
    });
    ro.observe(wrapEl);
    const io = new IntersectionObserver((entries) => {
      visible = entries.some((en) => en.isIntersecting);
      if (visible) wake();
    });
    io.observe(wrapEl);
    if (!reduce) {
      window.addEventListener("pointermove", onMove, { passive: true });
      window.addEventListener("scroll", wake, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
    }
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", wake);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, [text]);

  return (
    <div ref={wrap} aria-hidden className="relative w-full select-none">
      <canvas ref={cv} className="block" />
    </div>
  );
}

export default function Footer() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [currentYear, setCurrentYear] = useState("2026");

useEffect(() => {
  setCurrentYear(String(new Date().getFullYear()));
}, []);
  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!email) return;
    // TODO: send `email` to your newsletter service or API here
    setSent(true);
    setEmail("");
  };

  return (
    <footer
      id="contact"
      className="relative z-40 -mt-[100vh] flex min-h-screen flex-col overflow-hidden rounded-t-[40px] border-t border-violet-300/30 bg-gradient-to-b from-[#1d0f42] via-[#0e0620] to-[#07050d] shadow-[0_-30px_120px_rgba(139,92,246,.55)]"
    >
      <div className="pointer-events-none absolute left-1/2 top-3 z-10 h-1 w-12 -translate-x-1/2 rounded-full bg-white/30" />
      <div className="pointer-events-none absolute -right-[10vw] top-[8%] h-[50vh] w-[40vw] rounded-full bg-violet-700/25 blur-[130px]" />
      <div className="pointer-events-none absolute -left-[10vw] top-[30%] h-[40vh] w-[35vw] rounded-full bg-fuchsia-700/15 blur-[120px]" />

      <div className="relative mx-auto flex w-full max-w-[1600px] flex-1 flex-col px-[6vw] pt-[12vh]">
        <div className="grid gap-14 md:grid-cols-2">
          {/* newsletter */}
          <div>
            <h2 className="text-[clamp(32px,4.2vw,64px)] font-medium leading-[1.05] tracking-[-0.03em] text-white">Stay in the loop.</h2>
            <p className="mt-3 text-[clamp(14px,1.1vw,17px)] text-violet-100/60">Get the latest news and insights from the pack, straight to your inbox.</p>

            <form onSubmit={onSubmit} className="mt-8 flex w-full max-w-[500px] flex-col gap-3">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setSent(false);
                }}
                placeholder="name@email.com"
                className="w-full rounded-none border border-white/10 bg-white/5 px-4 py-3.5 text-[15px] text-white outline-none transition-colors placeholder:text-violet-200/40 focus:border-violet-400/60 focus:bg-white/10"
              />
              <button
                type="submit"
                className="w-full bg-violet-600 py-3.5 text-sm font-semibold uppercase tracking-wide text-white shadow-[0_10px_40px_rgba(124,58,237,.45)] transition-colors hover:bg-violet-500"
              >
                Subscribe
              </button>
              <p aria-live="polite" className={`h-5 text-sm text-violet-300 transition-opacity ${sent ? "opacity-100" : "opacity-0"}`}>
                Thanks! You are on the list.
              </p>
            </form>

            <p className={`${TYPE} mt-6 text-[11px] uppercase tracking-wide text-violet-200/50`}>
             Designed &amp; built by {BRAND}. All rights reserved. &copy; {currentYear}
            </p>
          </div>

          {/* links + contact */}
          <div className="md:justify-self-end">
            <div className="grid grid-cols-2 gap-x-[6vw] gap-y-2 text-[clamp(18px,1.5vw,22px)] text-white/90">
              <ul className="space-y-2">
                {PAGES.map((l) => (
                  <li key={l.label}>
                    <a href={l.href} className="transition-colors hover:text-violet-300">
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
              <ul className="space-y-2">
                {SOCIALS.map((l) => (
                  <li key={l.label}>
                    <a href={l.href} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-violet-300">
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-12 md:mt-16">
              <a href={`tel:${PHONE.replace(/\s/g, "")}`} className="block text-[clamp(18px,1.6vw,24px)] text-violet-100/60 transition-colors hover:text-white">
                {PHONE}
              </a>
              <a
                href={`mailto:${EMAIL}`}
                className="mt-1 block bg-gradient-to-r from-white via-violet-200 to-fuchsia-300 bg-clip-text text-[clamp(26px,3vw,48px)] font-medium leading-tight tracking-[-0.02em] text-transparent transition-opacity hover:opacity-80"
              >
                {EMAIL}
              </a>
            </div>
          </div>
        </div>

        {/* big watermark: grains scatter around the cursor */}
        <div className="mt-auto pt-[8vh]">
          <GrainText text={BRAND} />
        </div>
      </div>
    </footer>
  );
}
