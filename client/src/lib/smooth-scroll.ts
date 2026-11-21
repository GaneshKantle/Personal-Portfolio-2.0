import type Lenis from "lenis";

/** Shared handle to the page's Lenis instance (null when reduced motion or not mounted). */
let instance: Lenis | null = null;

export function setLenis(lenis: Lenis | null) {
  instance = lenis;
}

export function getLenis() {
  return instance;
}

/** Cinematic ease: quick departure, long soft landing. */
export const lenisEase = (t: number) => 1 - Math.pow(1 - t, 4);
