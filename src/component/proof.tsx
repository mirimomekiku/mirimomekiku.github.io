import { useMemo } from "react";
import { activityEnd, activityStart, dailyCommits } from "../types/activity";
import { stats } from "../types/featured";

const DAY = 86400000;
const utc = (s: string) => Date.parse(`${s}T00:00:00Z`);
const iso = (t: number) => new Date(t).toISOString().slice(0, 10);
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DAYS = ["Mon", "", "Wed", "", "Fri", "", ""];

/** Five levels like the GitHub graph; buckets are wide because one 311-commit day would otherwise flatten the rest. */
const level = (n: number) => (n === 0 ? 0 : n < 10 ? 1 : n < 30 ? 2 : n < 100 ? 3 : 4);

export function ProofStrip() {
  const { cells, weeks, months, peak, active } = useMemo(() => {
    const start = utc(activityStart);
    const end = utc(activityEnd);
    const offset = (new Date(start).getUTCDay() + 6) % 7; /* Monday first */
    const total = Math.round((end - start) / DAY) + 1;
    const out: { date: string; n: number; col: number; row: number }[] = [];
    const ms: { label: string; col: number }[] = [];
    let lastMonth = -1;
    for (let i = 0; i < total; i++) {
      const t = start + i * DAY;
      const date = iso(t);
      const col = Math.floor((i + offset) / 7);
      const row = (i + offset) % 7;
      out.push({ date, n: dailyCommits[date] ?? 0, col, row });
      const m = new Date(t).getUTCMonth();
      if (m !== lastMonth && (row <= 3 || i === 0)) { ms.push({ label: MONTHS[m], col }); lastMonth = m; }
    }
    return {
      cells: out,
      weeks: Math.floor((total - 1 + offset) / 7) + 1,
      months: ms,
      peak: Math.max(...out.map((c) => c.n)),
      active: out.filter((c) => c.n > 0).length,
    };
  }, []);

  return (
    <section className="proof" aria-label="Work in numbers">
      <ul className="proof-stats">
        {stats.map((s) => (
          <li key={s.label} className="blob">
            <b>{s.value}</b>
            <span>{s.label}</span>
          </li>
        ))}
      </ul>
      <div className="heat-card blob">
        <p className="heat-title"><b>{stats[0].value}</b> commits in {active} active days, May 4 – Dec 11, 2026</p>
        <div
          className="heat"
          role="img"
          aria-label={`Commits per day from May 4 to December 11, 2026: ${active} active days, busiest day ${peak} commits`}
          style={{ gridTemplateColumns: `auto repeat(${weeks}, minmax(0, 1fr))` }}
        >
          {months.map((m) => (
            <span key={m.label + m.col} className="heat-m" style={{ gridRow: 1, gridColumn: `${m.col + 2} / span 3` }}>{m.label}</span>
          ))}
          {DAYS.map((d, r) => (
            <span key={r} className="heat-d" style={{ gridRow: r + 2, gridColumn: 1 }}>{d}</span>
          ))}
          {cells.map((c) => (
            <i key={c.date} data-l={level(c.n)} title={`${c.n} commit${c.n === 1 ? "" : "s"} on ${c.date}`} style={{ gridColumn: c.col + 2, gridRow: c.row + 2 }} />
          ))}
        </div>
        <div className="heat-foot">
          <p>counts only, from git history</p>
          <span className="heat-key" aria-hidden="true">
            Less {[0, 1, 2, 3, 4].map((l) => <i key={l} data-l={l} />)} More
          </span>
        </div>
      </div>
    </section>
  );
}
