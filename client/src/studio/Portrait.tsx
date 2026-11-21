import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import profilePic from "../img/profile.jpg";

const ease = [0.22, 1, 0.36, 1] as const;
const DOCK_DELAY_MS = 2500;
const DEVELOP_MS = 950;

type Phase = "closed" | "developing" | "open";

/**
 * "Wanna see how I look?" — a sealed dock at the bottom of the screen.
 * Opening it develops the photo like film, then shows it full size.
 */
export default function Portrait() {
  const reduced = useReducedMotion();
  const [dock, setDock] = useState(false);
  const [phase, setPhase] = useState<Phase>("closed");
  const closeRef = useRef<HTMLButtonElement>(null);
  const dockRef = useRef<HTMLButtonElement>(null);

  const [footerInView, setFooterInView] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => setDock(true), DOCK_DELAY_MS);
    return () => window.clearTimeout(t);
  }, []);

  // Step aside while the footer row or the live-sites console is on screen,
  // so neither is ever covered.
  useEffect(() => {
    const els = Array.from(document.querySelectorAll("[data-site-footer], [data-hide-dock]"));
    if (!els.length) return;
    const visible = new Set<Element>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) visible.add(e.target);
          else visible.delete(e.target);
        }
        setFooterInView(visible.size > 0);
      },
      { rootMargin: "0px 0px 40px 0px" }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const open = () => {
    if (phase !== "closed") return;
    if (reduced) {
      setPhase("open");
      return;
    }
    setPhase("developing");
    window.setTimeout(() => setPhase("open"), DEVELOP_MS);
  };
  const close = () => setPhase("closed");

  useEffect(() => {
    if (phase !== "open") return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
      dockRef.current?.focus();
    };
  }, [phase]);

  return (
    <>
      {/* Dock */}
      <AnimatePresence>
        {dock && phase === "closed" && !footerInView && (
          <motion.div
            className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-4 pb-[max(1rem,env(safe-area-inset-bottom))]"
            initial={reduced ? false : { y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 16, opacity: 0 }}
            transition={{ duration: 0.45, ease }}
          >
            <button
              ref={dockRef}
              type="button"
              onClick={open}
              className="portrait-dock pointer-events-auto"
              aria-label="Wanna see how I look? Show photo"
            >
              {/* sealed frame: a tiny chequered square, no photo until opened */}
              <span
                className="m-2 grid h-11 w-11 shrink-0 grid-cols-2 grid-rows-2 overflow-hidden border border-[var(--line-strong)]"
                aria-hidden="true"
              >
                <span className="bg-[var(--sq-light)]" />
                <span className="bg-[var(--sq-dark)]" />
                <span className="bg-[var(--sq-dark)]" />
                <span className="bg-[var(--sq-light)]" />
              </span>
              <span className="flex min-w-0 flex-1 flex-col justify-center py-2 pr-2">
                <span className="text-[0.9375rem] font-semibold leading-tight">Wanna see how I look?</span>
                <span className="s-mono s-faint dock-sub">Photo, sealed</span>
              </span>
              <span className="flex shrink-0 items-center border-l border-[var(--line-strong)] bg-[var(--signal)] px-4 text-sm font-semibold text-[var(--paper)]">
                Open
              </span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Develop */}
      <AnimatePresence>
        {phase === "developing" && (
          <motion.div
            className="pointer-events-none fixed inset-0 z-[60] grid place-items-center bg-[color-mix(in_srgb,var(--paper)_82%,transparent)]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            aria-hidden="true"
          >
            <motion.div
              className="relative h-[min(70vh,30rem)] w-[min(100%-2rem,24rem)] overflow-hidden border border-[var(--line-strong)] bg-[var(--paper-2)]"
              initial={{ scale: 0.8, y: 40 }}
              animate={{ scale: 1, y: 0 }}
              transition={{ duration: 0.7, ease }}
            >
              <motion.img
                src={profilePic}
                alt=""
                className="absolute inset-0 h-full w-full object-cover object-[center_15%]"
                initial={{ opacity: 0, filter: "blur(14px) brightness(1.4) contrast(0.7)" }}
                animate={{ opacity: 0.9, filter: "blur(2px) brightness(1.05) contrast(0.95)" }}
                transition={{ duration: 0.75, delay: 0.15, ease }}
              />
              <div className="absolute inset-x-0 bottom-0 border-t border-[var(--line-strong)] bg-[var(--paper)] px-4 py-3">
                <p className="s-mono">Developing photo…</p>
                <motion.div
                  className="mt-2 h-0.5 origin-left bg-[var(--signal)]"
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.8, ease }}
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Lightbox */}
      <AnimatePresence>
        {phase === "open" && (
          <motion.div
            className="fixed inset-0 z-[55] grid place-items-center p-4 sm:p-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0.1 : 0.3 }}
            role="dialog"
            aria-modal="true"
            aria-label="Photo of Ganesh Kantle"
          >
            <button
              type="button"
              className="absolute inset-0 bg-[color-mix(in_srgb,var(--paper)_86%,transparent)] backdrop-blur-sm"
              aria-label="Close photo"
              onClick={close}
            />
            <motion.figure
              className="relative z-10 w-full max-w-[24rem]"
              initial={reduced ? false : { opacity: 0, y: 30, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, y: 12 }}
              transition={{ duration: 0.55, ease }}
            >
              <button
                ref={closeRef}
                type="button"
                onClick={close}
                className="s-mono absolute -top-10 right-0 h-9 border border-[var(--line-strong)] bg-[var(--paper)] px-3 hover:border-[var(--ink)]"
              >
                Close ✕
              </button>
              <div className="overflow-hidden border border-[var(--line-strong)] bg-[var(--paper-2)]">
                <motion.img
                  src={profilePic}
                  alt="Ganesh Kantle, smiling, in front of green leaves"
                  className="aspect-[4/5] max-h-[min(72vh,30rem)] w-full object-cover object-[center_15%]"
                  initial={reduced ? false : { opacity: 0.6, filter: "blur(6px)", scale: 1.04 }}
                  animate={{ opacity: 1, filter: "blur(0px)", scale: 1 }}
                  transition={{ duration: 0.8, ease }}
                />
              </div>
              <figcaption className="s-mono s-muted mt-3 text-center">Bangalore · Remote-ready</figcaption>
            </motion.figure>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
