import test from "node:test";
import { CHECKPOINT_KEY } from "../src/ui/checkpoints";
import assert from "node:assert/strict";
import { STARTERS } from "../src/game/cards";
import {
  DECKS_KEY,
  HERO_CARDS,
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
import { TREASURE_RECORDS_KEY } from "../src/game/hobbit-treasure-records";
import { RECORDS_KEY, RECORD_LIMIT, type GameRecord } from "../src/ui/records";
import { FAVORITES_KEY } from "../src/ui/quest-favorites";
import {
  planProgressImport,
  storeProgressImport,
} from "../src/ui/recovery-progress";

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
  assert.deepEqual(planProgressImport(single), []);
  assert.deepEqual(planProgressImport(legacy), []);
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
    RECORDS_KEY,
    TREASURE_RECORDS_KEY,
    FAVORITES_KEY,
  ]);
  const parsed = parseRecoveryImport(bundle);
  assert.deepEqual(parsed.candidates, []);
  assert.deepEqual(parsed.shelf, []);
  assert.equal(parsed.issues.length, 8);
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

const finished = (at: number): GameRecord => ({
  key: `play-${at}`,
  at,
  scenarioId: "mirkwood",
  playMode: "normal",
  deck: "Leadership",
  heroes: [...leadership.heroes],
  players: 1,
  result: "won",
  rounds: 5,
  threat: 31,
  score: 76,
  easy: false,
});
const hoard = { heroes: [...leadership.heroes], treasures: ["131020"] };
const progressStorage = (entries: Record<string, unknown> = {}) => {
  const data = new Map(
    Object.entries(entries).map(([key, value]) => [key, JSON.stringify(value)]),
  );
  return {
    data,
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => data.set(key, value),
  };
};
const importedProgress = (entries: Record<string, unknown>) =>
  parseRecoveryImport(
    JSON.parse(
      JSON.stringify(collectRecoveryBundle(progressStorage(entries).getItem)),
    ),
  );

test("progress-only backups validate each row and preserve unsupported data only in the file", () => {
  const incoming = importedProgress({
    [RECORDS_KEY]: [
      { ...finished(1), unknown: "do not install" },
      { ...finished(2), nightmare: true },
      { ...finished(3), heroes: ["unknown"] },
      { ...finished(4), at: Number.MAX_SAFE_INTEGER },
    ],
    [TREASURE_RECORDS_KEY]: [
      { ...hoard, unknown: true, heroes: [...hoard.heroes].reverse() },
      { ...hoard, heroes: ["131001"] },
      { ...hoard, heroes: ["unknown"] },
      { ...hoard, treasures: ["01001"] },
      { ...hoard, heroes: ["01001", "01001"] },
      { ...hoard, treasures: [] },
    ],
    [FAVORITES_KEY]: ["mirkwood", "unknown", 10, "anduin"],
    "there-and-back-again.secrets": ["ignored"],
  });
  assert.deepEqual(incoming.candidates, []);
  assert.deepEqual(incoming.records, [
    finished(1),
    { ...finished(2), nightmare: true },
  ]);
  assert.deepEqual(incoming.treasures, [hoard]);
  assert.deepEqual(incoming.favorites, ["mirkwood", "anduin"]);
  assert.deepEqual(
    incoming.issues.map((i) => i.key),
    [RECORDS_KEY, TREASURE_RECORDS_KEY, FAVORITES_KEY],
  );
  assert.match(incoming.rawEntries[RECORDS_KEY], /do not install/);
  assert.equal(Object.keys(incoming.rawEntries).length, 3);
});

test("a table can recover four starting heroes per seat with Bond of Friendship", () => {
  const heroes = HERO_CARDS.slice(0, 16).map((hero) => hero.code);
  const record = { ...finished(1), players: 4, heroes };
  const incoming = importedProgress({
    [RECORDS_KEY]: [record, { ...record, key: "too-many", players: 3 }],
    [TREASURE_RECORDS_KEY]: [{ ...hoard, heroes }],
  });
  assert.deepEqual(incoming.records, [record]);
  assert.deepEqual(incoming.treasures, [
    { ...hoard, heroes: [...heroes].sort() },
  ]);
});

test("progress review keeps local games, merges the same heroes' treasures and adds favorite quests once", () => {
  const incoming = importedProgress({
    [RECORDS_KEY]: [
      finished(3),
      { ...finished(2), score: 15 },
      finished(1),
      finished(1),
    ],
    [TREASURE_RECORDS_KEY]: [
      { heroes: [...hoard.heroes].reverse(), treasures: ["131020", "131021"] },
      { heroes: ["01004"], treasures: ["131020"] },
      { heroes: hoard.heroes, treasures: ["131021", "132019"] },
    ],
    [FAVORITES_KEY]: ["anduin", "anduin", "mirkwood"],
  });
  const local = progressStorage({
    [RECORDS_KEY]: [finished(2)],
    [TREASURE_RECORDS_KEY]: [hoard],
    [FAVORITES_KEY]: ["mirkwood"],
    [ADVENTURE_SAVE_KEY]: { original: true },
  });
  const before = [...local.data];
  const plans = planProgressImport(incoming, local.getItem);
  assert.deepEqual([...local.data], before);
  assert.deepEqual(
    plans.map((p) => p.count),
    [2, 3, 1],
  );
  for (const plan of plans)
    assert.equal(storeProgressImport(plan, local), true);
  assert.deepEqual(JSON.parse(local.data.get(RECORDS_KEY)!), [
    finished(1),
    finished(2),
    finished(3),
  ]);
  assert.deepEqual(JSON.parse(local.data.get(TREASURE_RECORDS_KEY)!), [
    { ...hoard, treasures: ["131020", "131021", "132019"] },
    { heroes: ["01004"], treasures: ["131020"] },
  ]);
  assert.deepEqual(JSON.parse(local.data.get(FAVORITES_KEY)!), [
    "mirkwood",
    "anduin",
  ]);
  assert.equal(
    local.data.get(ADVENTURE_SAVE_KEY),
    JSON.stringify({ original: true }),
  );
  for (const plan of planProgressImport(incoming, local.getItem)) {
    assert.equal(plan.count, 0);
    assert.equal(storeProgressImport(plan, local), false);
  }
});

test("recovery uses free history slots for the most recent incoming games and never evicts local records", () => {
  const records = Array.from({ length: RECORD_LIMIT - 1 }, (_, i) =>
    finished(i),
  );
  const local = progressStorage({ [RECORDS_KEY]: records });
  const incoming = importedProgress({
    [RECORDS_KEY]: [finished(201), finished(1), finished(203), finished(202)],
  });
  const [plan] = planProgressImport(incoming, local.getItem);
  assert.equal(plan.count, 1);
  assert.equal(plan.overflow, 2);
  assert.ok(storeProgressImport(plan, local));
  assert.deepEqual(JSON.parse(local.data.get(RECORDS_KEY)!), [
    ...records,
    finished(203),
  ]);
  const [full] = planProgressImport(incoming, local.getItem);
  assert.equal(full.overflow, 2);
  assert.equal(storeProgressImport(full, local), false);
});

test("progress import refuses broken, inaccessible or stale local entries without affecting other lists", () => {
  const incoming = importedProgress({
    [RECORDS_KEY]: [finished(1)],
    [TREASURE_RECORDS_KEY]: [hoard],
    [FAVORITES_KEY]: ["anduin"],
  });
  const local = progressStorage({
    [RECORDS_KEY]: [finished(2), { unknown: true }],
    [TREASURE_RECORDS_KEY]: [hoard, hoard],
  });
  local.setItem(FAVORITES_KEY, "corrupt");
  const before = [...local.data];
  const denied = () => {
    throw new Error("denied");
  };
  for (const read of [local.getItem, denied]) {
    for (const plan of planProgressImport(incoming, read)) {
      assert.ok(plan.blocked);
      assert.equal(storeProgressImport(plan, local), false);
    }
  }
  assert.deepEqual([...local.data], before);
  const empty = progressStorage();
  const [records, treasures, favorites] = planProgressImport(
    incoming,
    empty.getItem,
  );
  empty.setItem(RECORDS_KEY, JSON.stringify([finished(9)]));
  assert.throws(
    () => storeProgressImport(records, empty),
    /changed during review/,
  );
  assert.throws(
    () => storeProgressImport(treasures, { ...empty, setItem: denied }),
    /Could not save/,
  );
  assert.ok(storeProgressImport(favorites, empty));
  assert.equal(empty.getItem(RECORDS_KEY), JSON.stringify([finished(9)]));
  assert.equal(empty.getItem(TREASURE_RECORDS_KEY), null);
  assert.equal(empty.getItem(FAVORITES_KEY), '["anduin"]');
});
