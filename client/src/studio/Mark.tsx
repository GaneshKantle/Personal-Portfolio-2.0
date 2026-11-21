import React, { useRef } from "react";
import { useInView } from "framer-motion";

/** Lavender highlighter stroke that sweeps under its text when scrolled into view. */
export function Mark({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.8 });
  return (
    <span ref={ref} className={`mark ${inView ? "is-in" : ""}`}>
      {children}
    </span>
  );
}
