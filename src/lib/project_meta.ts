import { type ProjectInterface } from "../types/projects";

export const featured = ["Checkpoint", "AdaptiveHub LMS", "Whipo", "Adaptive Station"];

export function categoriesOf(project: ProjectInterface) {
  return (
    project.category ??
    ["Web", "Mobile"].filter((c) =>
      c === "Web"
        ? project.devices.includes("Web")
        : /Android|Windows|Linux/.test(project.devices),
    )
  );
}
