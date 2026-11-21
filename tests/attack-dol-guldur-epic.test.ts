import test from "node:test";
import assert from "node:assert/strict";
import {
  applyAction,
  createGame,
  restoreSave,
  retryAdventure,
  validateSave,
} from "../src/game/engine";
import { STARTERS, card } from "../src/game/cards";
import { fx, make } from "../src/game/core";
import { flush } from "../src/game/effects";
import { addVictoryCard } from "../src/game/board";
import { epicTeams, selectTeam } from "../src/game/epic";
import {
  firstPlayer,
  forOwner,
  playerOrder,
  seatView,
} from "../src/game/table";
import {
  ADG,
  ADG_STAGE3,
  ADG_STAGE3_CODES,
  ATTACK_DOL_GULDUR_HOOKS,
  attackDolGuldurPublicState,
} from "../src/game/attack-dol-guldur";
import { autoplay } from "./nightmare-fixtures";
import {
  epicDrive,
  epicGame,
  epicPlanning,
  epicStage3,
  quietEpic,
} from "./attack-dol-guldur-fixtures";
import type { GameState, ScenarioId, Unit } from "../src/game/types";

const H = ATTACK_DOL_GULDUR_HOOKS;
const create = epicGame;
const drive = epicDrive;
const planning = epicPlanning;
const quiet = quietEpic;
const stage3 = epicStage3;
const D = STARTERS[0];
function reload(s: GameState) {
  const raw = JSON.parse(JSON.stringify(s));
  assert.ok(validateSave(raw), "the epic save validates");
  const restored = restoreSave(raw);
  assert.ok(restored);
  return restored;
}
const team = (s: GameState, i: number) => epicTeams(s)[i];
const city = (t: GameState) => t.attackDolGuldur!.cityStrength;
const quest = (t: GameState) => t.attackDolGuldur!.currentQuest;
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
const add = (t: GameState, code: string) => {
  const u = make(t, code);
  t.staging.push(u);
  return u;
};
const lieutenantAt = (t: GameState) =>
  t.staging.find((u) =>
    [ADG.bane, ADG.sorcerer, ADG.morlug, ADG.dweller].includes(u.code),
  );

/** Every team reaches the end of the round, which resolves team by team. */
function endRound(s: GameState) {
  for (const t of epicTeams(s)) t.queue.push(fx("endRound"));
  flush(s);
  return s;
}

test("Epic Multiplayer Mode: the setup card follows the reviewed scan", () => {
  const epic = card(ADG.epic);
  assert.equal(epic.type_code, "campaign");
  assert.match(
    epic.text!,
    /^Setup: Create 3 separate staging areas, each with its own quest deck and encounter deck\. Divide the players into 3 teams, one for each staging area\. One team puts Dol Guldur into play in their staging area, attaches a threat dial to it, and sets its value to 5\. Then, increase its value by 5 for each player at each stage\./,
  );
  assert.equal(epic.back_text!.split("\n").length, 4);
  assert.match(
    epic.back_text!,
    /the team with Dol Guldur in their staging area resolves the Forced effect on the stage 3 that was not in play at any stage this round\. Then, each team discards all progress from their stage 3 and advances to a new stage 3 of their choice\. Each team must choose a different stage\."/,
  );
  assert.match(
    epic.back_text!,
    /^Response: At the end of the round, a player who controls Host of Lórien or Power of Lórien may give control of that card to another player at any stage\.$/m,
  );
  assert.match(
    epic.back_text!,
    /If the last player at a stage is eliminated, the siege fails and the entire group loses the game\. At the end of the round, if Dol Guldur's city strength is 0 and there are no Lieutenant enemies in play at each stage, Dol Guldur is captured and the players win the game\.$/,
  );
});

test("Setup: three teams, each with its own staging area, quest deck and encounter deck; the third team holds Dol Guldur with a city strength of 5 plus 5 for each player at each stage", () => {
  for (const [sizes, seed] of [
    [[1, 1, 1], 3],
    [[2, 1, 3], 11],
    [[4, 4, 4], 29],
  ] as [number[], number][]) {
    const s = drive(create(sizes, seed), planning(1));
    const teams = epicTeams(s);
    const total = sizes.reduce((n, x) => n + x, 0);
    assert.equal(s.epic!.kind, "dol-guldur");
    assert.equal(s.epic!.cityStrength, 5 + 5 * total);
    teams.forEach((t, i) => {
      assert.equal(t.scenarioId, "attack-on-dol-guldur");
      assert.equal(t.epicTeam, i);
      assert.equal(t.table!.seats.length, sizes[i]);
      assert.equal(city(t), 5 + 5 * total, "one siege tracker");
      assert.equal(quest(t), ADG.golden);
      // Dol Guldur only at the third team; the others removed their copy.
      assert.equal(
        t.staging.filter((u) => u.code === ADG.city).length,
        i === 2 ? 1 : 0,
      );
      assert.equal(t.attackDolGuldur!.removed.includes(ADG.city), i !== 2);
      // Each team's own Power of Lórien and a Marauder for each of its players.
      assert.equal(t.staging.filter((u) => u.code === ADG.power).length, 1);
      assert.equal(
        t.staging.filter((u) => u.code === ADG.marauder).length +
          playerOrder(t).reduce(
            (n, p) =>
              n +
              seatView(t, p).engaged.filter((u) => u.code === ADG.marauder)
                .length,
            0,
          ),
        sizes[i],
      );
      for (const c of [
        ADG.host,
        ADG.bane,
        ADG.sorcerer,
        ADG.morlug,
        ADG.dweller,
      ])
        assert.ok(t.attackDolGuldur!.setAside.includes(c));
    });
    assert.match(
      texts(teams[2]),
      new RegExp(
        `the third team puts Dol Guldur into play in its staging area with a city strength of ${5 + 5 * total} \\(5, plus 5 for each of the ${total} players at each stage\\)`,
      ),
    );
    assert.match(
      texts(teams[0]),
      /the first team removes its copy of Dol Guldur/,
    );
    assert.match(
      texts(teams[0]),
      /^Epic multiplayer mode · the first team: Host of Lórien and the 4 Lieutenant enemies are set aside/m,
    );
    assert.doesNotMatch(texts(teams[0]), /Standard game mode/);
  }
  // Three teams of one to four players.
  for (const sizes of [
    [1, 1],
    [1, 1, 1, 1],
    [5, 1, 1],
    [1, 0, 1],
  ])
    assert.throws(
      () => create(sizes),
      /three teams of one to four players at The Siege of Annúminas or at Attack on Dol Guldur/,
    );
});

test("Turns: the teams take turns within each round, and Crossing the Anduin sends each team to a different stage 3", () => {
  // Three rounds at 1B: each team's own Forced effect places a resource at
  // the end of each round, so every team crosses the Anduin together.
  let s = quiet(drive(create([1, 1, 1], 7), planning(1)));
  for (const t of epicTeams(s)) {
    t.attackDolGuldur!.questResources = 2;
    t.progress = 0;
  }
  s = reload(s);
  const order: number[] = [];
  const stages: string[] = [];
  s = endRound(s);
  for (let n = 0; n < 200 && s.status === "playing" && s.choice; n++) {
    if (s.choice.title.includes("Advance to a stage 3 of your choice")) {
      order.push(s.epicTeam!);
      // The stages the earlier teams chose are no longer offered.
      for (const c of stages) assert.ok(!ids(s).includes(c));
      assert.equal(ids(s).length, 4 - stages.length);
      stages.push(ids(s)[0]);
      s = choose(s, ids(s)[0]);
    } else
      s = choose(
        s,
        ids(s).find((id) => ["skip", "discard", "keep"].includes(id)) ??
          ids(s)[0],
      );
  }
  assert.equal(s.status, "playing");
  assert.deepEqual(order, [0, 1, 2], "the end of the round in team order");
  assert.equal(new Set(stages).size, 3);
  assert.deepEqual(
    epicTeams(s).map((t) => quest(t)),
    stages,
  );
  for (const t of epicTeams(s)) {
    assert.equal(t.stage, 3);
    assert.equal(t.attackDolGuldur!.entered, 1);
    assert.ok(lieutenantAt(t), "each stage's Lieutenant is staged");
  }
  assert.match(texts(team(s, 1)), /begins for the second team\./);
});

test("The end of the round at stage 3: each team resolves its stage's Forced effect; the third team then resolves Dol Guldur's (the siege values at each stage), the stage not in play and its own advance, and the other teams advance to different stages when they next play", () => {
  let s = stage3([1, 2, 1]);
  const [a, b, c] = epicTeams(s);
  // Siege values at each stage: 2 + 3 + 1.
  a.attackDolGuldur!.siege = { round: 4, value: 2 };
  b.attackDolGuldur!.siege = { round: 4, value: 3 };
  c.attackDolGuldur!.siege = { round: 4, value: 1 };
  for (const t of [a, b, c]) t.progress = 7;
  const start = city(a);
  s = endRound(s);
  // The first team's 3B: 5 progress (2 are left, too few for the bonus).
  assert.equal(s.epicTeam, 0);
  assert.match(
    s.choice!.title,
    /^3B The Siege of Dol Guldur · Remove 5 progress/,
  );
  s = choose(s, "progress");
  assert.equal(s.epicTeam, 1);
  assert.match(s.choice!.title, /^3D The Tower of Sorcery/);
  s = choose(s, "progress");
  assert.equal(s.epicTeam, 2);
  assert.match(s.choice!.title, /^3F Battle Under the Trees/);
  s = choose(s, "progress");
  // Dol Guldur: 6 siege at each stage; then 3H, not in play at any stage,
  // resolves its penalty (no ally to discard), then the third team advances.
  assert.equal(city(s), start - 6);
  assert.match(
    texts(s),
    /Siege value 6 this round at each stage: Dol Guldur's city strength falls to/,
  );
  assert.match(
    texts(s),
    /Epic Multiplayer Mode: 3H Dungeons of the Necromancer was not in play at any stage this round; with no progress on it, its Forced effect: each player discards an ally he controls\./,
  );
  assert.match(
    s.choice!.title,
    /^Epic Multiplayer Mode · Advance to a new stage 3/,
  );
  assert.deepEqual(
    ids(s).sort(),
    [ADG.siege, ADG.tower, ADG.dungeons].sort(),
    "any stage but its own: the other teams have not advanced yet",
  );
  assert.match(
    s.choice!.options.find((o) => o.id === ADG.siege)!.label,
    /the first team's stage this round/,
  );
  // The others discard their allies (3H's penalty: each player at each
  // stage) and advance when they next play, before their next round.
  assert.deepEqual(kinds(team(s, 0)), [
    "adgDiscardAlly",
    "adgRotate",
    "nextRound",
  ]);
  assert.deepEqual(kinds(team(s, 1)), [
    "adgDiscardAlly",
    "adgDiscardAlly",
    "adgRotate",
    "nextRound",
  ]);
  s = choose(s, ADG.siege);
  assert.equal(quest(team(s, 2)), ADG.siege);
  assert.equal(team(s, 2).progress, 0, "the progress is discarded");
  assert.equal(lieutenantAt(team(s, 2))!.code, ADG.bane);
  assert.match(
    texts(team(s, 2)),
    /Epic Multiplayer Mode: 2 progress are discarded from Battle Under the Trees\./,
  );
  // The first team: not its own stage nor the third team's new one.
  assert.equal(s.epicTeam, 0);
  assert.equal(s.round, 4);
  assert.deepEqual(ids(s).sort(), [ADG.tower, ADG.trees, ADG.dungeons].sort());
  s = choose(s, ADG.tower);
  assert.equal(quest(s), ADG.tower);
  assert.equal(lieutenantAt(s)!.code, ADG.sorcerer);
  assert.equal(s.round, 5, "then the first team's next round begins");
  // The second team advances when it next plays: 3C is its own and the first
  // team's, 3A the third team's.
  selectTeam(s, 1);
  assert.deepEqual(kinds(s), [
    "adgDiscardAlly",
    "adgDiscardAlly",
    "adgRotate",
    "nextRound",
  ]);
  s.epic!.held = [0, 2];
  s.epic!.pass = [1];
  flush(s);
  assert.deepEqual(ids(s).sort(), [ADG.trees, ADG.dungeons].sort());
  s = choose(s, ADG.dungeons);
  assert.deepEqual(
    epicTeams(s).map((t) => quest(t)),
    [ADG.tower, ADG.dungeons, ADG.siege],
  );
});

/** Give a player at a team the listed cards in hand. */
function inHand(t: GameState, p: number, codes: string[]) {
  forOwner(t, p, () => {
    for (const code of codes) {
      const u = make(t, code);
      u.owner = p;
      t.hand.push(u);
    }
  });
}
/** Give a player at a team the listed allies in play. */
function inPlay(t: GameState, p: number, codes: string[]): Unit[] {
  const out: Unit[] = [];
  forOwner(t, p, () => {
    for (const code of codes) {
      const u = make(t, code);
      u.owner = p;
      t.allies.push(u);
      out.push(u);
    }
  });
  return out;
}

test("Each player at each stage: the stage 3 penalties reach every team's players, the active team's at once and the others' when they next play", () => {
  // 3D: each player at each stage keeps 1 card in hand.
  let s = stage3([1, 2, 1]);
  for (const t of epicTeams(s))
    for (const p of playerOrder(t)) inHand(t, p, ["01013", "01014", "01015"]);
  run(s, fx("adgPenalty", { code: ADG.tower, player: firstPlayer(s) }));
  assert.match(s.choice!.title, /^The Tower of Sorcery · Keep 1 card/);
  s = choose(s, ids(s)[0]);
  assert.equal(seatView(s, firstPlayer(s)).hand.length, 1);
  assert.deepEqual(kinds(team(s, 1)), ["adgKeepOne", "adgKeepOne"]);
  assert.deepEqual(kinds(team(s, 2)), ["adgKeepOne"]);
  selectTeam(s, 1);
  flush(s);
  s = choose(s, ids(s)[0]);
  s = choose(s, ids(s)[0]);
  for (const p of playerOrder(s)) assert.equal(seatView(s, p).hand.length, 1);
  // 3F: each player at each stage is ambushed from his own team's
  // encounter deck.
  s = stage3([1, 1, 1]);
  for (const [i, t] of epicTeams(s).entries())
    t.encounterDeck = [
      ADG.woods,
      [ADG.archer, ADG.olog, ADG.warg][i],
      ADG.gate,
    ];
  run(s, fx("adgPenalty", { code: ADG.trees, player: firstPlayer(s) }));
  s = settle(s);
  for (const i of [1, 2]) {
    selectTeam(s, i);
    flush(s);
    s = settle(s);
  }
  epicTeams(s).forEach((t, i) => {
    const p = firstPlayer(t);
    assert.deepEqual(
      seatView(t, p).engaged.map((u) => u.code),
      [[ADG.archer, ADG.olog, ADG.warg][i]],
    );
    assert.ok(t.encounterDiscard.includes(ADG.woods));
  });
  // 3H: each player at each stage discards an ally.
  s = stage3([1, 1, 1]);
  for (const t of epicTeams(s)) inPlay(t, firstPlayer(t), ["01013"]);
  run(s, fx("adgPenalty", { code: ADG.dungeons, player: firstPlayer(s) }));
  s = settle(s);
  for (const i of [1, 2]) {
    selectTeam(s, i);
    flush(s);
    s = settle(s);
  }
  for (const t of epicTeams(s))
    assert.equal(seatView(t, firstPlayer(t)).allies.length, 0);
  // 3B: one siege tracker for every team.
  s = stage3([1, 1, 1]);
  const before = city(s);
  run(s, fx("adgPenalty", { code: ADG.siege, player: firstPlayer(s) }));
  for (const t of epicTeams(s)) assert.equal(city(t), before + 3);
  assert.equal(s.epic!.cityStrength, before + 3);
  reload(s);
});
function settle(s: GameState) {
  for (
    let n = 0;
    s.status === "playing" && (s.choice || s.flow?.pending);
    n++
  ) {
    assert.ok(n < 300, "the epic decisions terminate");
    s = applyAction(
      reload(s),
      s.flow?.pending
        ? { type: "CONTINUE", stepId: s.flow.pending.id }
        : {
            type: "CHOOSE",
            id:
              s.choice!.options.find((o) =>
                ["other", "skip", "keep", "resolve", "undefended"].includes(
                  o.id,
                ),
              )?.id ?? s.choice!.options[0].id,
          },
    );
  }
  return s;
}

test("Bonuses at any stage: 3B lowers the one city strength, 3F destroys a non-unique enemy at any stage (its siege value counts this round), 3D and 3H choose a player at any stage", () => {
  let s = stage3([1, 1, 1]);
  const before = city(s);
  run(s, fx("adgBonus", { code: ADG.siege, player: firstPlayer(s) }));
  for (const t of epicTeams(s)) assert.equal(city(t), before - 3);
  // 3F: an enemy at another stage is destroyed there at once.
  s = stage3([1, 1, 1]);
  const olog = add(team(s, 2), ADG.olog);
  const warg = add(s, ADG.warg);
  run(s, fx("adgBonus", { code: ADG.trees, player: firstPlayer(s) }));
  assert.ok(ids(s).includes(warg.id));
  assert.ok(ids(s).includes(`2:${olog.id}`));
  // The Lieutenants are unique.
  assert.ok(!ids(s).some((id) => id.endsWith(lieutenantAt(team(s, 1))!.id)));
  assert.match(
    s.choice!.options.find((o) => o.id === `2:${olog.id}`)!.label,
    /^Destroy Mirkwood Olog-hai \(the third team\)$/,
  );
  s = choose(s, `2:${olog.id}`);
  const third = team(s, 2);
  assert.ok(!third.staging.some((u) => u.code === ADG.olog));
  assert.deepEqual(third.attackDolGuldur!.siege, { round: 4, value: 3 });
  assert.match(
    texts(third),
    /Battle Under the Trees \(the first team\): Mirkwood Olog-hai is destroyed\./,
  );
  // Dol Guldur's Forced effect counts it with the siege at each stage.
  selectTeam(s, 2);
  run(s, fx("adgCityForced", { player: firstPlayer(s) }));
  assert.equal(city(s), before - 3);
  // 3D: a player at another stage searches his deck when his team next plays.
  s = stage3([1, 2, 1]);
  run(s, fx("adgBonus", { code: ADG.tower, player: firstPlayer(s) }));
  assert.match(
    s.choice!.title,
    /^The Tower of Sorcery · Choose a player at any stage/,
  );
  assert.equal(ids(s).length, 4, "the 4 players at each stage");
  const other = ids(s).find((id) => id.startsWith("1:"))!;
  s = choose(s, other);
  assert.equal(kinds(team(s, 1)).join(), "adgTutor");
  assert.equal(team(s, 1).queue[0].player, Number(other.slice(2)));
  assert.match(
    texts(s),
    /is chosen and resolves the search when that team next plays\./,
  );
  // 3H: the active team's own player resolves at once.
  s = stage3([1, 1, 1]);
  forOwner(s, firstPlayer(s), () => {
    s.deck = ["01013", "01016"];
  });
  run(s, fx("adgBonus", { code: ADG.dungeons, player: firstPlayer(s) }));
  s = choose(s, String(firstPlayer(s)));
  s = choose(s, "01013");
  assert.ok(seatView(s, firstPlayer(s)).allies.some((u) => u.code === "01013"));
  reload(s);
});

test("The siege tracker: one city strength for every team; at 0 each Lieutenant at each stage loses indestructible; a new stage's Lieutenant attacks at 10 or lower", () => {
  let s = stage3([1, 1, 1]);
  for (const t of epicTeams(s)) {
    const lt = lieutenantAt(t)!;
    assert.equal(H.indestructible!(t, lt), true);
  }
  run(s, fx("adgBonus", { code: ADG.siege, player: firstPlayer(s) }));
  // Every team's tracker and the epic state agree, and the save checks it.
  s.attackDolGuldur!.cityStrength = 0;
  assert.equal(validateSave(JSON.parse(JSON.stringify(s))), false);
  for (const t of epicTeams(s)) t.attackDolGuldur!.cityStrength = 0;
  s.epic!.cityStrength = 0;
  s = reload(s);
  for (const t of epicTeams(s))
    assert.equal(H.indestructible!(t, lieutenantAt(t)!), false);
  // 3G's When Revealed at 10: Dungeon Dweller attacks each player in turn.
  s = stage3([2, 1, 1]);
  for (const t of epicTeams(s)) t.attackDolGuldur!.cityStrength = 10;
  s.epic!.cityStrength = 10;
  run(s, fx("adgEnterStage3", { code: ADG.dungeons, player: firstPlayer(s) }));
  assert.equal(
    s.queue.filter((e) => e.kind === "immediateAttack").length +
      (s.combat ? 1 : 0),
    2,
    "an immediate attack against each player",
  );
  // At 11 it does not.
  s = stage3([2, 1, 1]);
  for (const t of epicTeams(s)) t.attackDolGuldur!.cityStrength = 11;
  s.epic!.cityStrength = 11;
  run(s, fx("adgEnterStage3", { code: ADG.dungeons, player: firstPlayer(s) }));
  assert.equal(s.combat, null);
  assert.ok(!s.queue.some((e) => e.kind === "immediateAttack"));
  assert.equal(lieutenantAt(s)!.code, ADG.dweller);
  // A Lieutenant in any team's victory display stays there.
  s = stage3([1, 1, 1]);
  addVictoryCard(team(s, 1), ADG.dweller);
  run(s, fx("adgChooseStage3", { player: firstPlayer(s) }));
  assert.match(
    s.choice!.options.find((o) => o.id === ADG.dungeons)!.label,
    /· in the victory display/,
  );
  s = choose(s, ADG.dungeons);
  assert.equal(lieutenantAt(s), undefined);
  assert.match(texts(s), /Dungeon Dweller is in the victory display\./);
  reload(s);
});

test("The win and the loss: Dol Guldur is captured when its city strength is 0 and no Lieutenant is in play at each stage; the last player at a stage eliminated loses for every team", () => {
  // A Lieutenant at another stage keeps the siege going.
  let s = stage3([1, 1, 1]);
  for (const t of epicTeams(s)) t.attackDolGuldur!.cityStrength = 0;
  s.epic!.cityStrength = 0;
  s.staging = s.staging.filter(
    (u) => !lieutenantAt(s) || u !== lieutenantAt(s),
  );
  team(s, 2).staging = team(s, 2).staging.filter(
    (u) => u !== lieutenantAt(team(s, 2)),
  );
  run(s, fx("adgWinCheck", { player: firstPlayer(s) }));
  assert.equal(s.status, "playing");
  // With none at any stage, every team wins at the end of the round.
  team(s, 1).staging = team(s, 1).staging.filter(
    (u) => u !== lieutenantAt(team(s, 1)),
  );
  s = reload(s);
  s = endRound(s);
  assert.equal(s.status, "won");
  assert.match(
    s.reason!,
    /no Lieutenant enemy is in play at any stage at the end of the round: Dol Guldur is captured/,
  );
  for (const t of epicTeams(s)) assert.equal(t.status, "won");
  // The last player at a stage is eliminated: every team loses.
  s = stage3([1, 2, 1]);
  selectTeam(s, 2);
  s.threat = 50;
  s.table!.seats[firstPlayer(s)].threat = 50;
  s = applyAction(reload(s), { type: "NEXT" });
  assert.equal(s.status, "lost");
  assert.match(
    s.reason!,
    /^The last player of the third team is eliminated: the siege fails and the entire group loses the game\.$/,
  );
  for (const t of epicTeams(s)) assert.equal(t.status, "lost");
});

test("1B's Response: the players at this stage raise their threat by 1 to choose a stage, whose players each draw 1 card and add 1 resource to a hero", () => {
  let s = quiet(drive(create([1, 2, 1], 13), planning(1)));
  const third = team(s, 2);
  const hand = playerOrder(third).map((p) => seatView(third, p).hand.length);
  const threat = s.table!.seats[firstPlayer(s)].threat;
  const others = team(s, 1).table!.seats.map((x) => x.threat);
  run(s, fx("adgGoldenResponse", { player: firstPlayer(s) }));
  assert.match(
    s.choice!.title,
    /^Assault on the Golden Wood · Raise each player's threat by 1 to choose a stage: each player at that stage draws 1 card and adds 1 resource to a hero\?/,
  );
  assert.deepEqual(ids(s), ["team-0", "team-1", "team-2", "skip"]);
  s = choose(s, "team-2");
  assert.equal(s.table!.seats[firstPlayer(s)].threat, threat + 1);
  assert.deepEqual(
    team(s, 1).table!.seats.map((x) => x.threat),
    others,
    "only the players at this stage pay",
  );
  assert.deepEqual(kinds(team(s, 2)), ["draw", "adgResource"]);
  selectTeam(s, 2);
  flush(s);
  assert.deepEqual(
    playerOrder(s).map((p) => seatView(s, p).hand.length),
    hand.map((n) => n + 1),
  );
  reload(s);
});

test("Epic Multiplayer Mode's Response: at the end of the round a player who controls Host of Lórien or Power of Lórien may give control of it to another player at any stage", () => {
  let s = stage3([1, 2, 1]);
  const p = firstPlayer(s);
  // The first team's player controls Host of Lórien (damaged) and Power of Lórien.
  s.attackDolGuldur!.setAside = s.attackDolGuldur!.setAside.filter(
    (c) => c !== ADG.host,
  );
  const [host] = inPlay(s, p, [ADG.host]);
  host.damage = 2;
  s.attackDolGuldur!.lorien = { player: p };
  s.encounterDiscard = s.encounterDiscard.filter((c) => c !== ADG.power);
  // The third team controls its own Power of Lórien.
  const third = team(s, 2);
  third.attackDolGuldur!.lorien = { player: firstPlayer(third) };
  third.encounterDiscard = third.encounterDiscard.filter(
    (c) => c !== ADG.power,
  );
  s = reload(s);
  const roundEnd = H.roundEnd!(s).map((e) => e.kind);
  assert.equal(roundEnd.at(-1), "adgLorienOffer");
  run(s, fx("adgLorienOffer", { player: p }));
  assert.match(
    s.choice!.title,
    /^Epic Multiplayer Mode · Give control of Host of Lórien to another player at any stage\?/,
  );
  // Every player at each stage but its controller.
  assert.deepEqual(ids(s), ["keep", "give-1-0", "give-1-1", "give-2-0"]);
  s = choose(s, "give-1-1");
  assert.equal(seatView(s, p).allies.length, 0);
  const moved = seatView(team(s, 1), 1).allies.find(
    (u) => u.code === ADG.host,
  )!;
  assert.ok(moved);
  assert.equal(moved.damage, 2, "its tokens stay with it");
  assert.match(texts(team(s, 1)), /Host of Lórien arrives from the first team/);
  assert.equal(attackDolGuldurPublicState(s)!.hostOfLorien, "given");
  // Then Power of Lórien, to the third team's player: two copies there.
  assert.match(s.choice!.title, /Give control of Power of Lórien/);
  s = choose(s, "give-2-0");
  assert.equal(s.attackDolGuldur!.lorien, null);
  assert.equal(attackDolGuldurPublicState(s)!.lorien, "given");
  assert.deepEqual(team(s, 2).attackDolGuldur!.lorien, { player: 0 });
  assert.deepEqual(team(s, 2).attackDolGuldur!.lorienGiven, [0]);
  s = reload(s);
  // At the third team, each copy cancels one revealed encounter card.
  selectTeam(s, 2);
  const options = H.revealOptions!(s, ADG.rage, "encounter");
  assert.deepEqual(
    options.map((o) => o.id),
    ["adg-power"],
    "one option for each controller",
  );
  run(s, ...options[0].effects);
  assert.deepEqual(s.attackDolGuldur!.lorien, { player: 0 });
  assert.equal(s.attackDolGuldur!.lorienGiven, undefined);
  assert.equal((s.victoryCards ?? []).filter((c) => c === ADG.power).length, 1);
  assert.equal(H.revealOptions!(s, ADG.rage, "encounter").length, 1);
  assert.equal(attackDolGuldurPublicState(s)!.lorien, "controlled");
  // Two copies, then the controller's elimination discards each of them.
  s.attackDolGuldur!.lorienGiven = [0];
  H.playerEliminated!(s, 0);
  assert.equal(s.attackDolGuldur!.lorien, null);
  assert.equal(s.attackDolGuldur!.lorienGiven, undefined);
  assert.equal(s.encounterDiscard.filter((c) => c === ADG.power).length, 2);
});

test("Saves: the epic state validates as a whole; Dol Guldur at another team, a different siege tracker or the epic fields in a standard game are refused", () => {
  const s = stage3([1, 2, 1]);
  const ok = () => validateSave(JSON.parse(JSON.stringify(s)));
  assert.equal(ok(), true);
  // Dol Guldur moved to the first team.
  const dolGuldur = team(s, 2).staging.find((u) => u.code === ADG.city)!;
  team(s, 2).staging = team(s, 2).staging.filter((u) => u !== dolGuldur);
  s.staging.push(dolGuldur);
  assert.equal(ok(), false);
  s.staging = s.staging.filter((u) => u !== dolGuldur);
  team(s, 2).staging.push(dolGuldur);
  assert.equal(ok(), true);
  // One team's tracker differs.
  team(s, 1).attackDolGuldur!.cityStrength += 1;
  assert.equal(ok(), false);
  team(s, 1).attackDolGuldur!.cityStrength -= 1;
  // Given copies of Power of Lórien need a first copy.
  s.attackDolGuldur!.lorienGiven = [0];
  assert.equal(ok(), false);
  s.attackDolGuldur!.lorien = { player: 0 };
  assert.equal(ok(), true);
  s.attackDolGuldur!.lorienGiven = [];
  assert.equal(ok(), false);
  delete s.attackDolGuldur!.lorienGiven;
  s.attackDolGuldur!.entered = -1;
  assert.equal(ok(), false);
  s.attackDolGuldur!.entered = 3;
  assert.equal(ok(), true);
  // A standard game has neither field.
  const solo = createGame(5, D.cards, D.heroes, D.id, {
    scenarioId: "attack-on-dol-guldur" as ScenarioId,
  });
  assert.equal(validateSave(JSON.parse(JSON.stringify(solo))), true);
  for (const patch of [
    { entered: 1 },
    { lorien: { player: 0 }, lorienGiven: [0] },
  ]) {
    const raw = JSON.parse(JSON.stringify(solo));
    Object.assign(raw.attackDolGuldur, patch);
    assert.equal(validateSave(raw), false, JSON.stringify(patch));
  }
});

test("Public state: the panel shows each team's stage, players, progress and Lieutenant, where Dol Guldur is, the siege value at each stage and the stage not in play", () => {
  const s = stage3([1, 2, 1]);
  team(s, 1).progress = 4;
  s.attackDolGuldur!.siege = { round: 4, value: 2 };
  team(s, 2).attackDolGuldur!.siege = { round: 4, value: 3 };
  const q = attackDolGuldurPublicState(s)!;
  assert.equal(q.epic!.team, 0);
  assert.equal(q.epic!.siege, 5);
  assert.equal(q.epic!.unused, ADG.dungeons);
  assert.deepEqual(
    q.epic!.teams.map((t) => [
      t.name,
      t.active,
      t.side,
      t.players,
      t.progress,
      t.lieutenant,
      t.dolGuldur,
      t.advancing,
    ]),
    [
      ["The first team", true, "3B", 1, 0, ADG.bane, false, false],
      ["The second team", false, "3D", 2, 4, ADG.sorcerer, false, false],
      ["The third team", false, "3F", 1, 0, ADG.morlug, true, false],
    ],
  );
  // Not in a standard game.
  const solo = createGame(5, D.cards, D.heroes, D.id, {
    scenarioId: "attack-on-dol-guldur" as ScenarioId,
  });
  assert.equal(attackDolGuldurPublicState(solo)!.epic, undefined);
});

test("Seeded epic games: varied teams play on with valid saves at every step, and Try again sets up the same three teams", () => {
  for (const [sizes, seed, steps] of [
    [[1, 1, 1], 17, 160],
    [[2, 1, 2], 23, 160],
    [[1, 3, 1], 31, 120],
  ] as [number[], number, number][]) {
    let s = create(sizes, seed);
    for (let i = 0; i < steps && s.status === "playing"; i++) {
      s = reload(autoplay(s, 1));
      const cities = epicTeams(s).map((t) => city(t));
      assert.equal(new Set(cities).size, 1, "one siege tracker");
      assert.equal(cities[0], s.epic!.cityStrength);
      assert.equal(
        epicTeams(s).reduce(
          (n, t) => n + t.staging.filter((u) => u.code === ADG.city).length,
          0,
        ),
        1,
      );
    }
  }
  const s = create([2, 1, 1], 9);
  const again = retryAdventure(s);
  assert.equal(again.epic!.kind, "dol-guldur");
  assert.deepEqual(
    epicTeams(again).map((t) => t.table!.seats.length),
    [2, 1, 1],
  );
  assert.equal(again.epic!.cityStrength, 25);
  assert.ok(epicTeams(again)[2].staging.some((u) => u.code === ADG.city));
});

test("Rotation round after round: once every team has advanced, the three teams hold three different stage 3 cards, each a new one", () => {
  let s = stage3([1, 2, 3], undefined, 9);
  const seen = new Map<number, string[]>();
  for (let i = 0; i < 4000 && s.status === "playing" && seen.size < 2; i++) {
    s = autoplay(s, 1);
    if (i % 10 === 0) s = reload(s);
    const teams = epicTeams(s);
    const r = teams[0].round;
    if (
      !seen.has(r) &&
      teams.every((t) => t.round === r && t.attackDolGuldur!.entered === r - 1)
    )
      seen.set(r, teams.map(quest));
  }
  assert.equal(seen.size, 2);
  let previous = [ADG.siege, ADG.tower, ADG.trees];
  for (const [, stages] of [...seen].sort((a, b) => a[0] - b[0])) {
    assert.equal(new Set(stages).size, 3, "three different stages");
    stages.forEach((c, i) => assert.notEqual(c, previous[i], "a new stage"));
    assert.ok(stages.every((c) => ADG_STAGE3_CODES.includes(c)));
    previous = stages;
  }
});
