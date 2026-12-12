import { useState } from "react";
import { ChevronDown } from "lucide-react";
import experience from "../types/experience";
import { StoryCard } from "./story_card";
import { stories } from "../types/featured";
import { duration, isCurrent, monthsIn, splitRole, startLabel } from "../lib/period";

const timeline = [...experience].reverse();

/** A timeline: the summary of every role is always visible; the highlights and selected work open on demand. Nothing opens by itself. */
export function ExperienceLedger() {
  const [open, setOpen] = useState<string | null>(null);
  const [tabs, setTabs] = useState<Record<string, string>>({});

  return (
    <>
      <div className="section-head">
        <h2 id="exp-title" className="display">Experience</h2>
      </div>
      <ol className="exp-list" aria-labelledby="exp-title">
        {timeline.map((e) => {
          const key = e.position + e.period;
          const id = `exp-${key.replace(/\W+/g, "-")}`;
          const { title, org } = splitRole(e.position);
          const isOpen = open === key;
          const work = stories.filter((st) => st.company === org);
          const panels = [
            ...(e.details?.length ? [{ id: "highlights", label: `Highlights (${e.details.length})` }] : []),
            ...(work.length ? [{ id: "work", label: `Selected work (${work.length})` }] : []),
          ];
          const tab = tabs[key] ?? panels[0]?.id;
          return (
            <li key={key} className={`exp-item${isOpen ? " open" : ""}`}>
              <span className="exp-dot" aria-hidden="true" />
              <div className="exp-main">
                <div className="exp-left">
                  <p className="exp-when">
                    {e.period}
                    {isCurrent(e.period) && <span className="exp-now">Current</span>}
                    <span className="exp-len">{duration(e.months ?? monthsIn(e.period))}</span>
                  </p>
                  <h3>{title}</h3>
                  {org && <p className="exp-org">{org}</p>}
                </div>
                <div className="exp-right">
                  <p className="exp-desc">{e.description}</p>
                  <p className="exp-chips">
                    {e.skills.map((k) => <span key={k} className="chip">{k}</span>)}
                  </p>
                  {panels.length > 0 && (
                    <button className="exp-more" aria-expanded={isOpen} aria-controls={id} onClick={() => setOpen(isOpen ? null : key)}>
                      {isOpen ? "Hide details" : "Highlights and selected work"}
                      <ChevronDown size={16} aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
              {panels.length > 0 && (
                <div id={id} className="exp-fold" aria-hidden={!isOpen}>
                  <div className="exp-inner">
                    <div className="exp-tabs" role="tablist" aria-label={`${title} details`}>
                      {panels.map((pn) => (
                        <button key={pn.id} role="tab" aria-selected={tab === pn.id} tabIndex={isOpen ? 0 : -1} onClick={() => setTabs((t) => ({ ...t, [key]: pn.id }))}>
                          {pn.label}
                        </button>
                      ))}
                    </div>
                    <div className="exp-panel" role="tabpanel" key={tab}>
                      {tab === "highlights" && (
                        <ul className="exp-points">
                          {e.details?.map((d) => <li key={d}>{d}</li>)}
                        </ul>
                      )}
                      {tab === "work" && (
                        <div className="stories">
                          {work.map((st) => <StoryCard key={st.id} story={st} />)}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ol>
      <p className="ledger-sum">
        <span>{timeline.length} roles</span>
        <span>Since {startLabel(timeline[timeline.length - 1].period)}</span>
        <span>{new Set(timeline.flatMap((e) => e.skills)).size} skills listed</span>
      </p>
    </>
  );
}
