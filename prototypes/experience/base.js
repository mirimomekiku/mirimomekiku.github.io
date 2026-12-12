/* shared helpers for the experience prototypes: theme, scribble filters, bottom bar, date maths */
(function () {
  const root = document.documentElement;
  root.dataset.theme = localStorage.getItem("theme") || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  const f = (id, bf, seed, sc, xy) => `<filter id="${id}" x="-3%" y="-3%" width="106%" height="106%"><feTurbulence type="fractalNoise" baseFrequency="${bf}" numOctaves="2" seed="${seed}"/><feDisplacementMap in="SourceGraphic" scale="${sc}" xChannelSelector="${xy[0]}" yChannelSelector="${xy[1]}"/></filter>`;
  const bar = (id, bf, seed, xy) => `<filter id="${id}" x="-1%" y="-150%" width="102%" height="400%"><feTurbulence type="fractalNoise" baseFrequency="${bf}" numOctaves="2" seed="${seed}"/><feDisplacementMap in="SourceGraphic" scale="4" xChannelSelector="${xy[0]}" yChannelSelector="${xy[1]}"/></filter>`;
  document.addEventListener("DOMContentLoaded", () => {
    document.body.insertAdjacentHTML("afterbegin", `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${f("sa", "0.03 0.04", 3, 3, "RG")}${f("sb", "0.045 0.025", 11, 3.5, "GR")}${bar("sbar-a", "0.02 0.09", 3, "RG")}${bar("sbar-b", "0.03 0.07", 11, "GR")}</svg>`);
    document.body.insertAdjacentHTML("beforeend", `<nav class="bar"><span>(i) About me</span><span class="mid"><b>Work</b><span>Stack</span><span>Art</span><span>Sound</span></span><span>Ask about me</span></nav>`);
    const t = document.querySelector("[data-theme-toggle]");
    if (t) t.onclick = () => { root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark"; localStorage.setItem("theme", root.dataset.theme); };
  });
  const M = ["january","february","march","april","may","june","july","august","september","october","november","december"];
  const parse = (s) => { const [m, y] = s.trim().toLowerCase().split(/\s+/); return /current/.test(m) ? new Date() : new Date(+y, M.indexOf(m), 1); };
  const X = {
    split: (pos) => { const m = pos.match(/^(.*?)\s*\((.*)\)$/); return m ? { title: m[1], org: m[2] } : { title: pos, org: "" }; },
    range: (period) => { const [a, b] = period.split(/\s+-\s+/); return { start: parse(a), end: b ? parse(b) : parse(a), current: /current/i.test(period) }; },
    months: (period) => { const { start, end } = X.range(period); return Math.max(1, (end.getFullYear() - start.getFullYear()) * 12 + end.getMonth() - start.getMonth() + (/-/.test(period) ? 0 : 1)); },
    dur: (n) => (n >= 12 ? `${Math.floor(n / 12)} yr${n % 12 ? ` ${n % 12} mo` : ""}` : `${n} mo`),
    esc: (s) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c])),
    details: (e) => (e.details.length ? `<details><summary>Details</summary><ul class="d">${e.details.map((d) => `<li>${X.esc(d)}</li>`).join("")}</ul></details>` : ""),
    chips: (e, n) => e.skills.slice(0, n || 99).map((s) => `<span class="chip">${X.esc(s)}</span>`).join(" "),
  };
  window.X = X;
})();
