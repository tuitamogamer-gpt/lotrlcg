import assert from "node:assert/strict";
import test from "node:test";
import { tacticalAction } from "../scripts/audit-policy.mjs";
import { STARTERS } from "../src/game/cards";
import { make } from "../src/game/core";
import { applyAction, createGame, restoreSave } from "../src/game/engine";
import { activeSeat, seatView, syncSeat } from "../src/game/table";
import type { Action } from "../src/game/types";
import { WMA } from "../src/game/we-must-away";
import { base as hobbit, stage } from "./we-must-away-fixtures";

const deck = STARTERS.find((d) => d.id === "leadership")!;

function attackPosition() {
  const spirit = STARTERS.find((d) => d.id === "spirit")!;
  const tactics = STARTERS.find((d) => d.id === "tactics")!;
  const s = createGame(29, spirit.cards, spirit.heroes, spirit.id, {
    scenarioId: "mirkwood",
    seats: [spirit, tactics].map((d) => ({ heroes: d.heroes, deckId: d.id })),
  });
  s.phase = "attack";
  s.staging = [];
  s.hand = [];
  s.engaged = [make(s, "01082")];
  s.heroes.forEach((h) => (h.exhausted = true));
  syncSeat(s);
  return s;
}

test("the active player cannot declare an attack using only another player's Ranged hero", () => {
  let s = attackPosition();
  const legolas = seatView(s, 1).heroes.find((h) => h.code === "01005")!;
  const enemy = s.engaged[0];
  const before = JSON.stringify(s);
  const pass = tacticalAction(s);
  assert.equal(JSON.stringify(s), before);
  assert.deepEqual(pass, { type: "END_ATTACKS" });
  s = applyAction(s, pass);
  assert.equal(activeSeat(s), 1);
  const ranged = tacticalAction(s);
  assert.deepEqual(ranged, {
    type: "ATTACK",
    enemyId: enemy.id,
    attackerIds: [legolas.id],
  });
  assert.doesNotThrow(() => applyAction(s, ranged));
});

test("the policy includes Ranged support when the declaring player controls a legal attacker", () => {
  const s = attackPosition();
  const legolas = seatView(s, 1).heroes.find((h) => h.code === "01005")!;
  const attacker = make(s, "01013");
  attacker.owner = 1; // Its original owner differs from its current controller.
  s.allies.push(attacker);
  const attack = tacticalAction(s);
  assert.deepEqual(attack, {
    type: "ATTACK",
    enemyId: s.engaged[0].id,
    attackerIds: [attacker.id, legolas.id],
  });
  assert.doesNotThrow(() => applyAction(s, attack));
});

test("tactical attacks count once per declaring player, including early attacks", () => {
  const s = attackPosition();
  s.heroes[0].exhausted = false;
  const enemy = s.engaged[0];
  enemy.attackedBy = [1];
  enemy.attacked = true;
  const attack = tacticalAction(s);
  assert.equal(attack.type, "ATTACK");
  assert.doesNotThrow(() => applyAction(s, attack));
  enemy.attackedBy = [0];
  enemy.attacked = false;
  s.earlyAttackPlayers = [0];
  assert.deepEqual(tacticalAction(s), { type: "END_ATTACKS" });
});

test("the tactical player selects one legal attacker while Tom limits attacks on Trolls", () => {
  const s = hobbit();
  s.phase = "attack";
  stage(s, WMA.tom);
  s.engaged = [make(s, WMA.bert)];
  const action = tacticalAction(s);
  assert.equal(action.type, "ATTACK");
  assert.equal(action.attackerIds.length, 1);
  assert.doesNotThrow(() => applyAction(s, action));
});

for (const { seed, easy } of [
  { seed: 13, easy: false },
  { seed: 1, easy: true },
]) {
  test(`Mirkwood ${easy ? "easy" : "standard"} seed ${seed} wins through real actions and replays without saves`, () => {
    const start = () =>
      createGame(seed, deck.cards, deck.heroes, deck.id, {
        scenarioId: "mirkwood",
        easy,
      });
    const actions: Action[] = [];
    let state = start();
    while (state.status === "playing" && actions.length < 250) {
      const restored = restoreSave(JSON.parse(JSON.stringify(state)));
      assert.ok(restored, `restore at action ${actions.length}`);
      const original = JSON.stringify(restored);
      const action: Action = tacticalAction(restored);
      assert.equal(
        JSON.stringify(restored) === original,
        true,
        "the policy left the position intact",
      );
      if (restored.choice) {
        assert.equal(action.type, "CHOOSE");
        assert.ok(restored.choice.options.some((o) => o.id === action.id));
      }
      actions.push(action);
      state = applyAction(restored, action);
    }
    assert.equal(state.status, "won");
    assert.ok(actions.some((a) => a.type === "ATTACK"));
    assert.ok(actions.some((a) => a.type === "PLAY"));
    assert.ok(actions.some((a) => a.type === "DEFEND"));
    const trace: Action[] = JSON.parse(JSON.stringify(actions));
    const replay = trace.reduce(applyAction, start());
    assert.deepEqual(
      JSON.parse(JSON.stringify(replay)),
      JSON.parse(JSON.stringify(state)),
    );
  });
}
