import React, { useEffect } from "react";
import { Link } from "wouter";
import StudioPage from "../StudioPage";
import { Mark } from "../Mark";
import { ARCHIVE, CASE_STUDIES, liveLink, titleCase } from "../projects";
import { resetScroll } from "../../lib/utils";

type Row = {
  key: string;
  title: string;
  blurb: string;
  image: string;
  tech: string[];
  /** Where the whole row goes: the case study, else the live site, else the code. */
  href: string;
  internal: boolean;
  /** Secondary links shown beside the row. */
  links: { label: string; href: string }[];
};

const code = (href: string) => ({ label: "Code", href });

const GROUPS: { id: string; title: string; note: string; rows: Row[] }[] = [
  {
    id: "case-studies",
    title: "Case studies",
    note: "Written up in full",
    rows: CASE_STUDIES.map((p) => {
      const live = liveLink(p);
      return {
        key: `c${p.id}`,
        title: titleCase(p.title),
        blurb: p.tagline,
        image: p.image,
        tech: p.technologies,
        href: `/projects/${p.id}`,
        internal: true,
        links: [...(live ? [{ label: "Live", href: live }] : []), code(p.githubUrl)],
      };
    }),
  },
  {
    id: "experiments",
    title: "Experiments",
    note: "Smaller builds, clones and tools",
    rows: ARCHIVE.map((p) => {
      const live = liveLink(p);
      return {
        key: `a${p.id}`,
        title: p.title,
        blurb: p.description,
        image: p.image,
        tech: p.technologies,
        href: live ?? p.githubUrl,
        internal: false,
        links: live ? [code(p.githubUrl)] : [],
      };
    }),
  },
];

function ProjectRow({ row }: { row: Row }) {
  const label = (
    <>
      {row.title}
      <span className="arc-go" aria-hidden="true">
        {row.internal ? "→" : "↗"}
      </span>
    </>
  );
  return (
    <li className="arc-row">
      <img decoding="async" src={row.image} alt="" loading="lazy" className="arc-thumb" />
      <div className="min-w-0">
        <h3 className="arc-title">
          {row.internal ? (
            <Link href={row.href} className="arc-link">
              {label}
            </Link>
          ) : (
            <a href={row.href} target="_blank" rel="noopener noreferrer" className="arc-link">
              {label}
            </a>
          )}
        </h3>
        <p className="arc-blurb">{row.blurb}</p>
      </div>
      <p className="arc-tech">{row.tech.slice(0, 3).join(" · ")}</p>
      <div className="arc-links">
        {row.links.map((l) => (
          <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer" className="s-link">
            {l.label} ↗
          </a>
        ))}
      </div>
    </li>
  );
}

export default function Archive() {
  useEffect(() => {
    resetScroll();
    document.title = "All projects · Ganesh Kantle";
    return () => {
      document.title = "Ganesh Kantle";
    };
  }, []);

  return (
    <StudioPage>
      <section className="s-section pb-6 pt-[calc(var(--nav-h)+6vh)]" aria-labelledby="archive-title">
        <div className="s-wrap">
          <div className="s-mast">
            <Link href="/projects" className="s-mono s-link">
              ← Back to home
            </Link>
            <span className="s-mono s-muted">Personal &amp; academic</span>
          </div>

          <h1 id="archive-title" className="s-display s-title pb-10 pt-6 md:pb-14 md:pt-8">
            Every <Mark>project</Mark>
          </h1>

          <div className="space-y-14 md:space-y-20">
            {GROUPS.map((g) => (
              <section key={g.id} aria-labelledby={`${g.id}-title`}>
                <div className="arc-head">
                  <h2 id={`${g.id}-title`} className="text-[clamp(1.25rem,1.05rem+0.8vw,1.75rem)] font-extrabold tracking-[-0.03em]">
                    {g.title}
                  </h2>
                  <span className="s-mono s-faint">{g.note}</span>
                </div>
                <ol>
                  {g.rows.map((r) => (
                    <ProjectRow key={r.key} row={r} />
                  ))}
                </ol>
              </section>
            ))}
          </div>
        </div>
      </section>
    </StudioPage>
  );
}
