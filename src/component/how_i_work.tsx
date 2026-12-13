import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { aiPoints, aiUse, habits, wouldChange } from "../types/featured";
import { Contact } from "./contact";

const SECTIONS = [
  { id: "n-habits", label: "Habits" },
  { id: "n-ai", label: "AI use" },
  { id: "n-next", label: "Next" },
  { id: "n-contact", label: "Contact" },
] as const;

export function HowIWork() {
  const [open, setOpen] = useState<Set<number>>(() => new Set([0]));
  const [active, setActive] = useState<string>(SECTIONS[0].id);
  const [stuck, setStuck] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const nav = useRef<HTMLElement>(null);
  const all = open.size === habits.length;

  const toggle = (i: number) =>
    setOpen((cur) => {
      const next = new Set(cur);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });

  /* on phones the nav is see-through until it pins to the top; height is 0 while the screen is hidden */
  useEffect(() => {
    const check = () => {
      const r = nav.current?.getBoundingClientRect();
      if (r) setStuck(r.height > 0 && r.top <= 0.5);
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    return () => window.removeEventListener("scroll", check);
  }, []);

  /* the side nav follows the section nearest the top of the viewport */
  useEffect(() => {
    const els = SECTIONS.map((s) => document.getElementById(s.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (hit) setActive(hit.target.id);
      },
      { rootMargin: "-20% 0px -60% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const jump = (id: string) => {
    setActive(id);
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById(id)?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  };

  return (
    <div className="notes" ref={root}>
      <nav className={stuck ? "notes-nav stuck" : "notes-nav"} ref={nav} aria-label="On this page">
        <p className="notes-nav-h">On this page</p>
        <ul>
          {SECTIONS.map((s) => (
            <li key={s.id}>
              <button aria-current={active === s.id || undefined} onClick={() => jump(s.id)}>{s.label}</button>
            </li>
          ))}
        </ul>
      </nav>

      <div className="notes-main">
        <p className="notes-intro">
          Written from my commit history, May 4 – Dec 11, 2026. Six habits that let me move between Flutter, Laravel,
          React Native and Node without leaving a mess behind, each with the number that backs it.
        </p>

        <section id="n-habits" className="notes-sec" aria-labelledby="n-habits-h">
          <div className="notes-sec-head">
            <h3 id="n-habits-h">Six habits</h3>
            <button
              className="notes-all"
              onClick={() => setOpen(all ? new Set() : new Set(habits.map((_, i) => i)))}
            >
              {all ? "Collapse all" : "Expand all"}
            </button>
          </div>
          <ol className="habit-list">
            {habits.map((h, i) => {
              const isOpen = open.has(i);
              return (
                <li key={h.title} className={`habit-row blob${isOpen ? " open" : ""}`}>
                  <h4>
                    <button aria-expanded={isOpen} aria-controls={`habit-${i}`} onClick={() => toggle(i)}>
                      <span className="habit-n" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                      <span className="habit-t">{h.title}</span>
                      <span className="habit-stat">
                        <b>{h.stat.value}</b>
                        <small>{h.stat.label}</small>
                      </span>
                      <ChevronDown className="habit-chev" size={18} aria-hidden="true" />
                    </button>
                  </h4>
                  <div id={`habit-${i}`} className="habit-fold" role="region" aria-hidden={!isOpen}>
                    <div className="habit-inner">
                      <p>{h.body}</p>
                      <span className="chip">{h.where}</span>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </section>

        <section id="n-ai" className="notes-sec" aria-labelledby="n-ai-h">
          <h3 id="n-ai-h">How I use AI</h3>
          <p className="notes-lede">{aiUse}</p>
          <ul className="ai-points">
            {aiPoints.map((a) => (
              <li key={a.title} className="blob">
                <h4>{a.title}</h4>
                <p>{a.body}</p>
              </li>
            ))}
          </ul>
        </section>

        <section id="n-next" className="notes-sec" aria-labelledby="n-next-h">
          <h3 id="n-next-h">What I would do differently</h3>
          <ul className="next-list">
            {wouldChange.map((w) => (
              <li key={w}>
                <span className="next-box" aria-hidden="true" />
                {w}
              </li>
            ))}
          </ul>
        </section>

        <div id="n-contact">
          <Contact />
        </div>
      </div>
    </div>
  );
}
