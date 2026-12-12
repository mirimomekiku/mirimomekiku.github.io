interface Experience {
  position: string;
  period: string;
  description: string;
  details?: string[];
  skills: string[];
  /** Months of actual work when the period is a span with gaps. */
  months?: number;
  side: string;
  showMore: boolean;
}

const experience: Experience[] = [
  {
    position: "Freelance Developer (Independent)",
    period: "February 2023 - March 2025",
    months: 9,
    description:
      "Five short engagements for independent clients: a Spotify token script, Figma-to-React components, a frontend code-quality review, a Next.js and Gemini study app, and a consented sales-data scraper that exports to XLSX.",
    details: [
      "Feb 2023, automation: a Python script that automates the Spotify access-token POST flow, with credentials and tokens handled securely",
      "Mar – May 2023, frontend: translated Figma prototypes into responsive, reusable React components that match the design system",
      "Jun – Jul 2023, consulting: reviewed and fixed AI-generated Vite and Tailwind code, and corrected Axios request handling",
      "Jul – Nov 2024, full-stack: Next.js API routes and Prisma migrations, with Gemini generating flashcards, summaries and quizzes",
      "Feb – Mar 2025, automation: a consented scraper that exports sales data to XLSX on a schedule, with logging and error handling",
    ],
    skills: ["Python", "React", "Figma", "Tailwind CSS", "Vite", "Next.js", "Prisma", "Gemini", "Selenium", "BeautifulSoup", "Pandas"],
    side: "start",
    showMore: true,
  },
  {
    position: "Mobile Developer (Antimony Technologies)",
    period: "December 2025 - Current",
    description:
      "Focused on optimizing mobile user experiences and stabilizing core application modules through modern reactive programming, on the Whipo product (whipo.ph).",
    details: [
      "Optimized application stability by implementing structured error handling and GetX dependency injection patterns.",
      "Streamlined data flow within the MVC architecture, significantly reducing memory overhead during heavy list rendering.",
      "Worked on Whipo (https://whipo.ph/) as part of the Antimony Technologies team.",
    ],
    skills: [
      "Flutter",
      "GetX",
      "UI/UX Optimization",
      "API Integration",
    ],
    side: "end",
    showMore: true,
  },
  {
    position: "Mobile & Backend Developer (CK Publishing)",
    period: "May 2026 - Current",
    description:
      "Work for CK Publishing, a sister company of Oronikola, alongside my Oronikola role. On Essentiel, its school app and server API, I made 194 commits in 16 days (Nov 24 – Dec 9, 2026) across the Flutter app and 24 per-school deployments.",
    details: [
      "Built the staff side of the Flutter app in a day: sign-in, payslips, leave, clock in and out, time logs and HR notifications.",
      "Wrote the mobile API v2 once and applied it to 24 separate school servers (370 raw commits folded into 35 distinct changes), so features reached each school without an app release.",
      "Redesigned the app in a frosted-glass system that tints itself with each school's colour, backed by a contrast test.",
      "Added several children under one parent login, teacher tools, college attendance, a response cache and an update gate.",
    ],
    skills: ["Flutter", "Dart", "Laravel", "Firebase"],
    side: "start",
    showMore: true,
  },
  {
    position: "Software Developer (Oronikola)",
    period: "May 2026 - Current",
    description:
      "Build and maintain Oronikola's Adaptive products (AdaptiveHub LMS, Adaptive Library, AdaptivePay, Adaptive Station) across Flutter, Expo, Laravel, Next.js and Node: 3,300+ commits across ten projects in seven months.",
    details: [
      "Cut the Adaptive Library API from 185 queries to 29 for a 20-book feed by batching per page and proving output unchanged; the same pass fixed reservations, payments, borrows and the virtual shelf.",
      "Led an adaptive mastery engine for a multi-tenant LMS: AI question generation, BKT/CAT ranking, and audits for answer leaks and duplicate items.",
      "Shipped offline learning packs and practice on the Flutter app, plus a no-behaviour-change restructure of about 364,000 lines into feature-first folders.",
      "Built the Expo/React Native library app with push notifications, offline reading and camera scanning; added publisher accounts, an e-book downloader and a mobile API to the Laravel backend.",
      "Rebuilt educentra.ai as a Node/TypeScript monorepo in three weeks, with MySQL/PostgreSQL support and Filipino and Cebuano localization.",
      "Hardened face check-in for an offline-first RFID attendance system and redesigned the AdaptivePay front end with a shared design system.",
    ],
    skills: [
      "Flutter",
      "GetX",
      "Laravel",
      "Expo",
      "React",
      "Node.js",
      "Next.js",
      "MySQL",
      "PostgreSQL",
      "AI integrations",
    ],
    side: "start",
    showMore: true,
  },
];

export default experience;
