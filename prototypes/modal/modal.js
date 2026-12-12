/* shared harness: project switcher + open/close; each page supplies render(project, api) -> html and bind(root, project) */
window.Modal = function (render, bind) {
  document.addEventListener("DOMContentLoaded", () => {
    let i = 0;
    const bar = document.createElement("div"); bar.className = "stagebar";
    const scrim = document.createElement("div"); scrim.className = "scrim"; document.body.append(bar, scrim);
    const draw = () => { scrim.hidden = false; scrim.innerHTML = render(PROJECTS[i]); const x = scrim.querySelector(".x"); if (x) x.onclick = close; bind && bind(scrim, PROJECTS[i]); };
    const close = () => { scrim.hidden = true; };
    const mk = () => { bar.innerHTML = `<a href="index.html">← All</a><button data-theme-toggle>Light / dark</button>` + PROJECTS.map((p, n) => `<button data-i="${n}" aria-pressed="${n === i}">${p.title}</button>`).join("") + `<button data-open>Reopen</button>`;
      bar.querySelectorAll("[data-i]").forEach((b) => (b.onclick = () => { i = +b.dataset.i; mk(); draw(); })); bar.querySelector("[data-open]").onclick = draw;
      bar.querySelector("[data-theme-toggle]").onclick = () => { const r = document.documentElement; r.dataset.theme = r.dataset.theme === "dark" ? "light" : "dark"; localStorage.setItem("theme", r.dataset.theme); }; };
    scrim.addEventListener("click", (e) => { if (e.target === scrim) close(); }); addEventListener("keydown", (e) => e.key === "Escape" && close());
    document.body.insertAdjacentHTML("afterbegin", `<div style="padding:90px 6vw;color:var(--muted)"><h1 class="title">Work</h1><p>Page behind the modal. Esc or the × closes it; "Reopen" brings it back.</p></div>`);
    mk(); draw();
  });
};
const esc = (s) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
const chips = (p) => p.stack.map((s) => `<span class="chip">${esc(s)}</span>`).join(" ");
const hl = (p) => `<ul class="hl">${p.highlights.map((h) => `<li>${esc(h)}</li>`).join("")}</ul>`;
const visit = (p) => (p.link ? `<a class="cta" href="${p.link}" target="_blank" rel="noopener">Visit ↗</a>` : "");
