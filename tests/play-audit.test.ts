import assert from "node:assert/strict";
import test from "node:test";
import { tacticalAction } from "../scripts/audit-policy.mjs";
import { STARTERS } from "../src/game/cards";
import { applyAction, createGame, restoreSave } from "../src/game/engine";
import type { Action } from "../src/game/types";

const deck = STARTERS.find((d) => d.id === "leadership")!;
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
