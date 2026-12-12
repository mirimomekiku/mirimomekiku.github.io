import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Check, Copy, Download, X } from "lucide-react";
import { ThemeToggle } from "./theme_toggle";
import { PixelIcon } from "./pixel_icons";
import { CV_URL, EMAIL, GITHUB, LINKEDIN } from "../lib/contact";

const NOW = [
  { org: "Oronikola", href: "https://oronikola.org" },
  { org: "CK Publishing" },
  { org: "Antimony", href: "https://whipo.ph/" },
] as const;

const ZONE = "Asia/Manila";
const clock = new Intl.DateTimeFormat("en-GB", { timeZone: ZONE, hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
const weekday = new Intl.DateTimeFormat("en-US", { timeZone: ZONE, weekday: "long" });

/** My commits cluster 8am–5pm PHT, Monday to Saturday. */
function status(d: Date) {
  const hour = Number(clock.format(d).slice(0, 2));
  const day = weekday.format(d);
  return day !== "Sunday" && hour >= 8 && hour < 18;
}

export function AboutCard({ onClose }: { onClose: () => void }) {
  const [copied, setCopied] = useState(false);
  const [now, setNow] = useState(() => new Date());
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const online = status(now);
  const [hh, mm] = clock.format(now).split(":");

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 10000);
    return () => clearInterval(id);
  }, []);

  /* click outside closes it; the About button in the bar toggles it itself */
  useEffect(() => {
    const away = (e: PointerEvent) => {
      if (!(e.target as HTMLElement).closest('#about, [aria-controls="about"], dialog')) onClose();
    };
    addEventListener("pointerdown", away);
    return () => { removeEventListener("pointerdown", away); clearTimeout(timer.current); };
  }, [onClose]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      location.href = `mailto:${EMAIL}`;
    }
  };

  return (
    <section id="about" className="about-card side blob live ab2" role="dialog" aria-label="About me">
      <header className="ab2-head">
        <img className="ab2-mark" src="/assets/brand/blue-eddy-icon.svg" alt="" width="52" height="52" />
        <div className="ab2-id">
          <h2>Jhon Lloyd Viernes</h2>
          <p>@mirimomekiku · software developer</p>
        </div>
        <ThemeToggle />
        <button className="ab2-close" autoFocus aria-label="Close profile card" onClick={onClose}>
          <X size={16} aria-hidden="true" />
        </button>
      </header>

      <p className="ab2-bio">
        I build mobile apps, web platforms and the systems behind them.
      </p>

      <div className="ab2-grid">
        <div className="ab2-tile ab2-clock" role="timer" aria-label={`Local time in Cagayan de Oro, ${hh}:${mm}`}>
          <small>Cagayan de Oro</small>
          <b>{hh}<i>:</i>{mm}</b>
          <span className={online ? "on" : ""}>
            <em aria-hidden="true" />
            {online ? "Likely online" : "Likely offline"}
          </span>
        </div>
        <div className="ab2-tile ab2-now">
          <small>Right now</small>
          <ul>
            {NOW.map((n) => (
              <li key={n.org}>
                {"href" in n ? (
                  <a href={n.href} target="_blank" rel="noreferrer">{n.org}<ArrowUpRight size={12} aria-hidden="true" /></a>
                ) : (
                  <span>{n.org}</span>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="ab2-actions">
        <a className="shape-btn primary ab2-mail" href={`mailto:${EMAIL}`}>Email me <ArrowUpRight size={15} aria-hidden="true" /></a>
        <button className={`shape-btn sq copy${copied ? " done" : ""}`} onClick={copy} aria-label="Copy email address">
          {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
          <span className="copy-label" role="status">{copied ? "Copied" : ""}</span>
        </button>
      </div>

      <div className="ab2-links">
        <a className="shape-btn" href={CV_URL} target="_blank" rel="noreferrer"><Download size={15} aria-hidden="true" />CV</a>
        <a className="shape-btn" href={LINKEDIN} target="_blank" rel="noreferrer"><PixelIcon name="linkedin" size={15} />LinkedIn</a>
        <a className="shape-btn" href={GITHUB} target="_blank" rel="noreferrer"><PixelIcon name="github" size={15} />GitHub</a>
      </div>
    </section>
  );
}
