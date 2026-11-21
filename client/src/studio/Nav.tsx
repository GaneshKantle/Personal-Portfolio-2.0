import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { FileText, Github, Linkedin } from "lucide-react";
import { Link, useLocation } from "wouter";
import { PERSON, SECTIONS } from "./data";
import { useSectionNav } from "./useSectionNav";

const ease = [0.22, 1, 0.36, 1] as const;
const LINKS = SECTIONS.filter((s) => s.id !== "home");

const SOCIALS = [
  { label: "GitHub", href: PERSON.github, Icon: Github },
  { label: "LinkedIn", href: PERSON.linkedin, Icon: Linkedin },
  { label: "Résumé", href: PERSON.resume, Icon: FileText },
];

/** Section currently crossing the middle of the viewport (home page only). */
function useActiveSection(open: boolean) {
  const [active, setActive] = useState("home");
  useEffect(() => {
    const els = SECTIONS.map((s) => document.getElementById(s.id)).filter(Boolean) as HTMLElement[];
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [open]);
  return active;
}

export default function Nav() {
  const reduced = useReducedMotion();
  const [location] = useLocation();
  const [open, setOpen] = useState(false);
  const [raised, setRaised] = useState(false);
  const active = useActiveSection(open);
  const toggle = useRef<HTMLButtonElement>(null);

  // Raised once the top-of-page marker leaves view: no scroll listener, no layout reads.
  useEffect(() => {
    const marker = document.getElementById("top-marker");
    if (!marker) return;
    const io = new IntersectionObserver(([e]) => setRaised(!e.isIntersecting));
    io.observe(marker);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
      toggle.current?.focus();
    };
  }, [open]);

  // Close the menu whenever the route changes.
  useEffect(() => setOpen(false), [location]);

  const nav = useSectionNav();
  const go = (id: string, path: string) => {
    setOpen(false);
    // let the menu release the scroll lock first
    window.setTimeout(() => nav(id, path), 60);
  };

  return (
    <>
      <header className="s-nav">
        <div className="s-wrap h-full">
          <div className={`navbar ${raised || open ? "is-raised" : ""}`}>
            <button type="button" onClick={() => go("home", "/")} className="flex items-center gap-2.5 text-[0.95rem] font-bold tracking-[-0.02em]">
              <span className="h-3 w-3 bg-[var(--signal)]" aria-hidden="true" />
              <span className="nav-name">
                {PERSON.first} {PERSON.last}
              </span>
              <span className="nav-initials" aria-hidden="true">
                GK
              </span>
            </button>

            <div className="flex items-center gap-1.5">
              {SOCIALS.map(({ label, href, Icon }) => (
                <a key={label} href={href} target="_blank" rel="noopener noreferrer" className="nav-icon" aria-label={label} title={label}>
                  <Icon aria-hidden="true" />
                </a>
              ))}
              <button
                ref={toggle}
                type="button"
                onClick={() => setOpen((v) => !v)}
                className={`burger ${open ? "is-open" : ""}`}
                aria-expanded={open}
                aria-controls="s-menu"
                aria-label={open ? "Close menu" : "Open menu"}
              >
                <span aria-hidden="true" />
                <span aria-hidden="true" />
                <span className="burger-label">{open ? "Close" : "Menu"}</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="s-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            className="menu"
            initial={reduced ? { opacity: 0 } : { clipPath: "inset(0 0 100% 0)" }}
            animate={reduced ? { opacity: 1 } : { clipPath: "inset(0 0 0% 0)" }}
            exit={reduced ? { opacity: 0 } : { clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.5, ease }}
          >
            <div className="s-wrap grid h-full content-center gap-10 py-[calc(var(--nav-h)+1rem)] lg:grid-cols-12">
              <ul className="lg:col-span-8">
                {LINKS.map((s, i) => (
                  <motion.li
                    key={s.id}
                    initial={reduced ? false : { opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45, delay: 0.12 + i * 0.04, ease }}
                  >
                    <button type="button" onClick={() => go(s.id, s.path)} className={`menu-link ${active === s.id ? "is-on" : ""}`}>
                      {s.label}
                    </button>
                  </motion.li>
                ))}
              </ul>

              <motion.div
                className="flex flex-col gap-8 border-t border-[var(--line-strong)] pt-6 lg:col-span-4 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0"
                initial={reduced ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.4, delay: 0.3 }}
              >
                <Link href="/all-projects" className="s-pill s-pill--lav w-fit">
                  All projects →
                </Link>
                <div>
                  <p className="s-mono s-faint mb-2">Say hello</p>
                  <a className="s-link text-lg font-semibold" href={`mailto:${PERSON.email}`}>
                    {PERSON.email}
                  </a>
                </div>
                <div className="flex flex-wrap gap-x-5 gap-y-2 text-[0.9375rem]">
                  {SOCIALS.map(({ label, href }) => (
                    <a key={label} className="s-link" href={href} target="_blank" rel="noopener noreferrer">
                      {label} ↗
                    </a>
                  ))}
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
