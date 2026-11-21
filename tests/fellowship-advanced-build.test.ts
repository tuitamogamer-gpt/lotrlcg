import test from "node:test";
import assert from "node:assert/strict";
import {
  applyAction,
  createGame,
  restoreSave,
  validateSave,
} from "../src/game/engine";
import { STARTERS, card } from "../src/game/cards";
import { syncSeat } from "../src/game/table";
import { retryAdventure } from "../src/game/campaign";
import {
  ADVANCED_SIZE,
  advancedFeasible,
  advancedOptions,
  advancedProblem,
  advancedTally,
} from "../src/game/fellowship-advanced";
import {
  advancedPool,
  fellowshipEventOf,
  type FellowshipEventCards,
} from "../src/game/fellowship-event-support";
import { WQ_EVENT_CARDS } from "../src/game/wizards-quest-support";
import { WR_EVENT_CARDS } from "../src/game/woodland-realm-support";
import { MM_EVENT_CARDS } from "../src/game/mines-moria-support";
import { EK_EVENT_CARDS } from "../src/game/escape-khazad-support";
import { autoplay } from "./nightmare-fixtures";
import type { GameState, ScenarioId } from "../src/game/types";

const SCENARIOS: [ScenarioId, FellowshipEventCards][] = [
  ["the-wizards-quest", WQ_EVENT_CARDS],
  ["the-woodland-realm", WR_EVENT_CARDS],
  ["the-mines-of-moria", MM_EVENT_CARDS],
  ["escape-from-khazad-dum", EK_EVENT_CARDS],
];
const count = (list: readonly string[], c: string) =>
  list.filter((x) => x === c).length;
function reload(s: GameState): GameState {
  syncSeat(s);
  const raw = JSON.parse(JSON.stringify(s));
  assert.ok(validateSave(raw), "the advanced build's save validates");
  return restoreSave(raw)!;
}
const ok = (s: GameState) => validateSave(JSON.parse(JSON.stringify(s)));
function game(scenarioId: ScenarioId, players = 1, seed = 31) {
  const d = STARTERS[0];
  return createGame(seed, d.cards, d.heroes, d.id, {
    scenarioId,
    advancedBuild: true,
    ...(players > 1
      ? {
          seats: STARTERS.slice(0, players).map((x) => ({
            deckId: x.id,
            heroes: [...x.heroes],
          })),
        }
      : {}),
  });
}
/** Keep the opening hands and take the first stage 2 and stage 3 cards. */
function toPicks(s: GameState) {
  for (let n = 0; s.status === "playing" && n < 50; n++) {
    if (/Advanced build/.test(s.choice?.title ?? "")) return s;
    s = applyAction(
      reload(s),
      s.choice
        ? { type: "CHOOSE", id: s.choice.options[0].id }
        : { type: "KEEP" },
    );
  }
  assert.fail("the advanced build's first choice");
}
/** The n-th card the dialog offers (after taking back and the random rest). */
const cardOption = (s: GameState, n = 0) =>
  s.choice!.options.filter((o) => o.code)[n];
const choose = (s: GameState, id: string) => {
  assert.ok(
    s.choice?.options.some((o) => o.id === id),
    `${id} in ${s.choice?.title}`,
  );
  return applyAction(reload(s), { type: "CHOOSE", id });
};

test("The advanced-build rules: exactly 35 of the scenario's encounter cards, at least 10 enemies, 10 locations and 10 treacheries, no more than 3 copies (1 if unique) and no more than 21 total cost", () => {
  const cfg = WQ_EVENT_CARDS;
  const pool = advancedPool(cfg);
  assert.equal(pool.length, 70);
  const cost = cfg.cost;
  // The first option each time completes a legal deck.
  const deck: string[] = [];
  for (let o = advancedOptions(deck, pool, cfg); o.length;)
    (deck.push(o[0]), (o = advancedOptions(deck, pool, cfg)));
  assert.equal(deck.length, ADVANCED_SIZE);
  assert.equal(advancedProblem(deck, pool, cfg, true), null);
  const t = advancedTally(deck, cfg);
  assert.ok(t.enemy >= 10 && t.location >= 10 && t.treachery >= 10);
  assert.ok(t.cost <= 21);
  // Broken decks.
  assert.match(
    advancedProblem(deck.slice(0, 34), pool, cfg, true)!,
    /exactly 35/,
  );
  const unique = pool.find((c) => card(c).is_unique)!;
  const twice = [...deck.filter((c) => c !== unique).slice(0, 33)];
  twice.push(unique, unique);
  assert.match(
    advancedProblem(twice, pool, cfg, true)!,
    /1 of each unique card/,
  );
  const triple = pool.find(
    (c) => count(pool, c) === 3 && card(c).type_code === "location",
  )!;
  assert.match(
    advancedProblem([triple, triple, triple, triple], pool, cfg, false)!,
    /No more than 3 copies/,
  );
  assert.match(
    advancedProblem([WR_EVENT_CARDS.sets[0].cards[0]], pool, cfg, false)!,
    /scenario's encounter cards/,
  );
  // Too expensive: every card costing 1 or more (42 total cost) cannot fit.
  const dear = pool.filter((c) => cost(c) > 0);
  assert.ok(advancedTally(dear, cfg).cost > 21);
  assert.equal(advancedFeasible(dear.slice(0, 22), pool, cfg), false);
  // Once the budget is spent, only 0 cost cards are offered.
  const spent: string[] = [];
  for (const c of [...new Set(dear)].sort((a, b) => cost(b) - cost(a)))
    for (let i = 0; i < count(pool, c); i++)
      if (advancedFeasible([...spent, c], pool, cfg)) spent.push(c);
  assert.equal(advancedTally(spent, cfg).cost, 21);
  assert.ok(
    advancedOptions(spent, pool, cfg).every((c) => cost(c) === 0),
    "only 0 cost cards keep the deck legal",
  );
  // After 15 enemies, the other 20 cards are 10 locations and 10 treacheries.
  const enemies = pool
    .filter((c) => card(c).type_code === "enemy")
    .sort((a, b) => cost(a) - cost(b))
    .slice(0, 15);
  assert.equal(enemies.length, 15);
  assert.ok(advancedFeasible(enemies, pool, cfg));
  assert.ok(
    advancedOptions(enemies, pool, cfg).every(
      (c) => card(c).type_code !== "enemy",
    ),
  );
});

test("Each scenario's advanced build: the stage cards, then 35 encounter cards chosen one by one (taken back or the rest at random); the deck holds them and the box the others", () => {
  for (const [scenarioId, cfg] of SCENARIOS) {
    for (const players of [1, 2]) {
      let s = game(scenarioId, players);
      const q0 = fellowshipEventOf(s)!;
      assert.deepEqual(q0.advanced, [], scenarioId);
      assert.ok(
        s.log.some((l) =>
          /The advanced build: instead of 7 encounter sets/.test(l.text),
        ),
      );
      const boxed = [...q0.box];
      s = toPicks(s);
      assert.match(
        s.choice!.title,
        new RegExp(
          `^${cfg.title.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")} · Advanced build: choose encounter card 1 of 35`,
        ),
      );
      assert.equal(s.choice!.options[0].id, "random");
      assert.ok(!s.choice!.options.some((o) => o.id === "undo"));
      const first = cardOption(s);
      assert.match(
        first.label,
        /^Add .+ \((enemy|location|treachery), cost \d; 0 of \d chosen\)$/,
      );
      s = choose(s, first.id);
      assert.deepEqual(fellowshipEventOf(s)!.advanced, [first.id]);
      assert.match(s.choice!.title, /choose encounter card 2 of 35/);
      assert.deepEqual(
        s.choice!.options.slice(0, 2).map((o) => o.id),
        ["undo", "random"],
      );
      assert.match(
        s.choice!.options.find((o) => o.id === "undo")!.label,
        new RegExp(`^Take back ${card(first.id).name}`),
      );
      s = choose(s, "undo");
      assert.deepEqual(fellowshipEventOf(s)!.advanced, []);
      s = choose(s, cardOption(s, 1).id);
      s = choose(s, cardOption(s).id);
      assert.equal(fellowshipEventOf(s)!.advanced!.length, 2);
      s = choose(s, "random");
      // The deck is built; 1A's setup then searches it.
      const q = fellowshipEventOf(s)!;
      assert.equal(q.building, null);
      assert.equal(q.advanced!.length, ADVANCED_SIZE);
      assert.equal(q.sets.length, 0);
      assert.equal(
        advancedProblem(q.advanced!, advancedPool(cfg), cfg, true),
        null,
      );
      const inPlay = [
        ...s.staging,
        ...(s.activeLocation ? [s.activeLocation] : []),
      ]
        .map((u) => u.code)
        .filter((c) => c !== cfg.special);
      assert.deepEqual(
        [...s.encounterDeck, ...inPlay].sort(),
        [...q.advanced!].sort(),
        "the deck holds the chosen cards",
      );
      for (const c of new Set(advancedPool(cfg)))
        assert.equal(
          count(q.box, c) + count(q.advanced!, c),
          count(boxed, c),
          `${card(c).name}: each copy in the box or the deck`,
        );
      const t = advancedTally(q.advanced!, cfg);
      assert.ok(
        s.log.some(
          (l) =>
            l.text ===
            `${cfg.title}: the advanced build's encounter deck holds 35 cards with a total cost of ${t.cost}: ${t.enemy} enemies, ${t.location} locations and ${t.treachery} treacheries.`,
        ),
      );
    }
  }
});

test("Saves, the panel and Try again keep the advanced build; malformed builds and other scenarios are refused", () => {
  const [scenarioId, cfg] = SCENARIOS[0];
  let s = toPicks(game(scenarioId, 2, 41));
  s = choose(s, cardOption(s).id);
  const q = fellowshipEventOf(s)!;
  assert.equal(ok(s), true);
  // A card of another scenario, a second unique copy, or sets as well.
  const pool = advancedPool(cfg);
  const unique = pool.find((c) => card(c).is_unique)!;
  for (const broken of [
    [...q.advanced!, WR_EVENT_CARDS.sets[0].cards[0]],
    [unique, unique],
  ]) {
    const saved = q.advanced!;
    q.advanced = broken;
    assert.equal(ok(s), false, JSON.stringify(broken));
    q.advanced = saved;
  }
  q.sets = [15];
  assert.equal(ok(s), false);
  q.sets = [];
  assert.equal(ok(s), true);
  // The panel's counts while building.
  s = choose(s, "random");
  const built = fellowshipEventOf(s)!;
  // A complete deck must hold 35 cards.
  built.advanced!.pop();
  assert.equal(ok(s), false);
  built.advanced!.push(
    advancedOptions(built.advanced!, pool, cfg)[0] ?? pool[0],
  );
  assert.equal(ok(s), true);
  // The flag waits only for a pending setup.
  (s as GameState).fellowshipAdvanced = true;
  assert.equal(ok(s), false);
  delete (s as GameState).fellowshipAdvanced;
  // Try again: a new advanced build.
  const again = retryAdventure(s, 43);
  assert.deepEqual(fellowshipEventOf(again)!.advanced, []);
  // Only the Fellowship event scenarios offer it.
  const d = STARTERS[0];
  assert.throws(
    () =>
      createGame(1, d.cards, d.heroes, d.id, {
        scenarioId: "mirkwood",
        advancedBuild: true,
      }),
    /advanced build is for The Wizard's Quest/,
  );
  // Without the option, the quick build is unchanged.
  const quick = createGame(1, d.cards, d.heroes, d.id, {
    scenarioId: "the-woodland-realm",
  });
  assert.equal(fellowshipEventOf(quick)!.advanced, undefined);
});

test("Seeded games from an advanced build keep valid saves until they end", () => {
  for (const [i, [scenarioId]] of SCENARIOS.entries()) {
    let s = toPicks(game(scenarioId, 1 + (i % 2), 61 + i));
    s = choose(s, "random");
    for (let n = 0; n < 2500 && s.status === "playing"; n++) {
      s = autoplay(s, 1);
      if (n % 40 === 0) s = reload(s);
    }
    assert.notEqual(s.status, "playing", `${scenarioId} ends`);
    assert.equal(fellowshipEventOf(s)!.advanced!.length, 35);
  }
});
