import React, { useRef } from "react";
import { Link } from "wouter";
import { useActiveIndex } from "./hooks";
import { Mark } from "./Mark";
import { ARCHIVE, CASE_STUDIES as PROJECTS, liveLink, titleCase } from "./projects";

const TEASER = [103, 104, 106, 112].map((id) => ARCHIVE.find((p) => p.id === id)!).filter(Boolean);

export default function Exhibits() {
  const refs = useRef<(HTMLElement | null)[]>([]);
  const active = useActiveIndex(refs, PROJECTS.length, "-49% 0px -50% 0px", 0);

  const current = PROJECTS[active];

  return (
    <section id="projects" className="s-section s-band" aria-labelledby="work-title">
      <div className="s-wrap">
        <div className="s-mast">
          <span className="s-mono">Projects</span>
          <Link href="/all-projects" className="s-mono s-link">
            Full archive →
          </Link>
        </div>

        <div className="s-head">
          <h2
            id="work-title"
            className="s-display s-title"
          >
            <Mark>Personal</Mark> &amp; academic projects
          </h2>
        </div>

        <div className="grid gap-x-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          {/* Text column */}
          <ol>
            {PROJECTS.map((p, i) => {
              const on = i === active;
              return (
                <li
                  key={p.id}
                  ref={(el) => (refs.current[i] = el)}
                  data-index={i}
                  className={`ex-item ${on ? "is-on" : ""}`}
                >
                  {/* inline frame on small screens */}
                  <div className="exhibit-frame ex-thumb lg:hidden">
                    <img
                      src={p.image}
                      alt={`${p.title} screenshot`}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover object-top"
                    />
                  </div>

                  <span className="s-mono s-faint">{p.category}</span>

                  <h3 className="ex-title">
                    {titleCase(p.title)}
                  </h3>
                  <p className="ex-tag">
                    {p.tagline}
                  </p>

                  <p className="ex-tech">
                    {p.technologies.slice(0, 5).join("  ·  ")}
                  </p>

                  <div className="ex-actions">
                    <Link href={`/projects/${p.id}`} className="s-pill s-pill--solid">
                      Case study <span aria-hidden="true">→</span>
                    </Link>
                    {liveLink(p) && (
                      <a href={p.liveUrl} target="_blank" rel="noopener noreferrer" className="s-pill">
                        Live <span aria-hidden="true">↗</span>
                      </a>
                    )}
                    <a href={p.githubUrl} target="_blank" rel="noopener noreferrer" className="s-link ml-1 text-sm">
                      Code <span aria-hidden="true">↗</span>
                    </a>
                  </div>
                </li>
              );
            })}
          </ol>

          {/* Sticky exhibition frame (desktop) */}
          <div className="hidden lg:block">
            <div className="sticky top-[calc(var(--nav-h)+2.5rem)]">
              <div className="exhibit-frame aspect-[16/11]">
                {PROJECTS.map((p, i) => (
                  <div
                    key={p.id}
                    className={`exhibit-shot ${i === active ? "is-on" : ""}`}
                    aria-hidden={i !== active}
                  >
                    <img decoding="async" src={p.image} alt={i === active ? `${p.title} screenshot` : ""} loading={i < 2 ? "eager" : "lazy"} />
                  </div>
                ))}
              </div>
              <div className="mt-4 flex items-baseline justify-between gap-4">
                <span className="s-mono">{titleCase(current.title)}</span>
                <span className="s-mono s-faint">
                  {current.category}
                </span>
              </div>
              {/* progress ticks */}
              <div className="mt-4 flex gap-1.5" aria-hidden="true">
                {PROJECTS.map((p, i) => (
                  <span
                    key={p.id}
                    className="h-[3px] flex-1 transition-colors duration-500"
                    style={{ background: i <= active ? "var(--ink)" : "var(--line-strong)" }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        <Link href="/all-projects" className="archive-cta">
          <span className="archive-thumbs" aria-hidden="true">
            {TEASER.map((p) => (
              <img decoding="async" key={p.id} src={p.image} alt="" loading="lazy" />
            ))}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[clamp(1.25rem,1rem+1vw,1.75rem)] font-extrabold leading-tight tracking-[-0.03em]">
              More in the archive
            </span>
            <span className="s-muted mt-1 block text-[0.9375rem]">
              {TEASER.map((p) => p.title).join(", ")} and more.
            </span>
          </span>
          <span className="s-pill s-pill--solid shrink-0">
            Browse all projects <span aria-hidden="true">→</span>
          </span>
        </Link>
      </div>
    </section>
  );
}
