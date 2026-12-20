import test from "node:test";
import assert from "node:assert/strict";
import { STARTERS } from "../src/game/cards";
import { createGame } from "../src/game/engine";
import {
  CAMPAIGN_SHELF_KEY,
  CAMPAIGN_SHELF_LIMIT,
  isCampaignSave,
  mergeCampaignShelves,
  parseCampaignShelf,
  readCampaignShelf,
  resumeShelvedCampaign,
  shelveCampaign,
  updateCampaignShelf,
  writeCampaignShelf,
} from "../src/ui/campaign-shelf";

const d = STARTERS[0];
const campaign = (seed: number, scenarioId = "a-shadow-of-the-past") =>
  createGame(seed, d.cards, d.heroes, d.id, {
    scenarioId,
    playMode: "campaign",
  });
const adventure = () => createGame(9, d.cards, d.heroes, d.id);

test("a stale or damaged campaign shelf prevents activation and deletion", () => {
  const before = shelveCampaign([], campaign(201), 100, "saved");
  for (const raw of [
    "bad-json",
    "{}",
    JSON.stringify([...before, {}]),
    JSON.stringify(shelveCampaign(before, campaign(202))),
  ]) {
    const storage = {
      getItem: () => raw,
      setItem: () => {
        throw new Error("unexpected write");
      },
    };
    let activated = false;
    assert.equal(
      updateCampaignShelf(before, [], () => (activated = true), storage),
      "failed",
    );
    assert.equal(activated, false);
    assert.equal(updateCampaignShelf(before, [], undefined, storage), "failed");
  }
});

test("both campaigns survive a failed switch, even if the final cleanup fails", () => {
  const before = shelveCampaign([], campaign(301), 100, "resume");
  const next = shelveCampaign([], campaign(302), 101, "park");
  let raw = JSON.stringify(before);
  let writes = 0;
  let failAt = 1;
  let activated = false;
  const storage = {
    getItem: () => raw,
    setItem: (_: string, value: string) => {
      if (++writes === failAt) throw new Error("quota");
      raw = value;
    },
  };
  const activate = () => {
    activated = true;
    return true;
  };
  assert.equal(updateCampaignShelf(before, next, activate, storage), "failed");
  assert.equal(activated, false);
  assert.equal(raw, JSON.stringify(before));
  assert.equal(
    updateCampaignShelf(before, next, () => false, storage),
    "failed",
  );
  assert.equal(raw, JSON.stringify(before));
  failAt = writes + 2;
  assert.equal(
    updateCampaignShelf(before, next, activate, storage),
    "retained",
  );
  assert.equal(activated, true);
  assert.deepEqual(
    parseCampaignShelf(raw).map((entry) => entry.id),
    ["park", "resume"],
  );
  raw = JSON.stringify(before);
  assert.equal(updateCampaignShelf(before, next, activate, storage), "saved");
  assert.equal(raw, JSON.stringify(next));
});

test("Only campaign saves with a Campaign Log go on the shelf", () => {
  assert.equal(isCampaignSave(campaign(1)), true);
  assert.equal(isCampaignSave(adventure()), false);
  assert.equal(isCampaignSave(null), false);
});

test("Shelving keeps the newest first and drops the oldest from a full shelf; the shelf round-trips through storage and validates each save", () => {
  let shelf = shelveCampaign([], campaign(1), 100, "a");
  shelf = shelveCampaign(shelf, campaign(2), 200, "b");
  assert.deepEqual(
    shelf.map((x) => x.id),
    ["b", "a"],
  );
  for (let i = 0; i < CAMPAIGN_SHELF_LIMIT; i++)
    shelf = shelveCampaign(shelf, campaign(10 + i), 300 + i, `c${i}`);
  assert.equal(shelf.length, CAMPAIGN_SHELF_LIMIT);
  assert.ok(!shelf.some((x) => x.id === "a" || x.id === "b"), "oldest gone");
  // Storage round trip.
  const store = new Map<string, string>();
  assert.equal(
    writeCampaignShelf(shelf, (k, v) => void store.set(k, v)),
    true,
  );
  const back = readCampaignShelf((k) => store.get(k) ?? null);
  assert.deepEqual(
    back.map((x) => [x.id, x.savedAt, x.game.originalSeed]),
    shelf.map((x) => [x.id, x.savedAt, x.game.originalSeed]),
  );
  // A refused write keeps the shelf in memory and reports it.
  assert.equal(
    writeCampaignShelf(shelf, () => {
      throw new Error("QuotaExceededError");
    }),
    false,
  );
  // Damaged entries and text are left out.
  const raw = JSON.parse(store.get(CAMPAIGN_SHELF_KEY)!);
  raw.push({ id: "bad", savedAt: 1, game: { nope: true } }, null, 7);
  assert.equal(parseCampaignShelf(JSON.stringify(raw)).length, shelf.length);
  assert.deepEqual(parseCampaignShelf("{not json"), []);
  assert.deepEqual(parseCampaignShelf(null), []);
  assert.deepEqual(
    readCampaignShelf(() => {
      throw new Error("denied");
    }),
    [],
  );
  // A normal adventure save is not a shelf entry.
  assert.deepEqual(
    parseCampaignShelf(
      JSON.stringify([{ id: "x", savedAt: 1, game: adventure() }]),
    ),
    [],
  );
});

test("Resuming a saved campaign takes it off the shelf and shelves the current one; imported shelves merge by id", () => {
  const first = campaign(1);
  const second = campaign(2);
  let shelf = shelveCampaign([], first, 100, "first");
  const current = campaign(3);
  const resumed = resumeShelvedCampaign(shelf, "first", current, 500)!;
  assert.equal(resumed.game.originalSeed, first.originalSeed);
  assert.deepEqual(
    resumed.shelf.map((x) => x.game.originalSeed),
    [current.originalSeed],
  );
  // Without a current campaign (or with a normal adventure) nothing is shelved.
  assert.deepEqual(resumeShelvedCampaign(shelf, "first", null)!.shelf, []);
  assert.deepEqual(
    resumeShelvedCampaign(shelf, "first", adventure())!.shelf,
    [],
  );
  assert.equal(resumeShelvedCampaign(shelf, "missing"), null);
  // Merging: a local entry wins by id; newest first.
  shelf = shelveCampaign(shelf, second, 300, "second");
  const imported = [
    ...shelveCampaign([], campaign(4), 400, "imported"),
    { ...shelf[1], savedAt: 999 },
  ];
  const merged = mergeCampaignShelves(shelf, imported);
  assert.deepEqual(
    merged.map((x) => [x.id, x.savedAt]),
    [
      ["imported", 400],
      ["second", 300],
      ["first", 100],
    ],
  );
});
