import { type CSSProperties } from "react";
import { ArrowUpRight } from "lucide-react";
import { type ProjectInterface } from "../types/projects";
import { categoriesOf, featured } from "../lib/project_meta";

/** Card art: the first screenshot fills the frame (object-fit: cover), pinned to the top. */
function Cover({ project }: { project: ProjectInterface }) {
  const src = project.images?.[0];
  if (!src)
    return (
      <div className="cover plain">
        <span>{project.title}</span>
      </div>
    );
  return <img className="cover-img" src={src} alt="" loading="lazy" decoding="async" />;
}

/** Cards lean smoothly toward the pointer. */
function tilt3d(e: React.PointerEvent<HTMLElement>) {
  if (e.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  el.style.setProperty("--ry", `${((e.clientX - r.left) / r.width - 0.5) * 16}deg`);
  el.style.setProperty("--rx", `${-((e.clientY - r.top) / r.height - 0.5) * 14}deg`);
}
function untilt(e: React.PointerEvent<HTMLElement>) {
  e.currentTarget.style.removeProperty("--ry");
  e.currentTarget.style.removeProperty("--rx");
}

export function ProjectCard({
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
        {project.impact && (
          <p className="card-impact">
            <b>{project.impact.value}</b> <span>{project.impact.label}</span>
          </p>
        )}
        <p className="card-tags">{tags.join(" · ")}</p>
      </div>
    </article>
  );
}
