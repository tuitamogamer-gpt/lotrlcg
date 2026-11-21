import assert from "node:assert/strict";
import fs from "node:fs/promises";
import { createHash } from "node:crypto";
import { chromium } from "playwright";
import { win } from "../src/game/board.ts";
import { flush } from "../src/game/effects.ts";
import { draw, fx, make } from "../src/game/core.ts";
import { applyAction, createGame, validateSave } from "../src/game/engine.ts";
import { epicTeams, selectTeam } from "../src/game/epic.ts";
import { lose } from "../src/game/nightmare-core.ts";
import { forOwner, syncSeat } from "../src/game/table.ts";
import { fellowshipAragorn, ringBearer } from "../src/game/lotr-saga.ts";
import {
  GIFT_BOONS,
  OLD_MAN_WILLOW_DAMAGE,
  RING_BEARER_KEY,
  SAGA,
  SAGA_CAMPAIGN_ORDER,
  sagaItemBoons,
  sagaResolutionQuestions,
  SOUTH_BOONS,
} from "../src/game/saga-campaign.ts";
import { card, STARTERS } from "../src/game/cards.ts";
import { OF } from "../src/game/old-forest-support.ts";
import { CU } from "../src/game/cirith-ungol.ts";
import { reviewedState } from "./browser-review-helpers.mjs";
import { capture, context, report, url } from "./browser-angmar-helpers.mjs";

const art = JSON.parse(
  await fs.readFile(
    new URL("../tests/saga-campaign-art.json", import.meta.url),
    "utf8",
  ),
);
const dir = "output/saga-campaign-browser";
await fs.mkdir(dir, { recursive: true });
const errors = [],
  entries = new Set(),
  screenshots = [],
  checks = [],
  artwork = [];
const sourceScriptSha256 = createHash("sha256")
  .update(await fs.readFile(new URL(import.meta.url)))
  .digest("hex");
const CAMPAIGN = "there-and-back-again.campaign.v1";
/** Evil Crow, a plain enemy of A Shadow of the Past. */
const CROW = "octgn:ff597a85-6a02-4301-a9dc-4dcb4cf9b626";
const browser = await chromium.launch({
  headless: true,
  ...(process.env.CHROMIUM_PATH
    ? { executablePath: process.env.CHROMIUM_PATH }
    : {}),
});
let page;
const campaign = () =>
  page.evaluate((key) => JSON.parse(localStorage.getItem(key)), CAMPAIGN);
async function checkpoint(label, width) {
  await reviewedState(page);
  await capture(page, dir, `${label}-${width}`, screenshots);
  checks.push(`${label}-${width}`);
  console.log(`PASS ${label} @ ${width}`);
}
/** Load a campaign state into the campaign slot and open the table. */
async function load(s) {
  syncSeat(s);
  assert.ok(validateSave(s), "valid campaign fixture");
  await page.evaluate(
    ([key, state]) => {
      localStorage.setItem(key, JSON.stringify(state));
      localStorage.setItem("there-and-back-again.mode.v1", "campaign");
      localStorage.setItem("there-and-back-again.campaign-kind.v1", "saga");
      localStorage.removeItem("there-and-back-again.choices.v1");
    },
    [CAMPAIGN, s],
  );
  await page.reload();
  await page.locator("#start-btn").click();
  await reviewedState(page);
  return campaign();
}
/** Choose an option of the current choice dialog by its id. */
async function choose(id) {
  await reviewedState(page);
  const s = await campaign(),
    index = s.choice?.options.findIndex((o) => o.id === id) ?? -1;
  assert.ok(index >= 0, JSON.stringify(s.choice));
  const o = s.choice.options[index];
  const occurrence = s.choice.options
    .slice(0, index)
    .filter((v) => v.label === o.label).length;
  await page
    .getByRole("dialog")
    .getByRole("button", {
      name: new RegExp(
        `^${o.label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?:\\s|$)`,
      ),
    })
    .nth(occurrence)
    .click();
  await reviewedState(page);
  return campaign();
}
/** Keep the opening hand and reach the first action window (`pick` may answer a choice). */
async function opening(pick = () => undefined) {
  for (let i = 0; i < 200; i++) {
    await reviewedState(page);
    const s = await campaign();
    if (s?.choice)
      await choose(
        pick(s) ??
          s.choice.options.find((o) => o.id === "resolve")?.id ??
          s.choice.options.find((o) => o.id === "skip")?.id ??
          s.choice.options[0].id,
      );
    else if (s?.phase === "setup")
      await page
        .getByRole("button", { name: "Keep hand", exact: true })
        .click();
    else if (s && !s.queue.length && !s.flow?.pending) return s;
    else await page.waitForTimeout(25);
  }
  throw Error("The campaign opening did not finish");
}
/** The chapter is won (after `before` prepares the table): the Campaign Log is updated. */
async function victory(s, before = () => {}) {
  const t = structuredClone(s);
  Object.assign(t, { phase: "planning", choice: null, queue: [] });
  if (t.flow) t.flow.pending = null;
  before(t);
  win(t);
  return load(t);
}
async function record(answers) {
  for (const [label, value] of answers)
    await page.getByLabel(label).selectOption(value);
  await page
    .getByRole("button", { name: "Record the resolution", exact: false })
    .click();
  await reviewedState(page);
  return campaign();
}
/** Continue the campaign, choosing an optional chapter in the interlude. */
async function continueCampaign(chapter, width, before, pick) {
  await page.getByRole("button", { name: /^Continue campaign/ }).click();
  if (chapter) {
    await page
      .getByLabel("Next chapter", { exact: true })
      .selectOption(chapter);
    await checkpoint(`interlude-${chapter}`, width);
  }
  if (before) await before();
  await page.getByRole("button", { name: /^Begin next chapter/ }).click();
  await reviewedState(page);
  return opening(pick);
}
/**
 * Two players have won The Tower of Cirith Ungol with Grievous Wound, two
 * copies of Wraith on Wings and Ho! Tom Bombadil! in the Campaign Pool: the
 * grand finale may follow.
 */
function finaleFixture() {
  const decks = ["tactics", "spirit"].map((id) =>
    STARTERS.find((d) => d.id === id),
  );
  const done = SAGA_CAMPAIGN_ORDER.slice(
    0,
    SAGA_CAMPAIGN_ORDER.indexOf("the-tower-of-cirith-ungol"),
  );
  let s = createGame(11, decks[0].cards, decks[0].heroes, decks[0].id, {
    scenarioId: "the-tower-of-cirith-ungol",
    playMode: "campaign",
    campaign: {
      kind: "saga",
      heroes: decks.flatMap((d) => d.heroes),
      seatHeroes: [3, 3],
      fallen: [],
      threatPenalty: 0,
      boons: [SAGA.tom],
      burdens: [SAGA.wound, SAGA.wraith],
      burdenCopies: { [SAGA.wraith]: 2 },
      permanent: {},
      prisoner: null,
      completed: done.map((scenarioId) => ({
        scenarioId,
        score: 0,
        rounds: 1,
      })),
      mendorSaved: false,
      resolution: null,
    },
    seats: decks.map((d) => ({ heroes: [...d.heroes], deckId: d.id })),
  });
  for (let i = 0; i < 20 && s.choice; i++)
    s = applyAction(s, { type: "CHOOSE", id: s.choice.options[0].id });
  Object.assign(s, { phase: "planning", choice: null, queue: [] });
  if (s.flow) s.flow.pending = null;
  win(s);
  return s;
}
/** A table state at a calm planning window. */
function calmState(s) {
  const t = structuredClone(s);
  Object.assign(t, { phase: "planning", choice: null, queue: [] });
  if (t.flow) t.flow.pending = null;
  return t;
}
/** Play a card from hand through its Play card button. */
async function playFromHand(id) {
  await page
    .locator(`[data-motion-card="${id}"]`)
    .getByRole("button", { name: "Play card", exact: true })
    .click();
  const confirm = page
    .getByRole("dialog")
    .getByRole("button", { name: "Play card", exact: true });
  await confirm.waitFor({ timeout: 3000 }).catch(() => {});
  if (await confirm.count()) await confirm.click();
  await reviewedState(page);
  return campaign();
}
/** The hero carrying a campaign attachment. */
const carrier = (s, code) =>
  s.heroes.find((h) => h.attachments.some((a) => a.code === code));
/** Open the quest inspector, wait for a campaign card line and check it. */
async function campaignCard(text, label, width) {
  await page.getByRole("button", { name: /^Inspect quest: / }).click();
  await page
    .getByLabel("Campaign card", { exact: true })
    .getByText(text)
    .waitFor();
  await checkpoint(label, width);
  await page
    .getByRole("button", { name: "Close dialog", exact: true })
    .last()
    .click();
}
try {
  for (const width of [1280, 390, 320]) {
    const view = await context(
      browser,
      width,
      width === 1280 ? 1000 : 844,
      errors,
      entries,
    );
    page = view.p;
    page.setDefaultTimeout(15000);
    page.setDefaultNavigationTimeout(30000);
    // A new Lord of the Rings campaign, started through the lobby.
    await page.evaluate((key) => {
      for (const k of [
        key,
        "there-and-back-again.save.v1",
        "there-and-back-again.choices.v1",
      ])
        localStorage.removeItem(k);
      localStorage.setItem("there-and-back-again.mode.v1", "campaign");
    }, CAMPAIGN);
    await page.reload();
    await page.getByRole("button", { name: /Solo hot-seat/ }).click();
    await page
      .getByRole("group", { name: "Number of players", exact: true })
      .getByRole("button", { name: "1 player", exact: true })
      .click();
    await page
      .getByRole("group", { name: "Campaign", exact: true })
      .getByRole("button", { name: /The Lord of the Rings/ })
      .click();
    await page.locator("#start-btn").click();
    let s = await opening();
    assert.equal(s.scenarioId, "a-shadow-of-the-past");
    assert.equal(s.campaign.kind, "saga");
    // Gandalf's Delay: 5 cards, then the first resource phase draws 1.
    assert.equal(s.hand.length, 6, "Gandalf's Delay: 1 less card");
    assert.ok(s.staging.some((u) => u.code === SAGA.delay));
    assert.ok(
      s.heroes.some((h) =>
        h.attachments.some((a) => a.code === SAGA.underhill),
      ),
    );
    await checkpoint("shadow-setup", width);
    // Saved campaigns: a new campaign keeps this one on the shelf, and
    // resuming it shelves the newer one.
    const firstSeed = s.originalSeed;
    const shelf = () =>
      page.evaluate(() =>
        JSON.parse(
          localStorage.getItem("there-and-back-again.campaign-shelf.v1") ??
            "[]",
        ),
      );
    const adventures = () =>
      page
        .getByRole("button", { name: "Adventures", exact: true })
        .first()
        .click();
    await adventures();
    await page.locator(".new-adventure").click();
    const journey = page.getByRole("dialog");
    await journey.getByText(/moves to Saved campaigns/).waitFor();
    await journey.getByRole("button", { name: /Begin anew/ }).click();
    const fresh = await opening();
    assert.notEqual(fresh.originalSeed, firstSeed, "a new campaign");
    let shelved = await shelf();
    assert.deepEqual(
      shelved.map((x) => x.game.originalSeed),
      [firstSeed],
    );
    await adventures();
    const saved = page.getByRole("region", { name: "Saved campaigns" });
    await saved.locator(`[data-shelved-campaign='${shelved[0].id}']`).waitFor();
    await saved.scrollIntoViewIfNeeded();
    await checkpoint("saved-campaigns", width);
    await saved.getByRole("button", { name: "Resume", exact: true }).click();
    await reviewedState(page);
    s = await campaign();
    assert.equal(s.originalSeed, firstSeed, "the first campaign resumed");
    shelved = await shelf();
    assert.deepEqual(
      shelved.map((x) => x.game.originalSeed),
      [fresh.originalSeed],
    );
    page.once("dialog", (d) => d.accept());
    await saved.getByRole("button", { name: /Delete the saved/ }).click();
    await page
      .getByRole("region", { name: "Saved campaigns" })
      .waitFor({ state: "detached" });
    assert.deepEqual(await shelf(), []);
    // Victory: A Shadow of the Past's resolution.
    s = await victory(s);
    assert.equal(s.campaign.resolution, "a-shadow-of-the-past");
    await page
      .locator("[data-saga-resolution='a-shadow-of-the-past']")
      .waitFor();
    await checkpoint("shadow-resolution", width);
    s = await record([
      [/Choose Gandalf's Delay or The Ring Draws Them/, SAGA.ringDraws],
      [/choose Gildor Inglorion or Mr\. Underhill/, SAGA.underhill],
    ]);
    assert.deepEqual(s.campaign.burdens, [SAGA.ringDraws]);
    assert.deepEqual(s.campaign.permanent, {
      [RING_BEARER_KEY]: [SAGA.underhill],
    });
    await checkpoint("shadow-journal", width);
    // The Old Forest (Part 1.1), chosen in the interlude: the first player
    // attaches Old Bogey-stories to a hero in play.
    s = await continueCampaign("the-old-forest", width);
    assert.equal(s.scenarioId, "the-old-forest");
    assert.ok(carrier(s, SAGA.bogey), "Old Bogey-stories is attached");
    await checkpoint("forest-setup", width);
    // 12 damage on Old Man Willow earn Old Bogey-stories.
    s = await victory(s, (t) => {
      const willow = make(t, OF.willow);
      willow.damage = OLD_MAN_WILLOW_DAMAGE;
      t.staging.push(willow);
    });
    assert.ok(s.campaign.boons.includes(SAGA.bogey));
    await page
      .locator(".campaign-pool")
      .getByRole("button", { name: "Old Bogey-stories" })
      .waitFor();
    await checkpoint("forest-journal", width);
    // Fog on the Barrow-downs (Part 1.2): it earns Ho! Tom Bombadil!.
    s = await continueCampaign("fog-on-the-barrow-downs", width);
    assert.equal(s.scenarioId, "fog-on-the-barrow-downs");
    assert.ok(carrier(s, SAGA.bogey), "the earned Old Bogey-stories");
    await checkpoint("fog-setup", width);
    s = await victory(s);
    assert.ok(s.campaign.boons.includes(SAGA.tom));
    await page
      .locator(".campaign-pool")
      .getByRole("button", { name: "Ho! Tom Bombadil!" })
      .waitFor();
    await checkpoint("fog-journal", width);
    // A Knife in the Dark: the Campaign Pool carries forward.
    s = await continueCampaign();
    assert.equal(s.scenarioId, "a-knife-in-the-dark");
    assert.equal(
      s.hand.length,
      8,
      "6 cards, Ho! Tom Bombadil! and the resource phase's draw",
    );
    assert.ok(s.hand.some((u) => u.code === SAGA.tom));
    assert.ok(s.encounterDeck.includes(SAGA.ringDraws));
    assert.ok(carrier(s, SAGA.underhill));
    assert.ok(carrier(s, SAGA.bogey));
    await checkpoint("knife-setup", width);
    // Ho! Tom Bombadil! cancels the when revealed effects of The Ring Draws Them.
    const reveal = structuredClone(s);
    Object.assign(reveal, { phase: "quest", choice: null, queue: [] });
    if (reveal.flow) reveal.flow.pending = null;
    // The burden's own copy stays out of reach: a later reveal of it would
    // resolve its effect.
    reveal.encounterDeck = reveal.encounterDeck.filter(
      (c) => c !== SAGA.ringDraws,
    );
    reveal.encounterDeck.unshift(SAGA.ringDraws, CROW);
    reveal.queue.push(fx("reveal", { player: 0 }));
    flush(reveal);
    // A guided game first presents the revealed card, then the Response.
    assert.ok(reveal.choice || reveal.flow?.pending, "the reveal waits");
    s = await load(reveal);
    assert.match(s.choice?.title ?? "", /^Revealed: The Ring Draws Them/);
    await checkpoint("tom-response", width);
    s = await choose(s.choice.options.find((o) => o.code === SAGA.tom).id);
    for (let i = 0; i < 10 && s.choice; i++)
      s = await choose(s.choice.options[0].id);
    assert.ok(s.victoryCards.includes(SAGA.tom));
    // Recorded in the Campaign Log when A Knife in the Dark is won.
    assert.deepEqual(s.sagaCards.spent, [SAGA.tom]);
    assert.ok(!s.sagaCards?.ringDraws, "the when revealed effect is canceled");
    s = await victory(s);
    await page
      .locator("[data-saga-resolution='a-knife-in-the-dark']")
      .waitFor();
    const hero = s.heroes.find(
      (h) =>
        !h.attachments.some((a) =>
          [SAGA.underhill, SAGA.bogey].includes(a.code),
        ),
    );
    s = await record([
      [/choose a boon to attach/, `${SAGA.ranger}@${hero.code}`],
    ]);
    assert.deepEqual(s.campaign.permanent[hero.code], [SAGA.ranger]);
    assert.ok(!s.campaign.boons.includes(SAGA.tom));
    await checkpoint("knife-resolution", width);
    // Flight to the Ford: Tireless Ranger stays with its hero.
    s = await continueCampaign();
    assert.equal(s.scenarioId, "flight-to-the-ford");
    assert.ok(
      s.heroes
        .find((h) => h.code === hero.code)
        .attachments.some((a) => a.code === SAGA.ranger),
    );
    await checkpoint("ford-setup", width);
    // The campaign card's Response cancels an attack with the top burden.
    const attack = structuredClone(s);
    Object.assign(attack, { phase: "defense", choice: null, queue: [] });
    if (attack.flow) attack.flow.pending = null;
    const crow = make(attack, CROW);
    attack.engaged.push(crow);
    attack.queue.push(fx("immediateAttack", { target: crow.id, player: 0 }));
    flush(attack);
    assert.match(attack.choice.title, /^Flight to the Ford · Campaign/);
    const burdens = attack.flightFord.burdens.length;
    s = await load(attack);
    await checkpoint("ford-response", width);
    s = await choose("cancel");
    assert.equal(s.flightFord.burdens.length, burdens - 1);
    // The resolution earns the burdens.
    s = await victory(s);
    assert.equal(s.campaign.resolution, null);
    assert.ok(s.campaign.burdens.length >= 2);
    await checkpoint("ford-complete", width);
    // The Road Darkens: The Ring Goes South's campaign card earns Sting,
    // Mithril Shirt, Glamdring and Andúril; one joins the hand.
    s = await continueCampaign();
    assert.equal(s.scenarioId, "the-ring-goes-south");
    for (const code of SOUTH_BOONS) assert.ok(s.campaign.boons.includes(code));
    assert.ok(s.hand.some((u) => u.code === SAGA.sting));
    assert.equal(s.campaign.threatPenalty, 0);
    await checkpoint("south-setup", width);
    s = await victory(s);
    assert.equal(s.campaign.resolution, null);
    // Journey in the Dark: the interlude assigns the earned boons to decks.
    s = await continueCampaign(undefined, width, async () => {
      await page
        .getByLabel("Mithril Shirt: deck", { exact: true })
        .selectOption("");
      await checkpoint("dark-interlude", width);
    });
    assert.equal(s.scenarioId, "journey-in-the-dark");
    assert.ok(s.staging.some((u) => u.code === SAGA.wound));
    assert.ok(s.staging.some((u) => u.code === SAGA.grief));
    assert.ok(!s.deck.includes(SAGA.mithril));
    assert.ok(
      [SAGA.glamdring, SAGA.anduril].every(
        (code) => s.deck.includes(code) || s.hand.some((u) => u.code === code),
      ),
    );
    await checkpoint("dark-setup", width);
    s = await victory(s);
    await page
      .locator("[data-saga-resolution='journey-in-the-dark']")
      .waitFor();
    await checkpoint("dark-resolution", width);
    s = await record([
      [/burden treachery cards/, SAGA.shadowFear],
      [/burden objective cards/, SAGA.grief],
    ]);
    assert.ok(s.campaign.burdens.includes(SAGA.shadowFear));
    assert.ok(s.campaign.burdens.includes(SAGA.grief));
    // Breaking of the Fellowship: a Gift of Lórien for a hero.
    s = await continueCampaign();
    assert.equal(s.scenarioId, "breaking-of-the-fellowship");
    assert.ok(GIFT_BOONS.some((code) => carrier(s, code)));
    assert.ok(GIFT_BOONS.some((code) => s.campaign.boons.includes(code)));
    await checkpoint("breaking-setup", width);
    s = await victory(s);
    await page
      .locator("[data-saga-resolution='breaking-of-the-fellowship']")
      .waitFor();
    await checkpoint("breaking-resolution", width);
    const captive = s.heroes.find(
      (h) => !["Aragorn", "Frodo Baggins"].includes(card(h.code).name),
    );
    s = await record([
      [/Followed by Night or Ill Fate/, SAGA.illFate],
      [/taken captive/, captive.code],
    ]);
    assert.ok(s.campaign.burdens.includes(SAGA.illFate));
    assert.deepEqual(s.campaign.captives, [captive.code]);
    await page
      .getByText(/Notes · captives/)
      .first()
      .waitFor();
    await checkpoint("breaking-complete", width);
    // The Treason of Saruman: The Uruk-hai takes its captive from the log.
    s = await continueCampaign();
    assert.equal(s.scenarioId, "the-uruk-hai");
    assert.ok(!s.campaign.boons.includes(SAGA.underhill));
    assert.deepEqual(
      s.urukHai.captives.map((c) => c.unit.code),
      [captive.code],
    );
    await checkpoint("uruk-setup", width);
    s = await victory(s);
    await page.locator("[data-saga-resolution='the-uruk-hai']").waitFor();
    await checkpoint("uruk-resolution", width);
    const skill = sagaResolutionQuestions(s)
      .find((q) => q.id === "skill:0")
      .options.find((o) => o.id !== "none");
    s = await record([[/Skill boons ·/, skill.id]]);
    const [skillCode, skillHero] = skill.id.split("@");
    assert.ok(s.campaign.permanent[skillHero].includes(skillCode));
    // Helm's Deep and The Road to Isengard.
    s = await continueCampaign();
    assert.equal(s.scenarioId, "helms-deep");
    await checkpoint("helm-setup", width);
    s = await victory(s);
    s = await continueCampaign();
    assert.equal(s.scenarioId, "the-road-to-isengard");
    assert.ok(s.encounterDeck.includes(SAGA.voice));
    await checkpoint("isengard-setup", width);
    s = await victory(s);
    assert.ok(s.campaign.boons.includes(SAGA.palantir));
    await checkpoint("isengard-complete", width);
    // The Land of Shadow. The Passage of the Marshes: no card titled Aragorn
    // (the interlude fills his slot) and hero changes without the penalty.
    const penalty = s.campaign.threatPenalty;
    s = await continueCampaign(undefined, width, async () => {
      await page
        .getByText(/lets each player change heroes without the \+1 threat/)
        .waitFor();
      await checkpoint("marshes-interlude", width);
    });
    assert.equal(s.scenarioId, "the-passage-of-the-marshes");
    assert.ok(!s.campaign.heroes.some((h) => card(h).name === "Aragorn"));
    assert.equal(s.campaign.threatPenalty, penalty);
    assert.ok(!s.encounterDeck.includes(SAGA.voice));
    assert.ok(
      [...s.deck, ...s.discard, ...s.hand.map((u) => u.code)].includes(
        SAGA.searchingEye,
      ),
    );
    await checkpoint("marshes-setup", width);
    // The Searching Eye, drawn: exhaust each hero or reveal a card.
    const eye = calmState(s);
    eye.deck = eye.deck.filter((c) => c !== SAGA.searchingEye);
    eye.discard = eye.discard.filter((c) => c !== SAGA.searchingEye);
    eye.hand = eye.hand.filter((u) => u.code !== SAGA.searchingEye);
    eye.deck.unshift(SAGA.searchingEye);
    for (const h of eye.heroes) h.exhausted = false;
    draw(eye, 1);
    flush(eye);
    assert.match(eye.choice.title, /^The Searching Eye/);
    s = await load(eye);
    await checkpoint("marshes-searching-eye", width);
    s = await choose("exhaust");
    assert.ok(s.heroes.every((h) => h.exhausted));
    assert.ok(s.discard.includes(SAGA.searchingEye));
    // The resolution: a permanent +2 starting threat penalty.
    s = await victory(s);
    await page
      .locator("[data-saga-resolution='the-passage-of-the-marshes']")
      .waitFor();
    await checkpoint("marshes-resolution", width);
    s = await record([
      [/either take a permanent \+2 starting threat penalty/, "penalty"],
    ]);
    assert.deepEqual(s.campaign.playerPenalty, [2]);
    await page
      .getByText(/Personal starting threat penalties/)
      .first()
      .waitFor();
    // Journey to the Cross-roads: a copy of Brace of Coneys for the deck.
    s = await continueCampaign(undefined, width, undefined, (t) =>
      /^Journey to the Cross-roads/.test(t.choice.title) ? "coneys" : undefined,
    );
    assert.equal(s.scenarioId, "journey-to-the-cross-roads");
    assert.deepEqual(s.sagaCards.coneys, [0]);
    await checkpoint("crossroads-setup", width);
    // Brace of Coneys: a Planning Action of the Ring-bearer's controller.
    const meal = calmState(s);
    meal.deck = meal.deck.filter((c) => c !== SAGA.coneys);
    meal.discard = meal.discard.filter((c) => c !== SAGA.coneys);
    meal.hand = meal.hand.filter((u) => u.code !== SAGA.coneys);
    const coneys = make(meal, SAGA.coneys);
    coneys.owner = 0;
    meal.hand.push(coneys);
    await load(meal);
    s = await playFromHand(coneys.id);
    assert.match(
      s.choice.title,
      /^Brace of Coneys · Choose an effect \(1 of 2\)/,
    );
    await checkpoint("crossroads-coneys", width);
    s = await choose("draw");
    s = await choose("threat");
    assert.ok(s.victoryCards.includes(SAGA.coneys));
    // The resolution earns the copy and notes the enemies under the Gate.
    s = await victory(s, (t) => {
      const harad = t.encounterDeck.find((c) => card(c).type_code === "enemy");
      t.crossRoads.underBlackGate = [harad, harad];
    });
    assert.deepEqual(s.campaign.boonCopies, { [SAGA.coneys]: [0] });
    assert.equal(s.campaign.blackGateEnemies.length, 2);
    await page
      .getByText(/Notes · under The Black Gate/)
      .first()
      .waitFor();
    await checkpoint("crossroads-complete", width);
    // Shelob's Lair: the earned copy's deck, and A Heavy Burden.
    s = await continueCampaign(undefined, width, async () => {
      await page
        .getByLabel("Brace of Coneys (copy 1): deck", { exact: true })
        .selectOption("0");
      await checkpoint("shelob-interlude", width);
    });
    assert.equal(s.scenarioId, "shelobs-lair");
    assert.ok(
      ringBearer(s).attachments.some((a) => a.code === SAGA.heavy),
      "A Heavy Burden on the Ring-bearer",
    );
    assert.ok(
      [
        ...s.deck,
        ...s.discard,
        ...s.hand.map((u) => u.code),
        ...(s.victoryCards ?? []),
      ].includes(SAGA.coneys),
    );
    await checkpoint("shelob-setup", width);
    const heavy = calmState(s);
    ringBearer(heavy).exhausted = false;
    heavy.queue.push(fx("sagaHeavyBurden", { player: 0 }));
    flush(heavy);
    assert.match(heavy.choice.title, /^A Heavy Burden/);
    s = await load(heavy);
    await checkpoint("shelob-heavy-burden", width);
    s = await choose("exhaust");
    assert.ok(ringBearer(s).exhausted);
    s = await victory(s);
    assert.ok(s.campaign.burdens.includes(SAGA.heavy));
    await checkpoint("shelob-complete", width);
    // The Flame of the West. The Passing of the Grey Company: free hero
    // changes, Aragorn leads and Frodo's burdens stay out.
    s = await continueCampaign(undefined, width, async () => {
      await page
        .getByText(/lets each player change heroes without the \+1 threat/)
        .waitFor();
      await checkpoint("grey-interlude", width);
    });
    assert.equal(s.scenarioId, "the-passing-of-the-grey-company");
    assert.ok(fellowshipAragorn(s), "the Fellowship Aragorn leads");
    assert.ok(!s.staging.some((u) => u.code === SAGA.delay));
    assert.ok(!s.deck.includes(SAGA.searchingEye));
    await checkpoint("grey-setup", width);
    // The resolution: Overcome by Fear on the dial, the Army of the Dead in
    // the victory display.
    s = await victory(s, (t) => {
      t.threatAttachments = [
        { id: `a${t.nextId++}`, code: SAGA.fear, exhausted: false },
      ];
      t.victoryCards = [...(t.victoryCards ?? []), SAGA.armyEnemy];
    });
    assert.deepEqual(s.campaign.threatDials, [0]);
    assert.ok(s.campaign.boons.includes(SAGA.army));
    await page
      .getByText(/Notes · Overcome by Fear/)
      .first()
      .waitFor();
    await checkpoint("grey-complete", width);
    // The Siege of Gondor: the Army of the Dead and Overcome by Fear return.
    s = await continueCampaign();
    assert.equal(s.scenarioId, "the-siege-of-gondor");
    assert.ok(s.allies.some((u) => u.code === SAGA.army));
    assert.ok((s.threatAttachments ?? []).some((a) => a.code === SAGA.fear));
    await checkpoint("siege-setup", width);
    const fear = calmState(s);
    fellowshipAragorn(fear).resources = 1;
    fear.queue.push(fx("sagaFearRound", { player: 0 }));
    flush(fear);
    assert.match(fear.choice.title, /^Overcome by Fear/);
    s = await load(fear);
    await checkpoint("siege-fear", width);
    s = await choose("detach");
    assert.ok(!(s.threatAttachments ?? []).some((a) => a.code === SAGA.fear));
    s = await victory(s, (t) => {
      t.staging.find((u) => u.code === SAGA.corsairFleet).resources = 1;
    });
    assert.equal(s.campaign.corsairFleet, 1);
    assert.ok(!s.campaign.boons.includes(SAGA.army));
    await page
      .getByText(/Notes · The Corsair Fleet/)
      .first()
      .waitFor();
    await checkpoint("siege-complete", width);
    // The Battle of the Pelennor Fields: Aragorn waits for The Corsair Fleet.
    s = await continueCampaign();
    assert.equal(s.scenarioId, "the-battle-of-the-pelennor-fields");
    assert.ok(!fellowshipAragorn(s), "Aragorn is set aside");
    assert.ok(s.sagaCards.aragornAside);
    await checkpoint("pelennor-setup", width);
    const fleet = calmState(s);
    const gondor = fleet.staging.find((u) => u.code === SAGA.gondorFleet);
    fleet.queue.push(fx("sagaGondorFleet", { target: gondor.id, player: 0 }));
    flush(fleet);
    assert.ok(
      fellowshipAragorn(fleet),
      "the first player takes control of Aragorn",
    );
    s = await load(fleet);
    await checkpoint("pelennor-aragorn", width);
    s = await victory(s, (t) => {
      const hero = t.heroes.find(
        (h) => card(h.code).sphere_code !== "fellowship",
      );
      if (!hero.attachments.some((a) => a.code === SAGA.esquireRohan))
        hero.attachments.push({
          id: `a${t.nextId++}`,
          code: SAGA.esquireRohan,
          exhausted: false,
        });
    });
    assert.deepEqual(s.campaign.burdenCopies, { [SAGA.wraith]: 1 });
    assert.ok(s.campaign.boons.includes(SAGA.esquireRohan));
    await page.getByRole("button", { name: /^Continue campaign/ }).waitFor();
    await checkpoint("pelennor-complete", width);
    // The Mountain of Fire. The Tower of Cirith Ungol: free hero changes and
    // no Aragorn; each player sets an Item boon (never Andúril) aside.
    const items = sagaItemBoons(s.campaign);
    assert.ok(items.length > 0, "an Item boon to set aside");
    await page.getByRole("button", { name: /^Continue campaign/ }).click();
    await page
      .getByText(/lets each player change heroes without the \+1 threat/)
      .waitFor();
    await checkpoint("cirith-interlude", width);
    await page.getByRole("button", { name: /^Begin next chapter/ }).click();
    await reviewedState(page);
    s = await campaign();
    for (let i = 0; i < 12 && !/Item boon$/.test(s.choice?.title ?? ""); i++)
      s = await choose(s.choice.options[0].id);
    assert.equal(s.scenarioId, "the-tower-of-cirith-ungol");
    assert.deepEqual(
      s.choice.options.map((o) => o.id),
      items,
    );
    await checkpoint("cirith-item", width);
    s = await choose(items[0]);
    assert.deepEqual(s.sagaCards.itemsAside, [{ code: items[0], owner: 0 }]);
    s = await opening();
    assert.ok(
      carrier(s, CU.company)?.attachments.some((a) => a.code === SAGA.heavy),
      "A Heavy Burden on the Last of the Company hero",
    );
    assert.equal(s.staging.filter((u) => u.code === SAGA.wraith).length, 1);
    await campaignCard(/^Set aside until stage 3A/, "cirith-setup", width);
    // Stage 3A: A Heavy Burden goes to the Ring-bearer and Shagrat guards the
    // set-aside boon.
    const three = calmState(s);
    const tower = three.cirithUngol;
    const frodo = tower.captive;
    delete tower.captive;
    frodo.owner = 0;
    frodo.controller = 0;
    forOwner(three, 0, () => three.heroes.push(frodo));
    tower.setAside = tower.setAside.filter((code) => code !== CU.shagrat);
    three.staging.push(make(three, CU.shagrat));
    three.queue.push(fx("cuStageThree", { player: 0 }));
    flush(three);
    // The hot-seat table pauses after each resolved effect.
    let advanced = three;
    for (let i = 0; i < 20 && advanced.flow?.pending; i++)
      advanced = applyAction(advanced, {
        type: "CONTINUE",
        stepId: advanced.flow.pending.id,
      });
    assert.equal(advanced.choice, null);
    assert.ok(
      ringBearer(advanced).attachments.some((a) => a.code === SAGA.heavy),
    );
    assert.deepEqual(
      advanced.staging
        .find((u) => u.code === CU.shagrat)
        .attachments.map((a) => a.code),
      [items[0]],
    );
    s = await load(advanced);
    await campaignCard(/^Shagrat guards /, "cirith-shagrat", width);
    // A victory with Shagrat in play loses the guarded boon.
    s = await victory(s);
    assert.ok(!s.campaign.boons.includes(items[0]), "Shagrat kept the boon");
    await checkpoint("cirith-complete", width);
    // The Black Gate Opens: Aragorn leads and the first player may search for
    // Andúril.
    let searched = false;
    s = await continueCampaign(undefined, width, undefined, (t) => {
      if (!/search for Andúril$/.test(t.choice.title)) return undefined;
      searched = true;
      return "search";
    });
    assert.equal(s.scenarioId, "the-black-gate-opens");
    assert.ok(fellowshipAragorn(s), "the Fellowship Aragorn leads");
    if (searched) assert.ok(s.hand.some((u) => u.code === SAGA.anduril));
    await checkpoint("bgo-setup", width);
    // At the beginning of the quest phase The Black Gate raises the threat to
    // 99 (Dire): the defeat completes the chapter.
    const gate = calmState(s);
    gate.threat = 98;
    gate.staging.find((u) => u.code === SAGA.blackGate).resources = 2;
    gate.victoryCards = [...(gate.victoryCards ?? []), SAGA.wraith];
    const eagle = make(gate, SAGA.gwaihir);
    eagle.owner = 0;
    eagle.controller = 0;
    forOwner(gate, 0, () => gate.allies.push(eagle));
    s = await load(gate);
    await page.getByRole("button", { name: /^Finish planning/ }).click();
    await reviewedState(page);
    s = await campaign();
    assert.equal(s.status, "lost");
    assert.equal(s.campaign.blackGateTokens, 3);
    assert.ok(s.campaign.boons.includes(SAGA.gwaihir));
    assert.ok(
      !s.campaign.burdens.includes(SAGA.wraith),
      "the only Wraith on Wings is slain",
    );
    await page.getByText(/The Black Gate Opens cannot be won/).waitFor();
    await page
      .getByText(/Notes · The Black Gate: 3 resource tokens/)
      .first()
      .waitFor();
    await checkpoint("bgo-complete", width);
    // Mount Doom: the tokens recorded at The Black Gate.
    s = await continueCampaign(undefined, width, async () => {
      await page
        .getByText(/lets each player change heroes without the \+1 threat/)
        .waitFor();
      await checkpoint("doom-interlude", width);
    });
    assert.equal(s.scenarioId, "mount-doom");
    assert.equal(s.sagaCards.doomTokens, 3);
    assert.ok(!fellowshipAragorn(s));
    assert.ok(
      [
        ...s.encounterDeck,
        ...s.encounterDiscard,
        ...s.staging.map((u) => u.code),
        ...s.allies.map((u) => u.code),
      ].includes(SAGA.gwaihir),
      "Gwaihir joins the encounter deck",
    );
    await campaignCard(
      /^3 resource tokens remain on the campaign card/,
      "doom-setup",
      width,
    );
    // The resolution: the first player destroys The One Ring.
    s = await victory(s);
    assert.equal(s.campaign.resolution, "mount-doom");
    await page.locator("[data-saga-resolution='mount-doom']").waitFor();
    await checkpoint("doom-resolution", width);
    s = await record([
      [/^Mount Doom · The first player must choose/, "destroy"],
    ]);
    assert.equal(s.campaign.outcome, "won");
    await page
      .getByText(/the players win The Lord of the Rings campaign/)
      .waitFor();
    assert.equal(
      await page.getByRole("button", { name: /^Continue campaign/ }).count(),
      0,
    );
    await checkpoint("doom-complete", width);
    // The grand finale: two players continue to The Black Gate Opens and
    // Mount Doom at once, one team each, and the Ring-bearer's controller
    // places the boons and burdens both setups would use.
    s = await load(finaleFixture());
    await page.getByRole("button", { name: /^Continue campaign/ }).click();
    const finale = page.locator("[data-saga-finale]");
    await finale.getByRole("checkbox").check();
    assert.equal(
      await page.getByLabel("Player 2: scenario", { exact: true }).inputValue(),
      "1",
    );
    await page
      .getByLabel("Wraith on Wings (copy 2): scenario", { exact: true })
      .selectOption("1");
    assert.equal(
      await page
        .getByLabel("Ho! Tom Bombadil!: scenario", { exact: true })
        .inputValue(),
      "1",
    );
    await page
      .getByText(/^The Black Gate Opens and Mount Doom \(the grand finale\)$/)
      .waitFor();
    await finale.scrollIntoViewIfNeeded();
    await checkpoint("finale-interlude", width);
    await page.getByRole("button", { name: /^Begin next chapter/ }).click();
    await reviewedState(page);
    s = await campaign();
    assert.equal(s.epic.kind, "mountain-of-fire");
    assert.deepEqual(s.campaign.finale, {
      teams: [[0], [1]],
      shared: {
        [SAGA.wound]: [0],
        [SAGA.wraith]: [0, 1],
        [SAGA.tom]: [1],
      },
    });
    {
      const [gate, doom] = epicTeams(s);
      const staged = (t, code) =>
        t.staging.filter((u) => u.code === code).length;
      assert.deepEqual(
        [SAGA.wound, SAGA.wraith].map((code) => [
          staged(gate, code),
          staged(doom, code),
        ]),
        [
          [1, 0],
          [1, 1],
        ],
      );
      assert.ok(fellowshipAragorn(gate), "Aragorn at The Black Gate Opens");
      assert.ok(ringBearer(doom), "the Ring-bearer at Mount Doom");
      assert.equal(doom.sagaCards?.doomTokens, undefined);
    }
    await page
      .getByText(/grand finale: the campaign's Player 1 play/)
      .first()
      .waitFor({ state: "attached" });
    await checkpoint("finale-setup", width);
    // A defeat at either scenario is both teams': the finale is played again.
    const lost = structuredClone(s);
    selectTeam(lost, 1);
    lose(lost, "The Ring-bearer is lost.");
    flush(lost);
    s = await load(lost);
    assert.deepEqual(
      epicTeams(s).map((t) => t.status),
      ["lost", "lost"],
    );
    await page
      .getByText(/At the grand finale both teams lose together/)
      .waitFor();
    await checkpoint("finale-lost", width);
    await page
      .getByRole("button", { name: /^Play the grand finale again/ })
      .click();
    await reviewedState(page);
    s = await campaign();
    assert.equal(s.status, "playing");
    assert.equal(s.epic.kind, "mountain-of-fire");
    assert.deepEqual(s.campaign.finale.teams, [[0], [1]]);
    // Mount Doom is defeated: both teams win, both campaign cards resolve,
    // and the first player destroys The One Ring.
    const won = structuredClone(s);
    epicTeams(won)[0].staging.find((u) => u.code === SAGA.blackGate).resources =
      2;
    selectTeam(won, 1);
    Object.assign(won, { phase: "quest", choice: null, queue: [] });
    if (won.flow) won.flow.pending = null;
    win(won, "The Ring-bearer completes the quest at the Crack of Doom.");
    flush(won);
    s = await load(won);
    assert.deepEqual(
      s.campaign.completed.slice(-2).map((q) => q.scenarioId),
      ["the-black-gate-opens", "mount-doom"],
    );
    assert.equal(s.campaign.blackGateTokens, 2);
    await page.locator("[data-saga-resolution='mount-doom']").waitFor();
    await checkpoint("finale-resolution", width);
    s = await record([
      [/^Mount Doom · The first player must choose/, "destroy"],
    ]);
    assert.deepEqual(
      epicTeams(s).map((t) => t.campaign.outcome),
      ["won", "won"],
    );
    await page
      .getByText(/the players win The Lord of the Rings campaign/)
      .waitFor();
    await checkpoint("finale-complete", width);
    await view.c.close();
  }
  const p = await browser.newPage();
  for (const a of art) {
    const r = await p.request.get(new URL(a.localPath, url).href);
    assert.equal(r.status(), 200);
    const bytes = await r.body();
    assert.equal(bytes.length, a.bytes);
    assert.equal(createHash("sha256").update(bytes).digest("hex"), a.sha256);
    const size = await p.evaluate(
      async (bytes) => {
        const b = await createImageBitmap(new Blob([Uint8Array.from(bytes)]));
        const size = { width: b.width, height: b.height };
        b.close();
        return size;
      },
      [...bytes],
    );
    assert.ok(size.width > 0 && size.height > 0);
    artwork.push({ ...a, ...size });
  }
  await p.close();
  await report(dir, {
    sourceScriptSha256,
    errors,
    entries,
    screenshots,
    checks,
    artwork,
  });
  console.log(
    `The Lord of the Rings campaign browser passed ${checks.length} checkpoints and ${artwork.length} original faces`,
  );
} catch (error) {
  if (page && !page.isClosed()) {
    await page.screenshot({ path: `${dir}/failure.png` }).catch(() => {});
    await fs.writeFile(
      `${dir}/failure.json`,
      JSON.stringify(
        {
          error: String(error),
          stack: error.stack,
          state: await campaign().catch(() => null),
          errors,
          checks,
        },
        null,
        2,
      ),
    );
  }
  throw error;
} finally {
  await browser.close();
}
