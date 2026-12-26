import { createContext } from "react";
import type { Card } from "../game/types";
import { plain } from "../game/cards";

// The same Art element is rendered inside a button and in the zoom dialog.
// Only the latter gets a full, selectable reading surface.
export const CardPresentation = createContext<
  "thumbnail" | "inspect" | "front" | "reverse"
>("thumbnail");
export const PreferCardText = createContext(false);

export function printedFields(card: Card) {
  const fields = [
    ["cost", card.type_code === "quest" ? "Stage" : "Cost"],
    ["threat", card.type_code === "hero" ? "Threat cost" : "Threat"],
    ["engagement", "Engagement"],
    ["willpower", "Willpower"],
    ["attack", "Attack"],
    ["defense", "Defense"],
    ["health", "Health"],
    ["quest", "Quest points"],
    ["victory", "Victory"],
  ] as const;
  return fields.flatMap(([key, label]) => {
    const value = card.printed_stats?.[key] ?? card[key];
    if (value == null || value === "") return [];
    return [{ key, label, value }];
  });
}

export function readingText(text?: string) {
  return plain(text?.replace(/<br\s*\/?\s*>/gi, "\n"))
    .replace(
      /\[(lore|tactics|neutral|fellowship)\]/gi,
      (_, sphere: string) => sphere[0].toUpperCase() + sphere.slice(1),
    )
    .trim();
}

export function hasCardText(card: Card) {
  return !!(readingText(card.text) || readingText(card.shadow));
}
