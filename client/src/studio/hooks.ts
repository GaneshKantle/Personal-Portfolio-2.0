import { useEffect, useState } from "react";

/** Live India time, updated every 15 s. */
export function useIstClock() {
  const format = () =>
    new Date().toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Asia/Kolkata",
    });
  const [time, setTime] = useState(format);
  useEffect(() => {
    const id = window.setInterval(() => setTime(format()), 15_000);
    return () => window.clearInterval(id);
  }, []);
  return time;
}

/** True on devices with a precise pointer that can hover. */
export function useFinePointer() {
  const [fine, setFine] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setFine(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return fine;
}

/** Index of the element currently crossing the viewport's middle band. */
export function useActiveIndex(
  refs: React.MutableRefObject<(HTMLElement | null)[]>,
  count: number,
  rootMargin = "-45% 0px -45% 0px",
  initial = 0
) {
  const [active, setActive] = useState(initial);
  useEffect(() => {
    const els = refs.current.slice(0, count).filter(Boolean) as HTMLElement[];
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            const i = Number((e.target as HTMLElement).dataset.index);
            if (!Number.isNaN(i)) setActive(i);
          }
        }
      },
      { rootMargin, threshold: 0 }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [refs, count, rootMargin]);
  return active;
}
