import React, { useRef } from "react";
import { Board } from "./Board";
import { CHAPTERS, HOBBIES, KIND_LABEL, KIND_PIECE, MOVES, type ChapterKind } from "./data";
import { useActiveIndex } from "./hooks";
import { Mark } from "./Mark";

/** Groups in page order, each with its chapters and their move index. */
const GROUPS = CHAPTERS.reduce<{ kind: ChapterKind; items: number[] }[]>((acc, c, i) => {
  const last = acc[acc.length - 1];
  if (last?.kind === c.kind) last.items.push(i);
  else acc.push({ kind: c.kind, items: [i] });
  return acc;
}, []);

export default function Opening() {
  const refs = useRef<(HTMLElement | null)[]>([]);
  // The chapter crossing the middle of the viewport plays its move.
  const active = useActiveIndex(refs, CHAPTERS.length, "-48% 0px -48% 0px", -1);
  const step = active + 1;

  return (
    <section id="about" className="s-section py-[10vh]" aria-labelledby="opening-title">
      <div className="s-wrap">
        <div className="s-mast">
          <span className="s-mono">About</span>
        </div>

        <div className="flex flex-wrap items-end justify-between gap-4 pb-8 pt-6 md:pb-10 md:pt-8">
          <h2 id="opening-title" className="s-display s-title">
            About <Mark>me</Mark>
          </h2>
          <p className="s-lede max-w-[36ch]">
            I make little corners of the web that feel calm and quick. Scroll, and each chapter plays a move.
          </p>
        </div>

        <div className="about-grid">
          {/* Board: pinned while the chapters scroll past */}
          <div className="about-board">
            <div className="about-board-inner">
              <Board step={step} />
              <p className="about-move">
                <span className="s-mono s-faint">{step ? "Last move" : "Starting position"}</span>
                <span className="font-bold tracking-[-0.01em]">{step ? MOVES[step - 1].san : "White to move"}</span>
              </p>
            </div>
          </div>

          {/* Chapters, grouped */}
          <div className="space-y-10">
            {GROUPS.map(({ kind, items }) => (
              <section key={kind} aria-label={KIND_LABEL[kind]}>
                <h3 className="beat-head">
                  <span className={`beat-piece beat-piece--${kind}`} aria-hidden="true">
                    {KIND_PIECE[kind]}
                  </span>
                  {KIND_LABEL[kind]}
                </h3>
                <ol>
                  {items.map((i) => {
                    const c = CHAPTERS[i];
                    return (
                      <li
                        key={i}
                        ref={(el) => {
                          refs.current[i] = el;
                        }}
                        data-index={i}
                        className={`beat ${i === active ? "is-on" : ""} ${i < active ? "is-past" : ""}`}
                      >
                        <span className="beat-san">{MOVES[i].san}</span>
                        <span className="beat-title">
                          {c.title}
                          {c.now && <span className="beat-now">Now</span>}
                        </span>
                        <span className="beat-sub">{[c.org, c.when].filter(Boolean).join(" · ")}</span>
                      </li>
                    );
                  })}
                </ol>
                {kind === "beyond" && (
                  <ul className="mt-4 flex flex-wrap gap-2" aria-label="Hobbies">
                    {HOBBIES.map((h) => (
                      <li key={h} className="hobby">
                        {h}
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
