import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Moon, Sun } from "lucide-react";

export function ThemeToggle() {
  const [dark, setDark] = useState(
    () => document.documentElement.dataset.theme === "dark",
  );
  const btn = useRef<HTMLButtonElement>(null);
  function apply(next: "light" | "dark") {
    document.documentElement.dataset.theme = next;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", next === "dark" ? "#081C15" : "#F0FAF2");
    try {
      localStorage.setItem("theme", next);
    } catch {
      /* the choice still applies for this visit */
    }
    setDark(next === "dark");
  }
  function toggle() {
    const next = dark ? "light" : "dark";
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return apply(next);
    const root = document.documentElement;
    if (!document.startViewTransition) {
      /* fallback: fade colours for half a second */
      root.classList.add("theme-fade");
      apply(next);
      setTimeout(() => root.classList.remove("theme-fade"), 600);
      return;
    }
    /* circular reveal that grows out of the toggle button */
    const r = btn.current!.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const t = document.startViewTransition(() => flushSync(() => apply(next)));
    t.ready.then(() =>
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 750, easing: "cubic-bezier(.65,0,.25,1)", pseudoElement: "::view-transition-new(root)" },
      ),
    );
  }
  return (
    <button
      ref={btn}
      className="theme-toggle"
      onClick={toggle}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      aria-pressed={dark}
    >
      <Sun className="sun" size={16} aria-hidden="true" />
      <Moon className="moon" size={16} aria-hidden="true" />
    </button>
  );
}
