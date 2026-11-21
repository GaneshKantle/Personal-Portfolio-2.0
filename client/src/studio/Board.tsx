import React, { useMemo } from "react";
import { MOVES } from "./data";

type Piece = { id: string; glyph: string; side: "w" | "b"; sq: string | null };

const FILES = "abcdefgh";
const BACK = ["r", "n", "b", "q", "k", "b", "n", "r"];
// U+FE0E forces the text (not emoji) presentation of chess glyphs.
const GLYPH: Record<string, string> = {
  k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟",
};

function initialPieces(): Piece[] {
  const pieces: Piece[] = [];
  FILES.split("").forEach((f, i) => {
    pieces.push({ id: `w${BACK[i]}${f}`, glyph: GLYPH[BACK[i]], side: "w", sq: `${f}1` });
    pieces.push({ id: `wp${f}`, glyph: GLYPH.p, side: "w", sq: `${f}2` });
    pieces.push({ id: `bp${f}`, glyph: GLYPH.p, side: "b", sq: `${f}7` });
    pieces.push({ id: `b${BACK[i]}${f}`, glyph: GLYPH[BACK[i]], side: "b", sq: `${f}8` });
  });
  return pieces;
}

/** Positions after 0..N full moves; captured pieces keep sq = null. */
function buildTimeline(): Piece[][] {
  const frames: Piece[][] = [initialPieces()];
  for (const mv of MOVES) {
    const next = frames[frames.length - 1].map((p) => ({ ...p }));
    for (const [from, to] of mv.squares) {
      const victim = next.find((p) => p.sq === to);
      if (victim) victim.sq = null;
      const mover = next.find((p) => p.sq === from);
      if (mover) mover.sq = to;
    }
    frames.push(next);
  }
  return frames;
}

const TIMELINE = buildTimeline();

function sqToXY(sq: string) {
  const file = FILES.indexOf(sq[0]);
  const rank = Number(sq[1]);
  return { x: file, y: 8 - rank };
}

type Props = {
  /** Number of full moves played (0 = starting position). */
  step: number;
  /** Highlight the last move of both sides. */
  highlight?: boolean;
  coords?: boolean;
  className?: string;
};

export function Board({ step, highlight = true, coords = true, className }: Props) {
  const s = Math.max(0, Math.min(step, MOVES.length));
  const frame = TIMELINE[s];
  const prev = s > 0 ? TIMELINE[s - 1] : null;

  const lit = useMemo(() => {
    if (!highlight || s === 0) return new Set<string>();
    const set = new Set<string>();
    for (const [from, to] of MOVES[s - 1].squares) {
      set.add(from);
      set.add(to);
    }
    return set;
  }, [s, highlight]);

  const squares = [];
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      const sq = `${FILES[x]}${8 - y}`;
      const light = (x + y) % 2 === 0;
      squares.push(
        <div key={sq} className={`board-sq ${light ? "l" : "d"} ${lit.has(sq) ? "hl" : ""}`}>
          {coords && x === 0 && (
            <span className="board-coord" style={{ top: "6%", left: "8%" }}>
              {8 - y}
            </span>
          )}
          {coords && y === 7 && (
            <span className="board-coord" style={{ bottom: "5%", right: "9%" }}>
              {FILES[x]}
            </span>
          )}
        </div>
      );
    }
  }

  return (
    <div className={`board ${className ?? ""}`} role="img" aria-label={s === 0 ? "Chess board, starting position" : `Chess board after ${MOVES[s - 1].san}`}>
      {squares}
      {frame.map((p) => {
        // A captured piece stays where it fell, fading out.
        const lastSq = p.sq ?? prev?.find((q) => q.id === p.id)?.sq ?? null;
        if (!lastSq) return null;
        const { x, y } = sqToXY(lastSq);
        return (
          <span
            key={p.id}
            className={`board-piece ${p.side}`}
            style={{
              left: 0,
              top: 0,
              transform: `translate(${x * 100}%, ${y * 100}%)`,
              opacity: p.sq ? 1 : 0,
            }}
            aria-hidden="true"
          >
            {p.glyph}
            {"︎"}
          </span>
        );
      })}
    </div>
  );
}
