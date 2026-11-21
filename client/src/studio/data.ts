import { RESUME_URL } from "../lib/utils";
import heyzineLogo from "../img/heyzine.svg";

export const PERSON = {
  first: "Ganesh",
  last: "Kantle",
  email: "ganeshkantle@gmail.com",
  linkedin: "https://www.linkedin.com/in/ganeshkantle",
  github: "https://www.github.com/ganeshkantle",
  githubUser: "ganeshkantle",
  resume: RESUME_URL,
};

/** Page order, labels and URL paths for the home sections. */
export const SECTIONS = [
  { id: "home", label: "Home", path: "/" },
  { id: "activity", label: "Activity", path: "/activity" },
  { id: "production", label: "Live sites", path: "/production" },
  { id: "projects", label: "Projects", path: "/projects" },
  { id: "about", label: "About", path: "/about" },
  { id: "skills", label: "Stack", path: "/skills" },
  { id: "contact", label: "Contact", path: "/contact" },
] as const;

/** Old section paths folded into the current layout. */
export const PATH_ALIASES: Record<string, string> = {
  "/experience": "about",
  "/education": "about",
  "/activities": "about",
};

/* ---------------------------------------------------------------
   About: the Italian Game, one full move per chapter, in display order.
---------------------------------------------------------------- */

export type Move = {
  /** White move, then black reply, as from-to squares. */
  squares: [string, string][];
  /** Standard notation, e.g. "1. e4 e5". */
  san: string;
};

export const MOVES: Move[] = [
  { squares: [["e2", "e4"], ["e7", "e5"]], san: "1. e4 e5" },
  { squares: [["g1", "f3"], ["b8", "c6"]], san: "2. Nf3 Nc6" },
  { squares: [["f1", "c4"], ["f8", "c5"]], san: "3. Bc4 Bc5" },
  { squares: [["c2", "c3"], ["g8", "f6"]], san: "4. c3 Nf6" },
  { squares: [["d2", "d4"], ["e5", "d4"]], san: "5. d4 exd4" },
  { squares: [["c3", "d4"], ["c5", "b4"]], san: "6. cxd4 Bb4+" },
];

export type ChapterKind = "experience" | "education" | "achievement" | "beyond";

export type Chapter = {
  kind: ChapterKind;
  title: string;
  org?: string;
  when?: string;
  /** Current role. */
  now?: boolean;
};

/** Display order = move order: chapter N plays move N on the board. */
export const CHAPTERS: Chapter[] = [
  { kind: "experience", title: "AI Web Developer", org: "WI Thinkers", when: "Jul 2025 – now", now: true },
  { kind: "experience", title: "Freelance frontend developer", org: "Self-employed", when: "Nov 2024 – Jul 2025" },
  { kind: "education", title: "B.E. Computer Science", org: "SDM Institute of Technology", when: "2022 – 2026" },
  { kind: "achievement", title: "State-level chess player", when: "Over the board" },
  { kind: "achievement", title: "AquaTech hackathon podium", when: "2025" },
  { kind: "beyond", title: "Head of the Pre Post Dept.", org: "Red Cross, youth volunteer" },
];

export const CURRENT_ROLE = CHAPTERS.find((c) => c.now)!;

export const HOBBIES = ["Chess", "Basketball", "Magic"];

export const KIND_LABEL: Record<ChapterKind, string> = {
  experience: "Experience",
  education: "Education",
  achievement: "Achievements",
  beyond: "Beyond work",
};

/** Each category is played by its own piece. */
export const KIND_PIECE: Record<ChapterKind, string> = {
  experience: "♖︎",
  education: "♗︎",
  achievement: "♕︎",
  beyond: "♘︎",
};

/* ---------------------------------------------------------------
   Stack: written as a source file in the Stack section.
---------------------------------------------------------------- */

export type Tool = {
  name: string;
  icon?: string;
  image?: string;
  /** Monochrome mark: inherits the ink colour so it works in dark mode. */
  mono?: boolean;
  color?: string;
};

export type ToolGroup = { id: string; caption: string; tools: Tool[] };

export const STACK: ToolGroup[] = [
  {
    id: "languages",
    caption: "what the code is written in",
    tools: [
      { name: "Java", icon: "logos:java" },
      { name: "JavaScript", icon: "logos:javascript" },
      { name: "TypeScript", icon: "logos:typescript-icon" },
      { name: "HTML5", icon: "logos:html-5" },
      { name: "CSS3", icon: "logos:css-3" },
      { name: "Solidity", icon: "logos:solidity", mono: true },
    ],
  },
  {
    id: "frameworks",
    caption: "how it is structured",
    tools: [
      { name: "SpringBoot", icon: "logos:spring-icon" },
      { name: "React", icon: "logos:react" },
      { name: "Tailwind", icon: "logos:tailwindcss-icon" },
      { name: "Bootstrap", icon: "logos:bootstrap" },
    ],
  },
  {
    id: "dataCloud",
    caption: "where it lives and ships",
    tools: [
      { name: "MySQL", icon: "logos:mysql-icon" },
      { name: "Firebase", icon: "logos:firebase-icon" },
      { name: "GoogleCloud", icon: "logos:google-cloud" },
      { name: "Docker", icon: "logos:docker-icon" },
      { name: "Vercel", icon: "logos:vercel-icon", mono: true },
      { name: "BunnyNet", icon: "logos:bunny-net-icon" },
      { name: "Ethereum", icon: "logos:ethereum", mono: true },
    ],
  },
  {
    id: "aiPair",
    caption: "thinking partners at the keyboard",
    tools: [
      { name: "ChatGPT", icon: "logos:openai-icon", mono: true },
      { name: "Claude", icon: "logos:claude-icon" },
      { name: "Copilot", icon: "logos:github-copilot", mono: true },
      { name: "Gemini", icon: "logos:google-gemini-icon" },
      { name: "Cursor", icon: "logos:cursor-icon", mono: true },
    ],
  },
  {
    id: "workbench",
    caption: "daily instruments",
    tools: [
      { name: "VSCode", icon: "logos:visual-studio-code" },
      { name: "GitHub", icon: "logos:github-icon", mono: true },
      { name: "Postman", icon: "logos:postman-icon" },
      { name: "Replit", icon: "logos:replit-icon" },
      { name: "W3Schools", icon: "simple-icons:w3schools", color: "#04AA6D" },
      { name: "LaTeX", icon: "devicon:latex", mono: true },
    ],
  },
  {
    id: "designPublish",
    caption: "from canvas to storefront",
    tools: [
      { name: "Figma", icon: "logos:figma" },
      { name: "Canva", icon: "devicon:canva" },
      { name: "WordPress", icon: "logos:wordpress-icon", mono: true },
      { name: "WixStudio", icon: "logos:wix", mono: true },
      { name: "Shopify", icon: "logos:shopify" },
      { name: "HeyZine", image: heyzineLogo },
    ],
  },
  {
    id: "operations",
    caption: "the quiet automation",
    tools: [
      { name: "Zapier", icon: "logos:zapier-icon" },
      { name: "Mailchimp", icon: "logos:mailchimp-freddie" },
      { name: "Calendly", icon: "simple-icons:calendly", color: "#006BFF" },
      { name: "GoogleDrive", icon: "logos:google-drive" },
      { name: "GoogleSheets", icon: "brand:google-sheets" },
    ],
  },
];
