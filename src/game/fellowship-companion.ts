import type { Batch4ScenarioHooks } from "./batch4-scenario-contract";

/**
 * A mixed advanced build (the rulebooks' "Advanced-build Rules": the deck may
 * include the companion box's encounter cards, The Wizard's Quest with The
 * Woodland Realm and The Mines of Moria with Escape from Khazad-dûm): the
 * game's own scenario hooks joined by the companion scenario's card hooks.
 *
 * The companion's scenario hooks (its setup, the quick build, the stages'
 * advance and information) stay out. Its card hooks read the companion's own
 * card state, whose current quest follows the game's main quest card, so its
 * stage rules never apply, and they pass on every card of the other box. Each
 * hook combines by what it answers:
 * - a predicate or a handled card holds when either scenario's does;
 * - a problem, an override or a label is the game's own, else the companion's;
 * - bonuses add up, and stat modifiers add up stat by stat;
 * - an amount passes through the game's own hook, then the companion's;
 * - a location's progress capacity is the lower of the two;
 * - effects to resolve are the game's own, then the companion's;
 * - every trigger reaches both scenarios.
 */
type Rule =
  | "main"
  | "any"
  | "both"
  | "first"
  | "sum"
  | "stats"
  | "chain"
  | "min"
  | "concat"
  | "each";
type Fn = (...args: unknown[]) => unknown;

const RULES: Record<string, Rule> = {
  // The game's own scenario.
  setup: "main",
  openingHandsKept: "main",
  advance: "main",
  stageInfo: "main",
  // Either scenario's predicate, or the first scenario handling the card.
  ability: "any",
  attachmentLeaves: "any",
  cannotAttach: "any",
  cannotAttack: "any",
  cannotCancel: "any",
  cannotDefend: "any",
  cannotEngage: "any",
  cannotHeal: "any",
  cannotLeave: "any",
  cannotOptionallyEngage: "any",
  cannotPlayerReady: "any",
  cannotReady: "any",
  characterBlanked: "any",
  consideredEngaged: "any",
  effect: "any",
  encounter: "any",
  enemyDestination: "any",
  immune: "any",
  locationDestination: "any",
  locationProgressBlocked: "any",
  missingHeroAllowed: "any",
  mustTravel: "any",
  replaceDamage: "any",
  resolveQuest: "any",
  revealCancelCountered: "any",
  shadow: "any",
  sharedEffect: "any",
  // Both scenarios answer, each with its own bookkeeping (The Wargs' Glade
  // marks the first Warg revealed each round even when another card gave it
  // surge; each 'beginning of the staging step' effect is queued).
  beginStaging: "both",
  revealedSurge: "both",
  // The game's own answer, else the companion's.
  abilityLabel: "first",
  abilityProblem: "first",
  allyEntryProblem: "first",
  attackProblem: "first",
  defenseOverride: "first",
  playProblem: "first",
  travelEffects: "first",
  travelProblem: "first",
  // Bonuses.
  engagementBonus: "sum",
  locationQuestBonus: "sum",
  refreshThreatBonus: "sum",
  revealedDoomed: "sum",
  stagingThreat: "sum",
  threatBonus: "sum",
  stats: "stats",
  // Amounts.
  damageAmount: "chain",
  progress: "chain",
  threatReduction: "chain",
  locationProgressCapacity: "min",
  // Effects to resolve.
  attackFinished: "concat",
  encounterEnd: "concat",
  questBegin: "concat",
  roundEnd: "concat",
  // Triggers.
  characterDestroyed: "each",
  characterLeft: "each",
  characterReadied: "each",
  check: "each",
  combatBegin: "each",
  combatEnd: "each",
  committed: "each",
  damageDealt: "each",
  enemyAttackStarted: "each",
  enemyEntered: "each",
  engaged: "each",
  eventPlayed: "each",
  explored: "each",
  firstPlayerChanged: "each",
  locationProgressPlaced: "each",
  playerCardPlayed: "each",
  playerEliminating: "each",
  questProgressPlaced: "each",
  questSucceeded: "each",
  revealed: "each",
  shadowResolved: "each",
  successfulQuestProgress: "each",
  travelEntered: "each",
  whenRevealedCancelled: "each",
};
/** The amount's argument position for each amount hook. */
const AMOUNT: Record<string, number> = {
  damageAmount: 2,
  progress: 1,
  threatReduction: 1,
};
const COMBINE: Record<
  Exclude<Rule, "main">,
  (a: Fn, b: Fn, key: string) => Fn
> = {
  any:
    (a, b) =>
    (...x) =>
      !!a(...x) || !!b(...x),
  both:
    (a, b) =>
    (...x) => {
      const first = !!a(...x);
      return !!b(...x) || first;
    },
  first:
    (a, b) =>
    (...x) =>
      a(...x) ?? b(...x),
  sum:
    (a, b) =>
    (...x) =>
      (Number(a(...x)) || 0) + (Number(b(...x)) || 0),
  stats:
    (a, b) =>
    (...x) => {
      const total = { ...((a(...x) ?? {}) as Record<string, number>) };
      for (const [stat, n] of Object.entries(
        (b(...x) ?? {}) as Record<string, number>,
      ))
        total[stat] = (total[stat] ?? 0) + n;
      return total;
    },
  chain: (a, b, key) => {
    const at = AMOUNT[key];
    return (...x) => {
      const next = [...x];
      next[at] = a(...x);
      return b(...next);
    };
  },
  min:
    (a, b) =>
    (...x) => {
      const p = a(...x) as number | undefined;
      const q = b(...x) as number | undefined;
      return p === undefined ? q : q === undefined ? p : Math.min(p, q);
    },
  concat:
    (a, b) =>
    (...x) => [
      ...((a(...x) as unknown[] | void) ?? []),
      ...((b(...x) as unknown[] | void) ?? []),
    ],
  each:
    (a, b) =>
    (...x) => {
      a(...x);
      b(...x);
    },
};

/** The game's own hooks with the companion scenario's card hooks. */
export function composeFellowshipCompanion(
  main: Batch4ScenarioHooks,
  extra: Batch4ScenarioHooks,
): Batch4ScenarioHooks {
  const own = main as Record<string, Fn | undefined>;
  const other = extra as Record<string, Fn | undefined>;
  const hooks: Record<string, Fn> = {};
  for (const key of new Set([...Object.keys(own), ...Object.keys(other)])) {
    const rule = RULES[key];
    if (!rule)
      throw new Error(
        `A mixed advanced build cannot compose the ${key} hook: give it a rule.`,
      );
    const a = own[key];
    const b = other[key];
    if (rule === "main") {
      if (a) hooks[key] = a;
    } else if (a && b) hooks[key] = COMBINE[rule](a, b, key);
    else hooks[key] = (a ?? b)!;
  }
  return hooks as Batch4ScenarioHooks;
}
/** The hooks a mixed advanced build composes, by rule (for the tests). */
export const FELLOWSHIP_COMPANION_RULES: Readonly<Record<string, Rule>> = RULES;
