import { useCallback } from "react";
import { useLocation } from "wouter";
import { scrollToElement } from "../lib/utils";

/**
 * Go to a home section from anywhere: scroll when it is on this page,
 * otherwise route to its path (Home scrolls to it on load).
 */
export function useSectionNav() {
  const [, navigate] = useLocation();
  return useCallback(
    (id: string, path: string) => {
      if (document.getElementById(id)) scrollToElement(id);
      else navigate(path);
    },
    [navigate]
  );
}
