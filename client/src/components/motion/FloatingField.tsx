import React, { useEffect, useState } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";

type Shape = "ring" | "plus" | "dot" | "square" | "arc";
type Tone = "primary" | "secondary" | "accent" | "success";

type Floater = {
  /** Where on the page (0–1 of document height) the element crosses mid-screen. */
  at: number;
  side: "left" | "right";
  /** Distance from the viewport edge, px. Kept inside the empty gutter. */
  inset: number;
  size: number;
  /** <1 lags behind the scroll (far plane), >1 overtakes it (near plane). */
  speed: number;
  shape: Shape;
  tone: Tone;
  spin: number;
  bob: number;
};

/** Hand-placed so the gutters never get two elements in the same band. */
const FLOATERS: Floater[] = [
  { at: 0.04, side: "right", inset: 44, size: 18, speed: 0.55, shape: "ring", tone: "primary", spin: 0.02, bob: 7 },
  { at: 0.09, side: "left", inset: 36, size: 12, speed: 0.8, shape: "plus", tone: "accent", spin: -0.05, bob: 9 },
  { at: 0.16, side: "right", inset: 70, size: 8, speed: 1.2, shape: "dot", tone: "secondary", spin: 0, bob: 6 },
  { at: 0.22, side: "left", inset: 62, size: 16, speed: 0.45, shape: "square", tone: "success", spin: 0.04, bob: 8 },
  { at: 0.3, side: "right", inset: 34, size: 22, speed: 0.65, shape: "arc", tone: "primary", spin: 0.06, bob: 10 },
  { at: 0.37, side: "left", inset: 40, size: 10, speed: 1.15, shape: "dot", tone: "primary", spin: 0, bob: 5 },
  { at: 0.44, side: "right", inset: 58, size: 12, speed: 0.85, shape: "plus", tone: "secondary", spin: 0.05, bob: 7 },
  { at: 0.52, side: "left", inset: 30, size: 20, speed: 0.5, shape: "ring", tone: "accent", spin: -0.02, bob: 9 },
  { at: 0.6, side: "right", inset: 40, size: 14, speed: 0.7, shape: "square", tone: "primary", spin: -0.04, bob: 8 },
  { at: 0.67, side: "left", inset: 68, size: 8, speed: 1.25, shape: "dot", tone: "success", spin: 0, bob: 6 },
  { at: 0.74, side: "right", inset: 66, size: 18, speed: 0.55, shape: "arc", tone: "accent", spin: -0.05, bob: 10 },
  { at: 0.81, side: "left", inset: 38, size: 12, speed: 0.9, shape: "plus", tone: "primary", spin: 0.05, bob: 7 },
  { at: 0.88, side: "right", inset: 36, size: 10, speed: 1.1, shape: "dot", tone: "secondary", spin: 0, bob: 5 },
  { at: 0.95, side: "left", inset: 54, size: 18, speed: 0.6, shape: "ring", tone: "success", spin: 0.03, bob: 8 },
];

function Glyph({ shape, size }: { shape: Shape; size: number }) {
  const stroke = 1.5;
  switch (shape) {
    case "ring":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth={stroke * 1.2} />
        </svg>
      );
    case "plus":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <path d="M12 3v18M3 12h18" stroke="currentColor" strokeWidth={stroke * 1.6} strokeLinecap="round" />
        </svg>
      );
    case "dot":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="12" fill="currentColor" />
        </svg>
      );
    case "square":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <rect x="3" y="3" width="18" height="18" rx="3" stroke="currentColor" strokeWidth={stroke * 1.2} />
        </svg>
      );
    case "arc":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <path d="M3 18a9 9 0 0 1 18 0" stroke="currentColor" strokeWidth={stroke * 1.2} strokeLinecap="round" />
        </svg>
      );
  }
}

function FloatingGlyph({
  item,
  index,
  scrollY,
  docHeight,
  viewport,
}: {
  item: Floater;
  index: number;
  scrollY: MotionValue<number>;
  docHeight: number;
  viewport: number;
}) {
  // Screen position: centred when the page reaches `at`, drifting at its own depth.
  const y = useTransform(scrollY, (v) => {
    const target = item.at * Math.max(docHeight - viewport, 1);
    return viewport / 2 + (target - v) * item.speed - item.size / 2;
  });
  const rotate = useTransform(scrollY, (v) => v * item.spin);

  return (
    <motion.div
      className="absolute top-0 will-change-transform"
      style={{ y, rotate, [item.side]: item.inset }}
    >
      <span
        className="sc-float-bob block"
        style={
          {
            color: `hsl(var(--${item.tone}))`,
            "--sc-bob": `${item.bob}px`,
            animationDuration: `${6 + (index % 4) * 1.5}s`,
            animationDelay: `${-index * 0.9}s`,
          } as React.CSSProperties
        }
      >
        <Glyph shape={item.shape} size={item.size} />
      </span>
    </motion.div>
  );
}

/**
 * Small geometric marks in the page gutters, each on its own depth plane.
 * Gutters only (wide screens), pointer-transparent, and absent under reduced motion,
 * so no content is ever covered or changed.
 */
export function FloatingField() {
  const prefersReducedMotion = useReducedMotion();
  const { scrollY } = useScroll();
  const [metrics, setMetrics] = useState({ doc: 0, vh: 0 });

  useEffect(() => {
    const measure = () =>
      setMetrics({
        doc: document.documentElement.scrollHeight,
        vh: window.innerHeight,
      });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  if (prefersReducedMotion || metrics.doc === 0) return null;

  return (
    <div
      className="sc-float-field pointer-events-none fixed inset-0 z-[15] hidden overflow-hidden min-[1400px]:block"
      aria-hidden="true"
    >
      {FLOATERS.map((item, i) => (
        <FloatingGlyph
          key={i}
          item={item}
          index={i}
          scrollY={scrollY}
          docHeight={metrics.doc}
          viewport={metrics.vh}
        />
      ))}
    </div>
  );
}
