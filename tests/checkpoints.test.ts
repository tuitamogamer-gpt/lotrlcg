import test from "node:test";
import assert from "node:assert/strict";
import { STARTERS } from "../src/game/cards";
import { createGame } from "../src/game/engine";
import {
  CHECKPOINT_KEY,
  CHECKPOINT_LIMIT,
  NAME_LIMIT,
  parseCheckpoint,
  readCheckpoints,
  storeCheckpoints,
  writeAutosave,
} from "../src/ui/checkpoints";
import {
  collectRecoveryBundle,
  parseRecoveryImport,
} from "../src/ui/save-recovery";

const d = STARTERS.find((deck) => deck.id === "leadership")!;
const game = createGame(7401, d.cards, d.heroes, d.id, { guided: true });
const turn = { id: "first", name: "Before travel", savedAt: 12345678, game };
function memory() {
  const entries = new Map<string, string>();
  return {
    getItem: (key: string) => entries.get(key) ?? null,
    setItem: (key: string, raw: string) => {
      entries.set(key, raw);
    },
  };
}

test("stale autosaves cannot take over after undoing to an identical position", () => {
  const storage = memory();
  const next = { ...game, round: game.round + 1 };
  const initial = writeAutosave("test", null, game, storage);
  assert.equal(initial.status, "saved");
  const advanced = writeAutosave("test", initial.raw, next, storage);
  assert.equal(advanced.status, "saved");
  assert.equal(
    writeAutosave("test", initial.raw, next, storage).status,
    "conflict",
  );
  assert.equal(
    writeAutosave("test", initial.raw, game, storage).status,
    "conflict",
  );
  assert.equal(storage.getItem("test"), advanced.raw);
  assert.equal(
    writeAutosave("test", advanced.raw, game, storage).status,
    "saved",
  );
});

test("an unreadable or unwritable save stays intact", () => {
  const storage = memory();
  storage.setItem("test", "{damaged");
  assert.equal(
    writeAutosave("test", undefined, game, storage).status,
    "conflict",
  );
  const full = {
    ...storage,
    setItem() {
      throw new Error("quota");
    },
  };
  assert.equal(writeAutosave("test", "{damaged", game, full).status, "failed");
  assert.throws(
    () =>
      storeCheckpoints(
        readCheckpoints(() => null),
        [turn],
        full,
      ),
    /storage/,
  );
  assert.equal(storage.getItem("test"), "{damaged");
});

test("checkpoint writes stop at capacity and reject edits from an outdated tab", () => {
  const storage = memory();
  const empty = readCheckpoints(() => null);
  const entries = Array.from({ length: CHECKPOINT_LIMIT }, (_, i) => ({
    ...turn,
    id: "p" + i,
  }));
  const full = storeCheckpoints(empty, entries, storage);
  assert.equal(
    readCheckpoints(() => storage.getItem(CHECKPOINT_KEY)).items.length,
    CHECKPOINT_LIMIT,
  );
  assert.throws(
    () => storeCheckpoints(full, [...entries, turn], storage),
    /slots/,
  );
  assert.throws(() => storeCheckpoints(empty, [turn], storage), /another tab/);
  assert.equal(storage.getItem(CHECKPOINT_KEY), full.raw);
});

test("duplicate ids, unknown formats and damaged games block local rewrites", () => {
  for (const bad of [
    { ...turn, name: " ".repeat(2) },
    { ...turn, name: "x".repeat(NAME_LIMIT + 1) },
    { ...turn, savedAt: 1e16 },
    { ...turn, game: { ...game, threat: -1 } },
  ]) {
    assert.equal(parseCheckpoint(bad), undefined);
  }
  for (const raw of [
    "{",
    "{}",
    JSON.stringify([turn, turn]),
    JSON.stringify([turn, {}]),
  ]) {
    const state = readCheckpoints(() => raw);
    assert.equal(state.raw, raw);
    assert.equal(state.blocked, true);
    assert.throws(() => storeCheckpoints(state, [], memory()), /backup/);
  }
});

test("recovery offers valid checkpoints of either mode while retaining damaged bytes", () => {
  const campaign = createGame(7402, d.cards, d.heroes, d.id, {
    guided: true,
    playMode: "campaign",
  });
  const raw = JSON.stringify([
    turn,
    { invalid: true },
    { ...turn, id: "second", game: campaign },
  ]);
  const backup = collectRecoveryBundle((key) =>
    key === CHECKPOINT_KEY ? raw : null,
  );
  const review = parseRecoveryImport(JSON.parse(JSON.stringify(backup)));
  assert.deepEqual(
    review.checkpoints.map((e) => e.game.playMode),
    ["normal", "campaign"],
  );
  assert.equal(review.issues.length, 1);
  assert.equal(review.issues[0].key, CHECKPOINT_KEY);
  assert.equal(review.rawEntries[CHECKPOINT_KEY], raw);
  assert.equal(review.candidates.length, 0);
});
