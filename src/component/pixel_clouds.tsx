import { useEffect, useRef } from "react";

const PX = 6; /* canvas pixel size on screen */
const ROWS = 42;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const TONES = {
  light: { soft: "rgba(255,255,255,.5)", solid: "rgba(255,255,255,.88)" },
  dark: { soft: "rgba(255,143,171,.10)", solid: "rgba(255,179,198,.2)" },
};

const hash = (x: number, y: number) => {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
};
const smooth = (t: number) => t * t * (3 - 2 * t);
function noise(x: number, y: number) {
  const xi = Math.floor(x), yi = Math.floor(y);
  const u = smooth(x - xi), v = smooth(y - yi);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
const fbm = (x: number, y: number) => noise(x, y) * 0.55 + noise(x * 2.1, y * 2.1) * 0.3 + noise(x * 4.3, y * 4.3) * 0.15;

/** Dithered pixel clouds that drift sideways and glide to a new patch of sky whenever the screen changes. */
export function PixelClouds({ screen }: { screen: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const target = useRef(screen);
  target.current = screen;

  useEffect(() => {
    const cv = ref.current;
    const g = cv?.getContext("2d");
    if (!cv || !g) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let cols = 0, raf = 0, last = 0, shift = target.current * 46;
    const size = () => { cols = Math.ceil(innerWidth / PX); cv.width = cols; cv.height = ROWS; };

    const draw = (t: number) => {
      const dark = document.documentElement.dataset.theme === "dark";
      const tone = TONES[dark ? "dark" : "light"];
      g.clearRect(0, 0, cols, ROWS);
      const ox = t * 1.4 + shift;
      for (let y = 0; y < ROWS; y++) {
        const fall = 1 - y / ROWS;
        for (let x = 0; x < cols; x++) {
          const n = fbm((x + ox) * 0.035, y * 0.085 + t * 0.012 + shift * 0.01);
          const v = n * 0.95 + fall * 0.42 - 0.18 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * 0.1;
          if (v < 0.6) continue;
          g.fillStyle = v > 0.74 ? tone.solid : tone.soft;
          g.fillRect(x, y, 1, 1);
        }
      }
    };

    size();
    draw(performance.now() / 1000);
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (now - last < 1000 / 14) return; /* chunky frame rate suits the pixels */
      last = now;
      if (document.documentElement.dataset.busy) return;
      shift += (target.current * 46 - shift) * 0.08;
      draw(now / 1000);
    };
    if (!reduced) raf = requestAnimationFrame(loop);
    const redraw = () => { size(); draw(performance.now() / 1000); };
    addEventListener("resize", redraw);
    const mo = new MutationObserver(redraw);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => { cancelAnimationFrame(raf); removeEventListener("resize", redraw); mo.disconnect(); };
  }, []);

  return (
    <canvas
      ref={ref}
      className="clouds"
      aria-hidden="true"
      style={{ maskImage: "linear-gradient(#000 40%, transparent)", WebkitMaskImage: "linear-gradient(#000 40%, transparent)" }}
    />
  );
}
