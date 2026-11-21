import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export const RESUME_URL =
  "https://drive.google.com/drive/folders/1uNqBhasvr7ovsl79eEA4_6PkM6cGvN3n?usp=sharing";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Native smooth scroll to a section; its scroll-margin keeps it clear of the fixed nav. Unknown ids go to the top. */
export function scrollToElement(elementId: string): void {
  const el = document.getElementById(elementId);
  if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  else window.scrollTo({ top: 0, behavior: "smooth" });
}

// Email validation
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

// Type animation
export function setupTypewriterEffect(
  element: HTMLElement | null,
  text: string,
  delay: number = 100
): void {
  if (!element) return;
  
  element.textContent = '';
  let i = 0;
  
  function typeWriter() {
    if (i < text.length && element) {
      element.textContent += text.charAt(i);
      i++;
      setTimeout(typeWriter, delay);
    }
  }
  
  setTimeout(typeWriter, 1000);
}
/** Jump to the top instantly (used when a new page mounts). */
export function resetScroll(): void {
  window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
}
