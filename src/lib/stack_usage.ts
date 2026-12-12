import projects from "../types/projects";
import experience from "../types/experience";
import { splitRole } from "./period";

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
/** Stack name -> other spellings used in the project and role data. */
const alias: Record<string, string[]> = {
  tailwind: ["tailwindcss"],
  compose: ["jetpackcompose"],
  nodejs: ["node"],
};
/** Tools that are not tied to one project. */
const notes: Record<string, string> = {
  git: "Every project, every day.",
  figma: "Turning prototypes into components in freelance frontend work.",
  godot: "Personal game tinkering.",
  fedora: "My daily operating system.",
  sqlite: "Local storage in mobile and offline-first work.",
  claude: "Pair programming, review and test scaffolding.",
  codex: "Pair programming and refactors.",
  opencode: "Terminal coding agent.",
  hermes: "Agent experiments.",
  langgraph: "Agent workflows.",
  gemini: "AI features in a freelance app and in question generation.",
  antigravity: "Agentic coding.",
  qwen: "Model experiments.",
  hy4flash: "Model experiments.",
};

export interface Usage { projects: string[]; roles: string[]; note?: string }

export function usageOf(name: string): Usage {
  const keys = [norm(name), ...(alias[norm(name)] ?? [])];
  const hit = (xs: string[]) => xs.some((x) => keys.includes(norm(x)));
  return {
    projects: projects.filter((p) => hit(p.stack)).map((p) => p.title),
    roles: experience.filter((e) => hit(e.skills)).map((e) => splitRole(e.position).org).filter((o, i, a) => o && a.indexOf(o) === i),
    note: notes[norm(name)],
  };
}
