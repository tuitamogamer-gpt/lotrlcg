import test from "node:test";
import assert from "node:assert/strict";
import { createGame, restoreSave, validateSave } from "../src/game/engine";
import { STARTERS } from "../src/game/cards";
import { syncSeat } from "../src/game/table";
import { flush } from "../src/game/effects";
import { win } from "../src/game/board";
import { retryAdventure } from "../src/game/campaign";
import { epicTeams, selectTeam } from "../src/game/epic";
import {
  COMPETITIVE_BARRIERS,
  phaseGroup,
  teamScore,
} from "../src/game/competitive";
import { fellowshipEventOf } from "../src/game/fellowship-event-support";
import { WQ } from "../src/game/wizards-quest-support";
import { autoplay } from "./nightmare-fixtures";
import type { GameState, ScenarioId } from "../src/game/types";

const SCENARIOS: ScenarioId[] = [
  "the-wizards-quest",
  "the-woodland-realm",
  "the-mines-of-moria",
  "escape-from-khazad-dum",
];
function reload(s: GameState): GameState {
  syncSeat(s);
  const raw = JSON.parse(JSON.stringify(s));
  assert.ok(validateSave(raw), "the competitive save validates");
  return restoreSave(raw)!;
}
const ok = (s: GameState) => validateSave(JSON.parse(JSON.stringify(s)));
/** Every player of the active team is eliminated. */
function lose(s: GameState, reason: string) {
  s.status = "lost";
  s.reason = reason;
}
function competitive(
  scenarioId: ScenarioId = "the-wizards-quest",
  size = 1,
  seed = 7,
  advancedBuild = false,
) {
  const seats = () =>
    STARTERS.slice(0, size).map((d) => ({
      deckId: d.id,
      heroes: [...d.heroes],
    }));
  const d = STARTERS[0];
  return createGame(seed, d.cards, d.heroes, d.id, {
    scenarioId,
    epic: [seats(), seats()],
    competitive: true,
    advancedBuild,
  });
}
/** Autoplay until the condition holds (the turns are one autoplay step each). */
function until(s: GameState, done: (s: GameState) => boolean, limit = 3000) {
  for (let n = 0; !done(s); n++) {
    assert.ok(n < limit, "the competitive game reaches the expected point");
    assert.equal(s.status, "playing");
    s = autoplay(s, 1);
  }
  return reload(s);
}
const at =
  (team: number, round: number, phase: GameState["phase"]) => (s: GameState) =>
    s.epic?.active === team && s.round === round && s.phase === phase;

test("Setup: two teams of one or two players at a Fellowship event scenario; the other team builds each team's scenario; other team sizes and scenarios are refused", () => {
  for (const scenarioId of SCENARIOS)
    for (const size of [1, 2]) {
      const s = competitive(scenarioId, size);
      assert.equal(s.epic!.kind, "competitive");
      assert.deepEqual(
        epicTeams(s).map((t) => [
          t.scenarioId,
          t.epicTeam,
          t.table!.seats.length,
        ]),
        [
          [scenarioId, 0, size],
          [scenarioId, 1, size],
        ],
      );
      assert.ok(
        s.log.some((l) => /^Competitive mode: two teams of/.test(l.text)),
      );
      assert.ok(ok(s));
    }
  // The first team's stage choice is the second team's decision.
  let s = competitive("the-woodland-realm", 1, 9);
  s = until(s, (x) => !!x.choice);
  assert.match(
    s.choice!.title,
    /^The Woodland Realm · Choose the stage 2 quest card · the second team$/,
  );
  const d = STARTERS[0];
  const seats = (n: number) =>
    STARTERS.slice(0, n).map((x) => ({ deckId: x.id, heroes: [...x.heroes] }));
  for (const epic of [[seats(1), seats(2)], [seats(3), seats(3)], [seats(1)]])
    assert.throws(
      () =>
        createGame(1, d.cards, d.heroes, d.id, {
          scenarioId: "the-wizards-quest",
          epic,
          competitive: true,
        }),
      /competitive mode needs two teams of one or two players/,
    );
  assert.throws(
    () =>
      createGame(1, d.cards, d.heroes, d.id, {
        scenarioId: "mirkwood",
        epic: [seats(1), seats(1)],
        competitive: true,
      }),
    /competitive mode needs two teams/,
  );
  assert.throws(
    () =>
      createGame(1, d.cards, d.heroes, d.id, {
        scenarioId: "the-wizards-quest",
        competitive: true,
      }),
    /competitive mode needs two teams/,
  );
});

test("The phase groups: the first team plays resource and planning, then the second team; then quest and travel; then encounter, combat and refresh", () => {
  let s = competitive("the-mines-of-moria", 1, 11);
  let last = `${s.epic!.active}:${s.round}:${phaseGroup(s)}`;
  const turns: string[] = [last];
  for (let n = 0; n < 4000 && s.status === "playing" && s.round < 3; n++) {
    s = autoplay(s, 1);
    const key = `${s.epic!.active}:${s.round}:${phaseGroup(s)}`;
    if (key !== last) turns.push((last = key));
  }
  assert.deepEqual(turns.slice(0, 15), [
    "0:0:1",
    "1:0:1",
    "0:1:1",
    "1:1:1",
    "0:1:2",
    "1:1:2",
    "0:1:3",
    "1:1:3",
    "0:2:1",
    "1:2:1",
    "0:2:2",
    "1:2:2",
    "0:2:3",
    "1:2:3",
    "0:3:1",
  ]);
  assert.deepEqual(COMPETITIVE_BARRIERS, [
    "nextRound",
    "startQuest",
    "startEncounter",
  ]);
});

test("The first team completes its scenario: the second team plays through the same phase group, and wins only by completing its own with a lower score", () => {
  // The second team does not finish: the first team wins.
  let s = until(competitive("the-wizards-quest", 1, 13), at(0, 2, "quest"));
  win(s, "The first team defeats its stage 3.");
  flush(s);
  assert.equal(s.epic!.active, 1, "the second team plays the phase group");
  assert.equal(epicTeams(s)[0].status, "won");
  assert.equal(s.epic!.result, undefined);
  s = until(s, (x) => x.status !== "playing" || phaseGroup(x) === 3);
  assert.equal(s.epic!.result!.winner, 0);
  assert.match(
    s.reason!,
    /^The first team wins the competitive game: it completes The Wizard's Quest first, in round 2 \(score \d+\)\.$/,
  );
  assert.deepEqual(
    epicTeams(s).map((t) => t.status),
    ["won", "lost"],
  );
  assert.ok(ok(s));
  // Both complete their scenarios in the same phase group: the lower score
  // wins, the same score ties.
  for (const [threats, winner] of [
    [[30, 20], 1],
    [[20, 30], 0],
    [[25, 25], null],
  ] as [number[], number | null][]) {
    let t = until(competitive("the-woodland-realm", 1, 17), at(0, 2, "quest"));
    epicTeams(t).forEach((g, i) => {
      g.threat = threats[i];
      g.table!.seats[0].threat = threats[i];
    });
    win(t, "The first team defeats its stage 3.");
    flush(t);
    assert.equal(t.epic!.active, 1);
    t.threat = threats[1];
    t.table!.seats[0].threat = threats[1];
    win(t, "The second team defeats its stage 3.");
    flush(t);
    const scores = epicTeams(t).map(teamScore);
    assert.equal(scores[0] - scores[1], threats[0] - threats[1]);
    assert.equal(t.epic!.result!.winner, winner);
    assert.match(
      t.reason!,
      winner === null
        ? /same score \(\d+\): the competitive game is a tie\.$/
        : new RegExp(
            `^Both teams complete their scenarios in the same phase group: the ${winner === 0 ? "first" : "second"} team wins with the lower score`,
          ),
    );
    assert.deepEqual(
      epicTeams(t).map((g) => g.status),
      winner === null
        ? ["won", "won"]
        : winner === 0
          ? ["won", "lost"]
          : ["lost", "won"],
    );
  }
});

test("The second team completes its scenario after the first team played the phase group: it wins at once", () => {
  let s = until(
    competitive("escape-from-khazad-dum", 1, 19),
    at(1, 2, "quest"),
  );
  win(s, "The second team defeats its stage 3.");
  flush(s);
  assert.equal(s.epic!.result!.winner, 1);
  assert.deepEqual(
    epicTeams(s).map((t) => t.status),
    ["lost", "won"],
  );
  assert.match(s.reason!, /^The second team wins the competitive game/);
});

test("Elimination: a single eliminated team loses to the surviving one; both eliminated in the same phase group both lose; the survivor completing its scenario also wins", () => {
  // The first team is eliminated; the second team survives the phase group.
  let s = until(competitive("the-mines-of-moria", 1, 23), at(0, 2, "quest"));
  lose(s, "Every player of the first team is eliminated.");
  flush(s);
  assert.equal(s.epic!.active, 1);
  s = until(s, (x) => x.status !== "playing" || phaseGroup(x) === 3);
  assert.equal(s.epic!.result!.winner, 1);
  assert.match(
    s.reason!,
    /^The first team is eliminated: the second team, the surviving team, wins the competitive game\.$/,
  );
  // Both eliminated in the same phase group.
  s = until(competitive("the-mines-of-moria", 1, 23), at(0, 2, "quest"));
  lose(s, "Every player of the first team is eliminated.");
  flush(s);
  lose(s, "Every player of the second team is eliminated.");
  flush(s);
  assert.equal(s.epic!.result!.winner, null);
  assert.deepEqual(
    epicTeams(s).map((t) => t.status),
    ["lost", "lost"],
  );
  assert.match(s.reason!, /^Both teams are eliminated in the same phase group/);
  // The first team is eliminated and the second completes its scenario.
  s = until(competitive("the-wizards-quest", 1, 29), at(0, 2, "quest"));
  lose(s, "Every player of the first team is eliminated.");
  flush(s);
  win(s, "The second team defeats its stage 3.");
  flush(s);
  assert.equal(s.epic!.result!.winner, 1);
  assert.match(s.reason!, /^The second team wins the competitive game/);
  // The second team is eliminated after the first team played the phase group.
  s = until(competitive("the-wizards-quest", 1, 31), at(1, 2, "quest"));
  lose(s, "Every player of the second team is eliminated.");
  flush(s);
  assert.equal(s.epic!.result!.winner, 0);
});

test("'The opposing team' effects are the other team's decisions; each team's 'number of players' counts its own players", () => {
  let s = until(competitive("the-wizards-quest", 2, 37), (x) =>
    /The opposing team/.test(x.choice?.title ?? ""),
  );
  assert.match(
    s.choice!.title,
    new RegExp(` · the ${s.epic!.active === 0 ? "second" : "first"} team$`),
  );
  // Cooperative play keeps the first player's label.
  const d = STARTERS[0];
  let c = createGame(37, d.cards, d.heroes, d.id, {
    scenarioId: "the-wizards-quest",
    seats: STARTERS.slice(0, 2).map((x) => ({
      deckId: x.id,
      heroes: [...x.heroes],
    })),
  });
  c = until(c, (x) => !!x.choice);
  assert.doesNotMatch(c.choice!.title, /the (first|second) team$/);
  // 1A adds Rhosgobel and a different 0 cost card for each player of the
  // team (2), not of both teams (4).
  s = until(competitive("the-wizards-quest", 2, 41), (x) => x.round === 1);
  for (const t of epicTeams(s))
    assert.equal(
      t.staging.filter((u) => u.code !== WQ.rhosgobel).length,
      2,
      `team ${t.epicTeam}`,
    );
});

test("Saves, the advanced build, Try again and seeded competitive games", () => {
  let s = until(competitive("the-woodland-realm", 2, 43, true), (x) =>
    /Advanced build/.test(x.choice?.title ?? ""),
  );
  assert.match(s.choice!.title, / · the second team$/);
  assert.deepEqual(fellowshipEventOf(s)!.advanced, []);
  // Malformed competitive states.
  const result = s.epic!.result;
  s.epic!.result = { winner: 0, text: "early" };
  assert.equal(ok(s), false, "no result while both games are playing");
  s.epic!.result = result;
  s.epic!.cityStrength = 3;
  assert.equal(ok(s), false);
  s.epic!.cityStrength = 0;
  assert.equal(ok(s), true);
  const other = s.epic!.teams[1]!;
  other.table!.seats.pop();
  assert.equal(ok(s), false, "2v2 teams have the same size");
  // Try again: the same teams and the advanced build.
  const again = retryAdventure(
    competitive("the-mines-of-moria", 2, 47, true),
    53,
  );
  assert.equal(again.epic!.kind, "competitive");
  assert.deepEqual(
    epicTeams(again).map((t) => [t.scenarioId, t.table!.seats.length]),
    [
      ["the-mines-of-moria", 2],
      ["the-mines-of-moria", 2],
    ],
  );
  assert.deepEqual(fellowshipEventOf(again)!.advanced, []);
  // Each team keeps its own game: switching teams moves the active state.
  const t = competitive("the-wizards-quest", 1, 59);
  selectTeam(t, 1);
  assert.equal(t.epicTeam, 1);
  assert.equal(t.epic!.teams[0]!.epicTeam, 0);
  assert.ok(ok(t));
  // Seeded games end with a decided result and valid saves.
  for (const [scenarioId, size, seed] of [
    ["the-wizards-quest", 1, 61],
    ["the-woodland-realm", 2, 67],
    ["the-mines-of-moria", 1, 71],
    ["escape-from-khazad-dum", 2, 73],
  ] as [ScenarioId, number, number][]) {
    let g = competitive(scenarioId, size, seed);
    for (let n = 0; n < 6000 && g.status === "playing"; n++) {
      g = autoplay(g, 1);
      if (n % 50 === 0) g = reload(g);
    }
    assert.notEqual(g.status, "playing", `${scenarioId} ends`);
    assert.ok(g.epic!.result, `${scenarioId} has a result`);
    assert.ok(epicTeams(g).every((x) => x.status !== "playing"));
    assert.ok(ok(g));
  }
});

test("Each team may play the scenario or its companion: The Wizard's Quest against The Woodland Realm, The Mines of Moria against Escape from Khazad-dûm", () => {
  const seats = () =>
    STARTERS.slice(0, 1).map((d) => ({ deckId: d.id, heroes: [...d.heroes] }));
  const d = STARTERS[0];
  for (const pair of [
    ["the-wizards-quest", "the-woodland-realm"],
    ["escape-from-khazad-dum", "the-mines-of-moria"],
  ] as ScenarioId[][]) {
    let s = createGame(79, d.cards, d.heroes, d.id, {
      scenarioId: pair[0],
      epic: [seats(), seats()],
      competitive: true,
      teamScenarios: pair,
    });
    assert.deepEqual(
      epicTeams(s).map((t) => t.scenarioId),
      pair,
    );
    assert.ok(ok(s));
    assert.ok(
      s.log.some((l) => / and /.test(l.text) && /race through/.test(l.text)),
    );
    // Saves refuse a scenario outside the pair.
    const other = s.epic!.teams[1]!;
    const saved = other.scenarioId;
    other.scenarioId = "the-mines-of-moria";
    if (pair[0] === "the-wizards-quest") assert.equal(ok(s), false);
    other.scenarioId = saved;
    // Try again keeps each team's scenario.
    assert.deepEqual(
      epicTeams(retryAdventure(s, 83)).map((t) => t.scenarioId),
      pair,
    );
    // A seeded game ends with a result.
    for (let n = 0; n < 6000 && s.status === "playing"; n++) {
      s = autoplay(s, 1);
      if (n % 60 === 0) s = reload(s);
    }
    assert.ok(s.epic!.result, `${pair.join(" against ")} has a result`);
  }
  assert.throws(
    () =>
      createGame(1, d.cards, d.heroes, d.id, {
        scenarioId: "the-wizards-quest",
        epic: [seats(), seats()],
        competitive: true,
        teamScenarios: ["the-wizards-quest", "the-mines-of-moria"],
      }),
    /competitive mode needs two teams/,
  );
});
