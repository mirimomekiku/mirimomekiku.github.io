interface Experience {
  position: string;
  period: string;
  description: string;
  details?: string[];
  skills: string[];
  side: string;
  showMore: boolean;
}

const experience: Experience[] = [
  {
    position: "Freelance Developer (Automation Commission)",
    period: "February 2023",
    description:
      "Created a lightweight Python script to automate retrieving Spotify API access tokens.",
    details: [
      "Automated the POST flow to fetch short-lived Spotify access tokens",
      "Utilized Python libraries to handle HTTP requests and token parsing",
      "Ensured secure handling of client credentials and tokens",
    ],
    skills: ["Python", "Requests"],
    side: "start",
    showMore: true,
  },
  {
    position: "Freelance Developer (Frontend)",
    period: "March 2023 - May 2023",
    description:
      "Translated Figma prototypes into reusable, responsive React components, ensuring pixel-perfect accuracy and consistent design implementation across the application.",
    details: [
      "Translated Figma prototypes into responsive, reusable React components",
      "Refactored existing components and developed reusable UI elements",
      "Maintained consistency with the established design system across the application",
      "Adapted components for responsiveness across various screen sizes and devices",
    ],
    skills: ["React", "Figma", "Tailwind CSS"],
    side: "end",
    showMore: true,
  },
  {
    position: "Freelance Developer (Frontend Consultant)",
    period: "June 2023 - July 2023",
    description:
      "Worked on improving and maintaining a frontend project using Vite, TailwindCSS. Focused on fixing AI-generated code, enhancing code quality, reusability, and HTTP request handling.",
    details: [
      "Assisted in reviewing and fixing AI-generated frontend code",
      "Refactored existing components and developed reusable UI elements",
      "Debugged and corrected HTTP requests implemented with Axios",
      "Improved overall codebase maintainability and structure",
    ],
    skills: ["Vite", "TailwindCSS"],
    side: "start",
    showMore: true,
  },
  {
    position: "Freelance Developer (Full-stack)",
    period: "July 2024 - November 2024",
    description:
      "Helped with building a full-stack app using Next.js with Prisma. Integrated Gemini AI to generate flashcards, summaries, and quizzes from user-provided content.",
    details: [
      "Created RESTful API routes in Next.js for handling user data and AI requests",
      "Integrated Gemini AI to generate educational flashcards from text input",
      "Integrated Gemini AI to summarize large blocks of user-submitted content",
      "Used Gemini AI to dynamically generate quiz questions for study purposes",
      "Managed database schema and migrations using Prisma",
      "Built reusable React components for displaying flashcards, summaries, and quizzes",
      "Ensured smooth data flow between frontend and backend using API handlers",
      "Tested and debugged AI integration to ensure accurate content generation",
    ],
    skills: ["Next.js", "Prisma", "Gemini"],
    side: "end",
    showMore: true,
  },
  {
    position: "Freelance Developer (Automation Commission)",
    period: "February 2025 - March 2025",
    description:
      "Built a web-based automation tool to scrape and export sales data into XLSX format. Automated data collection and formatting processes for seamless report generation. (WITH CONSENT)",
    details: [
      "Developed a system for automatic scraping of online sales data",
      "Implemented data transformation and export to Excel (XLSX) format",
      "Integrated scheduling to run data scraping at defined intervals",
      "Ensured data accuracy, error handling, and logging for reliability",
      "Optimized scraping logic for performance and scalability",
    ],
    skills: ["Selenium", "BeautifulSoup", "Pandas", "XLSXWriter"],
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
