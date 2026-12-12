import { useEffect, useRef, useState } from "react";
import { Check, Maximize2, RotateCw } from "lucide-react";
import { brands, checkpointScreens, type Brand, type BrandId } from "../types/brands";
import { CheckpointFan } from "./brand_marks";

type View = "overview" | "board" | "canvas" | "use";

/** Black or white, whichever reads better on the swatch. */
function inkOn(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [n >> 16, (n >> 8) & 255, n & 255].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.4 ? "#16121F" : "#FFFFFF";
}

function Mark({ id, mini }: { id: BrandId; mini?: boolean }) {
  if (id === "checkpoint") return <CheckpointFan className="mark fan" />;
  const src = id === "bigkas" ? "/assets/brand/work/bigkas/icon.webp" : "/assets/brand/work/adaptivehub/app-icon.webp";
  return <img className="mark app-icon" src={src} alt={mini ? "" : `${id === "bigkas" ? "Bigkas" : "AdaptiveHub"} app icon`} width="240" height="240" />;
}

function Palette({ brand }: { brand: Brand }) {
  const [copied, setCopied] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = async (hex: string) => {
    try { await navigator.clipboard.writeText(hex); } catch { /* the label still confirms the colour */ }
    setCopied(hex);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(""), 1800);
  };
  return (
    <ul className="bk-palette">
      {brand.palette.map((s) => (
        <li key={s.hex + s.name}>
          <button style={{ background: s.hex, color: inkOn(s.hex) }} onClick={() => copy(s.hex)} aria-label={`${s.name} ${s.hex}, copy to clipboard`}>
            <b>{s.name}</b>
            <span className="hex">{copied === s.hex ? <><Check size={13} aria-hidden="true" /> Copied</> : s.hex}</span>
            <small>{s.use}</small>
          </button>
        </li>
      ))}
    </ul>
  );
}

function Overview({ brand }: { brand: Brand }) {
  return (
    <div className="bk-overview">
      <div className="bk-lead">
        <div className="bk-lead-copy">
          <p className="bk-idea">{brand.idea}</p>
          <div className="bk-meta">
            {brand.tagline && <span className="bk-tag">“{brand.tagline}”</span>}
            <span>{brand.product}</span>
            {brand.status && <span className="bk-status">{brand.status}</span>}
          </div>
        </div>
        <div className="bk-stage" style={{ "--stage": brand.stage, "--stage-dark": brand.stageDark } as React.CSSProperties}>
          <Mark id={brand.id} />
        </div>
      </div>

      <section aria-labelledby="bk-pal">
        <h4 id="bk-pal">Colour <small>Click a swatch to copy it</small></h4>
        <Palette brand={brand} />
      </section>

      <div className="bk-cols">
        <section aria-labelledby="bk-type">
          <h4 id="bk-type">Type</h4>
          <ul className="bk-type">
            {brand.type.map((t) => (
              <li key={t.family}>
                <span className={`bk-aa${brand.id === "checkpoint" ? " gabarito" : ""}`} aria-hidden="true">Aa</span>
                <div><b>{t.family}</b><small>{t.role} · {t.note}</small></div>
              </li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="bk-rules">
          <h4 id="bk-rules">Rules I wrote</h4>
          <ol className="bk-rules">
            {brand.rules.map((r) => <li key={r}>{r}</li>)}
          </ol>
        </section>
        <section aria-labelledby="bk-pill">
          <h4 id="bk-pill">Principles</h4>
          <dl className="bk-pillars">
            {brand.pillars.map((p) => (<div key={p.title}><dt>{p.title}</dt><dd>{p.body}</dd></div>))}
          </dl>
        </section>
      </div>
    </div>
  );
}

function InUse() {
  return (
    <div className="bk-use">
      <section aria-labelledby="bk-lock">
        <h4 id="bk-lock">Lockups</h4>
        <div className="bk-lockups">
          <figure className="on-light"><img src="/assets/brand/work/checkpoint/checkpoint-lockup-horizontal-on-light.svg" alt="Checkpoint horizontal lockup on light" loading="lazy" /><figcaption>On light</figcaption></figure>
          <figure className="on-dark"><img src="/assets/brand/work/checkpoint/checkpoint-lockup-horizontal-on-dark.svg" alt="Checkpoint horizontal lockup on dark" loading="lazy" /><figcaption>On dark</figcaption></figure>
          <figure className="tiles"><span><img src="/assets/brand/work/checkpoint/checkpoint-icon-light.svg" alt="Checkpoint app icon, light" loading="lazy" /><img src="/assets/brand/work/checkpoint/checkpoint-icon-dark.svg" alt="Checkpoint app icon, dark" loading="lazy" /></span><figcaption>App icon tiles</figcaption></figure>
        </div>
      </section>
      <section aria-labelledby="bk-shots">
        <h4 id="bk-shots">In the app <small>Real screens, demo data</small></h4>
        <div className="bk-shots" data-lenis-prevent>
          {checkpointScreens.map((s) => (
            <figure key={s.src}><img src={s.url} alt={`Checkpoint ${s.label} screen`} loading="lazy" width="270" height="600" /><figcaption>{s.label}</figcaption></figure>
          ))}
        </div>
      </section>
    </div>
  );
}

/** A bundled interactive page (brand board or construction canvas), shown inside the site. */
function Embed({ src, title }: { src: string; title: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const [loaded, setLoaded] = useState(false);
  const [full, setFull] = useState(false);

  useEffect(() => {
    const on = () => setFull(document.fullscreenElement === wrap.current);
    document.addEventListener("fullscreenchange", on);
    return () => document.removeEventListener("fullscreenchange", on);
  }, []);

  return (
    <div className="bk-embed" ref={wrap}>
      <div className="bk-embed-bar">
        <span>{title}</span>
        <small>Scroll and click inside; it is the real, interactive page.</small>
        <button className="bk-tool" onClick={() => { setLoaded(false); frame.current?.contentWindow?.location.reload(); }} aria-label="Reload"><RotateCw size={15} aria-hidden="true" /></button>
        <button className="bk-tool" onClick={() => (full ? document.exitFullscreen() : wrap.current?.requestFullscreen?.())} aria-label={full ? "Exit full screen" : "Full screen"}><Maximize2 size={15} aria-hidden="true" /></button>
      </div>
      <div className="bk-frame">
        {!loaded && <p className="bk-loading" role="status">Loading {title}…</p>}
        <iframe
          ref={frame}
          src={src}
          title={title}
          onLoad={() => setLoaded(true)}
          sandbox="allow-scripts allow-same-origin allow-downloads allow-popups"
          referrerPolicy="no-referrer"
        />
      </div>
    </div>
  );
}

export function BrandScreen({ active, onActive }: { active: BrandId; onActive: (id: BrandId) => void }) {
  const brand = brands.find((b) => b.id === active) ?? brands[0];
  const [view, setView] = useState<View>("overview");

  const views: { id: View; label: string }[] = [
    { id: "overview", label: "Overview" },
    ...(brand.board ? [{ id: "board" as View, label: "Brand board" }] : []),
    ...(brand.canvas ? [{ id: "canvas" as View, label: "Construction canvas" }] : []),
    ...(brand.id === "checkpoint" ? [{ id: "use" as View, label: "In use" }] : []),
  ];
  const current = views.some((v) => v.id === view) ? view : "overview";

  return (
    <div className="frame section-frame brand">
      <div className="section-head">
        <h2 id="brand-title" className="display">Brand</h2>
        <p className="section-lede">Three identities, from first idea to a shipped design system. Each one opens its real brand board and construction canvas, right here.</p>
      </div>

      <div className="bk-picker" role="tablist" aria-label="Brand identities">
        {brands.map((b) => (
          <button key={b.id} role="tab" id={`bt-${b.id}`} aria-selected={b.id === brand.id} aria-controls="brand-panel" onClick={() => { onActive(b.id); setView("overview"); }}>
            <span className="bk-thumb" style={{ "--stage": b.stage, "--stage-dark": b.stageDark } as React.CSSProperties}><Mark id={b.id} mini /></span>
            <b>{b.name}</b>
            <small>{b.descriptor}</small>
          </button>
        ))}
      </div>

      <section id="brand-panel" role="tabpanel" aria-labelledby={`bt-${brand.id}`} className="bk-work blob">
        <header className="bk-bar">
          <div className="bk-title">
            <h3 className="display">{brand.name}</h3>
            <p>{brand.descriptor}</p>
          </div>
          <div className="bk-views" role="tablist" aria-label={`${brand.name} views`}>
            {views.map((v) => (
              <button key={v.id} role="tab" aria-selected={current === v.id} onClick={() => setView(v.id)}>{v.label}</button>
            ))}
          </div>
        </header>
        <div className="bk-body" key={brand.id + current}>
          {current === "overview" && <Overview brand={brand} />}
          {current === "board" && brand.board && <Embed src={brand.board} title={`${brand.name} brand board`} />}
          {current === "canvas" && brand.canvas && <Embed src={brand.canvas} title={`${brand.name} construction canvas`} />}
          {current === "use" && <InUse />}
        </div>
      </section>
    </div>
  );
}
