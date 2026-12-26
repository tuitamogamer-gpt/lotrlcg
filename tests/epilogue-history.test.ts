import assert from "node:assert/strict";
import test from "node:test";
import type { TestContext } from "node:test";
import { STARTERS } from "../src/game/cards";
import { createGame } from "../src/game/engine";
import { comparison, epilogueHistory } from "../src/ui/epilogue-history";
import {
  clearRecords,
  readRecords,
  recordGame,
  type GameRecord,
} from "../src/ui/records";

function finished(t: TestContext, status: "won" | "lost" = "won") {
  const old = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  const data = new Map<string, string>();
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem: (key: string) => data.get(key) ?? null,
      setItem: (key: string, value: string) => data.set(key, value),
    },
  });
  t.after(() =>
    old
      ? Object.defineProperty(globalThis, "localStorage", old)
      : Reflect.deleteProperty(globalThis, "localStorage"),
  );
  const d = STARTERS[0];
  const game = createGame(651, d.cards, d.heroes, d.id);
  game.status = status;
  game.round = 4;
  const current = recordGame(game)!;
  const earlier = (
    offset: number,
    overrides: Partial<GameRecord> = {},
  ): GameRecord => ({
    ...current,
    key: "other-" + offset,
    at: current.at - offset,
    ...overrides,
  });
  return { game, current, earlier };
}

test("the first win grants each achievement once, survives revisiting, and disappears on clear", (t) => {
  const { game } = finished(t);
  const history = epilogueHistory(game, readRecords())!;
  assert.equal(comparison(history).title, "First recorded win");
  assert.deepEqual(
    history.earned.map((a) => a.id),
    ["victory"],
  );
  assert.equal(history.next.id, "core");
  assert.equal(history.next.value, 1);
  assert.equal(recordGame(structuredClone(game)), null);
  assert.deepEqual(
    epilogueHistory(structuredClone(game), readRecords()),
    history,
  );
  assert.equal(readRecords().length, 1);
  assert.equal(clearRecords(readRecords()), "cleared");
  assert.equal(epilogueHistory(game, readRecords()), null);
});

test("defeat never claims a score or a badge, even after victories", (t) => {
  const { game, current, earlier } = finished(t, "lost");
  const empty = epilogueHistory(game, [current])!;
  assert.equal(empty.next.id, "victory");
  assert.equal(empty.next.value, 0);
  const history = epilogueHistory(game, [
    earlier(1, { result: "won", score: 7 }),
    current,
  ])!;
  assert.equal(history.gain, null);
  assert.equal(history.change, null);
  assert.equal(history.best, 7);
  assert.equal(history.earned.length, 0);
  assert.match(comparison(history).detail, /Best score 7/);
});

test("comparison excludes later games and other modes, difficulties, quests and table sizes", (t) => {
  const { game, current, earlier } = finished(t);
  const rows = [
    earlier(-1, { score: 0 }),
    current,
    earlier(1, { score: 0, easy: true }),
    earlier(2, { score: 0, nightmare: true }),
    earlier(3, { score: 0, playMode: "campaign" }),
    earlier(4, { score: 0, scenarioId: "dol-guldur" }),
    earlier(5, { score: 0, players: 2 }),
    earlier(6, { score: current.score + 9 }),
    earlier(7, { score: current.score + 1 }),
  ];
  const snapshot = structuredClone(rows);
  const history = epilogueHistory(game, rows)!;
  assert.equal(history.gain, 1);
  assert.equal(history.change, 9);
  assert.equal(history.best, current.score + 1);
  assert.equal(comparison(history).title, "New personal best");
  assert.match(comparison(history).detail, /1 point lower/);
  assert.deepEqual(snapshot, rows);
});

test("better than last, tied best and recovery after defeat are distinct", (t) => {
  const { game, current, earlier } = finished(t);
  const regular = epilogueHistory(game, [
    earlier(2, { score: -2 }),
    earlier(1, { score: current.score + 3 }),
    current,
  ])!;
  assert.equal(comparison(regular).title, "Improved by 3 points");
  assert.equal(regular.best, -2);
  assert.deepEqual(
    regular.earned.map((a) => a.id),
    ["streak"],
  );
  assert.equal(
    comparison(epilogueHistory(game, [earlier(1), current])!).title,
    "Personal best matched",
  );
  const recovery = epilogueHistory(game, [
    earlier(1, { result: "lost", score: 0 }),
    current,
  ])!;
  assert.equal(comparison(recovery).title, "First recorded win");
  assert.match(comparison(recovery).detail, /defeat in round 4/);
  assert.equal(recovery.change, null);
});

test("matching legacy keys are recognized without crediting an unrelated game", (t) => {
  const { game, current } = finished(t);
  const legacy = {
    ...current,
    key: current.key.split(":[").at(0)!,
    nightmare: undefined,
  };
  assert.ok(epilogueHistory(game, [legacy]));
  assert.equal(
    epilogueHistory(game, [{ ...legacy, score: current.score - 1 }]),
    null,
  );
  assert.equal(epilogueHistory(game, [{ ...legacy, deck: "Custom" }]), null);
  assert.equal(epilogueHistory(game, [{ ...legacy, result: "lost" }]), null);
  assert.equal(
    epilogueHistory({ ...game, nightmareMode: true }, [legacy]),
    null,
  );
  assert.equal(
    epilogueHistory({ ...game, status: "playing" }, [current]),
    null,
  );
});
