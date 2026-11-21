import React, { useState } from "react";
import { getHost } from "../shared/productionSites";
import { Mark } from "./Mark";
import { SITES, SiteBrowser, SiteIcon } from "./SiteBrowser";

export default function Shipped() {
  const [active, setActive] = useState(0);
  const [hovering, setHovering] = useState(false);

  return (
    <section id="production" className="s-section py-[10vh]" aria-labelledby="ship-title">
      <div className="s-wrap">
        <div className="s-mast">
          <span className="s-mono">Live sites</span>
          <span className="s-mono s-muted">My work at WI Thinkers</span>
        </div>

        <div className="grid gap-4 pb-8 pt-6 md:grid-cols-12 md:items-end md:pb-10 md:pt-8">
          <h2 id="ship-title" className="s-display s-title md:col-span-7">
            Built at <Mark>WI Thinkers</Mark>
          </h2>
          <p className="s-lede md:col-span-5">
            My day job. Every site here is production work I built as an AI Web Developer at WI Thinkers. Point at one
            to preview it.
          </p>
        </div>

        <div className="grid items-start gap-8 lg:grid-cols-12 lg:gap-10">
          <ol
            className="site-list lg:col-span-7"
            onMouseEnter={() => setHovering(true)}
            onMouseLeave={() => setHovering(false)}
          >
            {SITES.map((s, i) => (
              <li key={s.url}>
                <a
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`site-row ${i === active ? "is-on" : ""}`}
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                >
                  <SiteIcon url={s.url} title={s.title} />
                  <span className="min-w-0">
                    <span className="block truncate font-bold">{s.title}</span>
                    <span className="s-mono s-muted block truncate">{getHost(s.url)}</span>
                  </span>
                  <span className="site-visit" aria-hidden="true">
                    Visit ↗
                  </span>
                </a>
              </li>
            ))}
          </ol>

          <div className="hidden lg:sticky lg:top-[calc(var(--nav-h)+2rem)] lg:col-span-5 lg:block">
            <SiteBrowser index={active} onIndexChange={setActive} auto paused={hovering} />
          </div>
        </div>
      </div>
    </section>
  );
}
