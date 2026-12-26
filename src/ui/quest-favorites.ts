import { SCENARIOS } from "../game/scenarios";
import type { ScenarioId } from "../game/types";

export const FAVORITES_KEY = "there-and-back-again.favorite-quests.v1";
const quests = new Set<string>(SCENARIOS.map((q) => q.id));

export function isFavoriteId(id: unknown): id is ScenarioId {
  return typeof id === "string" && quests.has(id);
}

export function readFavorites(): Set<ScenarioId> {
  try {
    const stored: unknown = JSON.parse(
      localStorage.getItem(FAVORITES_KEY) ?? "[]",
    );
    if (Array.isArray(stored)) return new Set(stored.filter(isFavoriteId));
  } catch {
    // A corrupt list or blocked storage must not prevent choosing an adventure.
  }
  return new Set();
}
