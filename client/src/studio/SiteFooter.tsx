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

        <div className="sf-word-box" aria-hidden="true">
          <p className="sf-word">
            {PERSON.first} {PERSON.last}
          </p>
        </div>

        <div className="sf-bar">
          <span>
            © {new Date().getFullYear()} {PERSON.first} {PERSON.last}
          </span>
          <span className="tabular-nums">Bangalore, India · {time} IST</span>
          <button type="button" className="sf-link" onClick={() => go("home", "/")}>
            Back to top ↑
          </button>
        </div>
      </div>
    </footer>
  );
}
