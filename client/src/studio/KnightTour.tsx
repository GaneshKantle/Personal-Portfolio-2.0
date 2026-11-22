import React, { useEffect, useMemo, useState } from "react";
import { useReducedMotion } from "framer-motion";

const N = 8;
const STEP_MS = 160;
const REST_MS = 1600;
const JUMPS = [
  [1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2],
] as const;
const START_SQUARES = [0, 7, 63, 56]; // a8, h8, h1, a1: each run starts in the next corner

/**
 * A knight's tour (every square exactly once) by Warnsdorff's rule:
 * always jump to the square with the fewest onward moves.
 */
function tour(start: number): number[] {
  const seen = new Set([start]);
  const path = [start];
  const next = (sq: number) =>
    JUMPS.map(([dr, dc]) => [Math.floor(sq / N) + dr, (sq % N) + dc])
      .filter(([r, c]) => r >= 0 && r < N && c >= 0 && c < N)
      .map(([r, c]) => r * N + c)
      .filter((s) => !seen.has(s));
  let cur = start;
  while (path.length < N * N) {
    const options = next(cur);
    if (!options.length) break;
    cur = options.reduce((best, s) => (next(s).length < next(best).length ? s : best));
    seen.add(cur);
    path.push(cur);
  }
  return path;
}

const center = (sq: number) => `${(sq % N) + 0.5},${Math.floor(sq / N) + 0.5}`;

export function KnightTour() {
  const reduced = useReducedMotion();
  const [run, setRun] = useState(0);
  const path = useMemo(() => tour(START_SQUARES[run % START_SQUARES.length]), [run]);
  const [step, setStep] = useState(reduced ? path.length - 1 : 0);

  useEffect(() => {
    if (reduced) {
      setStep(path.length - 1);
      return;
    }
    if (step < path.length - 1) {
      const t = window.setTimeout(() => setStep((s) => s + 1), STEP_MS);
      return () => window.clearTimeout(t);
    }
    // finished: rest a beat, then start again from the next corner
    const t = window.setTimeout(() => {
      setRun((r) => r + 1);
      setStep(0);
    }, REST_MS);
    return () => window.clearTimeout(t);
  }, [step, path, reduced]);

  const order = useMemo(() => {
    const at = new Array<number>(N * N).fill(-1);
    path.forEach((sq, i) => (at[sq] = i));
    return at;
  }, [path]);

  const knight = path[step];
  const trail = path.slice(0, step + 1).map(center).join(" ");

  return (
    <figure className="tour" aria-label="A knight's tour: the knight visits every square of the board exactly once">
      <div className="tour-fit">
        <div className="tour-board" aria-hidden="true">
          {Array.from({ length: N * N }, (_, sq) => {
            const visited = order[sq] <= step;
            const dark = (Math.floor(sq / N) + (sq % N)) % 2 === 1;
            return (
              <span key={sq} className={`tour-sq ${dark ? "d" : "l"} ${visited ? "is-seen" : ""}`}>
                {visited && <span className="tour-n">{order[sq] + 1}</span>}
              </span>
            );
          })}
          <svg className="tour-path" viewBox={`0 0 ${N} ${N}`} preserveAspectRatio="none">
            <polyline points={trail} />
          </svg>
          <span
            className="tour-knight"
            style={{ transform: `translate(${(knight % N) * 100}%, ${Math.floor(knight / N) * 100}%)` }}
          >
            {"♞︎"}
          </span>
        </div>
        <p className="tour-caption" aria-hidden="true">
          <span>Knight&apos;s tour</span>
          <span className="tabular-nums">{String(step + 1).padStart(2, "0")} / 64</span>
        </p>
      </div>
    </figure>
  );
}
