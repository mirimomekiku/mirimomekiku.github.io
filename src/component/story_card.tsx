import { type Story } from "../types/featured";

export function StoryCard({ story: s }: { story: Story }) {
  return (
    <article className="story blob" aria-labelledby={`story-${s.id}`}>
      <header className="story-head">
        <h4 id={`story-${s.id}`}>{s.title}</h4>
        <div className="story-metric">
          <b>{s.metric.value}</b>
          <span>{s.metric.label}</span>
        </div>
      </header>
      <p className="story-meta">{s.product} · {s.dates}</p>
      <p className="story-problem">{s.problem}</p>
      <ul className="story-did">
        {s.did.map((d) => <li key={d}>{d}</li>)}
      </ul>
      <p className="story-limits"><strong>Honest limits.</strong> {s.limits}</p>
    </article>
  );
}
