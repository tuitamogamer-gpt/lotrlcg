import assert from "node:assert/strict";
import test from "node:test";
import { applyAction } from "../src/game/engine";
import { card } from "../src/game/cards";
import { resolveReveal } from "../src/game/board";
import { canPay, fx, make, playCost, threatOf } from "../src/game/core";
import { flush } from "../src/game/effects";
import { OTD_PLAYER as P } from "../src/game/otd-player-cards";
import { base, choose, reload } from "./against-shadow-final-fixtures";
import { templePlayerHand } from "./temple-player-fixtures";

function keyedLocation(code: string) {
  let s = base("mirkwood");
  // Keep a printed Spirit icon after travel has ended the phase.
  s.heroes[2] = make(s, "01007");
  s.heroes[2].resources = 3;
  s.startingHeroes = s.heroes.map((h) => h.code);
  const key = templePlayerHand(s, P.key);
  s = applyAction(s, { type: "PLAY", id: key.id, target: s.heroes[0].id });
  s.queue.push(fx("placeEncounter", { code, text: "revealed" }));
  flush(s);
  assert.match(s.choice?.title ?? "", /Thrór's Key/);
  s = choose(s, "use");
  s = reload(s);
  assert.equal(s.staging[0].blanked, true);
  assert.equal(s.staging[0].printedTraitsPreserved, true);
  if (code === "02015") return s;
  s.phase = "travel";
  s = applyAction(s, { type: "TRAVEL", id: s.staging[0].id });
  assert.equal(s.activeLocation?.blanked, true);
  return reload(s);
}

test("Thrór's Key disables The Old Ford's ally count without removing allies", () => {
  const s = keyedLocation("02015");
  s.allies.push(make(s, "01013"), make(s, "01014"));
  assert.equal(threatOf(s, s.staging[0]), 0);
  assert.equal(s.allies.length, 2);
});

for (const [bank, item] of [
  ["02018", "01013"],
  ["02019", "01048"],
  ["02019", "01069"],
]) {
  test(`Thrór's Key removes the surcharge of ${card(bank).name} for ${card(item).name}`, () => {
    const s = keyedLocation(bank);
    assert.equal(playCost(s, card(item)), Number(card(item).cost));
  });
}

test("Thrór's Key prevents River Ninglor from undoing quest and location progress", () => {
  let s = keyedLocation("02017");
  s.phase = "refresh";
  s.activeLocation!.progress = 1;
  s.progress = 2;
  s = applyAction(s, { type: "NEXT" });
  assert.equal(s.progress, 2);
  assert.equal(s.activeLocation?.progress, 1);
});

test("A blank copy of The Eaves of Mirkwood permits Hasty Stroke and preserves quest progress", () => {
  let s = keyedLocation("02016");
  s.phase = "defense";
  s.progress = 3;
  const enemy = make(s, "02020");
  enemy.shadows = ["02017"];
  s.engaged.push(enemy);
  templePlayerHand(s, "01048");
  assert.equal(canPay(s, card("01048")), true);
  s = applyAction(s, {
    type: "DEFEND",
    enemyId: enemy.id,
    defenderId: s.heroes[0].id,
  });
  s = choose(reload(s), "cancel");
  assert.equal(s.progress, 3);
  assert.ok(s.discard.includes("01048"));
});

test("A second active, unblanked copy of The Eaves still prohibits cancellation", () => {
  const s = keyedLocation("02016");
  s.phase = "staging";
  s.progress = 3;
  s.extraActiveLocations = [make(s, "02016")];
  templePlayerHand(s, "01050");
  assert.equal(canPay(s, card("01050")), true);
  resolveReveal(s, "01086");
  flush(s);
  assert.equal(s.choice, null);
  assert.equal(s.progress, 0);
});

test("A blank copy of The Eaves permits A Test of Will against a When Revealed effect", () => {
  let s = keyedLocation("02016");
  s.phase = "staging";
  s.progress = 3;
  templePlayerHand(s, "01050");
  assert.equal(canPay(s, card("01050")), true);
  resolveReveal(s, "01086");
  flush(s);
  s = choose(reload(s), "cancel");
  assert.equal(s.progress, 3);
  assert.ok(s.discard.includes("01050"));
});
