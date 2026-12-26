import type { GameState } from "../game/types";
import { achievements } from "./journey-stats";
import { findFinishedRecord, type GameRecord } from "./records";

/** Replay only the history through this result, even when revisiting an old save. */
export function epilogueHistory(game: GameState, records: GameRecord[]) {
  const current = findFinishedRecord(game, records);
  if (!current) return null;
  const ordered = [...records].sort((a, b) => a.at - b.at);
  const before = ordered.slice(0, ordered.indexOf(current));
  const comparable = before.filter(
    (r) =>
      r.scenarioId === current.scenarioId &&
      r.playMode === current.playMode &&
      r.players === current.players &&
      r.easy === current.easy &&
      !!r.nightmare === !!current.nightmare,
  );
  const previous = comparable.at(-1);
  const wins = comparable.filter((r) => r.result === "won");
  const best = wins.length ? Math.min(...wins.map((r) => r.score)) : null;
  const won = current.result === "won";
  const gain = won && best !== null ? best - current.score : null;
  const change =
    won && previous?.result === "won" ? previous.score - current.score : null;

  const prior = new Set(
    achievements(before)
      .filter((a) => a.earned)
      .map((a) => a.id),
  );
  const awards = achievements([...before, current]);
  const earned = awards.filter((a) => a.earned && !prior.has(a.id));
  const next = awards
    .filter((a) => !a.earned)
    .sort((a, b) => b.value / b.target - a.value / a.target)[0];
  return { won, best, previous, gain, change, earned, next };
}

function difference(value: number) {
  return Math.abs(value) + (Math.abs(value) === 1 ? " point" : " points");
}

export function comparison(
  history: NonNullable<ReturnType<typeof epilogueHistory>>,
) {
  const { won, best, previous, gain, change } = history;
  const title = !won
    ? "Quest record"
    : gain === null
      ? "First recorded win"
      : gain > 0
        ? "New personal best"
        : gain === 0
          ? "Personal best matched"
          : change !== null && change > 0
            ? "Improved by " + difference(change)
            : "Quest record";
  const lines: string[] = [];
  if (gain !== null && gain > 0) {
    lines.push(
      difference(gain) + " lower than your previous best of " + best + ".",
    );
  } else if (best !== null) {
    lines.push("Best score " + best + ".");
  }
  if (previous?.result === "lost") {
    lines.push(
      "Your last attempt ended in defeat in round " + previous.rounds + ".",
    );
  } else if (previous && previous.score !== best) {
    lines.push("Last score " + previous.score + ".");
  }
  return { title, detail: lines.join(" ") };
}
