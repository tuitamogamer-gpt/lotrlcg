import test from "node:test";
import assert from "node:assert/strict";
import { make } from "../src/game/core";
import { applyAction } from "../src/game/engine";
import type { Action, GameState } from "../src/game/types";
import { voiceEvent, type VoiceEvent } from "../src/ui/voice-events";
import { base } from "./against-shadow-final-fixtures";

function step(before: GameState, action: Action, event?: VoiceEvent) {
  const after = applyAction(before, action);
  assert.equal(voiceEvent(before, after, action), event);
  // Re-reading a save or handing the same result to another view is silent.
  assert.equal(voiceEvent(after, structuredClone(after), action), undefined);
  return after;
}

function reviewed(before: GameState, action: Action) {
  const events: VoiceEvent[] = [];
  let state: GameState = {
    ...before,
    flow: { mode: "all", pending: null, nextId: 1, history: [] },
  };
  for (let i = 0; i < 50; i++) {
    const after = applyAction(state, action);
    const event = voiceEvent(state, after, action);
    if (event) events.push(event);
    state = after;
    if (!state.flow?.pending) return events;
    action = { type: "CONTINUE", stepId: state.flow.pending.id };
  }
  assert.fail("Reviews did not settle");
}

test("only a card that actually enters play produces an ally or gear line", () => {
  const s = base("mirkwood");
  const guard = make(s, "01013"),
    steward = make(s, "01026");
  s.hand = [guard, steward];
  const invalid = { type: "PLAY", id: steward.id } as const;
  assert.throws(() => applyAction(s, invalid));
  assert.equal(voiceEvent(s, s, invalid), undefined);
  const after = step(s, { type: "PLAY", id: guard.id }, "ally");
  const play = { ...invalid, target: s.heroes[0].id };
  const equipped = step(after, play, "gear");
  const hidden = structuredClone(equipped);
  hidden.heroes[0].attachments[0].facedown = true;
  assert.equal(voiceEvent(after, hidden, play), undefined);
});

test("a deck play is recognized from the board without inspecting hidden cards", () => {
  const s = base("mirkwood");
  const gandalf = make(s, "142002");
  gandalf.resources = 2;
  s.heroes[0] = gandalf;
  s.deck = ["01057", "01028"];
  const play: Action = {
    type: "PLAY_DECK",
    target: s.heroes[1].id,
    payment: { [gandalf.id]: 2 },
  };
  const after = applyAction(s, play);
  for (const state of [s, after]) {
    for (const zone of ["deck", "hand", "encounterDeck", "queue"]) {
      Object.defineProperty(state, zone, {
        get: () => assert.fail(`Voice detection read ${zone}`),
      });
    }
  }
  assert.equal(voiceEvent(s, after, play), "gear");
});

test("quest lines distinguish real progress, a tie and a failed quest", () => {
  const s = base("mirkwood");
  s.phase = "staging";
  step(s, { type: "NEXT" });
  s.staging = [make(s, "01096")];
  step(s, { type: "NEXT" }, "setback");
  s.staging = [];
  s.heroes[0].committed = true;
  step(s, { type: "NEXT" }, "advance");
  assert.deepEqual(reviewed(s, { type: "NEXT" }), ["advance"]);
});

test("progress absorbed by a location counts, predicted progress alone does not", () => {
  const s = base("mirkwood");
  s.phase = "staging";
  s.heroes[0].committed = true;
  s.activeLocation = make(s, "01077");
  const next = { type: "NEXT" } as const;
  const after = step(s, next, "advance");
  assert.equal(after.progress, 0);
  const forecast = structuredClone(s);
  forecast.lastQuest = after.lastQuest;
  assert.equal(voiceEvent(s, forecast, next), undefined);
});

test("travel waits for its cost and optional and automatic engagements are audible", () => {
  const s = base("mirkwood");
  s.phase = "travel";
  const web = make(s, "01077");
  s.staging = [web];
  const pending = step(s, { type: "TRAVEL", id: web.id });
  const arrived = step(
    pending,
    { type: "CHOOSE", id: pending.choice!.options[0].id },
    "travel",
  );
  assert.equal(arrived.activeLocation?.id, web.id);
  arrived.phase = "encounter";
  arrived.threat = 35;
  const enemy = make(arrived, "01096");
  arrived.staging = [enemy];
  step(arrived, { type: "ENGAGE", id: enemy.id }, "engage");
  step(arrived, { type: "NEXT" }, "engage");
});

test("defense waits for the shadow and actual damage, even across reviews", () => {
  const s = base("mirkwood");
  s.phase = "defense";
  const enemy = make(s, "01096");
  s.engaged = [enemy];
  const defend = {
    type: "DEFEND",
    enemyId: enemy.id,
    defenderId: s.heroes[0].id,
  } as const;
  step(s, defend, "block");
  const pending = step(s, { ...defend, defenderId: null });
  step(pending, { type: "CHOOSE", id: s.heroes[0].id }, "wound");
  enemy.shadows = ["01099"];
  assert.deepEqual(reviewed(s, defend), ["block"]);
  enemy.shadows = ["01089"];
  s.flow = { mode: "all", pending: null, nextId: 1, history: [] };
  const declared = step(s, defend);
  assert.ok(declared.flow?.pending);
  assert.deepEqual(reviewed(s, defend), ["wound"]);
});

test("an enemy must be destroyed, not merely leave combat", () => {
  const s = base("mirkwood");
  s.phase = "attack";
  const enemy = make(s, "01097");
  s.engaged = [enemy];
  const attack: Action = {
    type: "ATTACK",
    enemyId: enemy.id,
    attackerIds: [s.heroes[0].id],
  };
  // Once the chronicle is full, the number of lines no longer changes.
  while (s.log.length < 250)
    s.log.push({
      id: s.nextId++,
      round: 1,
      text: "Earlier turn.",
      kind: "normal",
    });
  step(s, attack, "kill");
  const escaped = structuredClone(s);
  escaped.staging.push(escaped.engaged.pop()!);
  assert.equal(voiceEvent(s, escaped, { type: "NEXT" }), undefined);
});

test("healing a surviving character is distinct from losing a wounded ally", () => {
  const s = base("mirkwood");
  const healer = make(s, "01058");
  healer.damage = 1;
  s.allies = [healer];
  s.heroes[0].damage = 2;
  const pending = step(s, { type: "ABILITY", id: healer.id });
  step(pending, { type: "CHOOSE", id: s.heroes[0].id }, "heal");
  const removed = structuredClone(s);
  removed.allies = [];
  assert.equal(voiceEvent(s, removed, { type: "NEXT" }), undefined);
});

test("threat warns once per crossing, excluding losses and hot-seat view changes", () => {
  const s = base("mirkwood");
  s.phase = "attack";
  s.threat = 39;
  step(s, { type: "END_ATTACKS" }, "danger");
  s.threat = 40;
  step(s, { type: "END_ATTACKS" });
  s.threat = 49;
  const loss = step(s, { type: "END_ATTACKS" });
  assert.equal(loss.status, "lost");
  const table = base("mirkwood", 2);
  table.table!.seats[1].threat = 42;
  table.table!.seats[1].heroes[0].damage = 1;
  const switched = step(table, { type: "SELECT_SEAT", seat: 1 });
  assert.equal(switched.threat, 42);
  const snapshots = structuredClone([table, switched]);
  assert.equal(voiceEvent(table, switched, { type: "NEXT" }), undefined);
  assert.deepEqual([table, switched], snapshots);
});
