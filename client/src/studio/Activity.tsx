import React, { useEffect, useMemo, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";
import { PERSON } from "./data";
import { Mark } from "./Mark";
import { Flame } from "./Flame";

type Day = { date: string; count: number; level: number };
type Payload = { total?: Record<string, number>; contributions: Day[] };

const SOURCES = [
  "/api/github-contributions",
  `https://github-contributions-api.jogruber.de/v4/${PERSON.githubUser}`,
];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const CELL_MIN_PX = 13;
const MAX_WEEKS = 53;

/* ---------------- dates ---------------- */

const toIso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const at = (iso: string) => new Date(`${iso}T12:00:00`);
const addDays = (iso: string, n: number) => {
  const d = at(iso);
  d.setDate(d.getDate() + n);
  return toIso(d);
};
const fmt = (iso: string, year = true) =>
  at(iso).toLocaleDateString("en-US", year ? { month: "short", day: "numeric", year: "numeric" } : { month: "short", day: "numeric" });
const range = (a: string | null, b: string | null) =>
  !a || !b ? null : a === b ? fmt(a) : a.slice(0, 4) === b.slice(0, 4) ? `${fmt(a, false)} – ${fmt(b)}` : `${fmt(a)} – ${fmt(b)}`;

/* ---------------- data ---------------- */

function useContributions() {
  const [data, setData] = useState<{ days: Day[]; total: number } | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let alive = true;
    (async () => {
      for (const url of SOURCES) {
        try {
          const res = await fetch(url, { signal: AbortSignal.timeout(20000) });
          if (!res.ok) continue;
          const json = (await res.json()) as Payload;
          if (!Array.isArray(json?.contributions)) continue;
          const today = toIso(new Date());
          const days = json.contributions.filter((d) => d.date <= today).sort((a, b) => a.date.localeCompare(b.date));
          const total = json.total ? Object.values(json.total).reduce((n, v) => n + v, 0) : days.reduce((n, d) => n + d.count, 0);
          if (alive) setData({ days, total });
          return;
        } catch {
          /* try the next source */
        }
      }
      if (alive) setFailed(true);
    })();
    return () => {
      alive = false;
    };
  }, []);
  return { data, failed };
}

/** A streak survives until a day with no contributions (today may still be empty). */
function streaks(days: Day[]) {
  const count = new Map(days.map((d) => [d.date, d.count]));
  let longest = 0;
  let lStart: string | null = null;
  let lEnd: string | null = null;
  let run = 0;
  let runStart = "";
  for (const d of days) {
    if (d.count > 0) {
      if (!run) runStart = d.date;
      if (++run > longest) {
        longest = run;
        lStart = runStart;
        lEnd = d.date;
      }
    } else run = 0;
  }
  const today = toIso(new Date());
  let cursor = (count.get(today) ?? 0) > 0 ? today : addDays(today, -1);
  const cEnd = (count.get(cursor) ?? 0) > 0 ? cursor : null;
  let cStart: string | null = null;
  let current = 0;
  while ((count.get(cursor) ?? 0) > 0) {
    current++;
    cStart = cursor;
    cursor = addDays(cursor, -1);
  }
  const first = days.find((d) => d.count > 0)?.date;
  return {
    current,
    currentRange: range(cStart, cEnd),
    longest,
    longestRange: range(lStart, lEnd),
    since: first ? `Since ${fmt(first)}` : null,
  };
}

/**
 * Shade by the year's own typical days, not by the single busiest day
 * (GitHub's levels do that, which paints most real days near-blank).
 * Active days are split into quarters: 1 = quietest quarter … 4 = busiest.
 * Days with no contributions stay 0. Counts are untouched.
 */
function relevel(days: Day[]): Day[] {
  const active = days.map((d) => d.count).filter((c) => c > 0).sort((a, b) => a - b);
  if (!active.length) return days.map((d) => ({ ...d, level: 0 }));
  const q = (p: number) => active[Math.floor(p * (active.length - 1))];
  const [q1, q2, q3] = [q(0.25), q(0.5), q(0.75)];
  return days.map((d) => ({
    ...d,
    level: d.count === 0 ? 0 : d.count <= q1 ? 1 : d.count <= q2 ? 2 : d.count <= q3 ? 3 : 4,
  }));
}

/** Sunday-aligned weeks, newest on the right. */
function toWeeks(days: Day[]) {
  const weeks: Day[][] = [];
  for (const d of days) {
    if (!weeks.length || at(d.date).getDay() === 0) weeks.push([]);
    weeks[weeks.length - 1].push(d);
  }
  return weeks;
}

/* ---------------- view ---------------- */

export default function Activity() {
  const reduced = useReducedMotion();
  const { data, failed } = useContributions();
  const gridRef = useRef<HTMLDivElement>(null);
  const inView = useInView(gridRef, { once: true, amount: 0.3 });
  const [cols, setCols] = useState(MAX_WEEKS);
  const [hover, setHover] = useState<Day | null>(null);

  // Columns follow the width, so the graph never scrolls sideways.
  useEffect(() => {
    const el = gridRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) =>
      setCols(Math.max(14, Math.min(MAX_WEEKS, Math.floor(e.contentRect.width / CELL_MIN_PX))))
    );
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const stats = useMemo(() => (data ? streaks(data.days) : null), [data]);
  const year = useMemo(() => (data ? relevel(data.days.slice(-371)) : []), [data]);
  const weeks = useMemo(() => toWeeks(year).slice(-cols), [year, cols]);
  const show = !!data && (inView || !!reduced);
  const n = (v?: number) => (v === undefined ? "–" : v.toLocaleString("en-IN"));
  const gridCols = { gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` };

  return (
    <section id="activity" className="s-section s-band" aria-labelledby="activity-title">
      <div className="s-wrap">
        <div className="s-mast">
          <span className="s-mono">Activity</span>
          <a href={PERSON.github} target="_blank" rel="noopener noreferrer" className="s-mono s-link">
            github.com/{PERSON.githubUser} ↗
          </a>
        </div>

        <h2 id="activity-title" className="s-display s-title pb-8 pt-6 md:pt-8">
          Commits, <Mark>week</Mark> by week
        </h2>

        {/* Same boxes before and after the data arrives, so nothing below moves. */}
        <dl className="streaks" aria-busy={!data}>
          {[
            { label: "Total contributions", value: n(data?.total), hint: stats?.since },
            {
              label: "Day streak",
              value: n(stats?.current),
              hint: stats && (stats.currentRange ?? "Starts with the next commit"),
              flame: true,
            },
            { label: "Longest streak", value: n(stats?.longest), hint: stats?.longestRange },
          ].map((st) => (
            <div key={st.label} className={`stat ${st.flame ? "stat--flame" : ""}`}>
              <dt className="stat-label">{st.label}</dt>
              <dd className="stat-value">
                {st.flame ? (
                  <span className="streak-flame">
                    <Flame lit={!!stats?.current} />
                    <span className="streak-num">{st.value}</span>
                  </span>
                ) : (
                  st.value
                )}
              </dd>
              <dd className="stat-hint">{st.hint ?? " "}</dd>
            </div>
          ))}
        </dl>

        <div ref={gridRef} className="mt-8" onMouseLeave={() => setHover(null)}>
          <div className="activity-months" style={gridCols} aria-hidden="true">
            {weeks.map((w, i) => {
              const m = at(w[0].date).getMonth();
              return <span key={w[0].date}>{i > 0 && m !== at(weeks[i - 1][0].date).getMonth() ? MONTHS[m] : ""}</span>;
            })}
          </div>
          <div
            className={`activity-grid ${show ? "is-in" : ""}`}
            style={gridCols}
            role="img"
            aria-label="GitHub contribution graph for the last year"
          >
            {data
              ? weeks.map((w, wi) =>
                  w.map((d) => (
                    <span
                      key={d.date}
                      className={`act-cell lv-${d.level} ${hover?.date === d.date ? "is-hover" : ""}`}
                      style={{ gridColumn: wi + 1, gridRow: at(d.date).getDay() + 1 }}
                      onMouseEnter={() => setHover(d)}
                    />
                  ))
                )
              : Array.from({ length: cols * 7 }, (_, i) => <span key={i} className="act-cell" />)}
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="s-mono s-muted" aria-live="polite">
              {failed
                ? "The graph could not load right now. It is on GitHub too."
                : hover
                  ? `${fmt(hover.date)} · ${hover.count} ${hover.count === 1 ? "contribution" : "contributions"}`
                  : "Hover a square"}
            </p>
            <p className="s-mono s-faint flex items-center gap-2" aria-hidden="true">
              Less
              {[0, 1, 2, 3, 4].map((l) => (
                <span key={l} className={`act-cell lv-${l} h-3 w-3`} />
              ))}
              More
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
