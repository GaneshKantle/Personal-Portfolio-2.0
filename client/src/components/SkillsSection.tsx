import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Icon } from "@iconify/react";
import { PageShell } from "./layout/PageShell";
import { AnimatedCounter } from "./motion/AnimatedCounter";
import { easeOutExpo, viewportOnce } from "../lib/motion";
import { DotPattern } from "./DotPattern";
import "../lib/brand-icons";
import heyzineLogo from "../img/heyzine.svg";

const coreStrengths = [
  { name: "Java & Spring Boot", note: "APIs, services, auth", value: 90 },
  { name: "JavaScript", note: "Browser & Node runtime", value: 90 },
  { name: "HTML, CSS & Tailwind", note: "Pixel-true interfaces", value: 85 },
  { name: "React & TypeScript", note: "Typed component systems", value: 70 },
  { name: "MySQL", note: "Schema design, queries", value: 70 },
  { name: "Web3 & Solidity", note: "Contracts, dApps", value: 65 },
];

type Tool = {
  name: string;
  icon?: string;
  image?: string;
  /** Single-colour brand mark (needs an explicit brand colour). */
  color?: string;
  /** Black wordmark/glyph — flips to its official white variant in dark mode. */
  mono?: boolean;
};

type Discipline = { title: string; caption: string; tools: Tool[] };

const disciplines: Discipline[] = [
  {
    title: "Languages",
    caption: "What the code is written in",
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
    title: "Frameworks",
    caption: "How it is structured",
    tools: [
      { name: "Spring Boot", icon: "logos:spring-icon" },
      { name: "React", icon: "logos:react" },
      { name: "Tailwind CSS", icon: "logos:tailwindcss-icon" },
      { name: "Bootstrap", icon: "logos:bootstrap" },
    ],
  },
  {
    title: "Data & Cloud",
    caption: "Where it lives and ships",
    tools: [
      { name: "MySQL", icon: "logos:mysql-icon" },
      { name: "Firebase", icon: "logos:firebase-icon" },
      { name: "Google Cloud", icon: "logos:google-cloud" },
      { name: "Docker", icon: "logos:docker-icon" },
      { name: "Vercel", icon: "logos:vercel-icon", mono: true },
      { name: "bunny.net", icon: "logos:bunny-net-icon" },
      { name: "Ethereum", icon: "logos:ethereum", mono: true },
    ],
  },
  {
    title: "AI Pair",
    caption: "Thinking partners at the keyboard",
    tools: [
      { name: "ChatGPT", icon: "logos:openai-icon", mono: true },
      { name: "Claude", icon: "logos:claude-icon" },
      { name: "GitHub Copilot", icon: "logos:github-copilot", mono: true },
      { name: "Gemini", icon: "logos:google-gemini-icon" },
      { name: "Cursor", icon: "logos:cursor-icon", mono: true },
    ],
  },
  {
    title: "Workbench",
    caption: "Daily instruments",
    tools: [
      { name: "VS Code", icon: "logos:visual-studio-code" },
      { name: "GitHub", icon: "logos:github-icon", mono: true },
      { name: "Postman", icon: "logos:postman-icon" },
      { name: "Replit", icon: "logos:replit-icon" },
      { name: "W3Schools", icon: "simple-icons:w3schools", color: "#04AA6D" },
      { name: "LaTeX", icon: "devicon:latex", mono: true },
    ],
  },
  {
    title: "Design & Publish",
    caption: "From canvas to storefront",
    tools: [
      { name: "Figma", icon: "logos:figma" },
      { name: "Canva", icon: "devicon:canva" },
      { name: "WordPress", icon: "logos:wordpress-icon", mono: true },
      { name: "Wix Studio", icon: "logos:wix", mono: true },
      { name: "Shopify", icon: "logos:shopify" },
      { name: "HeyZine", image: heyzineLogo },
    ],
  },
  {
    title: "Operations",
    caption: "The quiet automation",
    tools: [
      { name: "Zapier", icon: "logos:zapier-icon" },
      { name: "Mailchimp", icon: "logos:mailchimp-freddie" },
      { name: "Calendly", icon: "simple-icons:calendly", color: "#006BFF" },
      { name: "Google Drive", icon: "logos:google-drive" },
      { name: "Google Sheets", icon: "brand:google-sheets" },
    ],
  },
];

const toolCount = disciplines.reduce((n, d) => n + d.tools.length, 0);

function ToolMark({ tool }: { tool: Tool }) {
  const box = "h-[22px] w-[22px] shrink-0 object-contain sm:h-6 sm:w-6";
  if (tool.image) {
    return <img src={tool.image} alt="" width={24} height={24} className={box} loading="lazy" />;
  }
  return (
    <Icon
      icon={tool.icon!}
      color={tool.color}
      className={`${box} ${tool.mono ? "dark:invert" : ""}`}
      aria-hidden="true"
    />
  );
}

/** A calibrated hairline scale — ticks every 5%, longer every 25%. */
function CalibrationScale({
  value,
  delay,
  reducedMotion,
}: {
  value: number;
  delay: number;
  reducedMotion: boolean;
}) {
  const ticks = Array.from({ length: 21 }, (_, i) => i * 5);

  const tickRow = (tone: string) => (
    <div className="absolute inset-0 flex items-end justify-between">
      {ticks.map((t) => (
        <span
          key={t}
          className={`w-px ${tone} ${t % 25 === 0 ? "h-3" : "h-1.5"}`}
        />
      ))}
    </div>
  );

  return (
    <div className="relative h-3 w-full" aria-hidden="true">
      {tickRow("bg-border")}
      <motion.div
        className="absolute inset-0"
        initial={reducedMotion ? false : { clipPath: "inset(0 100% 0 0)" }}
        whileInView={{ clipPath: `inset(0 ${100 - value}% 0 0)` }}
        viewport={viewportOnce}
        transition={{ duration: 1.6, delay, ease: easeOutExpo }}
      >
        {tickRow("bg-foreground/70")}
      </motion.div>
      <motion.span
        className="absolute -bottom-1 h-5 w-px bg-primary"
        initial={reducedMotion ? false : { left: "0%" }}
        whileInView={{ left: `${value}%` }}
        viewport={viewportOnce}
        transition={{ duration: 1.6, delay, ease: easeOutExpo }}
      />
    </div>
  );
}

function StrengthRow({
  item,
  index,
  reducedMotion,
}: {
  item: (typeof coreStrengths)[number];
  index: number;
  reducedMotion: boolean;
}) {
  return (
    <motion.li
      className="group grid grid-cols-[2rem_1fr_auto] items-baseline gap-x-3 border-b border-border py-5 sm:grid-cols-[2.5rem_minmax(0,15rem)_1fr_4rem] sm:items-center sm:gap-x-6 sm:py-6"
      initial={reducedMotion ? false : { opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={viewportOnce}
      transition={{ duration: 0.6, delay: 0.05 * index, ease: easeOutExpo }}
    >
      <span className="font-mono text-[11px] tabular-nums text-muted-foreground/70">
        {String(index + 1).padStart(2, "0")}
      </span>
      <div className="min-w-0">
        <p className="truncate text-[15px] font-medium tracking-tight text-foreground sm:text-base">
          {item.name}
        </p>
        <p className="mt-0.5 text-xs text-muted-foreground">{item.note}</p>
      </div>
      <div className="col-span-3 col-start-1 row-start-2 mt-4 sm:col-span-1 sm:col-start-3 sm:row-start-1 sm:mt-0">
        <CalibrationScale value={item.value} delay={0.1 + 0.06 * index} reducedMotion={reducedMotion} />
      </div>
      <span className="text-right font-serif text-2xl leading-none tabular-nums text-foreground sm:text-[1.75rem]">
        <AnimatedCounter value={item.value} duration={1.6} delay={0.1 + 0.06 * index} />
        <span className="ml-0.5 align-top font-sans text-[10px] text-muted-foreground">%</span>
      </span>
    </motion.li>
  );
}

function DisciplineRow({
  discipline,
  index,
  reducedMotion,
}: {
  discipline: Discipline;
  index: number;
  reducedMotion: boolean;
}) {
  return (
    <motion.div
      className="grid gap-5 border-t border-border py-7 sm:py-8 lg:grid-cols-[16rem_1fr] lg:gap-10"
      initial={reducedMotion ? false : { opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.6, delay: 0.04 * index, ease: easeOutExpo }}
    >
      <div className="flex items-baseline gap-3 lg:block">
        <p className="font-mono text-[11px] tabular-nums text-muted-foreground/70">
          {String(index + 1).padStart(2, "0")}
          <span className="mx-1.5 text-border">/</span>
          {String(discipline.tools.length).padStart(2, "0")}
        </p>
        <div className="lg:mt-2">
          <h4 className="text-base font-medium tracking-tight text-foreground sm:text-lg">
            {discipline.title}
          </h4>
          <p className="mt-0.5 hidden font-serif text-[15px] italic text-muted-foreground lg:block">
            {discipline.caption}
          </p>
        </div>
      </div>

      <ul className="grid grid-cols-2 gap-x-6 gap-y-4 xs:grid-cols-3 md:grid-cols-4 xl:grid-cols-5">
        {discipline.tools.map((tool) => (
          <li
            key={tool.name}
            className="group/tool flex min-w-0 items-center gap-3 text-muted-foreground transition-colors duration-300 hover:text-foreground"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border/80 bg-card transition-[border-color,transform] duration-500 ease-out group-hover/tool:-translate-y-0.5 group-hover/tool:border-foreground/20">
              <ToolMark tool={tool} />
            </span>
            <span className="truncate text-sm">{tool.name}</span>
          </li>
        ))}
      </ul>
    </motion.div>
  );
}

export default function SkillsSection() {
  const reducedMotion = !!useReducedMotion();

  return (
    <>
      <section
        id="skills"
        className="section-y relative overflow-hidden cv-auto scroll-mt-[var(--nav-offset)] bg-background"
      >
        <DotPattern />
        <PageShell className="relative z-10">
          {/* Masthead */}
          <motion.header
            className="mb-12 grid gap-6 sm:mb-16 lg:grid-cols-[1.1fr_1fr] lg:items-end lg:gap-16"
            initial={reducedMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.45 }}
            transition={{ duration: 0.6, ease: easeOutExpo }}
          >
            <div>
              <p className="mb-4 flex items-center gap-3 text-xs font-medium text-muted-foreground sm:text-sm">
                <span className="h-px w-8 bg-foreground/40" />
                Technical skills
              </p>
              <h2 className="text-title font-semibold leading-[1.05] tracking-tight text-foreground">
                What I build{" "}
                <span className="font-serif text-[1.12em] font-normal italic text-primary">with</span>
              </h2>
            </div>
            <div className="lg:pb-2">
              <p className="max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
                A short list of things I know deeply, and a longer one of tools I reach for
                to take an idea from first commit to a live product.
              </p>
              <p className="mt-4 font-mono text-[11px] tabular-nums text-muted-foreground/80">
                {coreStrengths.length} core strengths · {toolCount} tools · {disciplines.length} disciplines
              </p>
            </div>
          </motion.header>

          {/* Core strengths — calibrated ledger */}
          <div className="grid gap-8 lg:grid-cols-[16rem_1fr] lg:gap-10">
            <div>
              <h3 className="text-base font-medium tracking-tight text-foreground sm:text-lg">
                Core strengths
              </h3>
              <p className="mt-1 font-serif text-[15px] italic text-muted-foreground">
                Where I go deepest
              </p>
            </div>
            <ol className="border-t border-foreground/60">
              {coreStrengths.map((item, index) => (
                <StrengthRow key={item.name} item={item} index={index} reducedMotion={reducedMotion} />
              ))}
            </ol>
          </div>

          {/* Toolkit index */}
          <div className="mt-20 sm:mt-24 md:mt-28">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4 sm:mb-10">
              <h3 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                The toolkit
                <span className="ml-2 font-serif text-[1.1em] font-normal italic text-muted-foreground">
                  index
                </span>
              </h3>
              <p className="text-xs text-muted-foreground sm:text-sm">Shown in their original brand colours.</p>
            </div>

            <div className="border-b border-border">
              {disciplines.map((discipline, index) => (
                <DisciplineRow
                  key={discipline.title}
                  discipline={discipline}
                  index={index}
                  reducedMotion={reducedMotion}
                />
              ))}
            </div>
          </div>
        </PageShell>
      </section>

      <div className="bg-background py-10 sm:py-14">
        <PageShell>
          <div className="flex items-center justify-center">
            <div className="h-px w-24 bg-gradient-to-r from-transparent via-border to-transparent sm:w-32" />
            <div className="mx-3 h-2 w-2 rounded-full bg-primary sm:mx-4" />
            <div className="h-px w-24 bg-gradient-to-r from-transparent via-border to-transparent sm:w-32" />
          </div>
        </PageShell>
      </div>
    </>
  );
}
