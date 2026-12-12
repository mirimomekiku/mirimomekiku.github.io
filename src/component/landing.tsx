import { useEffect, useRef, useState } from "react";

/* Intro: pixel clouds close in from the top and bottom edges, hold, then lift away to reveal the main screen.
   Plays by itself on load (no scrolling), and is skipped for reduced motion or with a click / Esc. */
const PX = 8;
const NAME = "mirimomekiku";
const TAGLINE = "software developer · cagayan de oro";
/* timeline in seconds */
const FILL_START = 2.4, FILL_END = 5.6, HOLD_END = 5.9, REVEAL_END = 7.1;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const TONES = {
  light: ["#ffffff", "#e9f8ee", "#b7e4c7", "#74C69D"],
  dark: ["#40916C", "#2D6A4F", "#1B4332", "#0E2A20"],
};

const hash = (x: number, y: number) => {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
};
const sm = (t: number) => t * t * (3 - 2 * t);
const noise = (x: number, y: number) => {
  const xi = Math.floor(x), yi = Math.floor(y), u = sm(x - xi), v = sm(y - yi);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
};
const fbm = (x: number, y: number) => noise(x, y) * 0.55 + noise(x * 2.1, y * 2.1) * 0.3 + noise(x * 4.3, y * 4.3) * 0.15;
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const easeOut = (t: number) => 1 - Math.pow(1 - clamp(t), 3);

export function Landing({ onDone }: { onDone: () => void }) {
  const cv = useRef<HTMLCanvasElement>(null);
  const hero = useRef<HTMLDivElement>(null);
  const [typed, setTyped] = useState("");
  const done = useRef(false);

  useEffect(() => {
    const root = document.documentElement;
    const finish = () => {
      if (done.current) return;
      done.current = true;
      delete root.dataset.busy;
      root.dataset.intro = "in";
      setTimeout(() => { delete root.dataset.intro; }, 1600);
      onDone();
    };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { delete root.dataset.intro; done.current = true; onDone(); return; }
    root.dataset.intro = "hold";
    root.dataset.busy = "1"; /* park the background canvases while this plays */

    const g = cv.current!.getContext("2d")!;
    let cols = 0, rows = 0, raf = 0, last = 0, started = false;
    const t0 = performance.now();
    const size = () => { cols = Math.ceil(innerWidth / PX); rows = Math.ceil(innerHeight / PX); cv.current!.width = cols; cv.current!.height = rows; };
    size();
    addEventListener("resize", size);

    const draw = (now: number) => {
      const t = (now - t0) / 1000;
      const c = easeOut((t - FILL_START) / (FILL_END - FILL_START));
      const r = clamp((t - HOLD_END) / (REVEAL_END - HOLD_END));
      if (hero.current) hero.current.style.opacity = String(clamp(1 - c * 1.7));
      if (r > 0 && !started) { started = true; root.dataset.intro = "in"; delete root.dataset.busy; overlayBg(false); }
      if (t >= REVEAL_END) return finish();
      const tones = TONES[root.dataset.theme === "dark" ? "dark" : "light"];
      g.clearRect(0, 0, cols, rows);
      const ox = t * 1.6;
      for (let y = 0; y < rows; y++) {
        const ey = Math.min(y, rows - 1 - y) / (rows / 2);
        const bias = Math.pow(1 - ey, 1.5) * 0.9 - 0.55 + c * 1.25;
        for (let x = 0; x < cols; x++) {
          const n = fbm((x + ox) * 0.04, y * 0.09 + t * 0.012);
          const bay = BAYER[(y & 3) * 4 + (x & 3)] / 16;
          const v = n * 0.9 + bias + (bay - 0.5) * 0.08;
          const solid = c > 0.97; /* fully covered: no gaps anywhere */
          if (!solid && v < 0.6) continue;
          if (!solid && v < 0.68 && bay > 0.55) continue;
          if (r > 0) {
            const jit = (fbm(x * 0.09, y * 0.09) - 0.5) * 0.35;
            if (y / rows + jit < r * 1.5 - 0.25) continue; /* lift away from the top */
          }
          const tv = n * 0.95 + (1 - ey) * 0.28 + (bay - 0.5) * 0.1;
          g.fillStyle = v < 0.68 ? tones[3] : tv > 0.82 ? tones[0] : tv > 0.62 ? tones[1] : tv > 0.42 ? tones[2] : tones[3];
          g.fillRect(x, y, 1, 1);
        }
      }
    };
    const overlayBg = (on: boolean) => { const el = cv.current?.parentElement; if (el) el.dataset.bg = on ? "1" : ""; };
    overlayBg(true);
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (now - last < 1000 / 30) return;
      last = now;
      draw(now);
    };
    raf = requestAnimationFrame(loop);

    let k = 0;
    const tw = setTimeout(function step() { setTyped(TAGLINE.slice(0, ++k)); if (k < TAGLINE.length) setTimeout(step, 32); }, 1200);
    const skip = (e: Event) => { if (e instanceof KeyboardEvent && e.key !== "Escape") return; finish(); };
    addEventListener("keydown", skip); addEventListener("pointerdown", skip);
    return () => { cancelAnimationFrame(raf); clearTimeout(tw); removeEventListener("resize", size); removeEventListener("keydown", skip); removeEventListener("pointerdown", skip); delete root.dataset.busy; };
  }, [onDone]);

  return (
    <div className="landing" data-bg="1" role="presentation">
      <canvas ref={cv} className="landing-clouds" aria-hidden="true" />
      <div ref={hero} className="landing-hero">
        <span className="landing-sun" />
        <h1 className="landing-name" aria-label={NAME}>
          {NAME.split("").map((ch, i) => (
            <span key={i} aria-hidden="true" style={{ "--i": i } as React.CSSProperties}>{ch}</span>
          ))}
        </h1>
        <p className="landing-tw">{typed}</p>
      </div>
    </div>
  );
}
