/** Proof of work: three lead stories, headline numbers and working habits.
    Figures come from git history (May 4 – Dec 11, 2026). Where only a "before" was recorded, only the before is claimed. */

export interface Story {
  id: string;
  /** Matches the org in the experience ledger, e.g. "Oronikola". */
  company: string;
  title: string;
  product: string;
  dates: string;
  metric: { value: string; label: string };
  problem: string;
  did: string[];
  limits: string;
}

export const stats = [
  { value: "3,514", label: "commits" },
  { value: "150", label: "active days" },
  { value: "12", label: "projects" },
  { value: "78", label: "perf commits" },
] as const;

export const stories: Story[] = [
  {
    id: "library-api",
    company: "Oronikola",
    title: "Making a library API scale with the page, not the row",
    product: "Adaptive Library · Laravel API + Expo app",
    dates: "Nov 24–28, 2026",
    metric: { value: "185 → 29", label: "queries for a 20-book feed" },
    problem:
      "Mobile screens like For You, reservations and borrow history were slow because the API ran queries per row: every book, loan or hold looked up its own rating, stock and member data.",
    did: [
      "Went endpoint by endpoint: measure the query count in a new test, batch or eager-load, prove the output is unchanged.",
      "Applied the same fix to books, reservations, payments, borrows, virtual shelf and the librarian fine lists.",
      "Found a caching bug on the way: Cache::remember() treats null as a miss, so unset settings re-queried on every read.",
      "On the app: stopped the e-book reader re-rendering 100–800 times per search, and moved long lists to cell recycling.",
    ],
    limits: "Measured query counts, not latency. Only the For You endpoint records an \"after\" number.",
  },
  {
    id: "mobile-arc",
    company: "Oronikola",
    title: "From my first day to an on-device assistant and a 364k-line restructure",
    product: "AdaptiveHub Mobile · Flutter",
    dates: "May 4 – Dec 11, 2026",
    metric: { value: "497", label: "commits across seven months" },
    problem:
      "A student, teacher and parent app that had to work on weak school connections and stay maintainable as it grew.",
    did: [
      "Offline assessments built in two days: package sync, download controls and a practice player that matches the online quiz.",
      "One networking and session layer, with a guard test that fails if raw HTTP calls appear outside an allowlist.",
      "Aeva, a deterministic on-device help assistant that says \"not sure\" instead of guessing.",
      "A no-behaviour-change restructure of about 364,000 lines: 17 oversized pages split, then lib/ reorganised into feature-first folders.",
    ],
    limits: "A team product. The session guard, quiz engine and AI tutor providers were teammates' work.",
  },
  {
    id: "essentiel",
    company: "CK Publishing",
    title: "One mobile API, applied to 24 school deployments in eight days",
    product: "Essentiel · CK Publishing · Flutter + Laravel",
    dates: "Nov 24 – Dec 9, 2026",
    metric: { value: "370 → 35", label: "raw commits folded into distinct changes" },
    problem:
      "Every school runs its own copy of the portal on its own server, so there is no shared backend to release once. Features had to reach each school separately.",
    did: [
      "Built the staff side of the Flutter app in a day: sign-in, payslips, leave, clock in and out, HR notifications.",
      "Wrote the matching mobile API v2 once, then applied it school by school.",
      "Made the app ask each server which API version it speaks, so features turned on per school without an app release.",
      "Redesigned the app in a frosted-glass system that tints itself with each school's colour and keeps contrast readable.",
    ],
    limits: "A team product (about 35% of the history is mine). Schools are never named: they stay anonymous.",
  },
];

export const habits = [
  { title: "I write down why, not only what", stat: { value: "92%", label: "of commits use a conventional format" }, where: "Every repo", body: "Commit bodies are written for the person who finds the line in six months. The performance ones name the endpoint, the query count before and the count after." },
  { title: "I find the cause before I change the code", stat: { value: "185 → 29", label: "queries once the per-row cause was found" }, where: "Adaptive Library API", body: "A committed cache file broke every production request. The fix explains the mechanism, an environment-specific package cache generated with dev dependencies, so nobody repeats it." },
  { title: "I check my work against real data", stat: { value: "56 / 56", label: "students' grades identical after an optimisation" }, where: "AdaptiveHub web", body: "Migrations run against a real dev database across every tenant schema, and a grade calculation was diffed before and after. \"It compiles\" is not the bar." },
  { title: "I audit, then fix in passes", stat: { value: "109", label: "teacher-portal views audited before editing" }, where: "AdaptiveHub web", body: "Audits size a problem before I touch it. Larger changes ship as numbered phases (40 commits mention one), so each step can be reviewed and reverted alone." },
  { title: "Accessibility, offline and security are part of done", stat: { value: "~190", label: "commits mention accessibility or reduced motion" }, where: "All products", body: "About 80 commits deal with offline behaviour for schools with weak connections, and about 60 are hardening: throttling, ownership checks and server-side grading." },
  { title: "I leave things the next person can pick up", stat: { value: "~95", label: "documentation commits" }, where: "Docs next to the code", body: "System requirements, architecture diagrams, feature maps and API surfaces for the products I worked on, because a team product is only as good as how fast the next developer can understand it." },
] as const;

export const aiUse =
  "I use AI coding assistants (mostly Claude) for drafting, review and test scaffolding. I decide what gets built, check the result against real data and my own tests, and I am the one who merges and answers for it.";

export const aiPoints = [
  { title: "I decide what gets built", body: "Assistants draft, review and scaffold tests. They do not set direction." },
  { title: "I check it against real data", body: "Output is verified with my own tests and real records before it ships." },
  { title: "I merge and answer for it", body: "Some commits carry an AI co-author trailer, but not every AI-assisted commit does." },
] as const;

export const wouldChange = [
  "Capture before and after latency, not only query counts.",
  "Tag releases. None of my work repos use git tags, so version history is rebuilt from bump commits.",
] as const;
