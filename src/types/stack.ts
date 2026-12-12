export interface StackItem { name: string; icon: string }

/** Tech stack, grouped by where it runs. Icons live in /assets/stack. */
export const stackGroups: { label: string; items: StackItem[] }[] = [
  { label: "Mobile", items: [
    { name: "Flutter", icon: "flutter" }, { name: "Dart", icon: "dart" }, { name: "Kotlin", icon: "kotlin" },
    { name: "Compose", icon: "jetpackcompose" }, { name: "Expo", icon: "expo" },
  ] },
  { label: "Web", items: [
    { name: "React", icon: "react" }, { name: "TypeScript", icon: "typescript" },
    { name: "Next.js", icon: "nextdotjs" }, { name: "Tailwind", icon: "tailwindcss" },
  ] },
  { label: "Backend", items: [
    { name: "Node.js", icon: "nodedotjs" }, { name: "Express", icon: "express" },
    { name: "Fastify", icon: "fastify" }, { name: "Laravel", icon: "laravel" },
  ] },
  { label: "Data", items: [{ name: "MySQL", icon: "mysql" }, { name: "PostgreSQL", icon: "postgresql" }, { name: "SQLite", icon: "sqlite" }] },
  { label: "Tools + play", items: [
    { name: "Git", icon: "git" }, { name: "Figma", icon: "figma" },
    { name: "Godot", icon: "godotengine" }, { name: "Fedora", icon: "fedora" },
  ] },
];

/** `icon` is a mono logo in /assets/stack, tinted to the palette with a CSS mask. */
export const aiStack = [
  { name: "Claude", icon: "ai-claude" }, { name: "Codex", icon: "ai-codex" }, { name: "OpenCode", icon: "ai-opencode" },
  { name: "Hermes", icon: "ai-nousresearch" }, { name: "LangGraph", icon: "ai-langgraph" }, { name: "Gemini", icon: "ai-gemini" },
  { name: "Antigravity", icon: "ai-antigravity" }, { name: "Qwen", icon: "ai-qwen" }, { name: "HY4 Flash", icon: "ai-hunyuan" },
] as const;
