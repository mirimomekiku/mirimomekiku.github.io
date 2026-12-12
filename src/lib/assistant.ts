import projects, { type ProjectInterface } from "../types/projects";
import education from "../types/education";
import { stackGroups, aiStack } from "../types/stack";
import { stories, stats, habits } from "../types/featured";
import { CV_URL, EMAIL, GITHUB, LINKEDIN } from "./contact";

export interface Action {
  label: string;
  href: string;
}
export interface Reply {
  text: string;
  actions?: Action[];
}


const school = education[0];
const shown = projects.filter((p) => !p.hidden);
const list = (xs: string[]) => (xs.length < 3 ? xs.join(" and ") : `${xs.slice(0, -1).join(", ")}, and ${xs[xs.length - 1]}`);
const pick = <T,>(xs: T[], seed: number) => xs[seed % xs.length];
let turn = 0; /* rotates between phrasings so repeat questions don't get the identical answer */

const manilaTime = () =>
  new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Manila", hour: "numeric", minute: "2-digit", weekday: "long" }).format(new Date());

const techNames = stackGroups.flatMap((g) => g.items.map((i) => i.name));
const aliases: Record<string, string> = { next: "Next.js", nextjs: "Next.js", node: "Node.js", nodejs: "Node.js", compose: "Compose", "jetpack compose": "Compose", tailwind: "Tailwind", postgres: "PostgreSQL", godot: "Godot" };

function projectReply(p: ProjectInterface): Reply {
  const where = p.devices.toLowerCase();
  const lead = p.highlights?.[0] ? ` ${p.highlights[0]}` : "";
  return {
    text: `${p.title}: ${p.description} It runs on ${where} and is built with ${list(p.stack)}.${lead}`,
    actions: [
      ...(p.link ? [{ label: "Visit ↗", href: p.link }] : []),
      ...(p.store ? [{ label: "Google Play ↗", href: p.store }] : []),
      { label: "Work ↓", href: "#work" },
    ],
  };
}

function techReply(name: string): Reply {
  const used = shown.filter((p) => p.stack.some((s) => s.toLowerCase() === name.toLowerCase())).map((p) => p.title);
  const group = stackGroups.find((g) => g.items.some((i) => i.name === name))?.label;
  return {
    text: used.length
      ? `Yes, ${name} is part of my ${group} stack. You'll find it in ${list(used.slice(0, 4))}${used.length > 4 ? ` and ${used.length - 4} more` : ""}.`
      : `Yes, ${name} is in my ${group} stack. Not in a featured project right now, but I use it day to day.`,
    actions: [{ label: "Stack ↓", href: "#stack" }],
  };
}

interface Intent { keys: (string | RegExp)[]; reply: () => Reply }

const intents: Intent[] = [
  {
    keys: ["hi", "hello", "hey", "yo", "sup", "good morning", "good evening", "kumusta"],
    reply: () => ({
      text: pick([
        "Hey! I'm tinybot, a small bot that only knows what's on this page. Ask about the work, the stack, the AI tools, or how to reach mirimomekiku.",
        "Hi there. I can talk about projects, tech and AI stack, experience, music and art, or the local time here in Cagayan de Oro.",
      ], turn),
    }),
  },
  {
    keys: ["thanks", "thank you", "ty", "salamat", "cool", "nice", "awesome"],
    reply: () => ({ text: pick(["Anytime!", "Glad that helped. Anything else you'd like to know?", "You're welcome. Want to see the work next?"], turn), actions: [{ label: "Work ↓", href: "#work" }] }),
  },
  {
    keys: ["who", "about", "yourself", "introduce", "bio", "background", "story", "tell me about"],
    reply: () => ({
      text: "I'm mirimomekiku, a software developer from Cagayan de Oro, Philippines. I build mobile apps, web experiences, and the backends behind them. It started with modding GTA and building custom Android ROMs in high school, and now it's learning platforms, marketplaces and attendance systems.",
      actions: [{ label: "Work ↓", href: "#work" }, { label: "Stack ↓", href: "#stack" }],
    }),
  },
  {
    keys: ["ai", "llm", "claude", "codex", "opencode", "hermes", "langgraph", "gemini", "antigravity", "qwen", "hy4", "copilot", "agent", "agents", "prompt", "vibe"],
    reply: () => ({
      text: `My AI stack: ${list(aiStack.map((a) => a.name))}. I use them as pair programmers and for agent workflows (LangGraph), and I've shipped AI features too: AI question generation in AdaptiveHub and Gemini-generated flashcards and quizzes in a freelance app.`,
      actions: [{ label: "AI stack ↓", href: "#stack" }],
    }),
  },
  {
    keys: ["stack", "tech", "tools", "technology", "technologies", "language", "languages", "framework", "frameworks", "skills", "skill", "good at", "expertise"],
    reply: () => ({
      text: stackGroups.map((g) => `${g.label}: ${g.items.map((i) => i.name).join(", ")}`).join(". ") + ". Plus an AI stack for agents and coding help.",
      actions: [{ label: "Stack ↓", href: "#stack" }],
    }),
  },
  {
    keys: ["biggest win", "best work", "proudest", "highlight", "highlights", "impact", "achievement", "accomplishment", "results", "numbers", "stats", "metrics", "commits"],
    reply: () => ({
      text: `${stats.map((s) => `${s.value} ${s.label}`).join(", ")} between May and December 2026. The headline: ${stories[0].metric.value} ${stories[0].metric.label} in the Adaptive Library API, with tests proving the output unchanged.`,
      actions: [{ label: "Selected work ↓", href: "#work" }],
    }),
  },
  {
    keys: ["performance", "perf", "slow", "faster", "speed", "optimize", "optimise", "optimization", "optimisation", "n+1", "queries", "query", "latency"],
    reply: () => ({
      text: `On the Adaptive Library API I went endpoint by endpoint: measure the query count in a test, batch or eager-load, prove the output is unchanged. A 20-book feed went from 185 queries to 29. 78 of my commits are typed perf. Limits: I measured query counts, not latency.`,
      actions: [{ label: "Selected work ↓", href: "#work" }],
    }),
  },
  {
    keys: ["test", "tests", "testing", "quality", "tdd", "coverage", "phpunit", "pest"],
    reply: () => ({
      text: "Testing is part of done for me. About 30% of my AdaptiveHub web commits touch test files,. Several perf fixes shipped with a test that pins the query count.",
      actions: [{ label: "How I work ↓", href: "#notes" }],
    }),
  },
  {
    keys: ["accessibility", "a11y", "aria", "reduced motion", "offline", "security", "hardening", "habit", "habits", "how i work", "how do you work", "how you work"],
    reply: () => ({
      text: `How I work, in short: ${habits.slice(0, 3).map((h) => h.title.toLowerCase()).join("; ")}. Accessibility, offline use and security count as part of done, not as separate projects.`,
      actions: [{ label: "How I work ↓", href: "#notes" }],
    }),
  },
  {
    keys: ["ck publishing", "essentiel", "rollout", "schools deployment"],
    reply: () => ({
      text: "At CK Publishing, a sister company of Oronikola, I built the Essentiel school app (Flutter) and its server API. Each school runs its own server, so I wrote the mobile API v2 once and applied it to 24 school deployments: 370 raw commits folded into 35 distinct changes.",
      actions: [{ label: "Selected work ↓", href: "#work" }],
    }),
  },
  {
    keys: ["checkpoint", "backlog", "game library", "game tracker", "expo app"],
    reply: () => ({
      text: "Checkpoint is my Android game library and backlog tracker, built with Expo, React Native and TypeScript. It's local-first: no account, your library stays on the phone, with one banner ad that only loads after consent. 256 commits, solo, and I designed its brand too. It's pinned first on the Work screen.",
      actions: [{ label: "Work ↓", href: "#work" }, { label: "Brand ↓", href: "#brand" }, { label: "Google Play", href: "https://play.google.com/store/apps/details?id=com.mirimomekiku.checkpoint" }],
    }),
  },
  {
    keys: ["brand", "branding", "logo", "identity", "palette", "design system", "colours", "colors", "typography", "alitaptap", "soft glass", "save file"],
    reply: () => ({
      text: "I design brand identities as well as build the apps: Checkpoint (Save File, a hand of three cards), AdaptiveHub (Soft Glass) and Bigkas (Alitaptap, a firefly). The Brand screen shows each mark, palette, type and rules, and opens the full interactive brand boards right on the page.",
      actions: [{ label: "Brand ↓", href: "#brand" }],
    }),
  },
  {
    keys: ["cv", "resume", "résumé", "download"],
    reply: () => ({
      text: "There's a one-page CV you can download as a PDF, and the experience ledger on the work screen has the detail.",
      actions: [{ label: "CV (PDF) ↗", href: CV_URL }, { label: "Experience ↓", href: "#work" }],
    }),
  },
  {
    keys: ["ship", "process", "workflow", "architecture", "how do you build", "how do you ship", "approach", "deploy", "monorepo", "multi-tenant"],
    reply: () => ({
      text: "From the projects here: shared-package monorepos with typed contracts, background workers and queued email for heavy lifting, school-isolated (multi-tenant) data, offline-first sync where connectivity is shaky, and Flutter or React front ends on top. Each project's notes go into detail.",
      actions: [{ label: "See my work ↓", href: "#work" }],
    }),
  },
  {
    keys: ["work", "project", "projects", "portfolio", "app", "apps", "built", "made", "shipped", "showcase"],
    reply: () => ({
      text: `There are ${shown.length} projects on this page: the AdaptiveHub family (LMS, Library, Pay, Station, Meet, Help Center, Bigkas), Essentiel at CK Publishing, Oronikola, Whipo and educentra.ai, plus personal apps like Yurlungr, Checkpoint, Wavvy and QuickEase. Name any of them and I'll tell you more.`,
      actions: [{ label: "See my work ↓", href: "#work" }],
    }),
  },
  {
    keys: ["experience", "job", "career", "company", "employ", "history", "currently", "right now", "working", "oronikola", "antimony"],
    reply: () => ({
      text: `Right now I work at Oronikola (the Adaptive products: AdaptiveHub, Library, Pay and Station) and at Antimony Technologies, where I work on Whipo. I also did the Essentiel school app and its server API for CK Publishing. Before that came freelance work: frontend, full-stack with AI features, and automation.`,
      actions: [{ label: "Work ↓", href: "#work" }],
    }),
  },
  {
    keys: ["contact", "email", "mail", "reach", "hire", "hiring", "available", "availability", "collab", "collaborate", "freelance", "message", "talk to"],
    reply: () => ({
      text: `Email is the best way: ${EMAIL}. LinkedIn works too. For availability or collaborations, drop a line and you'll get a reply.`,
      actions: [{ label: "Email ↗", href: `mailto:${EMAIL}` }, { label: "LinkedIn ↗", href: LINKEDIN }],
    }),
  },
  {
    keys: ["time", "what time", "clock", "timezone", "time zone", "utc", "pht"],
    reply: () => ({ text: `It's ${manilaTime()} for mirimomekiku right now (Cagayan de Oro, UTC+8). The clock in the about me card shows it live.` }),
  },
  {
    keys: ["where", "location", "based", "live", "country", "philippines", "city", "cagayan", "from"],
    reply: () => ({ text: "Cagayan de Oro, Philippines (UTC+8). Check the clock in the about me card for the local time." }),
  },
  {
    keys: ["school", "education", "study", "degree", "college", "universit", "student", "ustp", "graduate"],
    reply: () => ({ text: `${school.degree} at ${school.school} (${school.date}), after TVL-ICT at Liceo de Cagayan University.` }),
  },
  {
    keys: ["art", "draw", "drawing", "sketch", "pixel", "artwork", "illustration"],
    reply: () => ({ text: "On the side I draw pixel art and sketches. There's a whole screen of it.", actions: [{ label: "Art ↓", href: "#art" }] }),
  },
  {
    keys: ["music", "playlist", "playlists", "sound", "soundcloud", "song", "songs", "listen", "producer", "beats"],
    reply: () => ({ text: "I make music too. The sound screen has four playlists you can play right here: untitled, [ 1 ], self and MAY 18.", actions: [{ label: "Sound ↓", href: "#sound" }] }),
  },
  {
    keys: ["hobby", "hobbies", "fun", "game", "games", "godot", "gaming", "free time", "side"],
    reply: () => ({ text: "Off the clock: pixel art, music, tinkering with games in Godot, and the occasional custom ROM or mod.", actions: [{ label: "Art ↓", href: "#art" }, { label: "Sound ↓", href: "#sound" }] }),
  },
  {
    keys: ["learn", "learning", "studying", "next up", "exploring"],
    reply: () => ({ text: "Currently learning Kotlin and Jetpack Compose for modern Android development, and going deeper on agent workflows with LangGraph." }),
  },
  {
    keys: ["github", "repo", "repos", "source", "open source", "open-source", "code"],
    reply: () => ({ text: "My repos are on GitHub, including a few of the personal projects listed here.", actions: [{ label: "GitHub ↗", href: GITHUB }] }),
  },
  {
    keys: ["linkedin", "social", "socials", "twitter", "instagram"],
    reply: () => ({ text: "You can find me on LinkedIn and GitHub.", actions: [{ label: "LinkedIn ↗", href: LINKEDIN }, { label: "GitHub ↗", href: GITHUB }] }),
  },
  {
    keys: ["theme", "dark mode", "light mode", "dark", "light", "shortcut", "shortcuts", "keyboard", "navigate", "how to use"],
    reply: () => ({ text: "Use the bar at the bottom to switch screens, or press 1 to 6 on your keyboard: work, stack, notes, brand, art, sound. The about me button holds the theme toggle (light and dark)." }),
  },
];

const esc = (k: string) => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const hasWord = (q: string, k: string) => new RegExp(`(^|[^a-z0-9])${esc(k)}($|[^a-z0-9])`).test(q);
const projectKeys: Record<string, string[]> = {
  "adaptivehub lms": ["lms", "adaptivehub"], "adaptive library": ["library"], "adaptivepay": ["pay", "payments"],
  "adaptive station": ["station", "rfid", "attendance"], "adaptivehub meet": ["meet"], "adaptive help center": ["help center", "support"],
  "educentra.ai": ["educentra"],
  "essentiel mobile": ["essentiel", "ck publishing"], yurlungr: ["acp", "agent client protocol"],
};
const has = (q: string, key: string | RegExp) =>
  typeof key === "string" ? new RegExp(`(^|[^a-z0-9])${esc(key)}`).test(q) : key.test(q);

export function answer(question: string): Reply {
  turn++;
  const q = question.toLowerCase().replace(/[?!.,]+/g, " ").replace(/\s+/g, " ").trim();

  /* a specific project or technology beats the generic topic answers */
  const project = shown.find((p) => {
    const t = p.title.toLowerCase();
    return hasWord(q, t) || hasWord(q, t.replace(/ /g, "")) || (projectKeys[t] ?? []).some((k) => hasWord(q, k));
  });
  if (project) return projectReply(project);
  const tech = techNames.find((t) => hasWord(q, t.toLowerCase())) ?? Object.entries(aliases).find(([k]) => hasWord(q, k))?.[1];
  if (tech && !hasWord(q, "ai") && !hasWord(q, "llm")) return techReply(tech);

  if (hasWord(q, "ai") || hasWord(q, "llm")) return intents.find((i) => i.keys.includes("claude"))!.reply();
  let best: Intent | undefined;
  let bestScore = 0;
  for (const intent of intents) {
    const score = intent.keys.reduce((n, k) => n + (has(q, k) ? (typeof k === "string" ? k.length : 4) : 0), 0);
    if (score > bestScore) { best = intent; bestScore = score; }
  }
  if (best) return best.reply();

  return {
    text: pick([
      "Hmm, I only know what's on this page, and I didn't catch that. Try “what's your stack?”, “what AI tools do you use?”, or “tell me about Whipo”.",
      "That one's outside my little brain. I can talk about projects, tech and AI stack, experience, art, music, or how to get in touch.",
    ], turn),
    actions: [{ label: "Email ↗", href: `mailto:${EMAIL}` }],
  };
}
