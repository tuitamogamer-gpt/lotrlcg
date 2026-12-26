import { card } from "../game/cards";
import { phaseLabel } from "../game/presentation";
import type { ResolutionStep } from "../game/types";
import { normalizeSearchText } from "../search-text";

export const eventFilters: Record<string, (step: ResolutionStep) => boolean> = {
  "All events": () => true,
  "Card reveals": (step) => step.kind === "reveal",
  Shadows: (step) => step.kind === "shadow",
  Combat: (step) =>
    step.kind === "combat" ||
    step.kind === "shadow" ||
    step.phase === "defense" ||
    step.phase === "attack",
  Questing: (step) =>
    step.kind === "quest" || step.phase === "quest" || step.phase === "staging",
  Actions: (step) => step.kind === "action",
  Effects: (step) => step.kind === "effect",
  "Phase changes": (step) =>
    step.kind === "phase" || step.kind === "round" || step.kind === "setup",
  "With changes": (step) => step.changes.length > 0,
};

export const logFilters = {
  "All entries": "",
  Highlights: "good",
  Dangers: "danger",
  Chapters: "chapter",
  Other: "normal",
};

export const plain = (text?: string) =>
  (text ?? "").replace(/<[^>]*>/g, "").replace(/\[([^\]]+)\]/g, "$1");

export function roundName(round: number) {
  return round ? `Round ${round}` : "Setup";
}

export function searchTerms(query: string) {
  return normalizeSearchText(query).split(" ").filter(Boolean);
}

export function matches(text: string, terms: string[]) {
  const normalized = normalizeSearchText(text);
  return terms.every((term) => normalized.includes(term));
}

// Only index fields already shown in the review. This deliberately takes a
// recorded step, never the board, deck or unrevealed shadow cards.
export function indexEvent(step: ResolutionStep, player: string) {
  const context = [
    `Event ${String(step.id).padStart(2, "0")}`,
    roundName(step.round),
    phaseLabel[step.phase],
    player,
  ]
    .filter(Boolean)
    .join(" · ");
  const headline = `${step.title} ${context}`;
  const faces = [...new Set(step.cards.map((c) => c.code))].map((code) =>
    card(code),
  );
  const names = faces
    .filter((face) => !step.title.includes(face.name))
    .map((face) => face.name);
  const lines = [
    ...step.changes.map((c) => `${c.label} · ${c.before} → ${c.after}`),
    ...step.cards.map((c) => `${card(c.code).name} · ${c.label}`),
    plain(step.detail),
    ...step.lines.map((line) => plain(line.text)),
  ];
  const featured = step.cards[0];
  if (featured && (step.kind === "reveal" || step.kind === "shadow")) {
    const face = card(featured.code);
    lines.push(plain(step.kind === "shadow" ? face.shadow : face.text));
  }
  return {
    step,
    context,
    headline,
    lines,
    faces: faces.slice(0, 2),
    caption:
      names.slice(0, 2).join(" · ") +
      (names.length > 2 ? ` +${names.length - 2}` : ""),
    text: [headline, ...lines].join(" "),
  };
}

// Surface the relevant change or sentence even while a matching event is folded.
export function matchPreview(
  event: ReturnType<typeof indexEvent>,
  terms: string[],
) {
  if (!terms.length || matches(event.headline, terms)) return event.caption;
  const term = terms.find((word) => !matches(event.headline, [word]));
  if (!term) return;
  const line = event.lines.find((value) => matches(value, [term]));
  if (!line) return;
  const index = normalizeSearchText(line).indexOf(term);
  return index > 38 ? `…${line.slice(index - 24)}` : line;
}
