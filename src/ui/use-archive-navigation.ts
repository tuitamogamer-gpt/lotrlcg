import { useRef } from "react";
import { useReducedMotion } from "./use-reduced-motion";

/** Keep the user's place in a long gallery while inspecting a list below it. */
export function useArchiveNavigation() {
  const detail = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const reducedMotion = useReducedMotion();
  function visit(target: HTMLElement | null, block: ScrollLogicalPosition) {
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({
      block,
      behavior: reducedMotion ? "instant" : "smooth",
    });
  }
  return {
    detail,
    showDetail(button: HTMLButtonElement) {
      opener.current = button;
      requestAnimationFrame(() => visit(detail.current, "start"));
    },
    returnToList() {
      // Changing filters or switching tabs may have replaced the original button.
      const list = detail.current?.parentElement;
      const target = opener.current?.isConnected
        ? opener.current
        : (list?.querySelector<HTMLButtonElement>(
            ':is(.scenario-recipe,.published-starter)[aria-pressed="true"]',
          ) ??
          list?.querySelector<HTMLButtonElement>(
            ".scenario-recipe,.published-starter",
          ));
      visit(target ?? null, "center");
    },
  };
}
