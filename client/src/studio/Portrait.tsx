import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import profilePic from "../img/profile.jpg";

const ease = [0.22, 1, 0.36, 1] as const;
const PROMPT_DELAY_MS = 1200; // the invitation pops up shortly after every page load
const DEVELOP_MS = 950;

type Phase = "waiting" | "prompt" | "closed" | "developing" | "open";

/** A sealed photo: a chequered frame, no photo until it is opened. */
function SealedFrame({ className = "" }: { className?: string }) {
  return (
    <span className={`grid grid-cols-2 grid-rows-2 overflow-hidden border border-[var(--line-strong)] ${className}`} aria-hidden="true">
      <span className="bg-[var(--sq-light)]" />
      <span className="bg-[var(--sq-dark)]" />
      <span className="bg-[var(--sq-dark)]" />
      <span className="bg-[var(--sq-light)]" />
    </span>
  );
}

/**
 * "Beyond the browser"
 * On every visit a sealed-photo invitation pops up; "Maybe later" leaves a dock
 * at the bottom centre. Opening either develops the photo like film, then shows it.
 */
export default function Portrait() {
  const reduced = useReducedMotion();
  const [phase, setPhase] = useState<Phase>("waiting");
  const closeRef = useRef<HTMLButtonElement>(null);
  const dockRef = useRef<HTMLButtonElement>(null);
  const promptOpenRef = useRef<HTMLButtonElement>(null);

  const [footerInView, setFooterInView] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => setPhase((p) => (p === "waiting" ? "prompt" : p)), PROMPT_DELAY_MS);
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
    if (phase !== "closed" && phase !== "prompt") return;
    if (reduced) {
      setPhase("open");
      return;
    }
    setPhase("developing");
    window.setTimeout(() => setPhase("open"), DEVELOP_MS);
  };
  const close = () => setPhase("closed");

  // Invitation: modal while shown; Escape, the backdrop or "Maybe later" leave the dock.
  useEffect(() => {
    if (phase !== "prompt") return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    promptOpenRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setPhase("closed");
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [phase]);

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
        {phase === "closed" && !footerInView && (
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
              aria-label="Beyond the browser: show photo"
            >
              <SealedFrame className="dock-frame m-2 h-11 w-11 shrink-0" />
              <span className="dock-label flex min-w-0 flex-1 flex-col justify-center py-2 pr-2">
                <span className="text-[0.9375rem] font-semibold leading-tight">Beyond the browser</span>
                  </span>
              <span className="flex shrink-0 items-center border-l border-[var(--line-strong)] bg-[var(--signal)] px-4 text-sm font-semibold text-[var(--paper)]">
                Open
              </span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Invitation, on every visit */}
      <AnimatePresence>
        {phase === "prompt" && (
          <motion.div
            className="fixed inset-0 z-[55] grid place-items-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="photo-prompt-title"
          >
            <button
              type="button"
              className="absolute inset-0 bg-[color-mix(in_srgb,var(--paper)_80%,transparent)] backdrop-blur-[2px]"
              aria-label="Not now"
              onClick={() => setPhase("closed")}
            />
            <motion.div
              className="photo-prompt"
              initial={reduced ? false : { opacity: 0, y: 28, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.98 }}
              transition={{ duration: 0.45, ease }}
            >
              <div className="photo-prompt-frame">
                <SealedFrame className="h-full w-full" />
                <span className="photo-prompt-seal">Sealed</span>
              </div>
              <h2 id="photo-prompt-title" className="mt-5 text-[1.375rem] font-extrabold leading-tight tracking-[-0.03em]">
                Beyond the browser
              </h2>
              <p className="s-muted mt-1 text-[0.9375rem]">The face behind the code.</p>
              <div className="mt-6 grid grid-cols-2 gap-2">
                <button type="button" onClick={() => setPhase("closed")} className="s-pill justify-center">
                  Maybe later
                </button>
                <button ref={promptOpenRef} type="button" onClick={open} className="s-pill s-pill--solid justify-center">
                  Open
                </button>
              </div>
            </motion.div>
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
             </motion.figure>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
