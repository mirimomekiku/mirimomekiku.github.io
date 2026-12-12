/** Brand identities I designed. Facts are from the brand guides in branding-portfolio (2026-12-09); no version numbers. */

export type BrandId = "checkpoint" | "adaptivehub" | "bigkas";

export interface Swatch { name: string; hex: string; use: string }

export interface Brand {
  id: BrandId;
  name: string;
  descriptor: string;
  product: string;
  idea: string;
  tagline?: string;
  /** Colour behind the mark on the stage. */
  stage: string;
  stageDark: string;
  pillars: { title: string; body: string }[];
  palette: Swatch[];
  type: { role: string; family: string; note: string }[];
  rules: string[];
  status?: string;
  /** Bundled interactive pages, served from this site. */
  board?: string;
  canvas?: string;
}

const BUNDLE = "/brand-boards";

export const brands: Brand[] = [
  {
    id: "checkpoint",
    name: "Checkpoint",
    descriptor: "Save File · Local-first game library",
    product: "Android app, built with Expo and React Native",
    idea: "A local-first game library with a save-file feel. The brand borrows game language and a hand of cards, and stays out of the way of the game covers.",
    tagline: "Your backlog, sorted.",
    stage: "#F6F1FA",
    stageDark: "#16121F",
    pillars: [
      { title: "Playful", body: "Game language and a card deal, never childish." },
      { title: "Confident", body: "Plain claims, no hype, no invented numbers." },
      { title: "Cosy-premium", body: "Soft Material surfaces, warm violet, generous radii." },
      { title: "Yours", body: "Local-first and private; the interface wears the user's own colour." },
    ],
    palette: [
      { name: "Magenta", hex: "#E8008C", use: "Card accent, the “now” colour" },
      { name: "Green", hex: "#00A859", use: "Card accent, success moments" },
      { name: "Indigo", hex: "#5A50A8", use: "Card accent" },
      { name: "Seed violet", hex: "#6750A4", use: "Default Material You seed" },
      { name: "Ink", hex: "#16121F", use: "Dark fields" },
      { name: "Paper", hex: "#F6F1FA", use: "Light fields" },
    ],
    type: [
      { role: "Everything", family: "Gabarito", note: "400 to 900, the one font, sentence case" },
    ],
    rules: [
      "Cards are accents: magenta, green and indigo never become large fills behind text.",
      "Real app screens only; marketing never shows features that do not exist.",
      "No console imagery: the square, triangle and cross belong to the cards.",
      "No hype words and no invented numbers or testimonials.",
    ],
    board: `${BUNDLE}/checkpoint/brand-board.html`,
    canvas: `${BUNDLE}/checkpoint/canvas/index.html`,
  },
  {
    id: "adaptivehub",
    name: "AdaptiveHub",
    descriptor: "Soft Glass · LMS design system",
    product: "School-branded web learning platform",
    idea: "“The Study Companion”: steady enough to hold report cards and grade weights, warm enough to celebrate a badge without feeling like enterprise software.",
    stage: "#EAF0FF",
    stageDark: "#101A3D",
    pillars: [
      { title: "Classic", body: "One confident institutional blue, rounded everything, soft shadows." },
      { title: "Soft Glass", body: "Subtle liquid glass and one soft royal accent for staff and K-12." },
      { title: "Playground", body: "A royal hero band, pastel cards and pill toggles for students." },
      { title: "College", body: "“The quiet study desk”: frosted glass and a top header." },
    ],
    palette: [
      { name: "Brand blue", hex: "#234EF4", use: "The single primary accent" },
      { name: "Accent", hex: "#4F46E5", use: "Secondary accent" },
      { name: "Fill", hex: "#365BE9", use: "Buttons, white text at 5.5:1" },
      { name: "Logo start", hex: "#214CEC", use: "Mark gradient, left" },
      { name: "Logo end", hex: "#1837A9", use: "Mark gradient, right" },
    ],
    type: [
      { role: "Interface", family: "Plus Jakarta Sans", note: "Every weight" },
      { role: "Playground headings", family: "Nunito", note: "K-12 and SHS students" },
    ],
    rules: [
      "One accent: blue marks the single primary action; status colours never borrow it.",
      "No glow: no coloured shadows, radial glows or neon gradients.",
      "Categories keep their own softened hue.",
      "Grid and List wherever cards are listed, Grid first.",
    ],
    canvas: `${BUNDLE}/adaptivehub/canvas/index.html`,
  },
  {
    id: "bigkas",
    name: "Bigkas",
    descriptor: "Alitaptap · Filipino reading app",
    product: "Adaptive reading app for teens and young adults",
    idea: "A firefly lights up each word as you read, the same way Bigkas highlights the current word during audio. The glow is understanding; the brand frames the text and never competes with it.",
    tagline: "Basahin. Unawain. Bigkasin.",
    stage: "#FFF8EC",
    stageDark: "#16133A",
    status: "Draft direction: copy needs native-speaker review and name checks are still open.",
    pillars: [
      { title: "Kaya mo", body: "Respect the reader. Teens, not kids. Never cute for its own sake." },
      { title: "Malinaw", body: "Clear first. The text is the hero." },
      { title: "Atin", body: "Rooted in Filipino life and words, without postcard clichés." },
      { title: "Tahimik na tulong", body: "Quiet help. No pressure, no shouting, no time limits." },
    ],
    palette: [
      { name: "Alitaptap", hex: "#FFD23F", use: "Highlight and glow" },
      { name: "Gabi", hex: "#16133A", use: "Ink and night" },
      { name: "Papel", hex: "#FFF8EC", use: "Page background" },
      { name: "Dahon", hex: "#2BB673", use: "Success" },
      { name: "Koral", hex: "#FF6B57", use: "Streak" },
    ],
    type: [
      { role: "Display", family: "Outfit", note: "800, lowercase wordmark" },
      { role: "Interface", family: "Atkinson Hyperlegible Next", note: "Most legible" },
      { role: "Reader", family: "Literata", note: "Lexend as the dyslexia-friendly option" },
    ],
    rules: [
      "The glow is the only gradient in the system.",
      "Light, glow and spark are the only metaphors.",
      "No baby talk, dated slang or shame.",
      "A warm older cousin, never a teacher wagging a finger.",
    ],
    board: `${BUNDLE}/bigkas/brand-board.html`,
  },
];

/** Real app screens (demo data) for the Checkpoint brand and feature sections. */
export const checkpointScreens = [
  { src: "home", label: "Home" },
  { src: "v-library-grid", label: "Library" },
  { src: "v-wishlist", label: "Wishlist" },
  { src: "v-year-in-review", label: "Year in review" },
  { src: "seed-coral-home", label: "Coral theme" },
  { src: "seed-forest-home", label: "Forest theme" },
  { src: "seed-ocean-home", label: "Ocean theme" },
  { src: "seed-amber-home", label: "Amber theme" },
].map((s) => ({ ...s, url: `/assets/brand/work/checkpoint/${s.src}.webp` }));
