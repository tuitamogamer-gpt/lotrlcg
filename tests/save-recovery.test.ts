import test from "node:test";
import { CHECKPOINT_KEY } from "../src/ui/checkpoints";
import assert from "node:assert/strict";
import { STARTERS } from "../src/game/cards";
import {
  DECKS_KEY,
  MAX_CUSTOM_DECKS,
  type CustomDeck,
} from "../src/game/decks";
import { createGame } from "../src/game/engine";
import {
  ADVENTURE_SAVE_KEY,
  CAMPAIGN_SAVE_KEY,
  collectRecoveryBundle,
  parseRecoveryImport,
  planShelfImport,
} from "../src/ui/save-recovery";
import { CAMPAIGN_SHELF_KEY, shelveCampaign } from "../src/ui/campaign-shelf";

const leadership = STARTERS.find((d) => d.id === "leadership")!;
const adventure = () =>
  createGame(7401, leadership.cards, leadership.heroes, "leadership", {
    guided: true,
  });
const campaign = () =>
  createGame(7402, leadership.cards, leadership.heroes, "leadership", {
    guided: true,
    playMode: "campaign",
  });

test("new recovery export preserves both game modes and parses both without choosing or writing either", () => {
  const normal = adventure();
  const paths = campaign();
  const stored = new Map([
    [ADVENTURE_SAVE_KEY, JSON.stringify(normal, null, 2)],
    [CAMPAIGN_SAVE_KEY, JSON.stringify(paths, null, 2)],
    [DECKS_KEY, '[ { "original deck data": true } ]'],
  ]);
  const before = [...stored];
  const bundle = collectRecoveryBundle((key) => stored.get(key) ?? null, 1500);
  const downloaded = JSON.parse(JSON.stringify(bundle));
  const parsed = parseRecoveryImport(downloaded);
  assert.equal(parsed.kind, "recovery");
  assert.deepEqual(
    parsed.candidates.map((c) => c.mode),
    ["normal", "campaign"],
  );
  assert.equal(parsed.candidates[0].game.originalSeed, normal.originalSeed);
  assert.equal(parsed.candidates[1].game.originalSeed, paths.originalSeed);
  assert.deepEqual(
    parsed.issues.map((issue) => issue.key),
    [DECKS_KEY],
  );
  assert.deepEqual(parsed.decks, []);
  assert.deepEqual(parsed.rawEntries, Object.fromEntries(stored));
  assert.deepEqual([...stored], before);
});

test("previous error-boundary keyed downloads and ordinary single adventure exports remain importable", () => {
  const normal = adventure();
  const paths = campaign();
  const legacy = parseRecoveryImport({
    [ADVENTURE_SAVE_KEY]: normal,
    [CAMPAIGN_SAVE_KEY]: paths,
  });
  assert.equal(legacy.candidates.length, 2);
  assert.deepEqual(
    legacy.candidates.map((c) => c.key),
    [ADVENTURE_SAVE_KEY, CAMPAIGN_SAVE_KEY],
  );
  const single = parseRecoveryImport(JSON.parse(JSON.stringify(paths)));
  assert.equal(single.kind, "adventure");
  assert.deepEqual(
    single.candidates.map((c) => c.mode),
    ["campaign"],
  );
  assert.equal(single.candidates[0].game.originalSeed, paths.originalSeed);
});

test("malformed raw save and deck bytes remain in the backup while the other valid mode can be selected", () => {
  const corrupt = '{"unfinished": invalid JSON';
  const malformedDecks = "not JSON at all";
  const stored = new Map([
    [ADVENTURE_SAVE_KEY, corrupt],
    [CAMPAIGN_SAVE_KEY, JSON.stringify(campaign())],
    [DECKS_KEY, malformedDecks],
  ]);
  const bundle = collectRecoveryBundle((key) => stored.get(key) ?? null);
  assert.equal(bundle.entries[ADVENTURE_SAVE_KEY], corrupt);
  assert.equal(bundle.entries[DECKS_KEY], malformedDecks);
  const parsed = parseRecoveryImport(JSON.parse(JSON.stringify(bundle)));
  assert.deepEqual(
    parsed.candidates.map((c) => c.mode),
    ["campaign"],
  );
  assert.equal(parsed.issues.length, 2);
  assert.equal(parsed.issues[0].key, ADVENTURE_SAVE_KEY);
  assert.equal(parsed.issues[1].key, DECKS_KEY);
  assert.equal(parsed.rawEntries[ADVENTURE_SAVE_KEY], corrupt);
  assert.equal(parsed.rawEntries[DECKS_KEY], malformedDecks);
  assert.equal(stored.get(ADVENTURE_SAVE_KEY), corrupt);
});

test("recovery validation refuses mode-key mismatches and invalid candidate structures before any caller writes", () => {
  const malformed = { ...adventure(), threat: -1 };
  const parsed = parseRecoveryImport({
    [ADVENTURE_SAVE_KEY]: malformed,
    [CAMPAIGN_SAVE_KEY]: adventure(),
  });
  assert.deepEqual(parsed.candidates, []);
  assert.equal(parsed.issues.length, 2);
  assert.deepEqual(Object.keys(parsed.rawEntries), [
    ADVENTURE_SAVE_KEY,
    CAMPAIGN_SAVE_KEY,
  ]);
  assert.throws(
    () => parseRecoveryImport({ not: "a save" }),
    /not a valid adventure save/,
  );
  assert.throws(
    () =>
      parseRecoveryImport({
        format: "there-and-back-again-recovery",
        version: 2,
        entries: {},
      }),
    /unsupported format/,
  );
});

test("unavailable browser storage is reported in exported backup metadata without inventing a saved adventure", () => {
  const bundle = collectRecoveryBundle(() => {
    throw new Error("Access denied");
  }, 1500);
  assert.deepEqual(bundle.entries, {});
  assert.deepEqual(bundle.unreadableKeys, [
    ADVENTURE_SAVE_KEY,
    CAMPAIGN_SAVE_KEY,
    DECKS_KEY,
    CAMPAIGN_SHELF_KEY,
    CHECKPOINT_KEY,
  ]);
  const parsed = parseRecoveryImport(bundle);
  assert.deepEqual(parsed.candidates, []);
  assert.deepEqual(parsed.shelf, []);
  assert.equal(parsed.issues.length, 5);
  assert.ok(
    parsed.issues.every((issue) => issue.message.includes("could not read")),
  );
});

test("a recovery backup carries the saved campaigns; invalid shelf entries are left out", () => {
  const shelved = campaign();
  const shelf = shelveCampaign([], shelved, 2000, "campaign-a");
  const stored = new Map([
    [CAMPAIGN_SAVE_KEY, JSON.stringify(campaign())],
    [
      CAMPAIGN_SHELF_KEY,
      JSON.stringify([
        ...shelf,
        { id: "broken", savedAt: 1, game: { not: "a save" } },
      ]),
    ],
  ]);
  const bundle = collectRecoveryBundle((key) => stored.get(key) ?? null, 1500);
  assert.equal(
    bundle.entries[CAMPAIGN_SHELF_KEY],
    stored.get(CAMPAIGN_SHELF_KEY),
  );
  const parsed = parseRecoveryImport(JSON.parse(JSON.stringify(bundle)));
  assert.deepEqual(
    parsed.shelf.map((x) => [x.id, x.savedAt, x.game.originalSeed]),
    [["campaign-a", 2000, shelved.originalSeed]],
  );
  assert.equal(parsed.candidates.length, 1);
});

const draft = (id: string): CustomDeck => ({
  id,
  name: `Deck ${id}`,
  heroes: [],
  cards: {},
  updatedAt: 1200,
});

test("a deck-only backup restores inactive lists and unfinished drafts without copying unknown fields", () => {
  const recipe = {
    ...draft("ready"),
    heroes: leadership.heroes,
    cards: leadership.cards,
    source: "https://ringsdb.com/decklist/view/100",
    productId: "core",
    deckKind: "custom",
    loot: [],
  };
  const raw = JSON.stringify([
    { ...recipe, unrelated: "must stay in backup" },
    null,
    { ...draft("invalid"), cards: { unknown: 2 } },
    { ...draft("bad-count"), cards: { "01013": 4 } },
    { ...draft("bad-hero"), heroes: ["unknown"] },
    draft("unfinished"),
  ]);
  const bundle = collectRecoveryBundle((key) =>
    key === DECKS_KEY ? raw : null,
  );
  const parsed = parseRecoveryImport(bundle);
  assert.deepEqual(parsed.candidates, []);
  assert.deepEqual(JSON.parse(JSON.stringify(parsed.decks)), [
    recipe,
    draft("unfinished"),
  ]);
  assert.equal(parsed.issues[0].key, DECKS_KEY);
  assert.match(parsed.issues[0].message, /4 invalid/);
  assert.equal(parsed.rawEntries[DECKS_KEY], raw);
});

test("shelf previews keep local versions, deduplicate incoming IDs and never evict existing lists", () => {
  const local = Array.from({ length: MAX_CUSTOM_DECKS - 1 }, (_, i) =>
    draft(`local-${i}`),
  );
  const incoming = [
    { ...local[0], name: "Edited elsewhere" },
    draft("new"),
    { ...draft("new"), name: "Repeated" },
    draft("extra"),
  ];
  const before = JSON.stringify({ local, incoming });
  const plan = planShelfImport(local, incoming, MAX_CUSTOM_DECKS);
  assert.deepEqual(plan, {
    additions: [draft("new")],
    duplicates: 2,
    overflow: 1,
  });
  assert.equal(JSON.stringify({ local, incoming }), before);
  const restored = [...local, ...plan.additions];
  assert.equal(restored.length, MAX_CUSTOM_DECKS);
  assert.equal(restored[0].name, "Deck local-0");
  assert.deepEqual(
    planShelfImport(restored, incoming, MAX_CUSTOM_DECKS).additions,
    [],
  );
});

test("excess deck rows stay in the original file while valid saves remain available", () => {
  const decks = Array.from({ length: MAX_CUSTOM_DECKS + 1 }, (_, i) =>
    draft(`deck-${i}`),
  );
  const raw = JSON.stringify(decks);
  const bundle = collectRecoveryBundle((key) =>
    key === ADVENTURE_SAVE_KEY
      ? JSON.stringify(adventure())
      : key === DECKS_KEY
        ? raw
        : null,
  );
  const parsed = parseRecoveryImport(bundle);
  assert.equal(parsed.candidates.length, 1);
  assert.equal(parsed.decks.length, MAX_CUSTOM_DECKS);
  assert.equal(parsed.issues[0].key, DECKS_KEY);
  assert.equal(parsed.rawEntries[DECKS_KEY], raw);
});
