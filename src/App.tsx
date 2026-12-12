import { Fragment, useEffect, useRef, useState, type CSSProperties, type UIEvent } from "react";
import { flushSync } from "react-dom";
import { ArrowLeft, ArrowRight, ArrowUpRight, Expand, Moon, Sun, X } from "lucide-react";
import projects, { type ProjectInterface } from "./types/projects";
import { ChatDock } from "./component/chat_dock";
import images from "./types/images";
import { PixelBackdrop } from "./component/pixel_backdrop";
import experience from "./types/experience";
import { duration, isCurrent, monthsIn, splitRole, startLabel } from "./lib/period";
import { PsClock } from "./component/ps_clock";
import { stackGroups, aiStack } from "./types/stack";
import { playlistNotes, spotifyPlaylists } from "./types/sound";
import { PixelClouds } from "./component/pixel_clouds";
import { Landing } from "./component/landing";
import { PixelIcon, type PixelIconName } from "./component/pixel_icons";
import { ScrollTrigger } from "./lib/gsap";
import { SmoothScroll } from "./component/smooth_scroll";
import { usePageMotion } from "./hooks/page_motion";

const EMAIL = "viernes.jhonlloydd@gmail.com";
const LINKEDIN = "https://www.linkedin.com/in/jhon-lloyd-viernes/";
const GITHUB = "https://github.com/dlord213";
const featured = ["AdaptiveHub LMS", "Whipo", "Adaptive Station"];
const orderedProjects = [...projects].sort((a, b) => {
  const rank = (name: string) => featured.includes(name) ? featured.indexOf(name) : featured.length;
  return rank(a.title) - rank(b.title);
});
const playlists = [
  { id: "1852158159", title: ". untitled ." },
  { id: "1653426820", title: "[ 1 ]" },
  { id: "1447603840", title: "- self" },
  { id: "1440835774", title: "MAY 18." },
];
const SCREENS = [
  { id: "work", label: "Work", icon: "work" },
  { id: "stack", label: "Stack", icon: "stack" },
  { id: "art", label: "Art", icon: "art" },
  { id: "sound", label: "Sound", icon: "sound" },
] as const satisfies readonly { id: string; label: string; icon: PixelIconName }[];
type Screen = (typeof SCREENS)[number]["id"];
const screenFromHash = (): Screen =>
  SCREENS.find((s) => s.id === location.hash.slice(1))?.id ?? "work";
const thumb = (src: string) => src.replace(/=w\d+$/, "=w640");

function categoriesOf(project: ProjectInterface) {
  return (
    project.category ??
    ["Web", "Mobile"].filter((c) =>
      c === "Web"
        ? project.devices.includes("Web")
        : /Android|Windows|Linux/.test(project.devices),
    )
  );
}

function ThemeToggle() {
  const [dark, setDark] = useState(
    () => document.documentElement.dataset.theme === "dark",
  );
  const btn = useRef<HTMLButtonElement>(null);
  function apply(next: "light" | "dark") {
    document.documentElement.dataset.theme = next;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", next === "dark" ? "#240d18" : "#fff0f4");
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

/** Card art: the first screenshot fills the frame (object-fit: cover), pinned to the top. */
function Cover({ project }: { project: ProjectInterface }) {
  const src = project.images?.[0];
  if (!src)
    return (
      <div className="cover plain">
        <span>{project.title}</span>
      </div>
    );
  return <img className="cover-img" src={src} alt="" loading="lazy" />;
}

/** Remote art host sometimes rejects bursts of requests, so a failed thumbnail retries a couple of times. */
function retryImg(e: React.SyntheticEvent<HTMLImageElement>) {
  const img = e.currentTarget;
  const n = Number(img.dataset.retry ?? 0);
  if (n >= 3) return;
  img.dataset.retry = String(n + 1);
  const src = img.src;
  setTimeout(() => { img.src = ""; img.src = src; }, 1200 * (n + 1) + Math.random() * 800);
}

/** Cards lean toward the pointer in coarse 2-degree steps, like a low frame-rate 3D object. */
function tilt3d(e: React.PointerEvent<HTMLElement>) {
  if (e.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  const q = (v: number) => Math.round(v / 2) * 2;
  el.style.setProperty("--ry", `${q(((e.clientX - r.left) / r.width - 0.5) * 16)}deg`);
  el.style.setProperty("--rx", `${q(-((e.clientY - r.top) / r.height - 0.5) * 14)}deg`);
}
function untilt(e: React.PointerEvent<HTMLElement>) {
  e.currentTarget.style.removeProperty("--ry");
  e.currentTarget.style.removeProperty("--rx");
}

const stackCells = [
  ...aiStack.map((t) => ({ ...t, group: "AI stack", ai: true })),
  ...stackGroups.flatMap((g) => g.items.map((t) => ({ ...t, group: g.label, ai: false }))),
];
const timeline = [...experience].reverse();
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

function ProjectCard({
  project,
  tilt,
  onOpen,
}: {
  project: ProjectInterface;
  tilt: number;
  onOpen: () => void;
}) {
  const tags = [project.group ?? "Personal", ...categoriesOf(project).slice(0, 2)];
  return (
    <article className={`card blob${featured.includes(project.title) ? " featured" : ""}`} style={{ "--rot": `${tilt}deg`, "--ry0": `${tilt * 2.6}deg` } as CSSProperties} onPointerMove={tilt3d} onPointerLeave={untilt}>
      <span className="card-shadow" aria-hidden="true" />
      <span className="card-edge" aria-hidden="true" />
      <span className="tape" aria-hidden="true" />
      <button className="card-hit" onClick={onOpen} aria-label={`Open ${project.title}`} />
      <div className="card-media">
        <Cover project={project} />
      </div>
      <div className="card-body">
        <h3>
          {project.title}
          {(project.link || project.store) && <ArrowUpRight size={16} aria-hidden="true" />}
        </h3>
        <p className="card-desc">{project.description}</p>
        <p className="card-tags">{tags.join(" · ")}</p>
      </div>
    </article>
  );
}

export default function App() {
  const [selected, setSelected] = useState<ProjectInterface | null>(null);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const cols = useColumns();
  const [intro, setIntro] = useState(true);
  const [openExp, setOpenExp] = useState<string | null>(null);
  const [stackFilter, setStackFilter] = useState("All");
  const [aboutOpen, setAboutOpen] = useState(false);
  const aboutTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [chatOpen, setChatOpen] = useState(false);
  /* the backdrop canvases sit out the first moments of a card opening so the entrance stays smooth */
  useEffect(() => {
    if (!aboutOpen && !chatOpen) return;
    const root = document.documentElement;
    root.dataset.busy = "1";
    const t = setTimeout(() => delete root.dataset.busy, 900);
    return () => { clearTimeout(t); delete root.dataset.busy; };
  }, [aboutOpen, chatOpen]);
  const [drawerTab, setDrawerTab] = useState("d-overview");
  const drawerTabs = selected
    ? [
        { id: "d-overview", label: "About" },
        ...(selected.highlights ? [{ id: "d-highlights", label: "Highlights" }] : []),
        ...(selected.images ? [{ id: "d-screens", label: "Screens" }] : []),
        { id: "d-stack", label: "Stack" },
      ]
    : [];
  const jumpTo = (id: string) => {
    setDrawerTab(id);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const onDrawerScroll = (e: UIEvent<HTMLDialogElement>) => {
    const d = e.currentTarget;
    const atEnd = d.scrollTop + d.clientHeight >= d.scrollHeight - 4;
    let cur = drawerTabs[0]?.id ?? "d-overview";
    for (const t of drawerTabs) {
      const el = document.getElementById(t.id);
      if (el && el.getBoundingClientRect().top - d.getBoundingClientRect().top <= 140) cur = t.id;
    }
    setDrawerTab(atEnd ? drawerTabs[drawerTabs.length - 1].id : cur);
  };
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
  const projectDialog = useRef<HTMLDialogElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const [screen, setScreen] = useState<Screen>(screenFromHash);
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
      const hit = SCREENS[Number(e.key) - 1];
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
    const d = projectDialog.current;
    if (!d) return;
    if (selected) setDrawerTab("d-overview");
    if (selected && !d.open) d.showModal();
    if (!selected && d.open) d.close();
  }, [selected]);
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
        <filter id="scrib-bar-a" x="-1%" y="-150%" width="102%" height="400%">
          <feTurbulence type="fractalNoise" baseFrequency="0.02 0.09" numOctaves="2" seed="3" />
          <feDisplacementMap in="SourceGraphic" scale="4" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <filter id="scrib-bar-b" x="-1%" y="-150%" width="102%" height="400%">
          <feTurbulence type="fractalNoise" baseFrequency="0.03 0.07" numOctaves="2" seed="11" />
          <feDisplacementMap in="SourceGraphic" scale="4" xChannelSelector="G" yChannelSelector="R" />
        </filter>
        <filter id="ps1-warp" x="-5%" y="-10%" width="110%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035 0.05" numOctaves="1" seed="1" result="n">
            <animate attributeName="seed" values="1;4;2;7;3" dur="0.8s" calcMode="discrete" repeatCount="indefinite" />
          </feTurbulence>
          <feDisplacementMap in="SourceGraphic" in2="n" scale="3" xChannelSelector="R" yChannelSelector="G" />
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
            <div className="section-head">
              <h2 id="exp-title" className="display">Experience</h2>
            </div>
            <div className="rule" aria-hidden="true" />
            <table className="ledger">
              <thead>
                <tr><th>When</th><th>Role</th><th>Stack</th><th>Length</th></tr>
              </thead>
              <tbody>
                {timeline.map((e) => {
                  const key = e.position + e.period;
                  const { title, org } = splitRole(e.position);
                  const open = openExp === key;
                  return (
                    <Fragment key={key}>
                      <tr className={`ledger-row${open ? " open" : ""}`}>
                        <td className="l-when">
                          {e.period}
                          {isCurrent(e.period) && <span className="exp-now"> [••]</span>}
                        </td>
                        <td className="l-role">
                          <button aria-expanded={open} onClick={() => setOpenExp(open ? null : key)}>
                            <span className="v">{title}</span>
                            <small>{org}</small>
                          </button>
                        </td>
                        <td className="l-stack">
                          {e.skills.slice(0, 5).map((k) => <span key={k} className="chip">{k}</span>)}
                        </td>
                        <td className="l-len">{duration(monthsIn(e.period))}</td>
                      </tr>
                      <tr className={`ledger-more${open ? " open" : ""}`} aria-hidden={!open}>
                        <td colSpan={4}>
                          <div className="ledger-fold">
                            <div className="ledger-inner">
                              <div className="ledger-box blob">
                                <p>{e.description}</p>
                                {e.details && (
                                  <ul>
                                    {e.details.map((d) => <li key={d}>{d}</li>)}
                                  </ul>
                                )}
                              </div>
                            </div>
                          </div>
                        </td>
                      </tr>
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
            <div className="rule" aria-hidden="true" />
            <p className="ledger-sum">
              <span>{timeline.length} roles</span>
              <span>Since {startLabel(timeline[timeline.length - 1].period)}</span>
              <span>{new Set(timeline.flatMap((e) => e.skills)).size} skills listed</span>
            </p>
            <div className="section-head cards-head">
              <h2 id="work-title" className="display">Work</h2>
            </div>
            <div className="cards wall">
              {Array.from({ length: cols }, (_, c) => (
                <div key={c} className="wall-col" style={{ "--off": `${[0, 96, 44][c] ?? 0}px` } as CSSProperties}>
                  {visible.map((p, i) => i % cols === c && (
                    <ProjectCard key={p.title} project={p} tilt={TILTS[i % TILTS.length]} onOpen={() => setSelected(p)} />
                  ))}
                </div>
              ))}
            </div>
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
              {stackCells.map((t, i) => (
                <li
                  key={t.name}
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
                </li>
              ))}
            </ul>
          </div>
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
            <h3 className="sound-h sound-h-lists">Spotify</h3>
            <div className="rule" aria-hidden="true" />
            <div className="playlists spotify">
              {spotifyPlaylists.map((pl, i) => (
                <div key={pl.id} className="sound-card blob">
                  <header className="pl-head">
                    <span className="pl-n">{String(i + 1).padStart(2, "0")}</span>
                    <div>
                      <h4>{pl.title}</h4>
                      <p>Spotify playlist</p>
                    </div>
                  </header>
                  <iframe
                    title={`Spotify playlist: ${pl.title}`}
                    width="100%"
                    height="352"
                    loading="lazy"
                    allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                    src={`https://open.spotify.com/embed/playlist/${pl.id}?utm_source=generator&theme=0`}
                  />
                </div>
              ))}
            </div>

            <h3 className="sound-h sound-h-lists">SoundCloud</h3>
            <div className="rule" aria-hidden="true" />
            <div className="playlists">
              {playlists.map((pl, i) => (
                <div key={pl.id} className="sound-card blob">
                  <header className="pl-head">
                    <span className="pl-n">{String(i + 1).padStart(2, "0")}</span>
                    <div>
                      <h4>{pl.title}</h4>
                      <p>{playlistNotes[pl.id] ?? "SoundCloud playlist"}</p>
                    </div>
                  </header>
                  <iframe
                    title={`SoundCloud playlist: ${pl.title}`}
                    width="100%"
                    height="166"
                    loading="lazy"
                    allow="autoplay"
                    src={`https://w.soundcloud.com/player/?url=https%3A//api.soundcloud.com/playlists/${pl.id}&color=%23fb6f92&auto_play=false&hide_related=true&show_comments=false`}
                  />
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
      </div>

      {aboutOpen && (
        <section id="about" className="about-card side blob live" aria-label="About me">
            <div className="side-top">
              <span className="logo">
                <img className="logo-mark" src="/assets/brand/blue-eddy-icon.svg" alt="" width="30" height="30" />
                mirimomekiku
              </span>
              <ThemeToggle />
            </div>
  
            <div className="side-block">
              <p className="hero-sub">
                <b>i’m mirimomekiku,</b> a software developer from Cagayan de Oro. i build mobile apps, web experiences, and the systems behind them.
              </p>
            </div>
  
            <div className="side-block">
              <div>
                <ul className="status" aria-label="Status">
                  <li>
                    <span className="bracket" aria-hidden="true">[<i>••</i>]</span>
                    <span className="when-label">at the moment</span>
                  </li>
                  <li>
                    <span className="bracket off" aria-hidden="true">[  ]</span>
                    <span className="when-label">in the future</span>
                  </li>
                </ul>
                <p className="side-text">currently at <a href="https://oronikola.org" target="_blank" rel="noreferrer">[@oronikola]</a></p>
                <p className="side-text">i’m building adaptive products: apps, learning platforms, and the backends behind them.</p>
                <p className="side-text">on the side, i draw pixel art, make music, and tinker with games.</p>
              </div>
            </div>
  
            <PsClock />

          <p className="reach">
              <span>reach out to me at,</span>
              <span className="reach-links">
                <a className="icon-link wob" href={`mailto:${EMAIL}`} aria-label="Email" title="mail"><PixelIcon name="mail" /></a>
                <a className="icon-link wob" href={GITHUB} target="_blank" rel="noreferrer" aria-label="GitHub" title="github"><PixelIcon name="github" /></a>
                <a className="icon-link wob" href={LINKEDIN} target="_blank" rel="noreferrer" aria-label="LinkedIn" title="linkedin"><PixelIcon name="linkedin" /></a>
              </span>
            </p>
          </section>
      )}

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
            {SCREENS.map((sc, i) => (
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

      <dialog
        ref={projectDialog}
        className="sheet drawer"
        data-lenis-prevent
        onScroll={onDrawerScroll}
        aria-labelledby="sheet-title"
        onClose={() => setSelected(null)}
        onClick={(e) => e.target === e.currentTarget && setSelected(null)}
      >
        {selected && (
          <div className="sheet-body drawer-body">
            <header className="drawer-head">
              <div className="drawer-title">
                <p className="sheet-tag">
                  {selected.group ?? "Personal"} · {selected.devices}
                  {selected.year ? ` · ${selected.year}` : ""}
                </p>
                <h2 id="sheet-title">{selected.title}</h2>
              </div>
              {selected.link && (
                <a className="btn btn-dark drawer-visit" href={selected.link} target="_blank" rel="noreferrer">
                  Visit <ArrowUpRight size={14} />
                </a>
              )}
              <button className="icon" autoFocus aria-label="Close project" onClick={() => setSelected(null)}>
                <X size={18} />
              </button>
            </header>
            <div className="drawer-inner">
              <section id="d-overview" className="drawer-sec">
                <p className="sheet-desc">{selected.description}</p>
                {selected.store && (
                  <a className="btn btn-dark" href={selected.store} target="_blank" rel="noreferrer">
                    Google Play <ArrowUpRight size={14} />
                  </a>
                )}
                {!selected.link && !selected.store && (
                  <p className="muted">Professional project — public links aren’t listed.</p>
                )}
              </section>
              {selected.highlights && (
                <section id="d-highlights" className="drawer-sec">
                  <h3 className="drawer-h">Highlights</h3>
                  <ul className="highlights">
                    {selected.highlights.map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ul>
                </section>
              )}
              {selected.images && (
                <section id="d-screens" className="drawer-sec">
                  <h3 className="drawer-h">Screenshots</h3>
                  <div className="drawer-shots">
                    {selected.images.map((src, i) => (
                      <figure key={src}>
                        <img src={src} alt={`${selected.title} screenshot ${i + 1}`} loading="lazy" />
                        <figcaption>Screen {i + 1} of {selected.images!.length}</figcaption>
                      </figure>
                    ))}
                  </div>
                </section>
              )}
              <section id="d-stack" className="drawer-sec">
                <h3 className="drawer-h">Stack</h3>
                <p className="drawer-chips">
                  {selected.stack.map((k) => (
                    <span key={k} className="chip">{k}</span>
                  ))}
                </p>
              </section>
            </div>
            <nav className="drawer-tabs" aria-label="Jump to section">
              {drawerTabs.map((t) => (
                <button key={t.id} aria-current={drawerTab === t.id || undefined} onClick={() => jumpTo(t.id)}>
                  {t.label}
                </button>
              ))}
            </nav>
          </div>
        )}
      </dialog>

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
