import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Expand, X } from "lucide-react";
import projects, { type ProjectInterface } from "./types/projects";
import { ChatDock } from "./component/chat_dock";
import images from "./types/images";
import { PixelBackdrop } from "./component/pixel_backdrop";
import { stackGroups, aiStack } from "./types/stack";
import { usageOf } from "./lib/stack_usage";
import { SoundScreen } from "./component/sound_screen";
import { BrandScreen } from "./component/brand_screen";
import { type BrandId } from "./types/brands";
import { PixelClouds } from "./component/pixel_clouds";
import { Landing } from "./component/landing";
import { PixelIcon, type PixelIconName } from "./component/pixel_icons";
import { ScrollTrigger } from "./lib/gsap";
import { SmoothScroll } from "./component/smooth_scroll";
import { usePageMotion } from "./hooks/page_motion";
import { ProjectCard } from "./component/project_card";
import { featured } from "./lib/project_meta";
import { ProjectDrawer } from "./component/project_drawer";
import { ExperienceLedger } from "./component/experience_ledger";
import { ProofStrip } from "./component/proof";
import { HowIWork } from "./component/how_i_work";
import { AboutCard } from "./component/about_card";

const orderedProjects = [...projects].sort((a, b) => {
  const rank = (name: string) => featured.includes(name) ? featured.indexOf(name) : featured.length;
  return rank(a.title) - rank(b.title);
});
const SCREENS = [
  { id: "work", label: "Work", icon: "work" },
  { id: "stack", label: "Stack", icon: "stack" },
  { id: "notes", label: "Notes", icon: "notes" },
  { id: "brand", label: "Brand", icon: "brand" },
  { id: "art", label: "Art", icon: "art" },
  { id: "sound", label: "Sound", icon: "sound" },
] as const satisfies readonly { id: string; label: string; icon: PixelIconName }[];
type Screen = (typeof SCREENS)[number]["id"];
const MOBILE = "(max-width: 760px)";
const subscribeMobile = (cb: () => void) => {
  const mq = matchMedia(MOBILE);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
const screenFromHash = (): Screen =>
  SCREENS.find((s) => s.id === location.hash.slice(1))?.id ?? "work";
const stackCells = [
  ...aiStack.map((t) => ({ ...t, group: "AI stack", ai: true })),
  ...stackGroups.flatMap((g) => g.items.map((t) => ({ ...t, group: g.label, ai: false }))),
];
const thumb = (src: string) => src.replace(/=w\d+$/, "=w640");

/** Remote art host sometimes rejects bursts of requests, so a failed thumbnail retries a couple of times. */
function retryImg(e: React.SyntheticEvent<HTMLImageElement>) {
  const img = e.currentTarget;
  const n = Number(img.dataset.retry ?? 0);
  if (n >= 3) return;
  img.dataset.retry = String(n + 1);
  const src = img.src;
  setTimeout(() => { img.src = ""; img.src = src; }, 1200 * (n + 1) + Math.random() * 800);
}

const TILTS = [-1.4, 1.6, 1.1, -1, 1.3, -1.7];
/** Pinned-wall columns follow the viewport: 3 on wide screens, 2 on laptops, 1 on phones. */
function useColumns() {
  const query = () => (matchMedia("(min-width: 1500px)").matches ? 3 : matchMedia("(min-width: 761px)").matches ? 2 : 1);
  const [n, setN] = useState(query);
  useEffect(() => {
    const on = () => setN(query());
    addEventListener("resize", on);
    return () => removeEventListener("resize", on);
  }, []);
  return n;
}

export default function App() {
  const [selected, setSelected] = useState<ProjectInterface | null>(null);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const cols = useColumns();
  const [intro, setIntro] = useState(true);
  const [stackFilter, setStackFilter] = useState("All");
  const [aboutOpen, setAboutOpen] = useState(false);
  const aboutTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [chatOpen, setChatOpen] = useState(false);
  const closeAbout = useCallback(() => setAboutOpen(false), []);
  /* the backdrop canvases sit out the first moments of a card opening so the entrance stays smooth */
  useEffect(() => {
    if (!aboutOpen && !chatOpen) return;
    const root = document.documentElement;
    root.dataset.busy = "1";
    const t = setTimeout(() => delete root.dataset.busy, 900);
    return () => { clearTimeout(t); delete root.dataset.busy; };
  }, [aboutOpen, chatOpen]);
  const [zoom, setZoom] = useState(false);
  const [artDir, setArtDir] = useState(1);
  const swipe = useRef<number | null>(null);
  const strip = useRef<HTMLDivElement>(null);
  const stepArt = (d: number) => {
    setArtDir(d);
    setZoom(false);
    setLightbox((i) => ((i ?? 0) + d + images.length) % images.length);
  };
  const artDialog = useRef<HTMLDialogElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const [screen, setScreen] = useState<Screen>(screenFromHash);
  const [brandId, setBrandId] = useState<BrandId>("checkpoint");
  /* the Brand screen embeds large interactive boards, so it is desktop-only */
  const mobile = useSyncExternalStore(subscribeMobile, () => matchMedia(MOBILE).matches, () => false);
  const screens = mobile ? SCREENS.filter((s) => s.id !== "brand") : SCREENS;
  useEffect(() => {
    if (mobile && screen === "brand") { history.replaceState(null, "", "#work"); setScreen("work"); }
  }, [mobile, screen]);
  usePageMotion(root);

  /* the command bar swaps screens; the hash keeps links like #art working */
  const go = (next: Screen) => {
    if (next === screen) return;
    history.replaceState(null, "", `#${next}`);
    setScreen(next);
    scrollTo({ top: 0 });
  };
  useEffect(() => {
    const onHash = () => setScreen(screenFromHash());
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAboutOpen(false);
      const t = e.target as HTMLElement;
      if (e.metaKey || e.ctrlKey || e.altKey || t.closest("input, textarea, dialog, [contenteditable]")) return;
      const hit = (matchMedia(MOBILE).matches ? SCREENS.filter((s) => s.id !== "brand") : SCREENS)[Number(e.key) - 1];
      if (hit) { history.replaceState(null, "", `#${hit.id}`); setScreen(hit.id); scrollTo({ top: 0 }); }
    };
    addEventListener("hashchange", onHash);
    addEventListener("keydown", onKey);
    return () => { removeEventListener("hashchange", onHash); removeEventListener("keydown", onKey); };
  }, []);
  /* strips and scroll reveals measure on show, so re-measure once the new screen is visible */
  useEffect(() => {
    dispatchEvent(new Event("resize"));
    ScrollTrigger.refresh();
  }, [screen]);

  useEffect(() => {
    const d = artDialog.current;
    if (!d) return;
    if (lightbox !== null && !d.open) d.showModal();
    if (lightbox === null && d.open) d.close();
    if (lightbox !== null) {
      /* keep the current thumbnail centred, and warm the neighbours */
      strip.current?.querySelector<HTMLElement>(`[data-i="${lightbox}"]`)?.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
      [lightbox - 1, lightbox + 1].forEach((n) => { const im = images[(n + images.length) % images.length]; new Image().src = im.src; });
    }
  }, [lightbox]);

  const visible = orderedProjects;
  /* projects with a company are work; the rest are personal. Phones stack them: work, then personal as a 2x2 grid */
  const workList = visible.filter((p) => p.group);
  const personalList = visible.filter((p) => !p.group);
  const neighbour = (d: number) =>
    selected ? orderedProjects[(orderedProjects.indexOf(selected) + d + orderedProjects.length) % orderedProjects.length] : null;

  return (
    <SmoothScroll>
    <div id="home" ref={root}>
      {intro && <Landing onDone={() => setIntro(false)} />}
      <PixelBackdrop />
      <PixelClouds screen={SCREENS.findIndex((sc) => sc.id === screen)} />
      <svg className="sr-only" width="0" height="0" aria-hidden="true" focusable="false">
        <filter id="scrib-live-a" x="-3%" y="-3%" width="106%" height="106%">
          <feTurbulence type="fractalNoise" baseFrequency="0.03 0.04" numOctaves="2" seed="3">
            <animate attributeName="seed" values="3;8;5;12;1" dur="1s" calcMode="discrete" repeatCount="indefinite" />
          </feTurbulence>
          <feDisplacementMap in="SourceGraphic" scale="4" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <filter id="scrib-live-b" x="-3%" y="-3%" width="106%" height="106%">
          <feTurbulence type="fractalNoise" baseFrequency="0.045 0.025" numOctaves="2" seed="11">
            <animate attributeName="seed" values="11;2;9;4;7" dur="1s" calcMode="discrete" repeatCount="indefinite" />
          </feTurbulence>
          <feDisplacementMap in="SourceGraphic" scale="4" xChannelSelector="G" yChannelSelector="R" />
        </filter>
        <filter id="ps1-warp" x="-5%" y="-10%" width="110%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.015 0.04" numOctaves="1" seed="2">
            <animate attributeName="seed" values="2;7;4;9;1;6" dur="1.2s" calcMode="discrete" repeatCount="indefinite" />
          </feTurbulence>
          <feDisplacementMap in="SourceGraphic" scale="4" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <filter id="px" x="0" y="0" width="100%" height="100%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="0.5" result="soft" />
          <feFlood x="1" y="1" width="1" height="1" />
          <feComposite width="2" height="2" />
          <feTile result="grid" />
          <feComposite in="soft" in2="grid" operator="in" />
          <feMorphology operator="dilate" radius="0.5" />
          <feComponentTransfer>
            <feFuncA type="discrete" tableValues="0 1 1 1" />
          </feComponentTransfer>
        </filter>
        <filter id="scrib-bar-a" x="-1%" y="-150%" width="102%" height="400%">
          <feTurbulence type="fractalNoise" baseFrequency="0.02 0.09" numOctaves="2" seed="3" />
          <feDisplacementMap in="SourceGraphic" scale="4" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <filter id="scrib-bar-b" x="-1%" y="-150%" width="102%" height="400%">
          <feTurbulence type="fractalNoise" baseFrequency="0.03 0.07" numOctaves="2" seed="11" />
          <feDisplacementMap in="SourceGraphic" scale="4" xChannelSelector="G" yChannelSelector="R" />
        </filter>
        <filter id="scrib-a" x="-3%" y="-3%" width="106%" height="106%">
          <feTurbulence type="fractalNoise" baseFrequency="0.03 0.04" numOctaves="2" seed="3" />
          <feDisplacementMap in="SourceGraphic" scale="3" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <filter id="scrib-b" x="-3%" y="-3%" width="106%" height="106%">
          <feTurbulence type="fractalNoise" baseFrequency="0.045 0.025" numOctaves="2" seed="11" />
          <feDisplacementMap in="SourceGraphic" scale="3.5" xChannelSelector="G" yChannelSelector="R" />
        </filter>
      </svg>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <ChatDock open={chatOpen} setOpen={setChatOpen} />

      <div className="shell">
        <h1 id="hero-title" className="sr-only">Building apps people love.</h1>

      <main id="main">
        <section id="work" className="section work" aria-labelledby="work-title" hidden={screen !== "work"}>
          <div className="frame section-frame">
            <ProofStrip />
            <ExperienceLedger />
            {cols === 1 ? (
              <>
                <div className="section-head cards-head">
                  <h2 id="work-title" className="display">Work</h2>
                </div>
                <div className="cards wall">
                  <div className="wall-col">
                    {workList.map((p, i) => (
                      <ProjectCard key={p.title} project={p} tilt={TILTS[i % TILTS.length]} onOpen={() => setSelected(p)} />
                    ))}
                  </div>
                </div>
                <div className="section-head cards-head">
                  <h2 id="personal-title" className="display">Personal</h2>
                </div>
                <div className="personal-grid" role="list" aria-labelledby="personal-title">
                  {personalList.map((p, i) => (
                    <div role="listitem" key={p.title}>
                      <ProjectCard project={p} tilt={TILTS[i % TILTS.length]} onOpen={() => setSelected(p)} />
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="split">
                <div className="split-col">
                  <h2 id="work-title" className="display">Work</h2>
                  <div className="split-list">
                    {workList.map((p, i) => (
                      <ProjectCard key={p.title} project={p} tilt={TILTS[i % TILTS.length]} onOpen={() => setSelected(p)} />
                    ))}
                  </div>
                </div>
                <div className="split-col personal">
                  <h2 id="personal-title" className="display">Personal</h2>
                  <div className="split-list">
                    {personalList.map((p, i) => (
                      <ProjectCard key={p.title} project={p} tilt={TILTS[(i + 3) % TILTS.length]} onOpen={() => setSelected(p)} />
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        <section id="stack" className="section" aria-labelledby="stack-title" hidden={screen !== "stack"}>
          <div className="frame section-frame">
            <div className="section-head">
              <h2 id="stack-title" className="display">Stack</h2>
            </div>
            <div className="filters-row" role="group" aria-label="Filter stack">
              {["All", "AI stack", ...stackGroups.map((g) => g.label)].map((n) => (
                <button key={n} aria-pressed={stackFilter === n} data-ai={n === "AI stack" || undefined} onClick={() => setStackFilter(n)}>
                  {n}
                </button>
              ))}
            </div>
            <ul className="index-grid" aria-label="Stack">
              {stackCells.map((t, i) => {
                const u = usageOf(t.name);
                const shown = u.projects.slice(0, 5);
                const tipId = `tip-${t.icon}`;
                return (
                  <li
                    key={t.name}
                    tabIndex={0}
                    aria-describedby={tipId}
                    className={`cell blob${t.ai ? " ai" : ""}${stackFilter !== "All" && stackFilter !== t.group ? " dim" : ""}`}
                  >
                    <span className="cell-n" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                    {t.ai && <span className="cell-badge">AI</span>}
                    <span
                      className="si"
                      aria-hidden="true"
                      style={{ WebkitMaskImage: `url(/assets/stack/${t.icon}.png)`, maskImage: `url(/assets/stack/${t.icon}.png)` }}
                    />
                    <span className="cell-name">
                      <strong>{t.name}</strong>
                      <small>{t.group}</small>
                    </span>
                    <span id={tipId} role="tooltip" className="cell-tip">
                      <b>Used in</b>
                      {shown.length > 0 && (
                        <span>{shown.join(", ")}{u.projects.length > shown.length ? ` +${u.projects.length - shown.length} more` : ""}</span>
                      )}
                      {u.roles.length > 0 && <span className="tip-at">At {u.roles.join(", ")}</span>}
                      {u.note && <span>{u.note}</span>}
                      {!shown.length && !u.roles.length && !u.note && <span>Day-to-day tooling.</span>}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        <section id="brand" className="section" aria-labelledby="brand-title" hidden={screen !== "brand"}>
          <BrandScreen active={brandId} onActive={setBrandId} />
        </section>

        <section id="art" className="section" aria-labelledby="art-title" hidden={screen !== "art"}>
          <div className="frame section-frame">
            <div className="section-head">
              <h2 id="art-title" className="display">Art</h2>
            </div>
            <div className="art-masonry">
              {images.map((image, i) => (
                <button key={image.src} className="art-card blob" onClick={() => setLightbox(i)} aria-label={`View artwork ${i + 1}`}>
                  <img
                    src={thumb(image.src)}
                    alt={`Personal artwork ${i + 1}`}
                    width={image.width}
                    height={image.height}
                    loading="lazy"
                    onError={retryImg}
                  />
                </button>
              ))}
            </div>
          </div>
        </section>

        <section id="sound" className="section" aria-labelledby="sound-title" hidden={screen !== "sound"}>
          <div className="frame section-frame">
            <div className="section-head">
              <h2 id="sound-title" className="display">Sound</h2>
            </div>
            <SoundScreen />
          </div>
        </section>

        <section id="notes" className="section" aria-labelledby="notes-title" hidden={screen !== "notes"}>
          <div className="frame section-frame">
            <div className="section-head">
              <h2 id="notes-title" className="display">How I work</h2>
            </div>
            <HowIWork />
          </div>
        </section>
      </main>
      </div>

      {aboutOpen && <AboutCard onClose={closeAbout} />}

      <nav className="cmdbar" aria-label="Screens">
        <div className="cmdbar-in">
          <div className="cmd-side">
            <button
              className="cmd"
              aria-label="About me"
              aria-expanded={aboutOpen}
              aria-controls="about"
              data-on={aboutOpen || undefined}
              onClick={() => { clearTimeout(aboutTimer.current); setAboutOpen((o) => !o); }}
            >
              <PixelIcon name="info" size={18} />
              <span>About me</span>
            </button>
          </div>
          <div className="cmd-mid">
            {screens.map((sc, i) => (
              <button
                key={sc.id}
                className="cmd"
                aria-label={sc.label}
                aria-current={screen === sc.id ? "page" : undefined}
                onClick={() => go(sc.id)}
              >
                <PixelIcon name={sc.icon} size={18} />
                <span>{sc.label}</span>
                <kbd aria-hidden="true">{i + 1}</kbd>
              </button>
            ))}
          </div>
          <div className="cmd-side end">
            <button
              className="cmd"
              aria-label={chatOpen ? "Close chat" : "Open chat"}
              aria-expanded={chatOpen}
              aria-controls="chatwin"
              data-on={chatOpen || undefined}
              onClick={() => { if (!chatOpen) { clearTimeout(aboutTimer.current); setAboutOpen(false); } setChatOpen((o) => !o); }}
            >
              <PixelIcon name="chat" size={18} />
              <span>Ask about me</span>
            </button>
          </div>
        </div>
      </nav>

      <ProjectDrawer
        selected={selected}
        onClose={() => setSelected(null)}
        prev={neighbour(-1)}
        next={neighbour(1)}
        onOpen={setSelected}
      />

      <dialog
        ref={artDialog}
        className="sheet art viewer"
        data-lenis-prevent
        aria-label="Artwork viewer"
        onClose={() => { setLightbox(null); setZoom(false); }}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") stepArt(-1);
          if (e.key === "ArrowRight") stepArt(1);
          if (e.key === "Home") { setArtDir(-1); setLightbox(0); setZoom(false); }
          if (e.key === "End") { setArtDir(1); setLightbox(images.length - 1); setZoom(false); }
          if (e.key.toLowerCase() === "z") setZoom((z) => !z);
        }}
      >
        {lightbox !== null && (
          <div className="viewer-body">
            <header className="viewer-top">
              <p className="viewer-count"><b>{String(lightbox + 1).padStart(3, "0")}</b> / {images.length}</p>
              <div className="viewer-actions">
                <button className="viewer-btn" aria-label={zoom ? "Fit to screen" : "Zoom in"} aria-pressed={zoom} onClick={() => setZoom((z) => !z)}><Expand size={18} /></button>
                <a className="viewer-btn" href={images[lightbox].src} target="_blank" rel="noreferrer" aria-label="Open original"><ArrowUpRight size={18} /></a>
                <button className="viewer-btn" autoFocus aria-label="Close artwork" onClick={() => setLightbox(null)}><X size={18} /></button>
              </div>
            </header>
            <div
              className="viewer-stage"
              onPointerDown={(e) => { swipe.current = e.clientX; }}
              onPointerUp={(e) => {
                if (swipe.current === null || zoom) return;
                const dx = e.clientX - swipe.current;
                swipe.current = null;
                if (Math.abs(dx) > 60) stepArt(dx < 0 ? 1 : -1);
              }}
            >
              <button className="viewer-nav prev" aria-label="Previous artwork" onClick={() => stepArt(-1)}><ArrowLeft size={22} /></button>
              <figure key={lightbox} className={`viewer-fig${zoom ? " zoom" : ""}`} data-dir={artDir} onClick={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                e.currentTarget.style.setProperty("--ox", `${((e.clientX - r.left) / r.width) * 100}%`);
                e.currentTarget.style.setProperty("--oy", `${((e.clientY - r.top) / r.height) * 100}%`);
                setZoom((z) => !z);
              }}>
                <img src={images[lightbox].src} alt={`Personal artwork ${lightbox + 1}`} onError={retryImg} />
              </figure>
              <button className="viewer-nav next" aria-label="Next artwork" onClick={() => stepArt(1)}><ArrowRight size={22} /></button>
            </div>
            <div className="viewer-strip" ref={strip} role="listbox" aria-label="All artworks">
              {images.map((im, i) => (
                <button key={im.src} role="option" aria-selected={i === lightbox} data-i={i} onClick={() => { setArtDir(i > lightbox ? 1 : -1); setLightbox(i); setZoom(false); }}>
                  <img src={thumb(im.src)} alt="" loading="lazy" onError={retryImg} />
                </button>
              ))}
            </div>
            <p className="viewer-hint">← → browse · Z zoom · Esc close</p>
          </div>
        )}
      </dialog>
    </div>
    </SmoothScroll>
  );
}
