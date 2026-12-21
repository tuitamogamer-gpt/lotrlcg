import { useEffect, useRef, useState } from "react";
import { ListBullets } from "@phosphor-icons/react";
import { useReducedMotion } from "./use-reduced-motion";

const chapters = [
  ["guide-start", "First adventure"],
  ["guide-pace", "Pace"],
  ["guide-company", "Fellowships"],
  ["guide-journey", "Campaigns"],
  ["guide-phases", "Seven phases"],
  ["guide-resources", "Resources"],
  ["guide-saves", "Save & restore"],
];

/** Keep the chapter marker in sync both when reading and when jumping ahead. */
export function GuideContents() {
  const [active, setActive] = useState(chapters[0][0]);
  const bar = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();
  useEffect(() => {
    const sections = chapters.map(([id]) => document.getElementById(id));
    let frame = 0;
    const measure = () => {
      frame = 0;
      const edge = (bar.current?.getBoundingClientRect().bottom ?? 0) + 36;
      let current = chapters[0][0];
      for (const section of sections) {
        if (section && section.getBoundingClientRect().top <= edge)
          current = section.id;
      }
      if (
        window.scrollY + innerHeight >=
        document.documentElement.scrollHeight - 2
      )
        current = chapters[chapters.length - 1][0];
      setActive(current);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      cancelAnimationFrame(frame);
    };
  }, []);
  const jump = (id: string) => {
    const section = document.getElementById(id);
    section?.focus({ preventScroll: true });
    section?.scrollIntoView({ behavior: reducedMotion ? "instant" : "smooth" });
  };
  return (
    <nav className="guide-contents" ref={bar} aria-label="Guide chapters">
      <ListBullets size={20} aria-hidden="true" />
      {chapters.map(([id, label]) => (
        <button
          key={id}
          aria-current={active === id ? "location" : undefined}
          onClick={() => jump(id)}
        >
          {label}
        </button>
      ))}
      <select
        aria-label="Jump to chapter"
        value={active}
        onChange={(event) => jump(event.target.value)}
      >
        {chapters.map(([id, label]) => (
          <option key={id} value={id}>
            {label}
          </option>
        ))}
      </select>
    </nav>
  );
}
