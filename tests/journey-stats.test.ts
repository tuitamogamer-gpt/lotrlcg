import assert from "node:assert/strict";
import test from "node:test";
import { achievements, journeyStats, winRate } from "../src/ui/journey-stats";
import { SCENARIOS } from "../src/game/scenarios";
import type { GameRecord } from "../src/ui/records";

const finish = (
  at: number,
  overrides: Partial<GameRecord> = {},
): GameRecord => ({
  key: String(at),
  at,
  scenarioId: "mirkwood",
  playMode: "normal",
  players: 1,
  deck: "Leadership",
  heroes: ["01001", "01002", "01003"],
  easy: false,
  result: "won",
  rounds: 5,
  score: 80,
  threat: 30,
  ...overrides,
});
const loss = { result: "lost", score: 0 } as const;

test("new records start with no ranking, invented score or earned badge", () => {
  const fresh = journeyStats([]);
  assert.equal(fresh.bestScore, null);
  assert.equal(fresh.best, undefined);
  assert.equal(fresh.completed, 0);
  assert.equal(fresh.totalQuests, SCENARIOS.length);
  assert.equal(fresh.decks.length, 0);
  assert.equal(fresh.quests.length, 0);
  assert.equal(winRate(0, 0), "—");
  assert.equal(winRate(2, 3), "66.7%");
  assert.ok(
    achievements([]).every((badge) => !badge.earned && badge.value === 0),
  );
});

test("rankings prefer larger samples for tied rates and keep the lowest winning score", () => {
  const games = [
    finish(1, { score: 0 }),
    finish(2, { deck: "Spirit", scenarioId: "anduin", ...loss }),
    finish(3, { deck: "Spirit", scenarioId: "anduin", ...loss }),
    finish(4, { deck: "Tactics", scenarioId: "dol-guldur", ...loss }),
    finish(5, { score: -2 }),
    finish(6, { deck: "__proto__", score: 83 }),
  ];
  const stats = journeyStats(games);
  assert.deepEqual(
    stats.decks.map((row) => row.name),
    ["Leadership", "__proto__", "Spirit", "Tactics"],
  );
  assert.deepEqual(
    stats.quests.map((row) => row.played),
    [2, 1, 3],
  );
  assert.equal(stats.quests[0].bestScore, null);
  assert.equal(stats.quests[2].bestScore, -2);
  assert.equal(stats.best?.score, -2);
  assert.equal(stats.completed, 1);
  assert.equal(stats.won, 3);
  assert.equal(journeyStats(games.slice(0, 2)).bestScore, 0);
});

test("statistics filter by party size, campaign and difficulty and treat a team as one result", () => {
  const both = { players: 2, playMode: "campaign" as const, nightmare: true };
  const games = [
    finish(1),
    finish(2, { easy: true }),
    finish(3, { ...both, deck: "Leadership + Spirit", ...loss }),
    finish(4, { ...both, deck: "Spirit + Leadership" }),
  ];
  const stats = journeyStats(games, "nightmare", "multi", "campaign");
  assert.equal(stats.decks.length, 1);
  assert.equal(stats.decks[0].won, 1);
  assert.equal(stats.decks[0].played, 2);
  assert.equal(journeyStats(games, "standard").played, 1);
  assert.equal(journeyStats(games, "easy", "solo", "normal").played, 1);
  assert.equal(journeyStats(games, "nightmare", "solo").played, 0);
});

test("separate custom lists with the same heroes and handle legacy or malformed keys", () => {
  const custom = (at: number, code: string) =>
    finish(at, {
      deck: "Custom",
      key:
        at +
        ":mirkwood:normal:5:" +
        JSON.stringify([false, [{ heroes: ["01001"], deck: [[code, 3]] }]]),
    });
  const games = [
    custom(1, "01013"),
    custom(2, "01014"),
    custom(3, "01014"),
    finish(4, { deck: "Custom" }),
    finish(5, { deck: "Custom", key: "old:[?" }),
  ];
  assert.deepEqual(
    journeyStats(games).decks.map((row) => row.played),
    [2, 2, 1],
  );
  assert.ok(
    achievements(games).some((badge) => badge.id === "custom" && badge.earned),
  );
});

test("collection badges count unique victories and winning starting heroes, ignoring defeats", () => {
  const games = [
    finish(1),
    finish(2),
    finish(3, {
      players: 2,
      deck: "Tactics + Lore",
      heroes: ["01004", "01005", "01006", "01010", "01011", "01012"],
    }),
    finish(4, {
      deck: "Spirit",
      heroes: ["01007", "01008", "01009"],
      scenarioId: "anduin",
      nightmare: true,
    }),
    finish(5, { scenarioId: "dol-guldur", ...loss }),
  ];
  const badges = achievements(games);
  const earned = badges
    .filter((badge) => badge.earned)
    .map((badge) => badge.id);
  assert.deepEqual(earned, [
    "victory",
    "company",
    "streak",
    "spheres",
    "heroes",
    "nightmare",
  ]);
  assert.equal(badges.find((badge) => badge.id === "core")?.value, 2);
  assert.equal(badges.find((badge) => badge.id === "journey")?.value, 2);
  assert.ok(badges.every((badge) => badge.value <= badge.target));
});

test("imported records count streaks chronologically without mutating history", () => {
  const games = [finish(4), finish(1), finish(2), finish(3, loss)];
  const streak = (records: GameRecord[]) =>
    achievements(records).find((badge) => badge.id === "streak");
  assert.equal(streak(games)?.value, 2);
  assert.equal(streak([...games, finish(5), finish(6)])?.earned, true);
  assert.deepEqual(
    games.map((r) => r.at),
    [4, 1, 2, 3],
  );
});
