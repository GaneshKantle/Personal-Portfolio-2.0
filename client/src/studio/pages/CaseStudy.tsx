import React, { useEffect } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Link, useRoute } from "wouter";
import StudioPage from "../StudioPage";
import { Mark } from "../Mark";
import { CASE_STUDIES, findCaseStudy, liveLink, titleCase } from "../projects";
import { resetScroll } from "../../lib/utils";
import NotFound from "./NotFound";

const ease = [0.22, 1, 0.36, 1] as const;

function List({ title, items }: { title: string; items?: string[] }) {
  if (!items?.length) return null;
  return (
    <div>
      <h2 className="cs-label">{title}</h2>
      <ul className="cs-list">
        {items.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
    </div>
  );
}

export default function CaseStudy() {
  const reduced = useReducedMotion();
  const [, params] = useRoute("/projects/:id");
  const project = findCaseStudy(Number(params?.id));

  useEffect(() => {
    resetScroll();
    if (project) document.title = `${titleCase(project.title)} · Ganesh Kantle`;
    return () => {
      document.title = "Ganesh Kantle";
    };
  }, [project]);

  if (!project) return <NotFound />;

  const title = titleCase(project.title);
  const live = liveLink(project);
  const index = CASE_STUDIES.indexOf(project);
  const next = CASE_STUDIES[(index + 1) % CASE_STUDIES.length];
  const facts = [
    ["Category", project.category],
    ["Status", project.status],
    ["Timeline", project.developmentTime],
    ["Team", project.teamSize],
    ["Deployment", project.deployment],
    ["Level", project.difficulty],
  ].filter((f): f is [string, string] => Boolean(f[1]));
  const reveal = (delay = 0) => ({
    initial: reduced ? false : { opacity: 0, y: 18 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6, delay, ease },
  });

  return (
    <StudioPage>
      <article className="pb-6 pt-[calc(var(--nav-h)+6vh)]">
        <div className="s-wrap">
          <div className="s-mast">
            <Link href="/all-projects" className="s-mono s-link">
              ← All projects
            </Link>
            <span className="s-mono s-muted">Case study</span>
          </div>

          <motion.header className="grid gap-6 pb-10 pt-8 md:grid-cols-12 md:items-end" {...reveal()}>
            <div className="md:col-span-8">
              <h1 className="s-display text-[clamp(2.6rem,1.4rem+5vw,6rem)]">{title}</h1>
              <p className="mt-4 text-[clamp(1.2rem,1rem+0.8vw,1.75rem)] font-medium tracking-[-0.02em]">
                <Mark>{project.tagline}</Mark>
              </p>
            </div>
            <div className="flex flex-wrap gap-3 md:col-span-4 md:justify-end">
              {live && (
                <a href={live} target="_blank" rel="noopener noreferrer" className="s-pill s-pill--solid">
                  Visit live ↗
                </a>
              )}
              <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className="s-pill">
                Code ↗
              </a>
              {project.documentationUrl && (
                <a href={project.documentationUrl} target="_blank" rel="noopener noreferrer" className="s-pill">
                  Docs ↗
                </a>
              )}
            </div>
          </motion.header>

          <motion.div className="exhibit-frame aspect-[16/9] shadow-[10px_10px_0_var(--lav)]" {...reveal(0.1)}>
            <img decoding="async" src={project.image} alt={`${title} home page`} className="h-full w-full object-cover object-top" />
          </motion.div>

          <div className="grid gap-12 py-16 lg:grid-cols-12">
            <aside className="lg:col-span-4">
              <dl className="cs-facts">
                {facts.map(([k, v]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
              <h2 className="cs-label mt-8">Stack</h2>
              <ul className="flex flex-wrap gap-2">
                {project.technologies.map((t) => (
                  <li key={t} className="chip">
                    {t}
                  </li>
                ))}
              </ul>
            </aside>

            <div className="space-y-12 lg:col-span-8">
              <div>
                <h2 className="cs-label">Overview</h2>
                <p className="s-lede text-[clamp(1.05rem,0.98rem+0.35vw,1.25rem)]">{project.longDescription ?? project.description}</p>
                {project.impact && (
                  <p className="cs-impact">
                    <span className="s-mono s-muted block">Impact</span>
                    {project.impact}
                  </p>
                )}
              </div>
              <div className="grid gap-10 md:grid-cols-2">
                <List title="What it does" items={project.features} />
                <List title="Hard parts" items={project.challenges} />
                <List title="What I learned" items={project.learnings} />
                {project.architecture && (
                  <div>
                    <h2 className="cs-label">Architecture</h2>
                    <p className="s-muted leading-relaxed">{project.architecture}</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {project.screenshots && project.screenshots.length > 0 && (
            <div className="border-t border-[var(--line-strong)] pt-8">
              <h2 className="cs-label">Screens</h2>
              <ul className="grid gap-6 md:grid-cols-3">
                {project.screenshots.map((s, i) => (
                  <li key={`${s.alt}-${i}`}>
                    <div className="exhibit-frame aspect-[16/10]">
                      <img decoding="async" src={s.src} alt={s.alt} loading="lazy" className="h-full w-full object-cover object-top" />
                    </div>
                    <p className="mt-2 text-[0.9375rem] font-semibold">{s.alt}</p>
                    <p className="s-muted text-sm">{s.caption}</p>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <Link href={`/projects/${next.id}`} className="archive-cta mt-16">
            <span className="archive-thumbs" aria-hidden="true">
              <img decoding="async" src={next.image} alt="" loading="lazy" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="s-mono s-muted block">Next case study</span>
              <span className="block text-[clamp(1.25rem,1rem+1vw,1.75rem)] font-extrabold leading-tight tracking-[-0.03em]">
                {titleCase(next.title)}
              </span>
            </span>
            <span className="s-pill s-pill--solid shrink-0">Read →</span>
          </Link>
        </div>
      </article>
    </StudioPage>
  );
}
