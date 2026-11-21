import type { Card, GameState } from "./types";
import {
  ADVANCED_COST,
  ADVANCED_SIZE,
  advancedProblem,
  advancedTally,
  type AdvancedCards,
} from "./fellowship-advanced";

/**
 * The printed structure and pure projections shared by the Fellowship event
 * scenarios (The Wizard's Quest and The Woodland Realm, The Mines of Moria and
 * Escape from Khazad-dûm).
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
   * built (35 cards). It may include the companion box's encounter cards.
   */
  advanced?: string[];
  /**
   * The companion scenario's state in the other scenario's game, holding only
   * its encounter cards' continuous state: the quick build's fields stay
   * empty, and its current quest follows the game's main quest card.
   */
  companion?: true;
}
/** The four scenarios' state keys. */
export type FellowshipStateKey =
  "wizardsQuest" | "woodlandRealm" | "minesMoria" | "escapeKhazad";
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
  card: (code: string) => Card | undefined;
  /** The scenario. */
  id: string;
  /** The scenario's state in a game. */
  stateKey: FellowshipStateKey;
  /** The encounter cards' continuous state when no card has acted yet. */
  cardState: () => object;
  /** The companion box's cards, which the advanced build may include. */
  companion?: () => FellowshipEventCards;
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
const STATE_KEYS: Record<string, FellowshipStateKey> = {
  "the-wizards-quest": "wizardsQuest",
  "the-woodland-realm": "woodlandRealm",
  "the-mines-of-moria": "minesMoria",
  "escape-from-khazad-dum": "escapeKhazad",
};
/** The game's own Fellowship event state (never a companion's). */
export const fellowshipEventOf = (
  s: GameState,
): FellowshipEventState | undefined =>
  STATE_KEYS[s.scenarioId] ? s[STATE_KEYS[s.scenarioId]] : undefined;
/** The companion scenario's state in this game, if its cards are in play. */
export function fellowshipCompanionOf(
  s: GameState,
): FellowshipEventState | undefined {
  const own = STATE_KEYS[s.scenarioId];
  if (!own) return undefined;
  for (const key of Object.values(STATE_KEYS))
    if (key !== own && s[key]?.companion) return s[key];
  return undefined;
}
/** The companion's state when its first encounter card joins the game. */
export const fellowshipCompanionState = (mainQuest: string) => ({
  currentQuest: mainQuest,
  questDeck: [] as string[],
  defeated: [] as string[],
  box: [] as string[],
  sets: [] as number[],
  building: null,
  advancing: false,
  noCancel: null,
  companion: true as const,
});
/** The scenario's encounter cards (every copy) and the companion box's: the advanced build's pool. */
export const advancedPool = (cfg: FellowshipEventCards) => [
  ...cfg.sets.flatMap((x) => x.cards),
  ...(cfg.companion?.().sets.flatMap((x) => x.cards) ?? []),
];
/** Both boxes' encounter cards' cost and printed data, for the advanced build. */
export function advancedCards(cfg: FellowshipEventCards): AdvancedCards {
  const other = cfg.companion?.();
  return {
    cost: (c) => (cfg.card(c) || !other ? cfg.cost(c) : other.cost(c)),
    card: (c) => cfg.card(c) ?? other?.card(c),
  };
}
/** Whether an encounter card comes from the companion box. */
export const fromCompanion = (cfg: FellowshipEventCards, code: string) =>
  !cfg.card(code) && !!cfg.companion?.().card(code);
/** A card of the scenario's box or of the companion box (a mixed advanced build holds both). */
export const eitherBox = (cfg: FellowshipEventCards, code: unknown) =>
  typeof code === "string" &&
  (!!cfg.card(code) || !!cfg.companion?.().card(code));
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
          ...advancedTally(q.advanced, advancedCards(cfg)),
          companion: q.advanced.filter((c) => fromCompanion(cfg, c)).length,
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
  // A companion's state exists once the game's advanced deck, built, holds a
  // card of its box: its quick build's fields stay empty, and its current
  // quest follows the game's main quest card.
  if (q.companion !== undefined) {
    const main = fellowshipEventOf(s);
    return (
      q.companion === true &&
      !!main &&
      main !== q &&
      !main.companion &&
      main.building === null &&
      !!main.advanced?.some((c) => !!cfg.card(c)) &&
      q.currentQuest === main.currentQuest &&
      Array.isArray(q.questDeck) &&
      !q.questDeck.length &&
      Array.isArray(q.defeated) &&
      !q.defeated.length &&
      Array.isArray(q.box) &&
      !q.box.length &&
      Array.isArray(q.sets) &&
      !q.sets.length &&
      q.building === null &&
      q.advancing === false &&
      (q.noCancel === null || eitherBox(cfg, q.noCancel)) &&
      q.advanced === undefined
    );
  }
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
    // A search reveals a card of either box (its 'when revealed' effects
    // cannot be canceled).
    (q.noCancel === null || eitherBox(cfg, q.noCancel)) &&
    // The advanced build: chosen from the scenario's and the companion box's
    // encounter cards under the rules, and complete once the deck is built
    // (with no sets); a built deck with the companion box's cards has their
    // card state in the game.
    (q.advanced === undefined ||
      (Array.isArray(q.advanced) &&
        q.advanced.every(
          (c) => typeof c === "string" && !!advancedCards(cfg).card(c),
        ) &&
        !q.sets.length &&
        !advancedProblem(
          q.advanced,
          advancedPool(cfg),
          advancedCards(cfg),
          q.building === null,
        ) &&
        (q.building !== null ||
          !q.advanced.some((c) => fromCompanion(cfg, c)) ||
          s[cfg.companion!().stateKey]?.companion === true)))
  );
}
