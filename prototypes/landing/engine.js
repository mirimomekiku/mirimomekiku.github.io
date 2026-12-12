/* Shared landing engine.
   Landing.init({ reveal, tones?, px? })
   - a full-viewport pixel-cloud canvas: clouds hang from the top and rise from the bottom
   - scroll fills them toward the middle (coverage c: 0..1), then a hold, then the reveal mask (r: 0..1) clears them
   - the main-screen mock sits beneath; it plays its entrance animation when the reveal starts
   reveal: "lift" | "dissolve" | "part" | "iris" | "scan" */
(function () {
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const hash = (x, y) => { let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
  const sm = (t) => t * t * (3 - 2 * t);
  const noise = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), u = sm(x - xi), v = sm(y - yi); const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
  const fbm = (x, y) => noise(x, y) * 0.55 + noise(x * 2.1, y * 2.1) * 0.3 + noise(x * 4.3, y * 4.3) * 0.15;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = (t) => 1 - Math.pow(1 - clamp(t), 3);
  const TONES = {
    light: ["#ffffff", "#ffeef2", "#ffd3de", "#ffb3c6"],
    dark: ["#8a3560", "#6a2a4b", "#4d2038", "#3a1727"],
  };
  const E = {
    state: { c: 0, r: 0, p: 0 },
    init(cfg) {
      const px = cfg.px || 8, mode = cfg.reveal || "lift";
      const cv = document.getElementById("clouds"), g = cv.getContext("2d"), main = document.getElementById("main"), hero = document.getElementById("hero");
      let cols = 0, rows = 0;
      const size = () => { cols = Math.ceil(innerWidth / px); rows = Math.ceil(innerHeight / px); cv.width = cols; cv.height = rows; };
      size(); addEventListener("resize", size);
      const vh = () => innerHeight;
      const FILL_END = 1.7, HOLD_END = 2.1, REVEAL_END = 3.3;
      let lastDraw = 0, dirty = true;
      const progress = () => {
        const y = scrollY / vh();
        E.state.p = y;
        E.state.c = ease(y / FILL_END);
        E.state.r = clamp((y - HOLD_END) / (REVEAL_END - HOLD_END));
        if (E.state.r > 0.04) main.classList.add("in"); else if (E.state.r < 0.005) main.classList.remove("in");
        hero.style.opacity = String(clamp(1 - E.state.c * 1.7));
        document.getElementById("prog").textContent = E.state.r >= 1 ? "main screen" : E.state.r > 0 ? "revealing…" : E.state.c >= 1 ? "covered" : "clouds " + Math.round(E.state.c * 100) + "%";
        if (cfg.onProgress) cfg.onProgress(E.state);
        dirty = true;
      };
      addEventListener("scroll", progress, { passive: true }); progress();
      const draw = (t) => {
        const { c, r } = E.state;
        const tones = TONES[document.documentElement.dataset.theme === "dark" ? "dark" : "light"];
        g.clearRect(0, 0, cols, rows);
        if (r >= 1) { cv.style.display = "none"; return; } cv.style.display = "";
        const ox = t * 1.6;
        for (let y = 0; y < rows; y++) {
          const ey = Math.min(y, rows - 1 - y) / (rows / 2); /* 0 at the edges, 1 mid-screen */
          const bias = Math.pow(1 - ey, 1.5) * 0.9 - 0.55 + c * 1.25;
          for (let x = 0; x < cols; x++) {
            const n = fbm((x + ox) * 0.04, y * 0.09 + t * 0.012);
            const bay = BAYER[(y & 3) * 4 + (x & 3)] / 16;
            const v = n * 0.9 + bias + (bay - 0.5) * 0.08;
            if (v < 0.6) continue;
            if (v < 0.68 && bay > 0.55) continue; /* dithered fringe */
            if (r > 0) {
              const nx = x / cols, ny = y / rows, jit = (fbm(x * 0.09, y * 0.09) - 0.5) * 0.35;
              let gone = false;
              if (mode === "lift") gone = ny + jit < r * 1.5 - 0.25;
              else if (mode === "dissolve") gone = hash(x, y) + jit * 0.4 < r * 1.25 - 0.1;
              else if (mode === "part") gone = Math.abs(nx - 0.5) * 2 + jit < r * 1.4 - 0.2;
              else if (mode === "iris") gone = Math.hypot((nx - 0.5) * (cols / rows), ny - 0.5) / 0.95 + jit * 0.5 < r * 1.25 - 0.1;
              else gone = Math.abs(ny - 0.5) * 2 + jit * 0.3 < r * 1.2 - 0.1;
              if (gone) continue;
            }
            const tv = n * 0.95 + (1 - ey) * 0.28 + (bay - 0.5) * 0.1;
            g.fillStyle = v < 0.68 ? tones[3] : tv > 0.82 ? tones[0] : tv > 0.62 ? tones[1] : tv > 0.42 ? tones[2] : tones[3];
            g.fillRect(x, y, 1, 1);
          }
        }
      };
      const loop = (now) => { requestAnimationFrame(loop); if (now - lastDraw < 1000 / 20) return; if (!dirty && !E.state.c && !E.state.r && false) return; lastDraw = now; draw(now / 1000); dirty = false; };
      requestAnimationFrame(loop);
      /* controls */
      let auto = 0;
      const play = () => { cancelAnimationFrame(auto); scrollTo(0, 0); const max = document.documentElement.scrollHeight - vh(), t0 = performance.now(), D = 11000;
        const step = (now) => { const k = clamp((now - t0) / D); scrollTo(0, max * (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2)); if (k < 1) auto = requestAnimationFrame(step); }; setTimeout(() => (auto = requestAnimationFrame(step)), 500); };
      document.getElementById("play").onclick = play;
      document.getElementById("top").onclick = () => { cancelAnimationFrame(auto); scrollTo({ top: 0, behavior: "smooth" }); };
      addEventListener("wheel", () => cancelAnimationFrame(auto), { passive: true }); addEventListener("touchstart", () => cancelAnimationFrame(auto), { passive: true });
      document.getElementById("theme").onclick = () => { const r = document.documentElement; r.dataset.theme = r.dataset.theme === "dark" ? "light" : "dark"; localStorage.setItem("theme", r.dataset.theme); };
      if (cfg.autoplay !== false && !location.search.includes("noauto") && !matchMedia("(prefers-reduced-motion: reduce)").matches) setTimeout(() => { if (scrollY < 5) play(); }, 3500);
    },
  };
  /* page scaffolding */
  const esc = (s) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
  const f = (id, bf, seed, sc, xy) => `<filter id="${id}" x="-3%" y="-3%" width="106%" height="106%"><feTurbulence type="fractalNoise" baseFrequency="${bf}" numOctaves="2" seed="${seed}"/><feDisplacementMap in="SourceGraphic" scale="${sc}" xChannelSelector="${xy[0]}" yChannelSelector="${xy[1]}"/></filter>`;
  const barf = (id, bf, seed, xy) => `<filter id="${id}" x="-1%" y="-150%" width="102%" height="400%"><feTurbulence type="fractalNoise" baseFrequency="${bf}" numOctaves="2" seed="${seed}"/><feDisplacementMap in="SourceGraphic" scale="4" xChannelSelector="${xy[0]}" yChannelSelector="${xy[1]}"/></filter>`;
  document.documentElement.dataset.theme = localStorage.getItem("theme") || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  E.scaffold = function (variant) {
    const cards = (window.PROJECTS || []).concat(window.PROJECTS || []).slice(0, 6).map((p, i) => `<article class="mcard blob" style="--i:${i};--r:${i % 2 ? -3 : 3}deg"><i class="tape"></i><div class="im"><img src="${p.images[0]}" alt=""></div><h3>${esc(p.title)}</h3><p>${esc(p.devices)}</p></article>`).join("");
    document.body.insertAdjacentHTML("afterbegin", `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${f("sa", "0.03 0.04", 3, 3, "RG")}${f("sb", "0.045 0.025", 11, 3.5, "GR")}${barf("sbar-a", "0.02 0.09", 3, "RG")}${barf("sbar-b", "0.03 0.07", 11, "GR")}</svg>
<div id="main" class="${variant}"><div class="inner"><h2 class="mt">Work</h2><div class="grid">${cards}</div></div><nav class="bar"><span>(i) About me</span><span class="mid"><b>Work</b><span>Stack</span><span>Art</span><span>Sound</span></span><span>Ask about me</span></nav></div>
<canvas id="clouds"></canvas>
<div id="ctl"><a href="index.html">← All</a><button id="play">▶ Play</button><button id="top">↑ Top</button><button id="theme">Light / dark</button><span>or just scroll</span></div><div id="prog"></div><div id="spacer"></div>`);
  };
  window.Landing = E;
})();
