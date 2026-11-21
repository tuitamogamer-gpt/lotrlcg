import assert from "node:assert/strict";
import {
  applyAction,
  createGame,
  restoreSave,
  validateSave,
} from "../src/game/engine";
import { STARTERS } from "../src/game/cards";
import { forOwner, playerOrder, selectSeat, syncSeat } from "../src/game/table";
import {
  ADG,
  ADG_STAGE,
  ADG_STAGE3,
} from "../src/game/attack-dol-guldur-support";
import { make } from "../src/game/core";
import { epicTeams } from "../src/game/epic";
import { autoplay } from "./nightmare-fixtures";
import type { GameState, ScenarioId, Unit } from "../src/game/types";

export function reload(s: GameState): GameState {
  syncSeat(s);
  const raw = JSON.parse(JSON.stringify(s));
  assert.ok(validateSave(raw), "Attack on Dol Guldur save validates");
  const restored = restoreSave(raw);
  assert.ok(restored);
  return restored;
}
export function choose(s: GameState, id: string) {
  assert.ok(
    s.choice?.options.some((o) => o.id === id),
    JSON.stringify(s.choice),
  );
  return applyAction(reload(s), { type: "CHOOSE", id });
}
export function settle(s: GameState, preferred?: string) {
  for (
    let n = 0;
    s.status === "playing" && (s.choice || s.flow?.pending);
    n++
  ) {
    assert.ok(n < 500, "Attack on Dol Guldur decisions terminate");
    s = applyAction(
      reload(s),
      s.flow?.pending
        ? { type: "CONTINUE", stepId: s.flow.pending.id }
        : {
            type: "CHOOSE",
            id:
              s.choice!.options.find((o) => o.id === preferred)?.id ??
              s.choice!.options.find((o) =>
                ["skip", "resolve", "undefended", "keep"].includes(o.id),
              )?.id ??
              s.choice!.options[0].id,
          },
    );
  }
  return s;
}
export function start(
  players = 1,
  easy = false,
  seed = 919,
  guided = false,
  hotseat = players > 1,
) {
  const d = STARTERS[0];
  let s = createGame(seed, d.cards, d.heroes, d.id, {
    scenarioId: "attack-on-dol-guldur" as ScenarioId,
    easy,
    guided,
    ...(hotseat
      ? {
          seats: STARTERS.slice(0, players).map((d) => ({
            deckId: d.id,
            heroes: [...d.heroes],
          })),
        }
      : {}),
  });
  for (
    let n = 0;
    s.status === "playing" &&
    (s.phase === "setup" || s.choice || s.flow?.pending);
    n++
  ) {
    assert.ok(n < 500, "Attack on Dol Guldur setup terminates");
    s = applyAction(
      reload(s),
      s.flow?.pending
        ? { type: "CONTINUE", stepId: s.flow.pending.id }
        : s.choice
          ? {
              type: "CHOOSE",
              id: (
                s.choice.options.find((o) => o.id === "skip") ??
                s.choice.options[0]
              ).id,
            }
          : { type: "KEEP" },
    );
  }
  return s;
}
/**
 * A settled planning-phase table at stage 1B (Assault on the Golden Wood, no
 * resources or progress) with Dol Guldur (city strength 5 + 5 per player) and
 * Power of Lórien (no progress) as the only cards in the staging area, no
 * active location, an empty victory display and an encounter deck of Dol
 * Guldur Marauders. Both setup cards, Host of Lórien and the 4 Lieutenants
 * are set aside. Each player has threat 20 and heroes with 10 resources, and
 * no allies, cards in hand or discard pile.
 */
export function base(players = 1) {
  const s = start(players);
  Object.assign(s, {
    phase: "planning",
    queue: [],
    choice: null,
    activeLocation: null,
    extraActiveLocations: [],
    combat: null,
    suspendedCombats: [],
    progress: 0,
    stage: 1,
    stageRevealing: false,
    encounterDeck: Array(20).fill(ADG.marauder),
    encounterDiscard: [],
    victory: 0,
    victoryCards: [],
  });
  s.staging = [make(s, ADG.city), make(s, ADG.power)];
  Object.assign(s.attackDolGuldur!, {
    currentQuest: ADG.golden,
    advancing: false,
    setAside: [
      ADG.mode,
      ADG.epic,
      ADG.host,
      ADG.bane,
      ADG.sorcerer,
      ADG.morlug,
      ADG.dweller,
    ],
    removed: [],
    cityStrength: 5 + 5 * players,
    questResources: 0,
    lorien: null,
    siege: { round: 0, value: 0 },
    fastness: null,
    questProgress: null,
    resolving: [],
    threatReduced: [],
    healed: [],
    despair: null,
    unready: [],
    rage: null,
    rageShadow: [],
    fastnessShadow: [],
    shadowRoad: [],
  });
  if (s.flow) s.flow.pending = null;
  for (const p of playerOrder(s))
    forOwner(s, p, () => {
      s.threat = 20;
      s.allies = [];
      s.engaged = [];
      s.hand = [];
      s.discard = [];
      s.committedIds = [];
      s.used = [];
      for (const h of s.heroes)
        Object.assign(h, {
          resources: 10,
          damage: 0,
          exhausted: false,
          committed: false,
          attachments: [],
        });
    });
  selectSeat(s, playerOrder(s)[0]);
  syncSeat(s);
  return s;
}
/** Move the table to a quest card (its stage number follows). */
export function atQuest(s: GameState, code: string) {
  s.attackDolGuldur!.currentQuest = code;
  s.stage = ADG_STAGE[code];
  return s;
}
/** Put a fresh copy of an encounter card into the staging area. */
export function stage(s: GameState, code: string) {
  const u = make(s, code);
  s.staging.push(u);
  return u;
}
/** Put a fresh enemy into play engaged with a player. */
export function engaged(s: GameState, code: string, p = 0) {
  let u!: Unit;
  forOwner(s, p, () => {
    u = make(s, code);
    s.engaged.push(u);
  });
  return u;
}
/** Give a player the listed cards in hand (physical copies). */
export function hand(s: GameState, codes: string[], p = 0): Unit[] {
  const out: Unit[] = [];
  forOwner(s, p, () => {
    for (const code of codes) {
      const u = make(s, code);
      u.owner = p;
      s.hand.push(u);
      out.push(u);
    }
  });
  return out;
}
/** Give a player the listed allies in play. */
export function allies(s: GameState, codes: string[], p = 0): Unit[] {
  const out: Unit[] = [];
  forOwner(s, p, () => {
    for (const code of codes) {
      const u = make(s, code);
      u.owner = p;
      s.allies.push(u);
      out.push(u);
    }
  });
  return out;
}
/** Replace a player's deck with the listed cards, top first. */
export function deck(s: GameState, codes: string[], p = 0) {
  forOwner(s, p, () => {
    s.deck = [...codes];
  });
}
/** Make a location the active location. */
export function activate(s: GameState, code: string) {
  const u = make(s, code);
  s.activeLocation = u;
  return u;
}

// ---------------------------------------------------------------------------
// Epic multiplayer mode.

/** The teams' seats: the starter decks in turn. */
export const epicSeats = (sizes: number[]) => {
  let offset = 0;
  return sizes.map((n) =>
    Array.from({ length: n }, () => {
      const d = STARTERS[offset++ % STARTERS.length];
      return { deckId: d.id, heroes: [...d.heroes] };
    }),
  );
};
/** A new epic game: three teams of the given sizes. */
export function epicGame(sizes = [1, 1, 1], seed = 41) {
  const d = STARTERS[0];
  return createGame(seed, d.cards, d.heroes, d.id, {
    scenarioId: "attack-on-dol-guldur" as ScenarioId,
    epic: epicSeats(sizes),
  });
}
/** Autoplay until a condition holds. */
export function epicDrive(
  s: GameState,
  until: (s: GameState) => boolean,
  limit = 4000,
) {
  for (let i = 0; s.status === "playing" && !until(s); i++) {
    assert.ok(i < limit, "the epic game reaches the expected point");
    s = autoplay(s, 1);
  }
  return s;
}
/** The first team's settled planning phase of a round. */
export const epicPlanning = (round: number) => (s: GameState) =>
  s.round === round &&
  s.epicTeam === 0 &&
  s.phase === "planning" &&
  !s.choice &&
  !s.flow?.pending;
/**
 * Every team in its planning phase of the same round with nothing queued and
 * no team waiting.
 */
export function quietEpic(s: GameState, round = s.round) {
  for (const t of epicTeams(s))
    Object.assign(t, {
      round,
      phase: "planning",
      queue: [],
      choice: null,
      combat: null,
      suspendedCombats: [],
      stageRevealing: false,
    });
  s.epic!.held = [];
  s.epic!.pass = [];
  return s;
}
/**
 * A quiet epic table at the planning phase of round 4: every team at its
 * stage 3 (by default the first team at 3A, the second at 3C, the third at
 * 3E) with that stage's Lieutenant in its staging area, no progress, no siege
 * value, an encounter deck of Dol Guldur Marauders, an empty victory display
 * and discard pile, Power of Lórien discarded and Host of Lórien set aside.
 * Each player has threat 20, heroes with 10 resources and no allies, engaged
 * enemies or cards in hand.
 */
export function epicStage3(
  sizes = [1, 1, 1],
  quests: string[] = [ADG.siege, ADG.tower, ADG.trees],
  seed = 41,
) {
  const s = quietEpic(epicDrive(epicGame(sizes, seed), epicPlanning(1)), 4);
  for (const [i, t] of epicTeams(s).entries()) {
    Object.assign(t, {
      stage: 3,
      progress: 0,
      activeLocation: null,
      extraActiveLocations: [],
      encounterDeck: Array(20).fill(ADG.marauder),
      encounterDiscard: [ADG.power],
      victory: 0,
      victoryCards: [],
    });
    const q = t.attackDolGuldur!;
    const lieutenant = ADG_STAGE3[quests[i]].lieutenant;
    Object.assign(q, {
      currentQuest: quests[i],
      advancing: false,
      setAside: [
        ADG.mode,
        ADG.epic,
        ADG.host,
        ADG.bane,
        ADG.sorcerer,
        ADG.morlug,
        ADG.dweller,
      ].filter((c) => c !== lieutenant),
      lorien: null,
      siege: { round: 4, value: 0 },
      questProgress: null,
    });
    t.staging = [...(i === 2 ? [make(t, ADG.city)] : []), make(t, lieutenant)];
    for (const p of playerOrder(t))
      forOwner(t, p, () => {
        t.threat = 20;
        t.allies = [];
        t.engaged = [];
        t.hand = [];
        t.discard = [];
        for (const h of t.heroes)
          Object.assign(h, {
            resources: 10,
            damage: 0,
            exhausted: false,
            attachments: [],
          });
      });
  }
  return reload(s);
}
