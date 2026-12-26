import { CaretLeft, CaretRight } from "@phosphor-icons/react";
import { useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";

/** The card rows scroll natively. These buttons expose cards beyond the edge
 * without requiring a trackpad, a swipe or a trip through every tab stop. */
export function RowNavigation({ label }: { label: string }) {
  const controls = useRef<HTMLDivElement>(null);
  const viewport = useRef<HTMLElement | null>(null);
  const [edges, setEdges] = useState({ left: false, right: false });
  const reduced = useReducedMotion();

  useEffect(() => {
    const zone = controls.current?.closest<HTMLElement>(
      ".hand-zone, .encounter-zone, .engaged-zone, .fellowship-zone",
    );
    const row = zone?.querySelector<HTMLElement>(
      ".hand-cards, .board-cards, .character-row",
    );
    if (!zone || !row) return;
    const hand = zone.id === "your-hand";
    const scroller = hand ? row : zone;
    viewport.current = scroller;
    const measure = () => {
      const style = getComputedStyle(scroller);
      // Measure the slots, ignoring a lifted card temporarily extending
      // outside the row. The fan and its scrolling viewport are one element.
      const first = row.firstElementChild;
      const last = row.lastElementChild;
      const content =
        hand && first instanceof HTMLElement && last instanceof HTMLElement
          ? last.offsetLeft + last.offsetWidth - first.offsetLeft
          : row.offsetWidth;
      const padding =
        parseFloat(style.paddingLeft) + parseFloat(style.paddingRight);
      const canScroll =
        style.overflowX === "auto" &&
        content + padding > scroller.clientWidth + 1;
      const left = canScroll && scroller.scrollLeft > 1;
      const right =
        canScroll &&
        scroller.scrollLeft + scroller.clientWidth < scroller.scrollWidth - 1;
      setEdges((previous) =>
        previous.left === left && previous.right === right
          ? previous
          : { left, right },
      );
    };
    const observer = new ResizeObserver(measure);
    observer.observe(scroller);
    if (!hand) observer.observe(row);
    // Filtering and the end of an exit animation can change the number of
    // cards in a fan without resizing its viewport.
    const cards = hand ? new MutationObserver(measure) : null;
    cards?.observe(row, { childList: true });
    scroller.addEventListener("scroll", measure, { passive: true });
    return () => {
      observer.disconnect();
      cards?.disconnect();
      scroller.removeEventListener("scroll", measure);
    };
  }, []);

  function move(direction: number) {
    const scroller = viewport.current;
    if (!scroller) return;
    scroller.scrollBy({
      left: direction * scroller.clientWidth * 0.75,
      behavior: reduced ? "instant" : "smooth",
    });
  }

  return (
    <div
      ref={controls}
      className="row-navigation"
      hidden={!edges.left && !edges.right}
    >
      <button
        type="button"
        aria-label={`Previous cards · ${label}`}
        disabled={!edges.left}
        onClick={() => move(-1)}
      >
        <CaretLeft size={18} weight="bold" />
      </button>
      <button
        type="button"
        aria-label={`Next cards · ${label}`}
        disabled={!edges.right}
        onClick={() => move(1)}
      >
        <CaretRight size={18} weight="bold" />
      </button>
    </div>
  );
}
