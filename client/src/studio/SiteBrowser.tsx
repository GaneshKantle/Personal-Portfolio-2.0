import React, { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { productionSites, getHost } from "../shared/productionSites";

const ease = [0.22, 1, 0.36, 1] as const;
const TYPE_MS = 38;
const DWELL_MS = 3400;

export const SITES = productionSites;

type Props = {
  /** Controlled site index. Omit to let the browser keep its own. */
  index?: number;
  onIndexChange?: (i: number) => void;
  /** Step to the next site on its own after each one has loaded. */
  auto?: boolean;
  paused?: boolean;
};

/**
 * A small browser that "visits" a production site: the address types in,
 * a load bar runs, then the site's name and summary appear.
 */
export function SiteBrowser({ index, onIndexChange, auto = false, paused = false }: Props) {
  const reduced = !!useReducedMotion();
  const [own, setOwn] = useState(0);
  const i = index ?? own;
  const site = SITES[i];
  const host = getHost(site.url);
  const [typed, setTyped] = useState(reduced ? host : "");

  // New site: start typing its address from scratch.
  useEffect(() => setTyped(reduced ? host : ""), [host, reduced]);

  const loaded = typed === host;

  useEffect(() => {
    if (!loaded) {
      const t = window.setTimeout(() => setTyped(host.slice(0, typed.length + 1)), TYPE_MS);
      return () => window.clearTimeout(t);
    }
    if (!auto || paused) return;
    const t = window.setTimeout(() => {
      const next = (i + 1) % SITES.length;
      setOwn(next);
      onIndexChange?.(next);
    }, DWELL_MS);
    return () => window.clearTimeout(t);
  }, [typed, loaded, host, auto, paused, i, onIndexChange]);

  return (
    <div className="ship-window">
      <div className="ship-bar" aria-hidden="true">
        <span className="ship-lock" />
        <span className="min-w-0 flex-1 truncate">
          {typed}
          {!loaded && <span className="s-blink">▍</span>}
        </span>
      </div>
      <div className="ship-load" aria-hidden="true">
        <span key={host} className={loaded ? "is-done" : ""} style={{ ["--t" as string]: `${host.length * TYPE_MS}ms` }} />
      </div>
      <div className="ship-body" aria-live="polite">
        <AnimatePresence mode="wait">
          {loaded ? (
            <motion.div
              key={site.url}
              initial={reduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35, ease }}
            >
              <span className="ship-pill">Built at WI Thinkers</span>
              <p className="mt-4 text-[clamp(1.5rem,1.1rem+1.4vw,2.25rem)] font-extrabold leading-[1] tracking-[-0.035em]">
                {site.title}
              </p>
              <p className="s-muted mt-2 line-clamp-3 text-[0.9375rem] leading-snug">{site.description}</p>
              <a href={site.url} target="_blank" rel="noopener noreferrer" className="s-pill s-pill--solid mt-6 h-10 text-sm">
                Open {host} ↗
              </a>
            </motion.div>
          ) : (
            <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-3 pt-1">
              <span className="ship-ghost h-3 w-[30%]" />
              <span className="ship-ghost h-7 w-[70%]" />
              <span className="ship-ghost w-[60%]" />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

/** The site's own favicon, loaded live; a lettered square when it has none. */
export function SiteIcon({ url, title }: { url: string; title: string }) {
  const [failed, setFailed] = useState(false);
  return failed ? (
    <span className="site-icon site-icon--letter" aria-hidden="true">
      {title.charAt(0)}
    </span>
  ) : (
    <img
      className="site-icon"
      src={`https://${getHost(url)}/favicon.ico`}
      alt=""
      width={28}
      height={28}
      loading="lazy"
      onError={() => setFailed(true)}
      onLoad={(e) => e.currentTarget.naturalWidth < 2 && setFailed(true)}
    />
  );
}
