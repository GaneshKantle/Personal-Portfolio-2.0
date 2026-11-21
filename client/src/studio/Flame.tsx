import React from "react";

/** Compact streak flame: two layers flicker out of phase, embers rise. Static under reduced motion. */
export function Flame({ lit = true }: { lit?: boolean }) {
  return (
    <span className={`flame ${lit ? "is-lit" : ""}`} aria-hidden="true">
      <svg viewBox="0 0 32 40" width="100%" height="100%">
        <defs>
          <linearGradient id="flame-outer" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor="#ff4d1f" />
            <stop offset="0.6" stopColor="#ff8a1f" />
            <stop offset="1" stopColor="#ffc53d" />
          </linearGradient>
          <linearGradient id="flame-inner" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor="#ffb020" />
            <stop offset="1" stopColor="#fff1a8" />
          </linearGradient>
        </defs>
        <path
          className="flame-outer"
          fill="url(#flame-outer)"
          d="M16 2c1.6 6.2 9.6 10.4 9.6 20.1C25.6 32 21.3 38 16 38S6.4 32 6.4 22.6c0-5 2.4-8.2 4.6-10.4.3 3.2 1.4 5.6 3.4 6.8C14.2 12.6 14.6 7 16 2Z"
        />
        <path
          className="flame-inner"
          fill="url(#flame-inner)"
          d="M16 15.5c1 4 6.2 6.6 6.2 12.5 0 5.3-2.8 9-6.2 9s-6.2-3.6-6.2-8.6c0-3 1.4-5 2.8-6.4.3 2 1.2 3.2 2.4 3.9.1-4.1.4-7.5 1-10.4Z"
        />
      </svg>
      <span className="ember" />
      <span className="ember" />
      <span className="ember" />
    </span>
  );
}
