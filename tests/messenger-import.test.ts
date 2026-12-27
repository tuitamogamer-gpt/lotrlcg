import test from "node:test";
import assert from "node:assert/strict";
import { card } from "../src/game/cards";
import {
  DECK_CARDS,
  deckProblems,
  deckSize,
  deckStorageProblem,
  parseRingsDbDeck,
  startingHeroLimit,
} from "../src/game/decks";
import { applyAction, createGame, restoreSave } from "../src/game/engine";
import { messengerThreat, SORROW_PLAYER } from "../src/game/land-sorrow-player";
import { isHero } from "../src/game/card-types";

const king = SORROW_PLAYER.king;
const heroes = { "01001": 1, "01002": 1 };
const filler = Object.fromEntries(
  DECK_CARDS.filter((c) => c.type_code === "event" && (c.deck_limit ?? 3) >= 3)
    .slice(0, 17)
    .map((c, i) => [c.code, i === 16 ? 1 : 3]),
);

test("the same Messenger in slots and heroes becomes one ally, then a hero through normal setup", () => {
  const roster = { ...heroes, "9901014": 1 };
  const result = parseRingsDbDeck(
    { heroes: roster, slots: { ...roster, ...filler, [king]: 1 } },
    "test",
  );
  const { deck } = result;
  assert.deepEqual(result.heroesDropped, []);
  assert.deepEqual(result.unsupported, []);
  assert.equal(result.adjustments.length, 1);
  assert.deepEqual(deck.heroes, Object.keys(heroes));
  assert.equal(startingHeroLimit(deck.cards), 2);
  assert.equal(deckSize(deck.cards), 50);
  assert.equal(deck.cards["01014"], 1);
  assert.equal(deck.cards[king], 1);
  assert.equal(deckStorageProblem([deck]), null);
  assert.deepEqual(deckProblems(deck), []);
  const start = createGame(42, deck.cards, deck.heroes, "custom");
  const reload = (s: typeof start) => {
    const loaded = restoreSave(JSON.parse(JSON.stringify(s)));
    assert.ok(loaded);
    return loaded;
  };
  assert.deepEqual(
    start.choice?.options.map((o) => o.id),
    ["01014"],
  );
  const next = reload(
    applyAction(reload(start), { type: "CHOOSE", id: "01014" }),
  );
  const hero = next.heroes.find((u) => u.code === "01014");
  assert.ok(hero && isHero(hero));
  assert.equal(hero.attachments.filter((a) => a.code === king).length, 1);
  assert.equal(
    next.startingThreat,
    start.startingThreat! + messengerThreat("01014"),
  );
  assert.equal(next.deck.includes("01014"), false);
});

test("partial hero lists preserve printed heroes and reject conflicting proxy quantities", () => {
  const slots = { ...heroes, "9901014": 1, [king]: 1 };
  for (const roster of [{}, { "9901014": 1 }]) {
    const { deck } = parseRingsDbDeck({ heroes: roster, slots }, "test");
    assert.deepEqual(deck.heroes, Object.keys(heroes));
    assert.equal(deck.cards["01014"], 1);
  }
  const mismatch = parseRingsDbDeck({ heroes: { "01001": 0 }, slots }, "test");
  assert.deepEqual(mismatch.deck.heroes, Object.keys(heroes));
  assert.match(mismatch.adjustments.join(" "), /conflicting hero quantities/);
  const invalid = parseRingsDbDeck(
    { heroes: { "9901014": 1 }, slots: { ...slots, "9901014": 2 } },
    "test",
  );
  assert.equal(invalid.deck.cards["01014"], undefined);
  assert.equal(invalid.heroesDropped.length, 1);
});

test("slots-only and legacy exports keep ordinary copies and infer a missing contract", () => {
  const result = parseRingsDbDeck(
    { slots: { ...heroes, "9922140": "1", "22140": 2 } },
    "test",
  );
  assert.equal(result.deck.cards["22140"], 3);
  assert.equal(result.deck.cards[king], 1);
  assert.match(result.adjustments.join(" "), /missing Messenger/);
  const atLimit = parseRingsDbDeck(
    { slots: { ...heroes, "9901014": 1, "01014": 3 } },
    "test",
  );
  assert.equal(atLimit.deck.cards["01014"], 3);
  assert.match(atLimit.adjustments.join(" "), /maximum 3/);
});

test("each eligible printed ally, including six-digit codes, retains its own identity", () => {
  const choices = DECK_CARDS.filter(
    (c) =>
      c.type_code === "ally" &&
      c.is_unique &&
      ["leadership", "lore", "tactics", "spirit"].includes(c.sphere_code),
  );
  assert.ok(choices.some((c) => c.code === "144006"));
  for (const c of choices) {
    const result = parseRingsDbDeck(
      { heroes: { ...heroes, ["99" + c.code]: 1 }, slots: { [king]: 1 } },
      "test",
    );
    assert.deepEqual(result.deck.cards, { [c.code]: 1, [king]: 1 }, c.code);
    assert.ok(result.adjustments[0].includes(card(c.code).name));
  }
});

test("a prefixed hero, non-unique ally, neutral ally, or unknown code cannot create a Messenger", () => {
  for (const code of ["9901001", "9901013", "9901073", "9900000"]) {
    const result = parseRingsDbDeck({ slots: { [code]: 1 } }, "test");
    assert.deepEqual(result.deck.cards, {});
    assert.equal(result.unsupported[0].code, code);
  }
  for (const slots of [{ "9901014": 1, "99144006": 1 }, { "9901014": 2 }]) {
    const result = parseRingsDbDeck({ slots }, "test");
    assert.deepEqual(result.deck.cards, {});
    assert.equal(result.heroesDropped.length, Object.keys(slots).length);
  }
});
