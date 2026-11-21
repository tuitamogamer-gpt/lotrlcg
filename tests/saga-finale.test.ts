import test from "node:test";
import assert from "node:assert/strict";
import { card, STARTERS } from "../src/game/cards";
import { win } from "../src/game/board";
import { flush } from "../src/game/effects";
import { make } from "../src/game/core";
import {
  applyAction,
  createGame,
  restoreSave,
  validateSave,
} from "../src/game/engine";
import { continueCampaign, retryAdventure } from "../src/game/campaign";
import { epicTeams, selectTeam } from "../src/game/epic";
import { lose } from "../src/game/nightmare-core";
import { fellowshipAragorn, ringBearer } from "../src/game/lotr-saga";
import {
  firstPlayer,
  forOwner,
  playerOrder,
  seatView,
} from "../src/game/table";
import {
  applySagaResolution,
  SAGA,
  SAGA_CAMPAIGN_ORDER,
  sagaCampaignStatus,
  sagaChapterComplete,
  sagaFinaleDefaults,
  sagaFinaleProblem,
  sagaFinaleShared,
  sagaResolutionQuestions,
} from "../src/game/saga-campaign";
import { sagaCampaignRoundEnd } from "../src/game/saga-campaign-cards";
import type { CampaignState, GameState } from "../src/game/types";

/**
 * The Lord of the Rings campaign's grand finale: The Black Gate Opens and
 * Mount Doom in The Mountain of Fire's epic multiplayer mode.
 */
const DECKS = ["tactics", "spirit", "lore", "leadership"].map((id) =>
  STARTERS.find((d) => d.id === id)!,
);
const reload = (s: GameState) => restoreSave(JSON.parse(JSON.stringify(s)))!;
const valid = (s: GameState) => validateSave(JSON.parse(JSON.stringify(s)));
const choose = (s: GameState, id: string) =>
  applyAction(reload(s), { type: "CHOOSE", id });
const names = (codes: string[]) => codes.map((code) => card(code).name);

/** A Campaign Log for `players` seats that has won every chapter before The Tower of Cirith Ungol. */
function logBeforeCirith(
  players: number,
  extra: Partial<CampaignState> = {},
): CampaignState {
  const decks = DECKS.slice(0, players);
  const done = SAGA_CAMPAIGN_ORDER.slice(
    0,
    SAGA_CAMPAIGN_ORDER.indexOf("the-tower-of-cirith-ungol"),
  );
  return {
    kind: "saga",
    heroes: decks.flatMap((d) =>
      // No card titled Aragorn at The Tower of Cirith Ungol.
      d.heroes.filter((h) => card(h).name !== "Aragorn"),
    ),
    seatHeroes: decks.map(
      (d) => d.heroes.filter((h) => card(h).name !== "Aragorn").length,
    ),
    fallen: [],
    threatPenalty: 0,
    boons: [],
    burdens: [],
    permanent: {},
    prisoner: null,
    completed: done.map((scenarioId) => ({ scenarioId, score: 0, rounds: 1 })),
    mendorSaved: false,
    resolution: null,
    ...extra,
  };
}
/** The Tower of Cirith Ungol won by `players` players, ready to continue. */
function cirithWon(players: number, extra: Partial<CampaignState> = {}) {
  const c = logBeforeCirith(players, extra);
  const decks = DECKS.slice(0, players);
  let offset = 0;
  let s = createGame(7, decks[0].cards, decks[0].heroes, decks[0].id, {
    scenarioId: "the-tower-of-cirith-ungol",
    playMode: "campaign",
    campaign: c,
    seats: decks.map((d, i) => {
      const heroes = c.heroes.slice(offset, offset + c.seatHeroes![i]);
      offset += heroes.length;
      return { heroes, deckId: d.id };
    }),
  });
  for (let i = 0; i < 20 && s.choice; i++)
    s = choose(s, s.choice.options[0].id);
  Object.assign(s, { phase: "planning", choice: null, queue: [] });
  win(s);
  assert.equal(s.campaign!.completed.at(-1)?.scenarioId, s.scenarioId);
  return s;
}
const finale = (
  s: GameState,
  teams: number[][],
  shared?: Record<string, number[]>,
  heroes = s.campaign!.heroes,
) =>
  continueCampaign(
    s,
    heroes,
    s.deckId,
    true,
    31,
    s.table!.seats.map((p) => p.deckId),
    undefined,
    undefined,
    undefined,
    { teams, shared },
  );
/** Each team's game, The Black Gate Opens' first. */
const games = (s: GameState) => {
  const [gate, doom] = epicTeams(s);
  assert.equal(gate.scenarioId, "the-black-gate-opens");
  assert.equal(doom.scenarioId, "mount-doom");
  return { gate, doom };
};
const POOL: Partial<CampaignState> = {
  boons: [SAGA.tom, SAGA.phial, SAGA.anduril],
  burdens: [
    SAGA.wound,
    SAGA.grief,
    SAGA.wraith,
    SAGA.delay,
    SAGA.counsels,
    SAGA.fear,
  ],
  burdenCopies: { [SAGA.wraith]: 2 },
  deckBoons: { [SAGA.anduril]: 1 },
  deckBurdens: { [SAGA.counsels]: [0, 2] },
  threatDials: [0],
  playerPenalty: [0, 2, 0],
};

test("The grand finale's shared boons and burdens are those both campaign cards' setups would use, with a suggested placement", () => {
  const c = logBeforeCirith(3, POOL);
  // Gandalf's Delay (A Shadow of the Past) stays out of The Black Gate Opens,
  // Poisoned Counsels and Overcome by Fear out of Mount Doom: they are not
  // shared. Andúril follows its deck.
  assert.deepEqual(sagaFinaleShared(c), [
    { code: SAGA.wound, copies: 1 },
    { code: SAGA.grief, copies: 1 },
    { code: SAGA.wraith, copies: 2 },
    { code: SAGA.tom, copies: 1 },
    { code: SAGA.phial, copies: 1 },
  ]);
  // Burdens away from the Ring-bearer, boons with him.
  assert.deepEqual(sagaFinaleDefaults(c), {
    [SAGA.wound]: [0],
    [SAGA.grief]: [0],
    [SAGA.wraith]: [0, 0],
    [SAGA.tom]: [1],
    [SAGA.phial]: [1],
  });
  const shared = sagaFinaleDefaults(c);
  assert.equal(
    sagaFinaleProblem(c, 3, { teams: [[0, 2], [1]], shared }),
    undefined,
  );
  assert.equal(
    sagaFinaleProblem(c, 2, { teams: [[0], [1]], shared }),
    undefined,
  );
  for (const teams of [
    [[0], [1, 2]], // more players at Mount Doom
    [[0, 1, 2], []], // nobody at Mount Doom
    [[0, 1], [1]], // a player twice
    [[0], [2]], // a player left out
  ])
    assert.match(
      sagaFinaleProblem(c, 3, { teams, shared })!,
      /two to four players in two teams/,
    );
  // One player, or five, cannot play the finale.
  assert.ok(sagaFinaleProblem(c, 1, { teams: [[0], []], shared }));
  assert.match(
    sagaFinaleProblem(c, 3, {
      teams: [[0, 2], [1]],
      shared: { ...shared, [SAGA.wraith]: [0] },
    })!,
    /Place each boon and burden/,
  );
  assert.match(
    sagaFinaleProblem(c, 3, {
      teams: [[0, 2], [1]],
      shared: { ...shared, [SAGA.tom]: [2] },
    })!,
    /Place each boon and burden/,
  );
});

test("The grand finale sets up each team's game with its campaign card, its players' records and the placed boons and burdens", () => {
  const won = cirithWon(3, POOL);
  const c = won.campaign!;
  const s = finale(won, [[0, 2], [1]], {
    ...sagaFinaleDefaults(c),
    // The Ring-bearer's controller sends Overcome by Grief and one Wraith on
    // Wings to Mount Doom, and keeps Ho! Tom Bombadil! there.
    [SAGA.grief]: [1],
    [SAGA.wraith]: [0, 1],
  });
  assert.ok(valid(s));
  assert.equal(s.playMode, "campaign");
  assert.equal(s.epic?.kind, "mountain-of-fire");
  const { gate, doom } = games(s);
  assert.deepEqual(gate.campaign!.finale, doom.campaign!.finale);
  assert.deepEqual(gate.campaign!.finale!.teams, [[0, 2], [1]]);
  // The campaign's players 1 and 3 at The Black Gate Opens, player 2 at
  // Mount Doom, with their heroes, threat penalties and earned cards.
  const heroesOf = (t: GameState) =>
    playerOrder(t).map((p) => names(seatView(t, p).startingHeroes));
  assert.deepEqual(heroesOf(gate), [
    ["Gimli", "Legolas", "Thalin"],
    ["Denethor", "Glorfindel", "Beravor"],
  ]);
  assert.deepEqual(heroesOf(doom), [["Éowyn", "Eleanor", "Dúnhere"]]);
  // The Passage of the Marshes' +2 penalty belongs to the campaign's player 2.
  assert.deepEqual(
    playerOrder(gate).map((p) => seatView(gate, p).threat),
    [29, 30],
  );
  assert.deepEqual(
    playerOrder(doom).map((p) => seatView(doom, p).threat),
    [26],
  );
  // Andúril joins player 2's deck at Mount Doom; Poisoned Counsels joins the
  // decks of players 1 and 3 at The Black Gate Opens (Mount Doom's card
  // removes it); Overcome by Fear returns to player 1's threat dial.
  const deckHas = (t: GameState, p: number, code: string) =>
    [
      ...seatView(t, p).deck,
      ...seatView(t, p).hand.map((u) => u.code),
    ].includes(code) || (t.sagaCards?.lateDeck?.[p] ?? []).includes(code);
  assert.ok(deckHas(doom, 0, SAGA.anduril));
  assert.ok(!deckHas(gate, 0, SAGA.anduril) && !deckHas(gate, 1, SAGA.anduril));
  assert.ok(deckHas(gate, 0, SAGA.counsels) && deckHas(gate, 1, SAGA.counsels));
  assert.ok(!deckHas(doom, 0, SAGA.counsels));
  assert.deepEqual(
    (seatView(gate, 0).threatAttachments ?? []).map((a) => a.code),
    [SAGA.fear],
  );
  assert.deepEqual(seatView(gate, 1).threatAttachments ?? [], []);
  assert.deepEqual(seatView(doom, 0).threatAttachments ?? [], []);
  // The placed burdens: Grievous Wound and one Wraith on Wings at The Black
  // Gate Opens; Overcome by Grief, the other Wraith on Wings and Gandalf's
  // Delay (left out of The Black Gate Opens) at Mount Doom.
  const staged = (t: GameState, code: string) =>
    t.staging.filter((u) => u.code === code).length;
  assert.deepEqual(
    [SAGA.wound, SAGA.grief, SAGA.wraith, SAGA.delay].map((code) => [
      staged(gate, code),
      staged(doom, code),
    ]),
    [
      [1, 0],
      [0, 1],
      [1, 1],
      [0, 1],
    ],
  );
  // Ho! Tom Bombadil! joins the first player's hand at Mount Doom, and the
  // Phial of Galadriel waits for a hero there.
  assert.ok(seatView(doom, 0).hand.some((u) => u.code === SAGA.tom));
  assert.ok(
    !playerOrder(gate).some((p) =>
      seatView(gate, p).hand.some((u) => u.code === SAGA.tom),
    ),
  );
  assert.match(doom.choice?.title ?? "", /^Phial of Galadriel · Setup/);
  assert.ok(doom.choice!.options.some((o) => /^Frodo Baggins/.test(o.label)));
  assert.ok(!/Phial/.test(gate.choice?.title ?? ""));
  // The first player at The Black Gate Opens controls Aragorn, the first
  // player at Mount Doom the Ring-bearer.
  assert.equal(fellowshipAragorn(gate)?.owner ?? 0, 0);
  assert.ok(ringBearer(doom));
  assert.equal(ringBearer(gate), undefined);
  // The Epic Multiplayer Mode card: Mount Doom's campaign card places no
  // tokens, and its Forced effect never resolves.
  assert.equal(doom.sagaCards?.doomTokens, undefined);
  assert.ok(
    !sagaCampaignRoundEnd(doom).some((e) => e.kind === "sagaDoomToken"),
  );
  assert.ok(
    doom.log.some((l) =>
      /ignore this campaign card's Forced effect/.test(l.text),
    ),
  );
  // The quest inspector's campaign card lines.
  assert.match(
    sagaCampaignStatus(gate)[0],
    /^The grand finale: this team plays The Black Gate Opens while the other plays Mount Doom\./,
  );
  assert.match(
    sagaCampaignStatus(doom)[0],
    /^The grand finale: this team plays Mount Doom .* ignore this campaign card's Forced effect\.$/,
  );
  assert.ok(
    s.log.some((l) =>
      /grand finale: the campaign's Players 1 and 3 play The Black Gate Opens, and Player 2 Mount Doom/.test(
        l.text,
      ),
    ),
  );
});

test("The grand finale is offered only for two to four players continuing to The Black Gate Opens, with each scenario's title rules", () => {
  // Solo: no finale.
  const solo = cirithWon(1);
  assert.throws(
    () => finale(solo, [[0], []]),
    /two to four players in two teams/,
  );
  const won = cirithWon(2);
  // Only in place of The Black Gate Opens.
  const pelennor = reload(won);
  pelennor.campaign!.completed = pelennor.campaign!.completed.filter(
    (q) => q.scenarioId !== "the-tower-of-cirith-ungol",
  );
  pelennor.scenarioId = "the-battle-of-the-pelennor-fields";
  assert.throws(
    () => finale(pelennor, [[0], [1]]),
    /grand finale is played instead of The Black Gate Opens and Mount Doom/,
  );
  assert.throws(
    () => finale(won, [[1], [0, 1]]),
    /two to four players in two teams/,
  );
  // Mount Doom forbids Aragorn, The Black Gate Opens Frodo Baggins.
  const heroes = [...won.campaign!.heroes];
  heroes[3] = "01001"; // Aragorn joins the Mount Doom player
  assert.throws(
    () => finale(won, [[0], [1]], undefined, heroes),
    /No card titled Aragorn/,
  );
  // At The Black Gate Opens Aragorn is set aside for the Fellowship Aragorn.
  const flipped = finale(won, [[1], [0]], undefined, heroes);
  assert.ok(valid(flipped));
  // The finale's log cannot start Mount Doom alone, nor outside the campaign.
  const { doom } = games(finale(won, [[0], [1]]));
  assert.throws(
    () =>
      createGame(9, DECKS[0].cards, DECKS[0].heroes.slice(1), DECKS[0].id, {
        scenarioId: "mount-doom",
        playMode: "campaign",
        campaign: doom.campaign!,
      }),
    /follows its chapters in order/,
  );
  assert.throws(
    () =>
      createGame(9, DECKS[0].cards, DECKS[0].heroes.slice(1), DECKS[0].id, {
        scenarioId: "the-black-gate-opens",
        playMode: "campaign",
        campaign: logBeforeCirith(2),
        epic: [
          [{ heroes: ["01004"], deckId: "tactics" }],
          [{ heroes: ["01007"], deckId: "spirit" }],
        ],
      }),
    /grand finale of The Lord of the Rings campaign/,
  );
});

test("Defeating Mount Doom wins the grand finale for both teams: both campaign cards resolve and Mount Doom's choice ends the campaign", () => {
  const won = cirithWon(3, POOL);
  const s = reload(finale(won, [[0, 2], [1]]));
  const { gate, doom } = games(s);
  // The Black Gate: 4 resource tokens; a Wraith on Wings in the victory
  // display; the first player at The Black Gate Opens controls Gwaihir.
  gate.staging.find((u) => u.code === SAGA.blackGate)!.resources = 4;
  gate.victoryCards = [...(gate.victoryCards ?? []), SAGA.wraith];
  forOwner(gate, firstPlayer(gate), () => {
    const gwaihir = make(gate, SAGA.gwaihir);
    gwaihir.owner = gwaihir.controller = firstPlayer(gate);
    gate.allies.push(gwaihir);
  });
  // A hero in the discard pile at each scenario: only Mount Doom's falls.
  const gateHero = seatView(gate, 1).startingHeroes[0];
  forOwner(gate, 1, () => {
    gate.heroes = gate.heroes.filter((u) => u.code !== gateHero);
    gate.discard.push(gateHero);
  });
  const doomHero = seatView(doom, 0).startingHeroes[1];
  forOwner(doom, 0, () => {
    doom.heroes = doom.heroes.filter((u) => u.code !== doomHero);
    doom.discard.push(doomHero);
  });
  selectTeam(s, 1);
  Object.assign(s, { phase: "quest", choice: null, queue: [] });
  win(s, "The Ring-bearer completes the quest at the Crack of Doom.");
  flush(s);
  assert.deepEqual(
    epicTeams(s).map((t) => t.status),
    ["won", "won"],
  );
  for (const t of epicTeams(s)) {
    const c = t.campaign!;
    assert.deepEqual(
      c.completed.slice(-2).map((q) => q.scenarioId),
      ["the-black-gate-opens", "mount-doom"],
    );
    assert.equal(c.blackGateTokens, 4);
    assert.deepEqual(c.burdenCopies, { [SAGA.wraith]: 1 });
    assert.ok(c.boons.includes(SAGA.gwaihir));
    assert.deepEqual(c.fallen, [doomHero]);
    assert.equal(c.resolution, "mount-doom");
  }
  assert.ok(sagaChapterComplete(s));
  assert.ok(
    s.log.some((l) =>
      /The Black Gate Opens · Resolution: 4 resource tokens on The Black Gate are recorded; 1 Wraith on Wings leaves the Campaign Pool; the players earn Gwaihir\./.test(
        l.text,
      ),
    ),
  );
  assert.equal(
    s.log.filter((l) => l.text === "The Campaign Log has been updated.").length,
    1,
  );
  assert.ok(valid(s));
  assert.deepEqual(
    sagaResolutionQuestions(s).map((q) => q.options.map((o) => o.id)),
    [["destroy", "keep"]],
  );
  // Either team's game holds Mount Doom's choice.
  const fromGate = reload(s);
  selectTeam(fromGate, 0);
  assert.ok(valid(fromGate));
  assert.equal(sagaResolutionQuestions(fromGate).length, 1);
  const done = applySagaResolution(fromGate, { ring: "destroy" });
  assert.deepEqual(
    epicTeams(done).map((t) => t.campaign!.outcome),
    ["won", "won"],
  );
  assert.ok(valid(done));
  const kept = applySagaResolution(s, { ring: "keep" });
  assert.deepEqual(
    epicTeams(kept).map((t) => [t.campaign!.outcome, t.campaign!.resolution]),
    [
      ["lost", null],
      ["lost", null],
    ],
  );
  assert.ok(valid(kept));
  assert.throws(
    () => continueCampaign(done, done.campaign!.heroes, done.deckId, true, 40),
    /campaign is complete/,
  );
});

test("A defeat at either scenario is both teams': nothing is recorded and the grand finale is played again", () => {
  const won = cirithWon(4);
  const shared = sagaFinaleDefaults(won.campaign!);
  for (const team of [0, 1]) {
    const s = reload(
      finale(
        won,
        [
          [0, 1],
          [2, 3],
        ],
        shared,
      ),
    );
    selectTeam(s, team);
    lose(s, "The players lose the game.");
    flush(s);
    assert.deepEqual(
      epicTeams(s).map((t) => t.status),
      ["lost", "lost"],
    );
    assert.equal(
      s.campaign!.completed.at(-1)?.scenarioId,
      "the-tower-of-cirith-ungol",
    );
    assert.ok(!sagaChapterComplete(s));
    assert.ok(valid(s));
    const again = retryAdventure(s, 77);
    assert.ok(valid(again));
    const { gate, doom } = games(again);
    assert.deepEqual(gate.campaign!.finale, {
      teams: [
        [0, 1],
        [2, 3],
      ],
      shared,
    });
    assert.deepEqual(
      [gate.table!.seats.length, doom.table!.seats.length],
      [2, 2],
    );
    assert.equal(gate.status, "playing");
  }
});
