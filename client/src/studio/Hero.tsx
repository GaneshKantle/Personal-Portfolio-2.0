import React, { useCallback, useEffect, useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { CURRENT_ROLE, PERSON } from "./data";
import { useFinePointer } from "./hooks";
import { scrollToElement } from "../lib/utils";
import { SiteBrowser } from "./SiteBrowser";
import { Mark } from "./Mark";

const ease = [0.22, 1, 0.36, 1] as const;

/* ---------------- name: letters get heavier near the cursor ---------------- */

const MIN_W = 500;
const MAX_W = 900;
const REST_W = 800;
const RADIUS = 220;

function useWeightField(enabled: boolean) {
  const letters = useRef<HTMLSpanElement[]>([]);
  const target = useRef<HTMLElement | null>(null);
  const register = useCallback((el: HTMLSpanElement | null) => {
    if (el && !letters.current.includes(el)) letters.current.push(el);
  }, []);

  useEffect(() => {
    const host = target.current;
    if (!host || !enabled) return;
    let raf = 0;
    let px = 0;
    let py = 0;
    const paint = () => {
      raf = 0;
      for (const el of letters.current) {
        const r = el.getBoundingClientRect();
        const t = Math.max(0, 1 - Math.hypot(px - (r.left + r.width / 2), py - (r.top + r.height / 2)) / RADIUS);
        el.style.setProperty("--w", String(Math.round(MIN_W + (MAX_W - MIN_W) * t * t * (3 - 2 * t))));
      }
    };
    const move = (e: PointerEvent) => {
      px = e.clientX;
      py = e.clientY;
      letters.current.forEach((el) => el.classList.add("is-live"));
      if (!raf) raf = requestAnimationFrame(paint);
    };
    const leave = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      letters.current.forEach((el) => {
        el.classList.remove("is-live");
        el.style.setProperty("--w", String(REST_W));
      });
    };
    host.addEventListener("pointermove", move);
    host.addEventListener("pointerleave", leave);
    return () => {
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", leave);
      cancelAnimationFrame(raf);
    };
  }, [enabled]);

  return { register, target };
}

function Word({ text, register }: { text: string; register: (el: HTMLSpanElement | null) => void }) {
  return (
    <span className="block whitespace-nowrap">
      {text.split("").map((ch, i) => (
        <span key={i} ref={register} className="hero-letter" aria-hidden="true">
          {ch}
        </span>
      ))}
    </span>
  );
}

/* ---------------- hero ---------------- */

export default function Hero() {
  const reduced = useReducedMotion();
  const fine = useFinePointer();
  const { register, target } = useWeightField(!reduced && fine);

  return (
    <section id="home" className="s-section hero flex flex-col pt-[var(--nav-h)]" aria-label="Introduction">
      <div className="s-wrap grid flex-1 items-center gap-12 pb-12 pt-8 md:py-12 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-7">
          <motion.p
            className="hero-eyebrow"
            initial={reduced ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease }}
          >
            <span className="hero-now">Currently</span>
            <span className="hero-role">
              {CURRENT_ROLE.title} <span className="s-muted">at {CURRENT_ROLE.org}</span>
            </span>
          </motion.p>

          <motion.h1
            ref={target as React.RefObject<HTMLHeadingElement>}
            className="hero-name mt-6"
            aria-label={`${PERSON.first} ${PERSON.last}`}
            initial={reduced ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.05, ease }}
          >
            <Word text={PERSON.first} register={register} />
            <Word text={PERSON.last} register={register} />
          </motion.h1>

          <motion.p
            className="mt-7 max-w-[30ch] text-[clamp(1.25rem,1.05rem+0.9vw,1.875rem)] font-medium leading-[1.3] tracking-[-0.02em]"
            initial={reduced ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.15, ease }}
          >
            I build <Mark>production websites</Mark> for businesses, and the personal projects in between.
          </motion.p>

          <motion.div
            className="mt-9 flex flex-wrap items-center gap-3"
            initial={reduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.25, ease }}
          >
            <button type="button" onClick={() => scrollToElement("production")} className="s-pill s-pill--solid">
              See live websites <span aria-hidden="true">→</span>
            </button>
            <button type="button" onClick={() => scrollToElement("contact")} className="s-pill">
              Get in touch
            </button>
          </motion.div>
        </div>

        <motion.div
          className="hidden md:block lg:col-span-5"
          initial={reduced ? false : { opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.3, ease }}
        >
          <SiteBrowser auto />
          <button
            type="button"
            onClick={() => scrollToElement("production")}
            className="s-mono s-muted s-link mt-3"
          >
            Every site I&apos;ve shipped →
          </button>
        </motion.div>
      </div>
    </section>
  );
}
