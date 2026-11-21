import React, { memo, useCallback, useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";
import { Icon } from "@iconify/react";
import "../lib/brand-icons";
import { STACK, type Tool, type ToolGroup } from "./data";

const STEP_MS = 260;

function ToolMark({ tool }: { tool: Tool }) {
  return tool.image ? (
    <img decoding="async" src={tool.image} alt="" width={18} height={18} className="tool-mark" />
  ) : (
    <Icon
      icon={tool.icon!}
      width={18}
      height={18}
      className={`tool-mark ${tool.mono ? "tool-mono" : ""}`}
      style={tool.color ? { color: tool.color } : undefined}
      aria-hidden="true"
    />
  );
}

/** A group's tools. Memoised: build ticks only flip the row's status, never re-render the marks. */
const ToolList = memo(function ToolList({ group }: { group: ToolGroup }) {
  return (
    <ul className="stack-tools" aria-label={group.id}>
      {group.tools.map((t) => (
        <li key={t.name} className="tool">
          <ToolMark tool={t} />
          {t.name}
        </li>
      ))}
    </ul>
  );
});

/**
 * The stack as one source file: a row per export, its tools as named marks.
 * "Run build" ticks the groups off one by one.
 */
export default function Stack() {
  const reduced = useReducedMotion();
  const [built, setBuilt] = useState(0); // groups compiled so far
  const [running, setRunning] = useState(false);
  const timer = useRef(0);
  const panelRef = useRef<HTMLDivElement>(null);
  const inView = useInView(panelRef, { once: true, amount: 0.3 });

  const build = useCallback(() => {
    window.clearInterval(timer.current);
    if (reduced) {
      setBuilt(STACK.length);
      return;
    }
    setBuilt(0);
    setRunning(true);
    timer.current = window.setInterval(() => {
      setBuilt((n) => {
        if (n + 1 >= STACK.length) {
          window.clearInterval(timer.current);
          setRunning(false);
        }
        return n + 1;
      });
    }, STEP_MS);
  }, [reduced]);

  useEffect(() => {
    if (inView) build();
  }, [inView, build]);
  useEffect(() => () => window.clearInterval(timer.current), []);

  const done = built >= STACK.length && !running;

  return (
    <section id="skills" className="s-section py-[10vh]" aria-labelledby="stack-title">
      <div className="s-wrap">
        <div className="s-mast">
          <span className="s-mono">Stack</span>
        </div>

        <div className="flex flex-wrap items-end justify-between gap-4 pb-8 pt-6 md:pb-10 md:pt-8">
          <h2 id="stack-title" className="s-display s-title">
            The stack, <span className="s-serif">as source.</span>
          </h2>
          <p className="s-lede max-w-[34ch]">Everything I reach for, grouped the way I would write it.</p>
        </div>

        <div ref={panelRef} className="stack-panel">
          <div className="stack-bar">
            <span className="stack-file">
              <span className="h-2 w-2 bg-[var(--signal)]" aria-hidden="true" />
              stack.ts
            </span>
            <span className="s-mono s-muted ml-auto hidden sm:inline" aria-live="polite">
              {running ? "Building…" : done ? "Built ✓ Ready" : " "}
            </span>
            <button type="button" onClick={build} disabled={running} className={`run-btn ${running ? "" : "is-ready"}`}>
              {running ? "Building…" : "▸ Run build"}
            </button>
          </div>

          <ol>
            {STACK.map((g, i) => {
              const state = i < built ? "is-done" : running && i === built ? "is-running" : "";
              return (
                <li key={g.id} className={`stack-row ${state}`}>
                  <div className="stack-name">
                    <span className="stack-tick" aria-hidden="true" />
                    <span className="min-w-0">
                      <code className="stack-id">
                        <span className="tok-k">export const</span> {g.id}
                      </code>
                      <span className="stack-caption">{g.caption}</span>
                    </span>
                  </div>
                  <ToolList group={g} />
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
