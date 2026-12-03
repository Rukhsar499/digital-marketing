"use client";
import { useEffect, useState } from "react";
import GlowTrail from "./GlowTrail";

/* Site-wide glowing cursor trail in your violet theme.
   Put <GlobalCursor /> once inside <body> in app/layout.tsx and it works on every page and section.
   It is skipped on devices with no mouse or trackpad (phones / tablets) to save battery and performance. */
export default function GlobalCursor() {
  const [hasMouse, setHasMouse] = useState(false);
  useEffect(() => {
    const m = matchMedia("(any-pointer: fine)");
    const f = () => setHasMouse(m.matches);
    f();
    m.addEventListener("change", f);
    return () => m.removeEventListener("change", f);
  }, []);

  if (!hasMouse) return null;

  return (
    <GlowTrail
      fullscreen
      style={{ zIndex: 58 }} // sits just under your Cursor.tsx ring (z-59) and dot (z-60)
      color="#8b5cf6" // violet-500: freshly drawn light
      secondaryColor="#d946ef" // fuchsia-500: the light cools to this as it drifts
      intensity={1.3}
      trailWidth={3}
      linger={1.2}
      glow={1.2}
      hotspot={0.8}
      followSpeed={0.6}
      clickBurst
      quality="medium"
      maxDevicePixelRatio={1.5}
      theme="dark"
    />
  );
}
