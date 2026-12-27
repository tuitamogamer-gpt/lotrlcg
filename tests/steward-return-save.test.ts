import assert from "node:assert/strict";
import test from "node:test";
import { STARTERS } from "../src/game/cards";
import {
  applyAction,
  createGame,
  restoreSave,
  validateSave,
} from "../src/game/engine";
import { progressLocation } from "../src/game/board";
import { fx, make } from "../src/game/core";
import { flush } from "../src/game/effects";
import { NIGHTMARE_AS as N } from "../src/game/nightmare";
import { STEWARD_FEAR as S } from "../src/game/steward-fear-support";
import { activeSeat, allEngaged, forOwner, seatView } from "../src/game/table";
import { opening } from "./nightmare-fixtures";
import { choose, reload } from "./against-shadow-final-fixtures";

// N03.4, seed 29, Spirit + Tactics. Only the order of the Underworld and
// shadow draws matters for this interruption of The Fourth Star's exploration.
function table() {
  const seats = ["spirit", "tactics"].map((id) => ({
    deckId: id,
    heroes: STARTERS.find((d) => d.id === id)!.heroes,
  }));
  const deck = STARTERS.find((d) => d.id === "spirit")!;
  const s = opening(
    createGame(29, deck.cards, deck.heroes, deck.id, {
      scenarioId: "the-stewards-fear",
      nightmare: true,
      seats,
    }),
  );
  s.phase = "staging";
  s.staging = [];
  s.stewardFear!.underworldDeck = [];
  s.stewardFear!.underneath = {};
  for (const p of [0, 1]) {
    forOwner(s, p, () => {
      s.hand = [];
      s.engaged = [];
      s.threat = 25;
    });
  }
  return s;
}

for (const [shadow, name] of [
  [N.conspirator, "Faithless Conspirator"],
  [N.accusations, "False Accusations"],
]) {
  test(`Murderous Turncoat attacking from staging with ${name} leaves one physical enemy and resumable draw choices`, () => {
    let s = table();
    const star = s.activeLocation!;
    assert.equal(star.code, S.fourthStar);
    s.stewardFear!.underneath[star.id] = [N.turncoat];
    s.encounterDeck = [shadow];
    progressLocation(s, star, 10);
    flush(s);
    assert.match(s.choice?.title ?? "", /Murderous Turncoat.*Immediate attack/);
    const id = s.combat!.enemyId;
    assert.ok(s.staging.some((u) => u.id === id));
    s = choose(reload(s), "undefended");
    assert.match(s.choice?.title ?? "", /Assign 5 damage/);
    s = choose(reload(s), s.heroes[2].id);
    assert.deepEqual(
      s.staging.map((u) => u.id),
      [id],
    );
    assert.equal(allEngaged(s).length, 0);
    assert.equal(s.nightmare?.returns, undefined);
    assert.equal(s.encounterDiscard.filter((c) => c === shadow).length, 1);
    assert.equal(s.stewardFear!.questResources, 1);
    const invalid = structuredClone(s);
    invalid.staging.push(structuredClone(invalid.staging[0]));
    assert.equal(validateSave(invalid), false);
    assert.equal(restoreSave(invalid), null);
    for (const p of [0, 1]) {
      assert.match(s.choice?.title ?? "", /The Fourth Star/);
      assert.equal(activeSeat(s), p);
      s = choose(reload(s), "draw");
      assert.equal(seatView(s, p).hand.length, 1);
    }
    assert.equal(s.choice, null);
    reload(s);
  });
}

test("Returning the same enemy twice moves only the engaged copy and keeps a second copy already in staging", () => {
  const s = table();
  const staged = make(s, N.turncoat);
  const engaged = make(s, N.turncoat);
  s.staging.push(staged);
  forOwner(s, 1, () => s.engaged.push(engaged));
  s.queue.push(
    fx("stewardReturnEnemy", { target: engaged.id }),
    fx("stewardReturnEnemy", { target: engaged.id }),
  );
  flush(s);
  assert.deepEqual(
    s.staging.map((u) => u.id),
    [staged.id, engaged.id],
  );
  assert.equal(allEngaged(s).length, 0);
  reload(s);
});

test("An already returned Daughter of Berúthiel cannot ask the player to pay for preventing the same return", () => {
  let s = table();
  const daughter = make(s, S.daughter);
  s.engaged.push(daughter);
  daughter.shadows = [N.conspirator];
  s.phase = "defense";
  s.heroes[0].tempDefense = 10;
  s = applyAction(s, {
    type: "DEFEND",
    enemyId: daughter.id,
    defenderId: s.heroes[0].id,
  });
  assert.equal(s.choice, null);
  assert.equal(s.threat, 25);
  assert.deepEqual(
    s.staging.map((u) => u.id),
    [daughter.id],
  );
  reload(s);
});
