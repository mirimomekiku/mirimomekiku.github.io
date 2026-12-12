import { useEffect, useRef } from "react";

/* a smooth gradient whose glows drift in set directions */
const THEMES = {
  light: {
    base: "#fff0f4",
    glows: ["255,179,198,0.95", "255,143,171,0.55", "255,179,198,0.75"],
  },
  dark: {
    base: "#240d18",
    glows: ["120,36,70,0.85", "92,26,54,0.8", "120,36,70,0.6"],
  },
};

const GLOW_FPS = 30;

/* each glow travels in its own direction (viewport fractions per second) and bounces back at the edges */
const BLOBS = [
  { x: 0.1, y: 0.0, vx: 0.07, vy: 0.045, r: 0.5 },
  { x: 0.95, y: 0.55, vx: -0.055, vy: 0.062, r: 0.58 },
  { x: 0.4, y: 1.0, vx: 0.042, vy: -0.075, r: 0.46 },
];
const bounce = (v: number) => {
  const m = ((v % 2) + 2) % 2;
  return -0.15 + 1.3 * (m < 1 ? m : 2 - m);
};
export function PixelBackdrop() {
  const glowRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const glow = glowRef.current;
    const g = glow?.getContext("2d");
    if (!glow || !g) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W = 0, H = 0, raf = 0, lastGlow = 0;
    const theme = () => THEMES[document.documentElement.dataset.theme === "dark" ? "dark" : "light"];

    const size = () => {
      W = innerWidth; H = innerHeight;
      glow.width = Math.ceil(W / 2); glow.height = Math.ceil(H / 2);
    };
    const positions = (t: number) =>
      BLOBS.map((b) => ({ x: bounce(b.x + b.vx * t) * W, y: bounce(b.y + b.vy * t) * H, r: b.r * Math.max(W, H) }));

    const drawGlow = (t: number) => {
      const th = theme();
      g.setTransform(0.5, 0, 0, 0.5, 0, 0);
      g.fillStyle = th.base;
      g.fillRect(0, 0, W, H);
      positions(t).forEach((b, i) => {
        const grad = g.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
        grad.addColorStop(0, `rgba(${th.glows[i]})`);
        grad.addColorStop(1, `rgba(${th.glows[i].split(",").slice(0, 3).join(",")},0)`);
        g.fillStyle = grad;
        g.fillRect(0, 0, W, H);
      });
    };

    const frame = (now: number) => {
      const t = (now / 1000) * (reduced ? 0.25 : 1);
      drawGlow(t);
    };

    size();
    frame(performance.now());
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (now - lastGlow < 1000 / GLOW_FPS) return;
      lastGlow = now;
      if (document.documentElement.dataset.busy) return;
      frame(now);
    };
    raf = requestAnimationFrame(loop);
    const onResize = () => { size(); frame(performance.now()); };
    addEventListener("resize", onResize);
    const mo = new MutationObserver(() => { frame(performance.now()); });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("resize", onResize);
      mo.disconnect();
    };
  }, []);

  return (
    <>
      <canvas ref={glowRef} className="backdrop glow" aria-hidden="true" />
      <div className="backdrop grain" aria-hidden="true" />
    </>
  );
}
