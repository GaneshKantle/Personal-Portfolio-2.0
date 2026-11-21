import { useEffect } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { setLenis } from "../../lib/smooth-scroll";

/** True while a dialog / menu has locked page scroll (Radix sets data-scroll-locked). */
function isScrollLocked() {
  const body = document.body;
  if (body.hasAttribute("data-scroll-locked")) return true;
  const bodyOverflow = getComputedStyle(body).overflowY;
  const htmlOverflow = getComputedStyle(document.documentElement).overflowY;
  return bodyOverflow === "hidden" || htmlOverflow === "hidden";
}

/**
 * Inertial wheel scrolling for desktop. Touch keeps native scrolling.
 * Every scroll-linked animation (CSS view timelines, framer useScroll) reads the
 * real scroll position, so they inherit this smoothing for free.
 */
export default function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({
      autoRaf: true,
      lerp: 0.085,
      wheelMultiplier: 0.95,
      smoothWheel: true,
      syncTouch: false,
      // Let scrollable panels (dialogs, lists, carousels) scroll natively.
      allowNestedScroll: true,
      prevent: (node) =>
        node.getAttribute("role") === "dialog" ||
        node.hasAttribute("data-radix-scroll-area-viewport"),
      // While scroll is locked, step aside entirely instead of swallowing the wheel.
      virtualScroll: () => !isScrollLocked(),
    });

    setLenis(lenis);
    return () => {
      setLenis(null);
      lenis.destroy();
    };
  }, []);

  return null;
}
