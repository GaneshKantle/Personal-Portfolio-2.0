import { useEffect } from "react";
import { PATH_ALIASES, SECTIONS } from "../studio/data";

/**
 * Keeps the URL in step with the section in view (replaceState, no re-render),
 * and on load scrolls to the section the path names.
 */
export function useScrollRouting() {
  useEffect(() => {
    const els = SECTIONS.map((s) => document.getElementById(s.id)).filter(Boolean) as HTMLElement[];
    let current = window.location.pathname;

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const path = SECTIONS.find((s) => s.id === e.target.id)?.path;
          if (path && path !== current) {
            current = path;
            window.history.replaceState(null, "", path);
          }
        }
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    els.forEach((el) => io.observe(el));

    const path = window.location.pathname;
    const id = SECTIONS.find((s) => s.path === path && path !== "/")?.id ?? PATH_ALIASES[path];
    if (id) requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: "start" }));

    return () => io.disconnect();
  }, []);
}
