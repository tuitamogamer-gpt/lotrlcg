import test from "node:test";
import assert from "node:assert/strict";
import {
  applyAction,
  restoreSave,
  retryAdventure,
  validateSave,
} from "../src/game/engine";
import { card } from "../src/game/cards";
import { fx, make, stats } from "../src/game/core";
import { flush } from "../src/game/effects";
import { epicTeams, selectTeam } from "../src/game/epic";
import { firstPlayer, playerOrder, seatView } from "../src/game/table";
import { mainQuestUnit } from "../src/game/quest-state";
import {
  HD,
  HD_DAMAGED,
  HUNT_DREADNAUGHT_HOOKS,
  huntDreadnaughtPublicState,
} from "../src/game/hunt-dreadnaught";
import { autoplay } from "./nightmare-fixtures";
import {
  engaged,
  epicGroups,
  epicTable,
  shipOf,
  stage,
  stageTwo,
} from "./hunt-dreadnaught-fixtures";
import type { GameState } from "../src/game/types";

const H = HUNT_DREADNAUGHT_HOOKS;
function reload(s: GameState) {
  const raw = JSON.parse(JSON.stringify(s));
  assert.ok(validateSave(raw), "the epic save validates");
  const restored = restoreSave(raw);
  assert.ok(restored);
  return restored;
}
const group = (s: GameState, i: number) => epicTeams(s)[i];
const run = (s: GameState, ...effects: ReturnType<typeof fx>[]) => {
  s.queue.push(...effects);
  flush(s);
  return s;
};
const choose = (s: GameState, id: string) => {
  assert.ok(
    s.choice?.options.some((o) => o.id === id),
    `${s.choice?.title}: ${JSON.stringify(s.choice?.options.map((o) => o.id))}`,
  );
  return applyAction(reload(s), { type: "CHOOSE", id });
};
const ids = (s: GameState) => s.choice?.options.map((o) => o.id) ?? [];
const kinds = (t: GameState) => t.queue.map((e) => e.kind);
const texts = (t: GameState) => t.log.map((l) => l.text).join("\n");
const dread = (t: GameState) =>
  t.staging.find((u) => u.code === HD.dreadnaught || u.code === HD_DAMAGED);

test("Setup: two to four groups of one to four players, each with its own fleet and mode; the global values count every group's players", () => {
  for (const [sizes, seed] of [
    [[1, 1], 3],
    [[2, 1, 3], 11],
    [[1, 1, 1, 1], 29],
  ] as [number[], number][]) {
    const s = epicTable(sizes, seed);
    const groups = epicTeams(s);
    const total = sizes.reduce((n, x) => n + x, 0);
    assert.equal(s.epic!.kind, "dreadnaught");
    assert.equal(s.epic!.cityStrength, 0);
    assert.equal(groups.length, sizes.length);
    groups.forEach((t, i) => {
      const q = t.huntDreadnaught!;
      assert.equal(t.scenarioId, "the-hunt-for-the-dreadnaught");
      assert.equal(t.epicTeam, i);
      assert.equal(t.table!.seats.length, sizes[i]);
      assert.equal(q.globalPlayers, total);
      assert.equal(q.mode, "standard", "each group chose its mode");
      assert.equal(q.fleet.length, sizes[i], "each player chose a ship");
      assert.equal(H.stageInfo!(t)!.quest, 8 * total, "global quest points");
      assert.match(
        texts(t),
        new RegExp(
          `the global values count all ${total} players \\(Searching the High Seas ${8 * total} quest points, the Dreadnaught ${15 * total} hit points\\)`,
        ),
      );
    });
  }
  for (const sizes of [[1], [1, 1, 1, 1, 1], [5, 1], [1, 0]])
    assert.throws(
      () => epicGroups(sizes),
      /two to four groups of one to four players at The Hunt for the Dreadnaught/,
    );
});

test("Searching the High Seas: the progress on every group's stage 1B counts toward the global quest points, and each group advances at the end of its own quest phase", () => {
  let s = epicTable([1, 1], 5);
  const [a, b] = epicTeams(s);
  assert.equal(H.stageInfo!(a)!.quest, 16);
  // 5 progress per player each round, per group.
  const quest = mainQuestUnit(a)!;
  assert.equal(H.progress!(a, 9, quest), 5);
  H.questProgressPlaced!(a, quest, 5);
  assert.equal(a.huntDreadnaught!.placed, 5);
  assert.equal(H.progress!(a, 2, quest), 0);
  // The other group has placed 10: 15 of 16, not yet enough.
  b.huntDreadnaught!.placed = 10;
  b.progress = 10;
  a.progress = 5;
  assert.equal(huntDreadnaughtPublicState(a)!.epic!.progress, 15);
  a.phase = "quest";
  run(a, fx("finishQuestPhase"));
  assert.equal(a.huntDreadnaught!.currentQuest, HD.search);
  // One more progress at the second group: 16, and it advances at the end
  // of its quest phase; the first group at the end of its next one.
  s = reload(s);
  selectTeam(s, 1);
  H.questProgressPlaced!(s, mainQuestUnit(s)!, 1);
  s.progress = 11;
  s.phase = "quest";
  run(s, fx("finishQuestPhase"));
  for (let n = 0; s.choice && n < 20; n++) s = choose(s, ids(s)[0]);
  assert.equal(s.huntDreadnaught!.currentQuest, HD.destroy);
  assert.ok(dread(s), "the second group's Dreadnaught arrives");
  assert.equal(group(s, 0).huntDreadnaught!.currentQuest, HD.search);
  assert.equal(huntDreadnaughtPublicState(s)!.epic!.progress, 16);
  selectTeam(s, 0);
  s.phase = "quest";
  s.queue = [];
  run(s, fx("finishQuestPhase"));
  for (let n = 0; s.choice && n < 20; n++) s = choose(s, ids(s)[0]);
  assert.equal(s.huntDreadnaught!.currentQuest, HD.destroy);
  assert.ok(dread(s));
  reload(s);
});

test("The Dreadnaught: its global hit points are shared, so damage on any group's copy shows on every copy; a copy arriving later shows it; each copy flips below half and its destruction wins for every group", () => {
  let s = epicTable([1, 2], 9);
  const [a, b] = epicTeams(s);
  assert.equal(stats(a, stageTwo(a)).health, 45, "15 for each of 3 players");
  // The first group deals 5 damage (its cap: 5 per player).
  const copy = dread(a)!;
  run(a, fx("damage", { target: copy.id, value: 9 }));
  assert.equal(copy.damage, 5, "no more than 5 per player of this group");
  assert.equal(a.huntDreadnaught!.dreadDamage!.amount, 5);
  // The second group's Dreadnaught arrives with the shared damage.
  s = reload(s);
  selectTeam(s, 1);
  s.huntDreadnaught!.currentQuest = HD.destroy;
  s.stage = 2;
  run(s, fx("hdDreadnaughtArrives", { player: 0 }));
  assert.equal(dread(s)!.damage, 5);
  assert.match(texts(s), /45 hit points; 5 damage from the other groups/);
  // Damage there (cap 10 for its 2 players) shows on the first copy too.
  run(s, fx("damage", { target: dread(s)!.id, value: 10 }));
  assert.equal(dread(s)!.damage, 15);
  assert.equal(dread(group(s, 0))!.damage, 15);
  assert.equal(huntDreadnaughtPublicState(s)!.epic!.damage, 15);
  // Below half (45 - 23 < 22.5) each copy flips at its group's end of round.
  s.round += 1;
  run(s, fx("damage", { target: dread(s)!.id, value: 8 }));
  assert.equal(dread(group(s, 0))!.damage, 23);
  run(s, fx("hdFlipCheck", { player: 0 }));
  assert.equal(dread(s)!.code, HD_DAMAGED);
  assert.equal(dread(group(s, 0))!.code, HD.dreadnaught, "not yet");
  // Its destruction in one group wins for every group.
  s = reload(s);
  for (let n = 0; s.choice && n < 20; n++) s = choose(s, ids(s)[0]);
  s.round += 1;
  s.queue = [];
  dread(s)!.damage = 40;
  run(s, fx("damage", { target: dread(s)!.id, value: 5 }));
  assert.equal(s.status, "won");
  assert.match(s.reason!, /The Dreadnaught is destroyed/);
  for (const t of epicTeams(s)) assert.equal(t.status, "won");
  void b;
});

test("Any group: the Quest Action, Golden Wing and Eithiliant reach an enemy or a location in another group, which resolves the effect when it next plays", () => {
  // The Quest Action: 10 damage to a non-unique engaged enemy in any group.
  let s = epicTable([1, 1], 13);
  const other = group(s, 1);
  const raider = engaged(other, HD.skiff, 0);
  run(s, fx("hdQuestAction", { player: 0 }));
  assert.match(s.choice!.title, /in any group/);
  assert.ok(ids(s).includes(`1:${raider.id}`));
  s = choose(s, `1:${raider.id}`);
  assert.equal(s.huntDreadnaught!.questActionUsed, true, "group limit");
  assert.equal(group(s, 1).huntDreadnaught!.questActionUsed, false);
  assert.deepEqual(kinds(group(s, 1)), ["damage"]);
  assert.match(
    texts(group(s, 1)),
    /Standard Mode \(the first group\): 10 damage to Corsair Skiff\./,
  );
  selectTeam(s, 1);
  flush(s);
  assert.ok(
    !playerOrder(s).some((p) =>
      seatView(s, p).engaged.some((u) => u.id === raider.id),
    ),
    "destroyed in its own group",
  );
  // Golden Wing: 6 damage to an enemy in any group, the other group's
  // Dreadnaught included (a ship is not a player card).
  s = epicTable([1, 1], 17);
  stageTwo(group(s, 1));
  run(s, fx("hdWingFlip", { player: 0 }));
  const target = ids(s).find((id) => id.startsWith("1:"))!;
  assert.ok(target);
  s = choose(s, target);
  selectTeam(s, 1);
  flush(s);
  assert.equal(
    dread(s)!.damage,
    5,
    "no more than 5 per player of that group each round",
  );
  // Eithiliant: 6 progress on a location in any group.
  s = epicTable([1, 1], 19);
  const cove = stage(group(s, 1), HD.isle);
  run(s, fx("hdPlaceProgress", { value: 6, text: "Eithiliant", player: 0 }));
  assert.match(s.choice!.title, /in any group/);
  s = choose(s, `1:${cove.id}`);
  assert.deepEqual(kinds(group(s, 1)), ["hdLocationProgress"]);
  selectTeam(s, 1);
  flush(s);
  assert.ok(
    !s.staging.some((u) => u.id === cove.id),
    "6 progress explore Isle of Fortune (5 quest points) in its own group",
  );
  // In one group, the progress is placed at once (Eithiliant's effect is
  // not a player card effect).
  s = epicTable([1, 1], 23);
  const isle = stage(s, HD.mouths);
  run(s, fx("hdPlaceProgress", { value: 6, text: "Eithiliant", player: 0 }));
  s = choose(s, isle.id);
  assert.ok(
    !s.staging.some((u) => u.id === isle.id),
    "Mouths of Anduin (5 quest points) is explored",
  );
});

test("Any group: Belfalas Shipyard repairs a Ship in any group, and 2B's Action shuffles a set-aside Gondorian Warship into a chosen group's encounter deck", () => {
  let s = epicTable([1, 1], 31);
  const ship = shipOf(group(s, 1), 0);
  ship.damage = 6;
  ship.exhausted = true;
  for (const h of seatView(s, 0).heroes) h.resources = 5;
  run(s, fx("hdcShipyard", { player: 0 }));
  assert.match(s.choice!.title, /in any group/);
  s = choose(s, `1:${ship.id}`);
  for (let n = 0; s.choice && n < 10; n++) s = choose(s, ids(s)[0]);
  assert.deepEqual(kinds(group(s, 1)), ["hdFlip"]);
  selectTeam(s, 1);
  flush(s);
  const repaired = shipOf(s, 0);
  assert.equal(repaired.damage, 1);
  assert.equal(repaired.exhausted, false);
  assert.ok(repaired.code.endsWith(":B"), "flipped to its Upgraded side");
  // 2B's Action: choose a group.
  s = epicTable([1, 1], 37);
  stageTwo(s);
  s.progress = 5;
  const before = group(s, 1).encounterDeck.length;
  run(s, fx("hdWarshipAction", { player: 0 }));
  assert.deepEqual(ids(s), ["group-0", "group-1"]);
  s = choose(s, "group-1");
  assert.equal(s.progress, 0);
  assert.equal(group(s, 1).encounterDeck.length, before + 1);
  assert.ok(group(s, 1).encounterDeck.includes(HD.warship));
  assert.equal(
    group(s, 1).huntDreadnaught!.setAside.filter((c) => c === HD.warship)
      .length,
    3,
  );
  assert.equal(
    s.huntDreadnaught!.setAside.filter((c) => c === HD.warship).length,
    4,
  );
});

test("A group whose last player is eliminated is out of the hunt: the other groups play on, and the players lose only when every group is out", () => {
  let s = epicTable([1, 1, 1], 41);
  selectTeam(s, 1);
  s.threat = 50;
  s.table!.seats[0].threat = 50;
  s = applyAction(reload(s), { type: "NEXT" });
  assert.equal(group(s, 1).status, "lost");
  assert.match(
    group(s, 1).reason!,
    /^Every player of the second group is eliminated: the group is out of the hunt\.$/,
  );
  assert.equal(s.status, "playing");
  assert.notEqual(s.epicTeam, 1);
  assert.equal(group(s, 0).status, "playing");
  assert.equal(group(s, 2).status, "playing");
  // The turns go on between the two groups still playing.
  s = reload(s);
  const seen = new Set<number>();
  for (let n = 0; n < 400 && s.status === "playing" && seen.size < 2; n++) {
    s = autoplay(s, 1);
    seen.add(s.epicTeam!);
  }
  assert.ok(!seen.has(1), "the group that is out never plays");
  // Every group out: the players lose.
  s = epicTable([1, 1], 43);
  for (const i of [0, 1]) {
    selectTeam(s, i);
    s.threat = 50;
    s.table!.seats[0].threat = 50;
    s = applyAction(reload(s), { type: "NEXT" });
  }
  assert.equal(s.status, "lost");
  assert.match(
    s.reason!,
    /Every group is eliminated: the Dreadnaught escapes, and the players lose the game\./,
  );
  for (const t of epicTeams(s)) assert.equal(t.status, "lost");
});

test("Saves, the panel, seeded epic games and Try again", () => {
  const s = epicTable([2, 1], 47);
  const ok = () => validateSave(JSON.parse(JSON.stringify(s)));
  assert.equal(ok(), true);
  group(s, 1).huntDreadnaught!.globalPlayers = 4;
  assert.equal(ok(), false);
  group(s, 1).huntDreadnaught!.globalPlayers = 3;
  s.huntDreadnaught!.placed = -1;
  assert.equal(ok(), false);
  s.huntDreadnaught!.placed = 2;
  assert.equal(ok(), true);
  const q = huntDreadnaughtPublicState(s)!;
  assert.equal(q.epic!.questPoints, 24);
  assert.equal(q.epic!.health, 45);
  assert.equal(q.epic!.progress, 2);
  assert.deepEqual(
    q.epic!.groups.map((g) => [g.name, g.active, g.players, g.stage]),
    [
      ["The first group", true, 2, 1],
      ["The second group", false, 1, 1],
    ],
  );
  // Seeded games keep valid saves and one global player count.
  for (const [sizes, seed] of [
    [[1, 1], 51],
    [[2, 2, 1], 53],
  ] as [number[], number][]) {
    let g = epicGroups(sizes, seed);
    for (let i = 0; i < 160 && g.status === "playing"; i++) {
      g = reload(autoplay(g, 1));
      assert.ok(
        epicTeams(g).every(
          (t) =>
            t.huntDreadnaught!.globalPlayers ===
            sizes.reduce((n, x) => n + x, 0),
        ),
      );
    }
  }
  const again = retryAdventure(epicGroups([1, 2, 1], 59));
  assert.equal(again.epic!.kind, "dreadnaught");
  assert.deepEqual(
    epicTeams(again).map((t) => t.table!.seats.length),
    [1, 2, 1],
  );
  void card;
  void make;
  void firstPlayer;
});
