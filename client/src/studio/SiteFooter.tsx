import React from "react";
import { Link } from "wouter";
import { CURRENT_ROLE, PERSON, SECTIONS } from "./data";
import { useIstClock } from "./hooks";
import { useSectionNav } from "./useSectionNav";

const ELSEWHERE = [
  { label: "GitHub", href: PERSON.github },
  { label: "LinkedIn", href: PERSON.linkedin },
  { label: "Résumé", href: PERSON.resume },
];

/** Site footer, shared by every page. */
export default function SiteFooter() {
  const time = useIstClock();
  const go = useSectionNav();

  return (
    <footer data-site-footer className="site-footer">
      <div className="s-wrap">
        <div className="sf-top">
          <div className="max-w-[34rem]">
            <p className="s-mono s-faint">Currently</p>
            <p className="sf-role">
              {CURRENT_ROLE.title} at {CURRENT_ROLE.org}. Open to freelance, full-time and collaborations.
            </p>
            <a className="s-pill s-pill--lav mt-6" href={`mailto:${PERSON.email}`}>
              {PERSON.email}
            </a>
          </div>

          <nav className="sf-cols" aria-label="Footer">
            <div>
              <p className="sf-head">Sections</p>
              <ul>
                {SECTIONS.filter((s) => s.id !== "home").map((s) => (
                  <li key={s.id}>
                    <button type="button" className="sf-link" onClick={() => go(s.id, s.path)}>
                      {s.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="sf-head">Elsewhere</p>
              <ul>
                {ELSEWHERE.map((l) => (
                  <li key={l.label}>
                    <a className="sf-link" href={l.href} target="_blank" rel="noopener noreferrer">
                      {l.label} ↗
                    </a>
                  </li>
                ))}
                <li>
                  <Link className="sf-link" href="/all-projects">
                    All projects
                  </Link>
                </li>
              </ul>
            </div>
          </nav>
        </div>

        <div className="sf-word-box" aria-hidden="true">
          <p className="sf-word">
            {PERSON.first} {PERSON.last}
          </p>
        </div>

        <div className="sf-bar">
          <span>
            © {new Date().getFullYear()} {PERSON.first} {PERSON.last}
          </span>
          <span className="tabular-nums">India · {time} IST</span>
          <button type="button" className="sf-link" onClick={() => go("home", "/")}>
            Back to top ↑
          </button>
        </div>
      </div>
    </footer>
  );
}
