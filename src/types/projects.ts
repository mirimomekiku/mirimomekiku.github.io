export interface ProjectInterface {
  title: string;
  devices: string;
  description: string;
  images?: string[];
  shot?: "phone" | "web";
  tint?: string;
  link?: string;
  store?: string;
  year?: string;
  stack: string[];
  group?: "AdaptiveHub" | "Work" | "CK Publishing";
  /** One headline number for the card, from git history. */
  impact?: { value: string; label: string };
  /** Shown instead of the generic "professional project" note when there is no public link. */
  note?: string;
  category?: string[];
  highlights?: string[];
  hidden?: boolean;
}

const A = "/assets/projects";

const projects: ProjectInterface[] = [
  {
    title: "AdaptiveHub LMS",
    devices: "Web, Android & iOS",
    group: "AdaptiveHub",
    description:
      "An adaptive learning platform that connects students, teachers, and school teams.",
    shot: "phone",
    tint: "linear-gradient(135deg,#E4F5D3,#BBE590)",
    stack: ["Laravel", "Flutter", "MySQL"],
    category: ["Web", "Mobile", "AI & systems"],
    images: [1, 2, 3].map((n) => `${A}/adaptivehub/${n}.webp`),
    impact: { value: "1,800+", label: "commits on the web platform, my largest body of work" },
    store:
      "https://play.google.com/store/apps/details?id=com.adaptivehub.mobile&hl=en",
    link: "https://adaptivehub.app",
    highlights: [
      "School-isolated academic workflows across web and Flutter mobile apps.",
      "Adaptive mastery engine: AI question generation, BKT/CAT ranking, smart retrieval, and question-quality audits.",
      "Offline learning packs and practice on mobile, with native LaTeX quizzes and keystore-backed sign-in.",
      "Book repository with PDF/DOCX ingestion, resumable chunked uploads, and AI tutor retrieval.",
      "XP, streaks, badges, messaging, and real-time classroom updates.",
    ],
  },
  {
    title: "Whipo",
    devices: "Web & Mobile",
    group: "Work",
    year: "2026",
    description:
      "An all-in-one service marketplace connecting seekers with trusted local providers, built at Antimony Technologies.",
    shot: "web",
    tint: "linear-gradient(135deg,#D8F3DC,#95D5B2)",
    stack: ["Flutter", "GetX"],
    category: ["Web", "Mobile"],
    images: [1, 2].map((n) => `${A}/whipo/${n}.jpg`),
    link: "https://whipo.ph/",
    highlights: [
      "Marketplace for home, auto, wellness, events, pet care, and business services, with Seeker and Provider apps on Google Play.",
      "Stabilized core mobile modules with structured error handling and GetX dependency injection.",
      "Reduced memory overhead in heavy list rendering by streamlining MVC data flow.",
    ],
  },
  {
    title: "Adaptive Library",
    devices: "Web & Mobile",
    group: "AdaptiveHub",
    description:
      "A connected library experience, from catalog discovery to the circulation desk.",
    shot: "phone",
    tint: "linear-gradient(135deg,#D3F0E8,#76C8B0)",
    stack: ["Laravel", "Expo", "React Native"],
    category: ["Web", "Mobile", "AI & systems"],
    images: [1, 2, 3].map((n) => `${A}/adaptivelibrary/${n}.webp`),
    impact: { value: "185 → 29", label: "queries for a 20-book feed after the N+1 pass" },
    store:
      "https://play.google.com/store/apps/details?id=com.adaptivehub.library&hl=en",
    link: "https://library.adaptivehub.app",
    highlights: [
      "Multi-tenant catalogs, reservations, circulation, fines, and member support.",
      "EPUB/PDF access, bibliographic metadata, and AI-assisted cataloging.",
      "Mobile workflows for members and librarians, including camera-based scanning.",
      "Publisher accounts, payouts, catalog visibility controls, and push notifications.",
    ],
  },
  {
    title: "AdaptivePay",
    devices: "Web",
    group: "AdaptiveHub",
    description:
      "A school billing and payment workspace with connected client and personnel portals.",
    shot: "web",
    tint: "linear-gradient(135deg,#CFEFEF,#52B69A)",
    stack: ["Next.js", "Drizzle", "MySQL"],
    category: ["Web", "AI & systems"],
    images: [`${A}/adaptivepay/1.webp`],
    link: "https://payments.adaptivehub.app/",
    highlights: [
      "Laravel-to-Next.js migration organized as a shared-package monorepo.",
      "Exact-decimal money handling and shared contracts.",
      "Client and personnel workflows with background workers and queued email.",
    ],
  },
  {
    title: "Adaptive Station",
    devices: "Web & Mobile",
    group: "AdaptiveHub",
    description:
      "Offline-first RFID attendance for schools, with a portal, kiosks, and a family app.",
    shot: "web",
    tint: "linear-gradient(135deg,#D4EAF2,#8CC9DA)",
    stack: ["Laravel", "Inertia", "React", "Flutter"],
    category: ["Web", "Mobile", "AI & systems"],
    images: [1, 2].map((n) => `${A}/adaptivestation/${n}.jpg`),
    link: "https://station.adaptivehub.app/",
    highlights: [
      "Taps are saved on the device first and synced later, so outages never lose attendance.",
      "Hardened face check-in with enrollment management, stale-enrollment purging, and policies.",
      "School portal redesign with stepper forms, CSV import, and audit filters.",
      "Flutter parent and student portals with live arrival and departure updates.",
    ],
  },
  {
    title: "AdaptiveHub Meet",
    devices: "Web",
    group: "AdaptiveHub",
    description: "Classroom conferencing connected to the learning platform.",
    shot: "web",
    tint: "linear-gradient(135deg,#DDF0E0,#74C69D)",
    stack: ["React", "TypeScript", "LiveKit"],
    category: ["Web", "AI & systems"],
    images: [`${A}/adaptivemeet/1.svg`],
    link: "http://meet.adaptivehub.app",
    highlights: [
      "Protected classroom handoff from the LMS.",
      "Short-lived conferencing tokens issued by the authenticated backend.",
      "LiveKit-based room experience with separate conferencing infrastructure.",
    ],
  },
  {
    title: "Essentiel Mobile",
    devices: "Android & iOS",
    group: "CK Publishing",
    year: "2026",
    description:
      "One Flutter app for parents, students, school staff and owners across dozens of schools, each with its own server, colours and logo.",
    tint: "linear-gradient(135deg,#E6F4CC,#B5E48C)",
    stack: ["Flutter", "Dart", "Laravel", "Firebase"],
    category: ["Mobile"],
    impact: { value: "159", label: "commits in 16 days, plus a 24-school server rollout" },
    highlights: [
      "Built the staff side in a day: sign-in, payslips, leave, clock in and out, HR notifications.",
      "Mobile API v2 written once and applied to 24 separate school deployments (370 raw commits folded to 35 changes).",
      "The app asks each school's server which API version it speaks, so features switch on per school without an app release.",
      "Frosted-glass design system that tints itself with each school's colour, with a contrast test for school colours.",
      "Several children under one parent login, teacher tools, college attendance, caching and an update gate.",
    ],
    note: "A team product for CK Publishing's school customers. Schools are not named here.",
  },
  {
    title: "Yurlungr",
    devices: "Android",
    year: "2026",
    description:
      "Coding agents in your pocket: an Android app that carries its own Linux and talks to Claude Code, Codex, Gemini CLI and more over the Agent Client Protocol.",
    shot: "phone",
    tint: "linear-gradient(135deg,#D2E8F0,#6FB3CF)",
    stack: ["Kotlin", "Jetpack Compose", "Agent Client Protocol", "Termux"],
    category: ["Mobile", "AI & systems"],
    images: [1, 2].map((n) => `${A}/yurlungr/${n}.webp`),
    impact: { value: "253", label: "commits, solo, in 21 days (alpha 0.0.6)" },
    highlights: [
      "Unpacks a real Linux userland inside the app, with no separate Termux install.",
      "Agent chat with streaming replies, plans, tool calls with diffs and permission prompts.",
      "Git workspace, code editor with language servers, terminal, and a one-tap dev-server preview, all on the phone.",
      "About 205 Kotlin files and 79 test files, built, designed and released by one person.",
    ],
    note: "Personal project, sideloaded alpha. The source repository is private.",
  },
  {
    title: "Bigkas",
    devices: "Android & iOS",
    group: "AdaptiveHub",
    year: "2026",
    description:
      "An adaptive reading app that helps teens and early adults read fluently and understand what they read, Filipino first, then English.",
    tint: "linear-gradient(135deg,#E4F5D3,#BBE590)",
    stack: ["Flutter", "Riverpod", "drift", "Firebase"],
    category: ["Mobile"],
    highlights: [
      "Created the project: Flutter skeleton plus requirements, architecture, roadmap and per-feature flows.",
      "Brand guide (\"Alitaptap\") with an interactive brand board.",
      "Early stage: first release focuses on a story library; live AI help is deferred.",
    ],
    note: "In planning. Only the project setup is built so far.",
  },
  {
    title: "Oronikola",
    devices: "Web",
    group: "AdaptiveHub",
    description:
      "A company marketing site and publishing workspace built on a shared API.",
    shot: "web",
    tint: "linear-gradient(135deg,#D8F3DC,#95D5B2)",
    stack: ["Astro", "React", "Express", "Drizzle"],
    category: ["Web"],
    images: [`${A}/oronikola/1.webp`],
    link: "https://oronikola.org",
    highlights: [
      "Public product pages, blog discovery, and demo lead capture.",
      "React publisher dashboard with a TipTap editor and publication management.",
      "TypeScript monorepo with a headless API and shared MySQL schemas.",
    ],
  },
  {
    title: "Adaptive Help Center",
    devices: "Web",
    group: "AdaptiveHub",
    description:
      "A unified institutional support hub for the AdaptiveHub products.",
    shot: "web",
    tint: "linear-gradient(135deg,#D3F0E8,#76C8B0)",
    stack: ["Laravel", "Inertia", "React"],
    category: ["Web"],
    images: [`${A}/helpcenter/1.png`],
    link: "https://support.adaptivehub.app",
    highlights: [
      "Authentication, verified-account dashboard, and account settings.",
      "A single place for institutions to reach support across products.",
    ],
  },
  {
    title: "educentra.ai",
    devices: "Web",
    group: "Work",
    year: "2026",
    description:
      "An academic and innovation platform for research, IP, extension programs, partnerships, and incubation.",
    shot: "web",
    tint: "linear-gradient(135deg,#CFEFEF,#52B69A)",
    stack: ["Node.js", "Express", "React", "Sequelize"],
    category: ["Web", "AI & systems"],
    images: [1, 2].map((n) => `${A}/educentra/${n}.jpg`),
    link: "https://educentra.adaptivehub.app/",
    highlights: [
      "Rebuilt a Laravel app as a Node/TypeScript monorepo, with 17 architecture decision records.",
      "i-hub incubation pipeline: cohorts, mentors, readiness scoring, and graduation decisions.",
      "IP office royalty ledgers, calls and proposals, and DOST-GIA project reports as Word and Excel files.",
      "One migration set for MySQL and PostgreSQL, a database job queue, realtime events, and Filipino and Cebuano translations.",
    ],
  },
  {
    title: "Crest Document Control",
    hidden: true,
    devices: "Web & Mobile",
    group: "Work",
    year: "2026",
    description:
      "Company document control and field visit reports on the Crest platform.",
    shot: "web",
    tint: "linear-gradient(135deg,#D4EAF2,#8CC9DA)",
    stack: ["Next.js", "TypeScript", "Turborepo"],
    category: ["Web", "Mobile"],
    highlights: [
      "Document register with numbering, letterheads, signatories, and a public QR verification page.",
      "MoA numbering, amendments, and notarial details, with forms that follow the paper templates.",
      "Mobile visit reports with photos, receiving copies, and a company switcher.",
    ],
  },
  {
    title: "SwitchDeals",
    hidden: true,
    devices: "Web & Android",
    description: "Find the best deals here on Nintendo eShop store!",
    images: [`${A}/switchdeals/1.webp`],
    link: "https://switchdeals.vercel.app",
    shot: "web",
    tint: "linear-gradient(135deg,#DDF0E0,#74C69D)",
    stack: ["Next.js", "Expo"],
  },
  {
    title: "PSDrops",
    hidden: true,
    devices: "Web",
    description: "Find deals on PlayStation store.",
    images: [`${A}/psdrops/1.webp`],
    link: "https://psdrops.vercel.app",
    shot: "web",
    tint: "linear-gradient(135deg,#E6F4CC,#B5E48C)",
    stack: ["Next.js"],
  },
  {
    title: "Checkpoint",
    devices: "Android",
    category: ["Mobile"],
    description:
      "A local-first game library and backlog tracker: no account, your library stays on the phone. I built the app and its brand.",
    images: ["home", "v-library-grid", "v-wishlist", "v-year-in-review"].map((n) => `/assets/brand/work/checkpoint/${n}.webp`),
    link: "https://play.google.com/store/apps/details?id=com.mirimomekiku.checkpoint",
    shot: "phone",
    tint: "linear-gradient(135deg,#E1D8F5,#9F98D9)",
    stack: ["Expo", "React Native", "TypeScript", "TinyBase", "Zod"],
    year: "2026",
    impact: { value: "256", label: "commits, solo, Aug – Dec 2026" },
    highlights: [
      "Local-first: the library lives on-device in TinyBase, with remote catalogues treated as cacheable metadata.",
      "Zod validates every network and database payload; decision records and a regression test suite back the risky areas.",
      "Imports Backloggd, HowLongToBeat and Grouvee CSVs, with wishlist and free-game alerts, widgets and scheduled backups.",
      "Encrypted backups with a passphrase, EXIF-stripped photos and a consent-gated banner ad.",
      "Material You theming, a tablet two-pane layout and a controller-friendly Deck Mode.",
      "Full brand system: three-card mark, palette, Gabarito type, motion language and a measured guide.",
    ],
  },
  {
    title: "Wavvy",
    devices: "Android",
    description:
      "A music player/downloader for Android, with custom native audio effects.",
    images: [`${A}/wavvy/1.jpg`],
    link: "https://github.com/dlord213/wavvy-flutter",
    shot: "phone",
    tint: "linear-gradient(135deg,#E4F5D3,#BBE590)",
    stack: ["Flutter", "Dart", "Kotlin"],
  },
  {
    title: "QuickEase",
    category: ["Web", "Mobile", "AI & systems"],
    devices: "Web & Android",
    description:
      "A community-first forum with study assistant that helps you generate flashcards and quizzes effortlessly.",
    images: [`${A}/quickease/1.webp`],
    link: "https://quickease.online/",
    shot: "web",
    tint: "linear-gradient(135deg,#D8F3DC,#95D5B2)",
    stack: ["React", "Vite", "Fastify", "Expo"],
  },
  {
    title: "TheoryPocket",
    hidden: true,
    devices: "Android",
    description:
      "A comprehensive, interactive music theory and utility toolset built with Flutter",
    images: [`${A}/theorypocket/1.jpeg`],
    link: "https://github.com/dlord213/theorypocket",
    shot: "phone",
    tint: "linear-gradient(135deg,#D3F0E8,#76C8B0)",
    stack: ["Dart", "Flutter"],
  },
  {
    title: "Zync",
    hidden: true,
    devices: "Android/Windows/Linux",
    description:
      "A cross-platform peer-to-peer (P2P) file-sharing application designed for fast, local transfers between Android, Windows, and Linux devices.",
    images: [`${A}/zync/1.jpeg`],
    link: "https://github.com/dlord213/zync",
    shot: "phone",
    tint: "linear-gradient(135deg,#CFEFEF,#52B69A)",
    stack: ["Dart", "Flutter"],
  },
];

export default projects.filter((project) => !project.hidden);
