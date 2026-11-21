import React, { useEffect } from "react";
import "./studio.css";
import Nav from "./Nav";
import SiteFooter from "./SiteFooter";

/** Shell shared by every page: theme scope, nav, footer row. */
export default function StudioPage({ children, footer = true }: { children: React.ReactNode; footer?: boolean }) {
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("studio-page");
    return () => root.classList.remove("studio-page");
  }, []);

  return (
    <div className="studio relative z-[1] min-h-screen">
      <span id="top-marker" className="pointer-events-none absolute left-0 top-6 h-px w-px" aria-hidden="true" />
      <a
        href="#main"
        className="s-mono fixed left-4 top-3 z-[60] -translate-y-20 bg-[var(--ink)] px-4 py-2 text-[var(--paper)] transition-transform focus:translate-y-0"
      >
        Skip to content
      </a>
      <Nav />
      <main id="main">{children}</main>
      {footer && <SiteFooter />}
    </div>
  );
}
