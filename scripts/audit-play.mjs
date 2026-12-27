import assert from "node:assert/strict";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { isDeepStrictEqual, parseArgs } from "node:util";
import { BUILT_IN_DECKS, card } from "../src/game/cards.ts";
import { applyAction, canPlay, createGame } from "../src/game/engine.ts";
import { epicTeams } from "../src/game/epic.ts";
import { nightmareSupported } from "../src/game/nightmare.ts";
import { SCENARIOS } from "../src/game/scenarios.ts";
import {
  newSagaCampaign,
  SAGA_CAMPAIGN_ORDER,
  SAGA_INSERTS,
  sagaForbiddenTitle,
} from "../src/game/saga-campaign.ts";
import { automatedScenarioId } from "../src/game/support.ts";
import { autoplay, reload } from "../tests/nightmare-fixtures.ts";
import { tacticalAction } from "./audit-policy.mjs";
import {
  DREAM_CHASER_SCENARIOS,
  greyHavensSimulationChoice,
  greyHavensSimulationAction,
} from "../tests/grey-havens-simulation-driver.ts";

const { values } = parseArgs({
  options: {
    seed: { type: "string", default: "7" },
    steps: { type: "string" },
    players: { type: "string", default: "1" },
    deck: { type: "string", default: "tactics" },
    "fallback-deck": { type: "string" },
    policy: { type: "string", default: "baseline" },
    "verify-replay": { type: "boolean" },
    recipe: { type: "string" },
    scenario: { type: "string" },
    mode: { type: "string" },
    report: { type: "string", default: "output/rules-audit/report.json" },
    complete: { type: "boolean" },
    trace: { type: "boolean" },
  },
});
const list = (text) => [...new Set(text.split(",").map((s) => s.trim()))];
function integer(text, max, name) {
  const n = Number(text);
  assert(
    Number.isInteger(n) && n >= 1 && n <= max,
    `Use ${name} from 1 to ${max}`,
  );
  return n;
}
const seeds = list(values.seed).map((s) => integer(s, 2147483647, "--seed"));
const maxSteps = integer(
  values.steps ?? (values.complete ? "500" : "12"),
  10000,
  "--steps",
);
const players = integer(values.players, 4, "--players");
assert(
  ["baseline", "tactical"].includes(values.policy),
  "Choose --policy baseline or tactical",
);
const tactical = values.policy === "tactical";
assert(
  !values["verify-replay"] || tactical,
  "Replay verification needs --policy tactical",
);
const catalog = JSON.parse(
  readFileSync(new URL("../public/scenarios.json", import.meta.url), "utf8"),
).map((r) => ({
  recipe: r.id,
  scenario: automatedScenarioId(r),
  mode: r.mode,
  campaign: r.campaign,
}));
assert.equal(
  new Set(catalog.map((r) => r.recipe)).size,
  catalog.length,
  "Duplicate recipe ID",
);
for (const { id } of SCENARIOS) {
  assert(
    catalog.some((r) => r.scenario === id && r.mode === "standard"),
    `Missing standard recipe: ${id}`,
  );
  if (nightmareSupported(id)) {
    assert(
      catalog.some(
        (r) => r.scenario === id && r.mode === "nightmare" && !r.campaign,
      ),
      `Missing Nightmare recipe: ${id}`,
    );
  }
}
let selected = catalog;
for (const filter of ["recipe", "scenario", "mode"]) {
  if (!values[filter]) continue;
  const wanted = list(values[filter]);
  for (const item of wanted)
    assert(
      catalog.some((r) => r[filter] === item),
      `Unknown ${filter}: ${item}`,
    );
  selected = selected.filter((r) => wanted.includes(r[filter]));
}
assert(selected.length, "No matching recipes");

// Give each additional player a distinct fellowship. Saga chapters reserve
// Aragorn, so prefer the other Core decks and the Dwarves Starter.
function tableFor(deckId) {
  const deck = BUILT_IN_DECKS.find((d) => d.id === deckId);
  assert(deck, `Unknown built-in deck: ${deckId}`);
  const decks = [deck];
  for (const d of BUILT_IN_DECKS) {
    if (decks.length === players) break;
    const taken = new Set([
      "Aragorn",
      ...decks.flatMap((x) => x.heroes.map((h) => card(h).name)),
    ]);
    if (!d.heroes.some((h) => taken.has(card(h).name))) decks.push(d);
  }
  assert.equal(decks.length, players, "Could not fill every seat");
  return {
    deck,
    seats: decks.map((d) => ({ deckId: d.id, heroes: d.heroes })),
  };
}
const primary = tableFor(values.deck);
const fallback = values["fallback-deck"] && tableFor(values["fallback-deck"]);
function setup(row, seed, { deck: d, seats }) {
  const options = {
    scenarioId: row.scenario,
    easy: row.mode === "easy",
    nightmare: row.mode === "nightmare",
    seats: players > 1 ? seats : undefined,
  };
  if (row.recipe === "Q99.09") options.epic = [seats, seats, seats];
  if (row.campaign) {
    options.playMode = "campaign";
    // Exercise each Saga recipe independently, with a minimal legal log.
    const chapter = SAGA_INSERTS.includes(row.scenario)
      ? 1
      : SAGA_CAMPAIGN_ORDER.indexOf(row.scenario);
    assert(chapter >= 0, "Missing campaign fixture");
    if (chapter) {
      const log = newSagaCampaign(
        seats.flatMap((p) => p.heroes),
        options.seats?.map((p) => p.heroes.length),
      );
      log.completed = SAGA_CAMPAIGN_ORDER.slice(0, chapter).map(
        (scenarioId) => ({
          scenarioId,
          score: 0,
          rounds: 1,
        }),
      );
      if (options.nightmare) {
        log.nightmare = true;
        options.nightmare = false;
      }
      options.campaign = log;
    }
  }
  return createGame(seed, d.cards, d.heroes, d.id, options);
}

const validCount = (n) => Number.isSafeInteger(n) && n >= 0;
function checkTable(state, row) {
  assert.equal(state.scenarioId, row.scenario, "Incorrect scenario");
  assert.equal(state.playMode, row.campaign ? "campaign" : "normal");
  assert.equal(!!state.nightmareMode, row.mode === "nightmare");
  assert.equal(!!state.easyMode, row.mode === "easy");
  const teams = epicTeams(state);
  assert.equal(teams.length, row.recipe === "Q99.09" ? 3 : 1);
  for (const game of teams) {
    const zones = new Map();
    const checkUnit = (u, zone) => {
      for (const c of [u, ...u.attachments]) {
        assert(c.id, `Missing physical ID for ${c.code} in ${zone}`);
        assert(
          !zones.has(c.id),
          `Repeated physical card ${c.code} (${c.id}) in ${zones.get(c.id)} and ${zone}`,
        );
        zones.set(c.id, zone);
        for (const k of ["owner", "controller"]) {
          if (c[k] !== undefined)
            assert(
              validCount(c[k]) && c[k] < players,
              `Invalid ${k} on ${c.code}`,
            );
        }
      }
      for (const k of ["resources", "damage", "progress"])
        assert(validCount(u[k]), `Invalid ${k} on ${u.code} in ${zone}`);
    };
    for (const u of game.staging) checkUnit(u, "staging");
    if (game.activeLocation) checkUnit(game.activeLocation, "active location");
    for (const u of game.extraActiveLocations ?? [])
      checkUnit(u, "extra active location");
    const active = game.table?.active ?? 0;
    assert(validCount(active) && active < players, "Invalid active player");
    assert.equal(game.table?.seats.length ?? 1, players);
    for (let i = 0; i < players; i++) {
      const seat = i === active ? game : game.table.seats[i];
      assert(validCount(seat.threat), "Invalid player threat");
      for (const zone of ["heroes", "allies", "hand", "engaged"])
        for (const u of seat[zone]) checkUnit(u, `player ${i + 1} ${zone}`);
    }
    if (game.choice) {
      const options = game.choice.options.map((o) => o.id);
      assert(options.length, "Decision has no options");
      assert.equal(
        new Set(options).size,
        options.length,
        "Ambiguous decision IDs",
      );
    }
  }
}

function actionFor(s) {
  if (tactical) return tacticalAction(s);
  const sailing = DREAM_CHASER_SCENARIOS.includes(s.scenarioId);
  if (s.choice) {
    const option =
      (sailing && greyHavensSimulationChoice(s)) ||
      s.choice.options.find((o) => o.id === "skip") ||
      s.choice.options.find((o) => o.id === "resolve") ||
      s.choice.options[0];
    return { type: "CHOOSE", id: option.id };
  }
  if (sailing) {
    const action = greyHavensSimulationAction(s);
    if (action) return action;
  }
  if (s.phase === "planning" && !s.escapeTest && !s.hideTest) {
    const ally = s.hand.find(
      (u) => card(u.code).type_code === "ally" && !canPlay(s, u),
    );
    if (ally) return { type: "PLAY", id: ally.id };
  }
}

function audit(row, seed) {
  // Only a chapter's explicit hero restriction can select the alternate
  // deck. Never retry a failed game or a lost game with another deck.
  const forbidden = row.campaign && sagaForbiddenTitle(row.scenario);
  const table =
    fallback &&
    forbidden &&
    primary.deck.heroes.some((code) => card(code).name === forbidden)
      ? fallback
      : primary;
  const result = {
    ...row,
    deckId: table.deck.id,
    seed,
    players,
    steps: 0,
    saves: 0,
    choices: 0,
    alliesPlayed: 0,
  };
  let s;
  const trace = [];
  const actions =
    tactical && (values.trace || values["verify-replay"]) ? [] : null;
  try {
    assert(row.scenario, "No registered engine scenario");
    s = setup(row, seed, table);
    while (true) {
      checkTable(s, row);
      const restored = reload(s);
      assert(restored, "The engine rejected its own save");
      assert.deepEqual(
        restored.choice,
        s.choice && JSON.parse(JSON.stringify(s.choice)),
        "Decision changed on restore",
      );
      assert.equal(
        restored.table?.active,
        s.table?.active,
        "Actor changed on restore",
      );
      assert.equal(restored.seed, s.seed, "Random state changed on restore");
      result.saves++;
      if (s.status !== "playing" || result.steps === maxSteps) break;
      const action = actionFor(restored);
      const turn = {
        step: result.steps,
        round: s.round,
        phase: s.phase,
        decision: s.choice?.title,
        action: action ?? "autoplay",
      };
      if (values.trace) console.log(row.recipe, seed, JSON.stringify(turn));
      trace.push(turn);
      if (trace.length > 6) trace.shift();
      if (s.choice) result.choices++;
      if (
        action?.type === "PLAY" &&
        s.hand.some(
          (u) => u.id === action.id && card(u.code).type_code === "ally",
        )
      )
        result.alliesPlayed++;
      actions?.push(action);
      // The existing Nightmare driver takes exactly one legal action in
      // ordinary phases. Feed it the save that a player would resume.
      s = action ? applyAction(restored, action) : autoplay(restored, 1);
      result.steps++;
    }
    result.round = s.round;
    result.status = s.status === "playing" ? "bounded" : s.status;
    if (actions && values.trace) result.actions = actions;
    if (values["verify-replay"]) {
      // The second game receives only the recorded moves. It neither calls
      // the policy again nor restores a snapshot from the first run.
      let replay = setup(row, seed, table);
      result.replayed = 0;
      for (const action of actions) {
        replay = applyAction(replay, action);
        result.replayed++;
      }
      assert(
        isDeepStrictEqual(
          JSON.parse(JSON.stringify(replay)),
          JSON.parse(JSON.stringify(s)),
        ),
        "Uninterrupted replay diverged from restored play",
      );
    }
    if (values.complete)
      assert.notEqual(result.status, "bounded", "Step budget reached");
  } catch (error) {
    result.status = "failed";
    result.error = error.message;
    result.trace = trace;
    result.replay = `node --import tsx scripts/audit-play.mjs --recipe ${row.recipe} --seed ${seed} --players ${players} --deck ${table.deck.id} --policy ${values.policy} --steps ${maxSteps}${values.complete ? " --complete" : ""}${values["verify-replay"] ? " --verify-replay" : ""} --trace --report output/rules-audit/replay.json`;
    console.error(row.recipe, seed, result.error, result.replay);
  }
  return result;
}

const runs = [];
const sum = (field) => runs.reduce((n, r) => n + r[field], 0);
const count = (status) => runs.filter((r) => r.status === status).length;
function report() {
  const summary = {
    recipes: new Set(runs.map((r) => r.recipe)).size,
    scenarios: new Set(runs.map((r) => r.scenario)).size,
    nightmare: runs.filter((r) => r.mode === "nightmare").length,
    campaigns: runs.filter((r) => r.campaign).length,
    runs: runs.length,
    steps: sum("steps"),
    saves: sum("saves"),
    choices: sum("choices"),
    alliesPlayed: sum("alliesPlayed"),
    won: count("won"),
    lost: count("lost"),
    bounded: count("bounded"),
    failed: count("failed"),
  };
  if (values["verify-replay"])
    summary.replayed = runs.reduce((n, r) => n + (r.replayed ?? 0), 0);
  writeFileSync(
    values.report,
    JSON.stringify(
      {
        summary,
        policy: values.policy,
        maxSteps,
        requested: seeds.length * selected.length,
        seats: primary.seats,
        fallbackSeats: fallback?.seats,
        runs,
      },
      null,
      2,
    ) + "\n",
  );
  return summary;
}
mkdirSync(dirname(values.report), { recursive: true });
for (const seed of seeds) {
  for (const row of selected) {
    runs.push(audit(row, seed));
    if (runs.length % 25 === 0) report();
  }
}
const summary = report();
console.log(JSON.stringify(summary), values.report);
if (summary.failed) process.exitCode = 1;
