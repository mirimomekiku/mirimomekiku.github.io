import { useEffect, useRef, useState, type UIEvent } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from "lucide-react";
import { type ProjectInterface } from "../types/projects";
import { categoriesOf } from "../lib/project_meta";

interface Props {
  selected: ProjectInterface | null;
  onClose: () => void;
  prev: ProjectInterface | null;
  next: ProjectInterface | null;
  onOpen: (p: ProjectInterface) => void;
}

export function ProjectDrawer({ selected, onClose, prev, next, onOpen }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [tab, setTab] = useState("d-overview");
  const tabs = selected
    ? [
        { id: "d-overview", label: "About" },
        ...(selected.highlights ? [{ id: "d-highlights", label: "Highlights" }] : []),
        ...(selected.images ? [{ id: "d-screens", label: "Screens" }] : []),
        { id: "d-stack", label: "Stack" },
      ]
    : [];
  const jumpTo = (id: string) => {
    setTab(id);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const onScroll = (e: UIEvent<HTMLDialogElement>) => {
    const d = e.currentTarget;
    const atEnd = d.scrollTop + d.clientHeight >= d.scrollHeight - 4;
    let cur = tabs[0]?.id ?? "d-overview";
    for (const t of tabs) {
      const el = document.getElementById(t.id);
      if (el && el.getBoundingClientRect().top - d.getBoundingClientRect().top <= 180) cur = t.id;
    }
    setTab(atEnd ? tabs[tabs.length - 1].id : cur);
  };
  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (selected) { setTab("d-overview"); d.scrollTo({ top: 0 }); }
    if (selected && !d.open) d.showModal();
    if (!selected && d.open) d.close();
  }, [selected]);

  return (
    <dialog
      ref={dialog}
      className="sheet drawer pd"
      data-lenis-prevent
      onScroll={onScroll}
      aria-labelledby="sheet-title"
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      {selected && (
        <div className="pd-body">
          <div className="pd-sticky">
          <header className="pd-top">
            <div className="pd-title">
              <p className="pd-tag">{selected.group ?? "Personal"}{selected.year ? ` · ${selected.year}` : ""}</p>
              <h2 id="sheet-title">{selected.title}</h2>
            </div>
            <div className="pd-btns">
              {selected.link && (
                <a className="shape-btn primary" href={selected.link} target="_blank" rel="noreferrer">
                  Visit <ArrowUpRight size={15} aria-hidden="true" />
                </a>
              )}
              <button className="shape-btn sq" autoFocus aria-label="Close project" onClick={onClose}>
                <X size={18} aria-hidden="true" />
              </button>
            </div>
          </header>
          <nav className="pd-tabs" aria-label="Jump to section">
            {tabs.map((t) => (
              <button key={t.id} aria-current={tab === t.id || undefined} onClick={() => jumpTo(t.id)}>{t.label}</button>
            ))}
          </nav>
          </div>

          <div className="pd-inner">
            <section id="d-overview" className="pd-sec">
              <div className="pd-hero" style={{ background: selected.tint }}>
                <p className="pd-desc">{selected.description}</p>
                {selected.impact && (
                  <p className="pd-impact">
                    <b>{selected.impact.value}</b>
                    <span>{selected.impact.label}</span>
                  </p>
                )}
                <ul className="pd-facts" aria-label="Quick facts">
                  <li><small>Runs on</small>{selected.devices}</li>
                  <li><small>Type</small>{categoriesOf(selected).join(", ") || "Software"}</li>
                  {selected.year && <li><small>Year</small>{selected.year}</li>}
                </ul>
              </div>
              {(selected.store || (!selected.link && !selected.store)) && (
                <div className="pd-links">
                  {selected.store && (
                    <a className="shape-btn" href={selected.store} target="_blank" rel="noreferrer">
                      Google Play <ArrowUpRight size={15} aria-hidden="true" />
                    </a>
                  )}
                  {!selected.link && !selected.store && (
                    <p className="muted">{selected.note ?? "Professional project — public links aren’t listed."}</p>
                  )}
                </div>
              )}
            </section>

            {selected.highlights && (
              <section id="d-highlights" className="pd-sec">
                <h3 className="pd-h">Highlights</h3>
                <ol className="pd-points">
                  {selected.highlights.map((h, i) => (
                    <li key={h}><span aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>{h}</li>
                  ))}
                </ol>
              </section>
            )}

            {selected.images && (
              <section id="d-screens" className="pd-sec">
                <h3 className="pd-h">Screenshots <small>{selected.images.length}</small></h3>
                <div className="pd-shots" tabIndex={0} aria-label={`${selected.title} screenshots, scroll sideways`}>
                  {selected.images.map((src, i) => (
                    <figure key={src}>
                      <img src={src} alt={`${selected.title} screenshot ${i + 1}`} loading="lazy" decoding="async" />
                      <figcaption>{i + 1} / {selected.images!.length}</figcaption>
                    </figure>
                  ))}
                </div>
              </section>
            )}

            <section id="d-stack" className="pd-sec">
              <h3 className="pd-h">Stack</h3>
              <p className="drawer-chips">
                {selected.stack.map((k) => <span key={k} className="chip">{k}</span>)}
              </p>
            </section>

            <footer className="pd-foot" aria-label="Other projects">
              {prev && (
                <button onClick={() => onOpen(prev)}>
                  <ArrowLeft size={16} aria-hidden="true" />
                  <span><small>Previous</small>{prev.title}</span>
                </button>
              )}
              {next && (
                <button className="next" onClick={() => onOpen(next)}>
                  <span><small>Next</small>{next.title}</span>
                  <ArrowRight size={16} aria-hidden="true" />
                </button>
              )}
            </footer>
          </div>
        </div>
      )}
    </dialog>
  );
}
