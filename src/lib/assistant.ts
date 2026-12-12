import projects, { type ProjectInterface } from "../types/projects";
import experience from "../types/experience";
import education from "../types/education";
import { stackGroups, aiStack } from "../types/stack";

export interface Action {
  label: string;
  href: string;
}
export interface Reply {
  text: string;
  actions?: Action[];
}

const EMAIL = "viernes.jhonlloydd@gmail.com";
const LINKEDIN = "https://www.linkedin.com/in/jhon-lloyd-viernes/";
const GITHUB = "https://github.com/dlord213";

const current = [...experience].reverse()[0];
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
    keys: ["ship", "process", "workflow", "architecture", "how do you build", "how do you ship", "approach", "deploy", "monorepo", "multi-tenant"],
    reply: () => ({
      text: "From the projects here: shared-package monorepos with typed contracts, background workers and queued email for heavy lifting, school-isolated (multi-tenant) data, offline-first sync where connectivity is shaky, and Flutter or React front ends on top. Each project's notes go into detail.",
      actions: [{ label: "See my work ↓", href: "#work" }],
    }),
  },
  {
    keys: ["work", "project", "projects", "portfolio", "app", "apps", "built", "made", "shipped", "showcase"],
    reply: () => ({
      text: `There are ${shown.length} projects on this page: the AdaptiveHub family (LMS, Library, Pay, Station, Meet, Help Center), Oronikola, Whipo and educentra.ai, plus personal apps like Checkpoint, Wavvy and QuickEase. Name any of them and I'll tell you more.`,
      actions: [{ label: "See my work ↓", href: "#work" }],
    }),
  },
  {
    keys: ["experience", "job", "career", "resume", "cv", "company", "employ", "history", "currently", "right now", "working", "oronikola", "antimony"],
    reply: () => ({
      text: `Right now: ${current.position} (${current.period}), alongside Antimony Technologies, where I work on Whipo. At Oronikola I build the Adaptive products: AdaptiveHub, Library, Pay and Station. Before that came freelance work: frontend, full-stack with AI features, and automation.`,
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
    reply: () => ({ text: "Use the bar at the bottom to switch screens, or press 1 to 4 on your keyboard: work, stack, art, sound. The about me button holds the theme toggle (light and dark)." }),
  },
];

const esc = (k: string) => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const hasWord = (q: string, k: string) => new RegExp(`(^|[^a-z0-9])${esc(k)}($|[^a-z0-9])`).test(q);
const projectKeys: Record<string, string[]> = {
  "adaptivehub lms": ["lms", "adaptivehub"], "adaptive library": ["library"], "adaptivepay": ["pay", "payments"],
  "adaptive station": ["station", "rfid", "attendance"], "adaptivehub meet": ["meet"], "adaptive help center": ["help center", "support"],
  "educentra.ai": ["educentra"],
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
