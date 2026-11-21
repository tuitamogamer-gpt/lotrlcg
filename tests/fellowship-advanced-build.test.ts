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
  advancedCards,
  advancedPool,
  fellowshipCompanionOf,
  fellowshipEventOf,
  fromCompanion,
  type FellowshipEventCards,
} from "../src/game/fellowship-event-support";
import {
  WQ,
  WQ_EVENT_CARDS,
  wizardsQuestCompanionState,
  wizardsQuestPublicState,
  wqCost,
  wqHasTrait,
  wqStageInfo,
} from "../src/game/wizards-quest-support";
import {
  WR,
  WR_EVENT_CARDS,
  woodlandRealmCompanionState,
  woodlandRealmPublicState,
  wrCost,
  wrHasTrait,
} from "../src/game/woodland-realm-support";
import {
  MM,
  MM_EVENT_CARDS,
  minesMoriaCompanionState,
  mmCost,
  mmHasTrait,
} from "../src/game/mines-moria-support";
import {
  EK,
  EK_EVENT_CARDS,
  ekCost,
  ekHasTrait,
} from "../src/game/escape-khazad-support";
import { WIZARDS_QUEST_HOOKS } from "../src/game/wizards-quest";
import { WOODLAND_REALM_HOOKS } from "../src/game/woodland-realm";
import { MINES_MORIA_HOOKS } from "../src/game/mines-moria";
import { ESCAPE_KHAZAD_HOOKS } from "../src/game/escape-khazad";
import {
  FELLOWSHIP_COMPANION_RULES,
  composeFellowshipCompanion,
} from "../src/game/fellowship-companion";
import { batch4Scenario } from "../src/game/batch4-scenarios";
import { fx, make, threatOf } from "../src/game/core";
import { flush } from "../src/game/effects";
import { autoplay } from "./nightmare-fixtures";
import type { GameState, ScenarioId, Unit } from "../src/game/types";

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

test("The advanced-build rules: exactly 35 of the scenario's and the companion box's encounter cards, at least 10 enemies, 10 locations and 10 treacheries, no more than 3 copies (1 if unique) and no more than 21 total cost", () => {
  // The Wizard's Quest's 70 encounter cards and The Woodland Realm's 70.
  const pool = advancedPool(WQ_EVENT_CARDS);
  assert.equal(pool.length, 140);
  for (const [, x] of SCENARIOS) assert.equal(advancedPool(x).length, 140);
  const cfg = advancedCards(WQ_EVENT_CARDS);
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
  // The other pair's cards are not in either box.
  assert.equal(
    advancedProblem([WR_EVENT_CARDS.sets[0].cards[0]], pool, cfg, false),
    null,
  );
  assert.match(
    advancedProblem([MM_EVENT_CARDS.sets[0].cards[0]], pool, cfg, false)!,
    /scenario's encounter cards/,
  );
  // Too expensive: every card costing 1 or more cannot fit.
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
        advancedProblem(
          q.advanced!,
          advancedPool(cfg),
          advancedCards(cfg),
          true,
        ),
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
      // The scenario's own cards leave its box; the companion box's cards
      // join with their scenario's card state.
      for (const c of new Set(cfg.sets.flatMap((x) => x.cards)))
        assert.equal(
          count(q.box, c) + count(q.advanced!, c),
          count(boxed, c),
          `${card(c).name}: each copy in the box or the deck`,
        );
      const joined = q.advanced!.filter((c) => fromCompanion(cfg, c)).length;
      assert.equal(!!fellowshipCompanionOf(s), joined > 0, scenarioId);
      const t = advancedTally(q.advanced!, advancedCards(cfg));
      assert.ok(
        s.log.some(
          (l) =>
            l.text ===
            `${cfg.title}: the advanced build's encounter deck holds 35 cards with a total cost of ${t.cost}: ${t.enemy} enemies, ${t.location} locations and ${t.treachery} treacheries${joined ? ` (${joined} from ${cfg.companion!().title})` : ""}.`,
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
  // A card of the other pair's scenarios, a second unique copy, or sets as well.
  const pool = advancedPool(cfg);
  const unique = pool.find((c) => card(c).is_unique)!;
  for (const broken of [
    [...q.advanced!, MM_EVENT_CARDS.sets[0].cards[0]],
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
  const last = built.advanced!.pop()!;
  assert.equal(ok(s), false);
  built.advanced!.push(last);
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

test("Seeded games from an advanced build, mixed with the companion box's cards, keep valid saves until they end", () => {
  for (const [i, [scenarioId, cfg]] of SCENARIOS.entries()) {
    let s = toPicks(game(scenarioId, 1 + (i % 2), 61 + i));
    s = choose(
      s,
      s.choice!.options.find((o) => o.code && fromCompanion(cfg, o.code))!.id,
    );
    s = choose(s, "random");
    assert.ok(fellowshipCompanionOf(s), `${scenarioId}: the companion's cards`);
    for (let n = 0; n < 2500 && s.status === "playing"; n++) {
      s = autoplay(s, 1);
      if (n % 40 === 0) s = reload(s);
    }
    assert.notEqual(s.status, "playing", `${scenarioId} ends`);
    assert.equal(fellowshipEventOf(s)!.advanced!.length, 35);
  }
});

// ---------------------------------------------------------------------------
// The mixed advanced build: the companion box's encounter cards.

/** Settle every decision (the first option), then any confirmation step. */
function settleAll(s: GameState) {
  for (
    let n = 0;
    s.status === "playing" && (s.choice || s.flow?.pending);
    n++
  ) {
    assert.ok(n < 300, "the decisions terminate");
    s = applyAction(
      reload(s),
      s.flow?.pending
        ? { type: "CONTINUE", stepId: s.flow.pending.id }
        : { type: "CHOOSE", id: s.choice!.options[0].id },
    );
  }
  return s;
}
const run = (s: GameState, ...effects: ReturnType<typeof fx>[]) => {
  s.queue.push(...effects);
  flush(s);
  return settleAll(s);
};
/** An advanced build with this card of the companion box first, then the rest at random, played into the first round. */
function mixed(scenarioId: ScenarioId, first: string, players = 1, seed = 71) {
  let s = toPicks(game(scenarioId, players, seed));
  s = choose(s, first);
  s = choose(s, "random");
  s = settleAll(s);
  assert.equal(s.round, 1);
  assert.equal(s.choice, null);
  return s;
}
const attached = (s: GameState, code: string) =>
  (s.questAttachments?.[fellowshipEventOf(s)!.currentQuest] ?? []).filter(
    (a) => a.code === code,
  ).length;

test("The mixed advanced build composes each of the four scenarios' hooks by a rule: the game's own scenario hooks, either predicate, the game's own problem first, bonuses and stats added, amounts chained, the lower capacity, both effects and triggers", () => {
  const all = [
    WIZARDS_QUEST_HOOKS,
    WOODLAND_REALM_HOOKS,
    MINES_MORIA_HOOKS,
    ESCAPE_KHAZAD_HOOKS,
  ];
  for (const h of all)
    for (const key of Object.keys(h))
      assert.ok(FELLOWSHIP_COMPANION_RULES[key], `${key} has a rule`);
  const wq = composeFellowshipCompanion(
    WIZARDS_QUEST_HOOKS,
    WOODLAND_REALM_HOOKS,
  );
  for (const key of [
    "setup",
    "openingHandsKept",
    "advance",
    "stageInfo",
  ] as const)
    assert.equal(wq[key], WIZARDS_QUEST_HOOKS[key], key);
  // A hook of one scenario only is that scenario's.
  assert.equal(wq.cannotEngage, WIZARDS_QUEST_HOOKS.cannotEngage);
  assert.equal(wq.characterReadied, WOODLAND_REALM_HOOKS.characterReadied);
  const mm = composeFellowshipCompanion(MINES_MORIA_HOOKS, ESCAPE_KHAZAD_HOOKS);
  assert.equal(mm.stageInfo, MINES_MORIA_HOOKS.stageInfo);
  assert.equal(mm.cannotDefend, ESCAPE_KHAZAD_HOOKS.cannotDefend);
  // The rules on stand-in hooks.
  const s = {} as GameState;
  const u = {} as Unit;
  const calls: string[] = [];
  const h = composeFellowshipCompanion(
    {
      threatBonus: () => 2,
      stats: () => ({ attack: 1 }),
      damageAmount: (_s, _u, n) => n - 1,
      locationProgressCapacity: () => 3,
      roundEnd: () => [fx("a")],
      playProblem: () => null,
      travelProblem: () => "own",
      cannotReady: () => false,
      revealedSurge: () => (calls.push("own"), true),
      explored: () => void calls.push("own explored"),
    },
    {
      threatBonus: () => 3,
      stats: () => ({ attack: 2, defense: 1 }),
      damageAmount: (_s, _u, n) => n * 2,
      locationProgressCapacity: () => 1,
      roundEnd: () => [fx("b")],
      playProblem: () => "companion",
      travelProblem: () => "companion",
      cannotReady: () => true,
      revealedSurge: () => (calls.push("companion"), false),
      explored: () => void calls.push("companion explored"),
    },
  );
  assert.equal(h.threatBonus!(s, u), 5);
  assert.deepEqual(h.stats!(s, u), { attack: 3, defense: 1 });
  assert.equal(h.damageAmount!(s, u, 4, {} as never), 6);
  assert.equal(h.locationProgressCapacity!(s, u), 1);
  assert.deepEqual(
    h.roundEnd!(s).map((e) => e.kind),
    ["a", "b"],
  );
  assert.equal(h.playProblem!(s, "x"), "companion");
  assert.equal(h.travelProblem!(s, u), "own");
  assert.equal(h.cannotReady!(s, u), true);
  // Both scenarios answer a surge, and each trigger reaches both.
  assert.equal(h.revealedSurge!(s, "x"), true);
  h.explored!(s, u, false);
  assert.deepEqual(calls, [
    "own",
    "companion",
    "own explored",
    "companion explored",
  ]);
  assert.throws(
    () =>
      composeFellowshipCompanion(
        { unknownHook: () => 1 } as unknown as typeof WIZARDS_QUEST_HOOKS,
        {},
      ),
    /cannot compose the unknownHook hook/,
  );
});

test("A mixed advanced build: the companion box's cards are offered by box and join the deck with their scenario's card state, which follows the main quest; Turned Around adds 5 quest points to The Wizard's Quest's stage and The Woodland Realm's stage 2B limit stays out", () => {
  let s = toPicks(game("the-wizards-quest", 1, 71));
  const option = s.choice!.options.find((o) => o.id === WR.turned)!;
  const copies = count(advancedPool(WQ_EVENT_CARDS), WR.turned);
  assert.equal(
    option.label,
    `Add Turned Around from The Woodland Realm (treachery, cost ${wrCost(WR.turned)}; 0 of ${Math.min(3, copies)} chosen)`,
  );
  assert.match(
    s.choice!.description ?? "",
    /The encounter cards of The Woodland Realm may be included/,
  );
  // Own cards carry no box.
  const own = s.choice!.options.find(
    (o) => o.code && !fromCompanion(WQ_EVENT_CARDS, o.code),
  )!;
  assert.doesNotMatch(own.label, / from /);
  s = choose(s, WR.turned);
  assert.equal(
    s.woodlandRealm,
    undefined,
    "the card state joins when the deck is built",
  );
  s = settleAll(choose(s, "random"));
  const q = s.wizardsQuest!;
  const comp = s.woodlandRealm!;
  assert.equal(comp.companion, true);
  assert.equal(fellowshipCompanionOf(s), comp);
  assert.equal(fellowshipEventOf(s), q);
  assert.equal(comp.currentQuest, q.currentQuest);
  const joined = q.advanced!.filter((c) =>
    fromCompanion(WQ_EVENT_CARDS, c),
  ).length;
  assert.ok(joined >= 1);
  // The panels: the game's own, and the companion's card state.
  assert.equal(woodlandRealmPublicState(s), undefined);
  assert.equal(wizardsQuestPublicState(s)!.advanced!.companion, joined);
  assert.deepEqual(woodlandRealmCompanionState(s), {
    title: "The Woodland Realm",
    cards: joined,
    turned: 0,
  });
  assert.equal(wizardsQuestCompanionState(s), undefined);
  // Turned Around: 5 progress removed, attached to the main quest, +5 quest points.
  s.progress = 7;
  s.encounterDeck.unshift(WR.turned);
  s = run(s, fx("reveal"));
  assert.equal(s.progress, 2);
  assert.equal(attached(s, WR.turned), 1);
  assert.equal(wqStageInfo(s)!.quest, 15);
  assert.equal(batch4Scenario(s).stageInfo!(s)!.quest, 15);
  assert.equal(woodlandRealmCompanionState(s)!.turned, 1);
  // At stage 2B, The Woodland Realm's own stage limit never applies here.
  s.stage = 2;
  batch4Scenario(s).committed!(s);
  assert.equal(s.woodlandRealm!.cap, null);
  s.stage = 1;
  s.queue = [];
  reload(s);
});

test("A mixed advanced build: the cards' effects read either box (Under the Shadow on The Woodland Realm's quest, The Spiders' Ring with a Spider of The Wizard's Quest, Hidden Threat and Undisturbed Bones between The Mines of Moria and Escape from Khazad-dûm)", () => {
  // Every printed trait and cost reads the same from either box.
  for (const c of advancedPool(WQ_EVENT_CARDS)) {
    assert.equal(wqCost(c), wrCost(c), card(c).name);
    for (const t of ["Spider", "Orc", "Warg", "Creature"])
      assert.equal(wqHasTrait(c, t), wrHasTrait(c, t), `${card(c).name} ${t}`);
  }
  for (const c of advancedPool(MM_EVENT_CARDS)) {
    assert.equal(mmCost(c), ekCost(c), card(c).name);
    for (const t of ["Spider", "Goblin", "Troll", "Creature", "Uruk"])
      assert.equal(mmHasTrait(c, t), ekHasTrait(c, t), `${card(c).name} ${t}`);
  }
  assert.ok(wrHasTrait(WQ.spider, "Spider"));

  // Under the Shadow: attached to The Woodland Realm's main quest.
  let s = mixed("the-woodland-realm", WQ.shadow);
  assert.equal(s.wizardsQuest!.currentQuest, s.woodlandRealm!.currentQuest);
  s.encounterDeck.unshift(WQ.shadow);
  s = run(s, fx("reveal"));
  assert.equal(attached(s, WQ.shadow), 1);
  assert.equal(wizardsQuestCompanionState(s)!.underShadow, 1);
  const h = batch4Scenario(s);
  const code = s.hand[0].code;
  assert.equal(h.playProblem!(s, code), null);
  h.playerCardPlayed!(s, s.hand[0], true);
  assert.match(h.playProblem!(s, code)!, /Under the Shadow/);
  // The Spiders' Ring: +1 threat to The Wizard's Quest's Spider enemy.
  const spider = make(s, WQ.spider);
  s.staging.push(spider);
  const before = threatOf(s, spider);
  s.staging.push(make(s, WR.ring));
  assert.equal(threatOf(s, spider), before + 1);
  s.staging = s.staging.filter((u) => u.code !== WR.ring && u.id !== spider.id);
  reload(s);

  // Hidden Threat: a card of Escape from Khazad-dûm's box (cost 1 or less)
  // goes under its main quest, then is revealed after a successful quest.
  s = mixed("escape-from-khazad-dum", MM.hidden);
  const zero = EK_EVENT_CARDS.sets
    .flatMap((x) => x.cards)
    .find((c) => ekCost(c) === 0 && card(c).type_code === "enemy")!;
  s.encounterDeck = [
    MM.hidden,
    zero,
    zero,
    zero,
    zero,
    zero,
    ...s.encounterDeck,
  ];
  s = run(s, fx("reveal"));
  assert.deepEqual(s.minesMoria!.hidden, [zero]);
  assert.equal(minesMoriaCompanionState(s)!.hidden, 1);
  batch4Scenario(s).questSucceeded!(s, 1);
  s = run(s);
  assert.deepEqual(s.minesMoria!.hidden, []);
  assert.ok(s.staging.some((u) => u.code === zero));
  reload(s);

  // Undisturbed Bones: attached to The Mines of Moria's main quest, it
  // counters a cancel and is discarded.
  s = mixed("the-mines-of-moria", EK.bones);
  s.encounterDeck.unshift(EK.bones);
  s = run(s, fx("reveal"));
  assert.equal(attached(s, EK.bones), 1);
  assert.equal(batch4Scenario(s).revealCancelCountered!(s, EK.bones), true);
  assert.equal(attached(s, EK.bones), 0);
  assert.ok(
    s.log.some((l) => /Undisturbed Bones is discarded instead/.test(l.text)),
  );
  reload(s);
});

test("A mixed advanced build's saves: the companion's card state only with the companion box's cards in a built deck, following the main quest and with its own quick build empty", () => {
  let s = mixed("the-mines-of-moria", EK.bones, 2, 73);
  assert.equal(ok(s), true);
  const comp = s.escapeKhazad!;
  const main = s.minesMoria!;
  const tamper = (f: () => void, undo: () => void) => {
    f();
    assert.equal(ok(s), false);
    undo();
    assert.equal(ok(s), true);
  };
  const quest = comp.currentQuest;
  tamper(
    () => (comp.currentQuest = main.questDeck[0] ?? EK_EVENT_CARDS.request),
    () => (comp.currentQuest = quest),
  );
  tamper(
    () => comp.box.push(EK.bones),
    () => comp.box.pop(),
  );
  tamper(
    () => (comp.sets = [1]),
    () => (comp.sets = []),
  );
  tamper(
    () => delete (comp as { companion?: true }).companion,
    () => (comp.companion = true),
  );
  // Without its card state, a built deck with the companion box's cards is broken.
  tamper(
    () => delete s.escapeKhazad,
    () => (s.escapeKhazad = comp),
  );
  // A card state with no card of its box in the deck is broken: a legal deck
  // of The Mines of Moria's own cards (its first options each time).
  const advanced = main.advanced!;
  const pool = advancedPool(MM_EVENT_CARDS);
  const cards = advancedCards(MM_EVENT_CARDS);
  const deck: string[] = [];
  for (
    let next = advancedOptions(deck, pool, cards).find(
      (c) => !fromCompanion(MM_EVENT_CARDS, c),
    );
    next;
    next = advancedOptions(deck, pool, cards).find(
      (c) => !fromCompanion(MM_EVENT_CARDS, c),
    )
  )
    deck.push(next);
  assert.equal(deck.length, 35);
  tamper(
    () => (main.advanced = deck),
    () => (main.advanced = advanced),
  );
  // The companion state in a quick build is broken.
  const quick = createGame(
    5,
    STARTERS[0].cards,
    STARTERS[0].heroes,
    STARTERS[0].id,
    {
      scenarioId: "the-mines-of-moria",
    },
  );
  quick.escapeKhazad = JSON.parse(JSON.stringify(comp));
  quick.escapeKhazad!.currentQuest = quick.minesMoria!.currentQuest;
  assert.equal(ok(quick), false);
  delete quick.escapeKhazad;
  assert.equal(ok(quick), true);
  // Try again: a new advanced build, without the card state.
  const again = retryAdventure(s, 79);
  assert.equal(again.escapeKhazad, undefined);
  assert.deepEqual(fellowshipEventOf(again)!.advanced, []);
});
