import type { GameState } from "./types";
import {
  ADVANCED_COST,
  ADVANCED_SIZE,
  advancedProblem,
  advancedTally,
  type AdvancedCards,
} from "./fellowship-advanced";

/**
 * The printed structure and pure projections shared by the 2018 Fellowship
 * event scenarios (The Wizard's Quest and The Woodland Realm).
 */
export interface FellowshipEventState {
  /** The main quest card (1, then the chosen stage 2 and stage 3). */
  currentQuest: string;
  /** The chosen quest cards still to come, in order. */
  questDeck: string[];
  /** The quest cards the players have defeated, in order. */
  defeated: string[];
  /** Out of the game: the quest cards and encounter sets not chosen. */
  box: string[];
  /** The encounter sets in the encounter deck (their numbers). */
  sets: number[];
  /** The quick build in progress before the first round. */
  building: { stage2: string | null; stage3: string | null } | null;
  advancing: boolean;
  /** The card whose 'when revealed' effects cannot be canceled (the A sides' searches). */
  noCancel: string | null;
  /**
   * The advanced build (absent for the quick build): the encounter cards the
   * players chose one by one, in order; they leave the box when the deck is
   * built (35 cards).
   */
  advanced?: string[];
}
/** A scenario's quest cards, encounter sets and costs. */
export interface FellowshipEventCards {
  title: string;
  /** Stage 1. */
  request: string;
  /** The set-aside location 1A adds to the staging area. */
  special: string;
  stage2: readonly string[];
  stage3: readonly string[];
  sets: { number: number; cards: string[] }[];
  setLabel: (n: number) => string;
  stageOf: (code: string) => number;
  cost: (code: string) => number;
  /** The scenario's own printed card data (the advanced build's types and unique cards). */
  card: AdvancedCards["card"];
}
/** The Fellowship event scenarios, whose encounter deck can have the advanced build. */
export const FELLOWSHIP_EVENT_SCENARIOS: readonly string[] = [
  "the-wizards-quest",
  "the-woodland-realm",
  "the-mines-of-moria",
  "escape-from-khazad-dum",
];
/** The companion scenarios: each competitive team may bring either one of a pair. */
export const FELLOWSHIP_EVENT_PAIRS: readonly (readonly string[])[] = [
  ["the-wizards-quest", "the-woodland-realm"],
  ["the-mines-of-moria", "escape-from-khazad-dum"],
];
/** The scenario's companion (The Wizard's Quest and The Woodland Realm; The Mines of Moria and Escape from Khazad-dûm). */
export const fellowshipCompanion = (id: string) =>
  FELLOWSHIP_EVENT_PAIRS.find((pair) => pair.includes(id))?.find(
    (x) => x !== id,
  );
/** Whether two scenarios are one Fellowship event scenario or a companion pair. */
export const sameFellowshipPair = (a: string, b: string) =>
  FELLOWSHIP_EVENT_PAIRS.some((pair) => pair.includes(a) && pair.includes(b));
/** The competitive mode's teams, in turn order (each builds the other's scenario). */
export const COMPETITIVE_TEAM_NAMES = ["the first team", "the second team"];
/** The Fellowship event state of the four scenarios that share it. */
export const fellowshipEventOf = (
  s: GameState,
): FellowshipEventState | undefined =>
  s.wizardsQuest ?? s.woodlandRealm ?? s.minesMoria ?? s.escapeKhazad;
/** The scenario's encounter cards (every copy), the advanced build's pool. */
export const advancedPool = (cfg: FellowshipEventCards) =>
  cfg.sets.flatMap((x) => x.cards);
/** The state before the quick build: every recipe card but stage 1 is in the box. */
export function fellowshipEventState(
  cards: string[],
  request: string,
): FellowshipEventState {
  return {
    currentQuest: request,
    questDeck: [],
    defeated: [],
    box: cards.filter((c) => c !== request),
    sets: [],
    building: { stage2: null, stage3: null },
    advancing: false,
    noCancel: null,
  };
}
/** The side, the chosen quest cards and the sets, for the scenario panels. */
export function fellowshipEventPublicState(
  s: GameState,
  q: FellowshipEventState,
  cfg: FellowshipEventCards,
) {
  const stage = cfg.stageOf(q.currentQuest);
  const chosen = [...q.defeated, ...q.questDeck, q.currentQuest];
  return {
    currentQuest: q.currentQuest,
    stage,
    side: `${stage}${s.stageRevealing ? "A" : "B"}`,
    building: !!q.building,
    stage2: chosen.find((c) => cfg.stage2.includes(c)) ?? null,
    stage3: chosen.find((c) => cfg.stage3.includes(c)) ?? null,
    sets: [...q.sets],
    // The competitive mode: the other team builds this team's scenario.
    builder:
      s.epicTeam === 0 || s.epicTeam === 1
        ? COMPETITIVE_TEAM_NAMES[1 - s.epicTeam]
        : null,
    // The advanced build: the cards chosen so far and the rules' counts.
    advanced: q.advanced
      ? {
          ...advancedTally(q.advanced, cfg),
          cards: [...q.advanced],
          target: ADVANCED_SIZE,
          maxCost: ADVANCED_COST,
        }
      : null,
  };
}
/** The physical quest and boxed cards of the shared state. */
export const fellowshipEventCodes = (q: FellowshipEventState) => [
  q.currentQuest,
  ...q.questDeck,
  ...q.defeated,
  ...q.box,
];
export function validFellowshipEvent(
  s: GameState,
  q: FellowshipEventState,
  cfg: FellowshipEventCards,
  known: (c: string) => boolean,
) {
  const codes = (v: unknown) =>
    Array.isArray(v) && v.every((c) => typeof c === "string" && known(c));
  return (
    known(q.currentQuest) &&
    cfg.stageOf(q.currentQuest) > 0 &&
    s.stage === cfg.stageOf(q.currentQuest) &&
    codes(q.questDeck) &&
    codes(q.defeated) &&
    codes(q.box) &&
    Array.isArray(q.sets) &&
    q.sets.every((n) => cfg.sets.some((x) => x.number === n)) &&
    (q.building === null ||
      (typeof q.building === "object" &&
        (q.building.stage2 === null || known(q.building.stage2)) &&
        (q.building.stage3 === null || known(q.building.stage3)))) &&
    typeof q.advancing === "boolean" &&
    (q.noCancel === null || known(q.noCancel)) &&
    // The advanced build: chosen from the scenario's encounter cards under
    // the rules, and complete once the deck is built (with no sets).
    (q.advanced === undefined ||
      (codes(q.advanced) &&
        !q.sets.length &&
        !advancedProblem(
          q.advanced,
          advancedPool(cfg),
          cfg,
          q.building === null,
        )))
  );
}
