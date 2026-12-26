import type { GameState } from "../game/types";
import { BUILT_IN_DECKS, card, SCRIPTED } from "../game/cards";
import { scoreBreakdown } from "../game/engine";
import { SCENARIOS } from "../game/scenarios";

/** One finished adventure, kept on this device for the player's record. */
export interface GameRecord {
  key: string;
  at: number;
  scenarioId: GameState["scenarioId"];
  playMode: GameState["playMode"];
  deck: string;
  heroes: string[];
  players: number;
  result: "won" | "lost";
  rounds: number;
  threat: number;
  score: number;
  easy: boolean;
  nightmare?: boolean;
}
export const RECORDS_KEY = "there-and-back-again.records.v1";
export const RECORD_LIMIT = 200;
const integer = (n: unknown) =>
  typeof n === "number" && Number.isSafeInteger(n);
export const validRecord = (value: unknown): value is GameRecord => {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const r = value as GameRecord;
  return (
    typeof r.key === "string" &&
    r.key.length > 0 &&
    r.key.length <= 4096 &&
    integer(r.at) &&
    r.at >= 0 &&
    Number.isFinite(new Date(r.at).getTime()) &&
    SCENARIOS.some((q) => q.id === r.scenarioId) &&
    ["normal", "campaign"].includes(r.playMode) &&
    typeof r.deck === "string" &&
    r.deck.length > 0 &&
    r.deck.length <= 255 &&
    integer(r.players) &&
    r.players >= 1 &&
    r.players <= 4 &&
    Array.isArray(r.heroes) &&
    r.heroes.length >= 1 &&
    // Bond of Friendship permits four starting heroes per player.
    r.heroes.length <= 4 * r.players &&
    new Set(r.heroes).size === r.heroes.length &&
    r.heroes.every(
      (h) =>
        typeof h === "string" &&
        SCRIPTED.has(h) &&
        card(h).type_code === "hero",
    ) &&
    ["won", "lost"].includes(r.result) &&
    integer(r.rounds) &&
    r.rounds >= 0 &&
    integer(r.threat) &&
    r.threat >= 0 &&
    integer(r.score) &&
    typeof r.easy === "boolean" &&
    (r.nightmare === undefined || typeof r.nightmare === "boolean")
  );
};
export function readRecords(): GameRecord[] {
  try {
    const list = JSON.parse(localStorage.getItem(RECORDS_KEY) ?? "[]");
    if (!Array.isArray(list)) return [];
    const keys = new Set<string>();
    return list
      .filter((r) => {
        if (!validRecord(r) || keys.has(r.key)) return false;
        keys.add(r.key);
        return true;
      })
      .slice(-RECORD_LIMIT);
  } catch {
    return [];
  }
}
export function writeRecords(records: GameRecord[]) {
  try {
    localStorage.setItem(
      RECORDS_KEY,
      JSON.stringify(records.slice(-RECORD_LIMIT)),
    );
  } catch {
    /* The record is a convenience; play continues without it. */
  }
}

/** Refuse to erase newer games from another tab or entries the reader skipped. */
export function clearRecords(expected: GameRecord[]) {
  try {
    const raw = localStorage.getItem(RECORDS_KEY);
    if (!raw || JSON.stringify(JSON.parse(raw)) !== JSON.stringify(expected))
      return "changed";
    localStorage.setItem(RECORDS_KEY, "[]");
    return "cleared";
  } catch {
    return "unavailable";
  }
}
function gameIdentity(s: GameState) {
  const oldKey = `${s.originalSeed}:${s.scenarioId}:${s.playMode}:${s.round}`;
  // The same seed can be used with several decks, difficulties or player tables.
  const setup = (s.table?.seats ?? [s]).map((p) => ({
    heroes: p.startingHeroes,
    deck: p.customDeck
      ? Object.entries(p.customDeck).sort(([a], [b]) => a.localeCompare(b))
      : p.deckId,
  }));
  const nightmare = !!(s.nightmareMode || s.campaign?.nightmare);
  const key = `${oldKey}:${JSON.stringify([nightmare ? "nightmare" : !!s.easyMode, setup])}`;
  // Before Nightmare was recorded, it shared a key with standard difficulty.
  const legacy = `${oldKey}:${JSON.stringify([!!s.easyMode, setup])}`;
  return {
    key,
    nightmare,
    matches: (r: GameRecord) =>
      r.key === key ||
      r.key === oldKey ||
      (r.nightmare === undefined && r.key === legacy),
  };
}

function fellowship(s: GameState) {
  return {
    deck: (s.table?.seats ?? [s])
      .map(
        (p) =>
          BUILT_IN_DECKS.find((d) => d.id === p.deckId)?.subtitle ?? "Custom",
      )
      .join(" + "),
    heroes: (s.table?.seats ?? [s]).flatMap((p) => p.startingHeroes),
    players: s.table?.seats.length ?? 1,
  };
}

/** A seed and a round alone aren't enough to attribute an old result. */
export function findFinishedRecord(s: GameState, records: GameRecord[]) {
  if (s.status === "playing") return;
  const identity = gameIdentity(s);
  const party = fellowship(s);
  const points = scoreBreakdown(s);
  return records.find(
    (r) =>
      identity.matches(r) &&
      r.scenarioId === s.scenarioId &&
      r.playMode === s.playMode &&
      r.rounds === s.round &&
      r.result === s.status &&
      r.threat === points.threat &&
      r.score === (s.status === "won" ? points.total : 0) &&
      r.easy === !!s.easyMode &&
      !!r.nightmare === identity.nightmare &&
      r.players === party.players &&
      r.deck === party.deck &&
      r.heroes.length === party.heroes.length &&
      r.heroes.every((h, i) => h === party.heroes[i]),
  );
}

/** Records a finished game once; the key ties it to the exact game instance. */
export function recordGame(s: GameState): GameRecord | null {
  if (s.status === "playing") return null;
  const { key, nightmare, matches } = gameIdentity(s);
  const records = readRecords();
  if (records.some(matches)) return null;
  const points = scoreBreakdown(s);
  const record: GameRecord = {
    key,
    at: Date.now(),
    scenarioId: s.scenarioId,
    playMode: s.playMode,
    ...fellowship(s),
    result: s.status,
    rounds: s.round,
    threat: points.threat,
    score: s.status === "won" ? points.total : 0,
    easy: !!s.easyMode,
    nightmare,
  };
  writeRecords([...records, record]);
  return record;
}
export function summarize(records: GameRecord[]) {
  const by = <K extends string>(pick: (r: GameRecord) => K) => {
    const groups: Record<
      string,
      { played: number; won: number; bestScore: number | null }
    > = Object.create(null);
    for (const r of records) {
      const k = pick(r);
      groups[k] ??= { played: 0, won: 0, bestScore: null };
      groups[k].played++;
      if (r.result === "won") {
        groups[k].won++;
        groups[k].bestScore = Math.min(groups[k].bestScore ?? r.score, r.score);
      }
    }
    return groups;
  };
  const wins = records.filter((r) => r.result === "won");
  return {
    played: records.length,
    won: wins.length,
    byScenario: by((r) => r.scenarioId),
    byDeck: by((r) => r.deck),
    bestScore: wins.length ? Math.min(...wins.map((r) => r.score)) : null,
  };
}
