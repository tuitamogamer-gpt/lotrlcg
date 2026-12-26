// Run with node --import tsx scripts/browser-chronicle.mjs.
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { STARTERS } from "../src/game/cards.ts";
import { createGame, validateSave } from "../src/game/engine.ts";
import { pauseFor, startGuided } from "../src/game/presentation.ts";
import { applyPlanningFixtureAction } from "./fixture-phase-helper.ts";
import { legacyReviews } from "./browser-review-helpers.mjs";

const d = STARTERS[0];
const save = startGuided(
  applyPlanningFixtureAction(createGame(77, d.cards, d.heroes, d.id), {
    type: "KEEP",
  }),
);
save.flow.mode = "decisions";
save.encounterDeck = ["01085"]; // Wargs has not been revealed.
save.phase = "staging";
pauseFor(save, {
  kind: "reveal",
  title: "Encounter revealed",
  detail: "A new encounter.",
  cards: [{ code: "01093", label: "Revealed" }],
});
save.phase = "defense";
pauseFor(save, {
  kind: "combat",
  title: "Enemy attack result",
  detail: "The attack is resolved.",
  cards: [
    { code: "01089", label: "Attacker" },
    { code: "01007", label: "Defender" },
  ],
  changes: [
    { code: "01007", label: "Éowyn · Damage", before: "0", after: "1" },
  ],
});
save.round = 2;
save.phase = "planning";
pauseFor(save, {
  kind: "phase",
  title: "Next phase · Planning",
  detail: "Play allies and attachments.",
  changes: [{ label: "Phase", before: "Resource actions", after: "Planning" }],
});
assert.ok(validateSave(save));
const browser = await chromium.launch();
try {
  const p = await browser.newPage({
    reducedMotion: "reduce",
    viewport: { width: 1280, height: 800 },
  });
  const errors = [];
  p.on("pageerror", (error) => errors.push(error.message));
  await legacyReviews(p);
  await p.addInitScript((state) => {
    const key = "there-and-back-again.save.v1";
    if (!localStorage.getItem(key))
      localStorage.setItem(key, JSON.stringify(state));
  }, save);
  await p.goto(process.env.GAME_URL ?? "http://127.0.0.1:5178");
  await p.locator("#start-btn").click();
  await p.locator(".table-page").waitFor();
  const state = () => p.evaluate(() => window.render_game_to_text());
  const before = await state();
  await p.getByRole("button", { name: "Chronicle", exact: true }).click();
  const dialog = p.getByRole("dialog", { name: "The chronicle" });
  const timeline = dialog.locator(".chronicle-event");
  const search = dialog.getByLabel("Search the chronicle");
  const button = (name) => dialog.getByRole("button", { name });
  const shot = async (name) => {
    await p.screenshot({ path: `output/chronicle/${name}.png` });
    for (const region of [dialog, dialog.locator(".chronicle-results")]) {
      assert.ok(
        await region.evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
        name,
      );
    }
  };
  await timeline.first().waitFor();
  assert.equal(await timeline.count(), 3);
  await shot("desktop");
  await dialog.getByLabel("Round", { exact: true }).selectOption("2");
  assert.equal(await timeline.count(), 1);
  await button("Previous round").click();
  assert.equal(await timeline.count(), 2);
  await button("Next round").click();
  assert.match(await timeline.textContent(), /Planning/);
  await button("Reset").click();
  await search.fill("Wargs");
  assert.equal(await timeline.count(), 0);
  assert.ok(await dialog.getByText("No matches in this view").isVisible());
  await button("Clear all filters").click();
  await search.fill("eowyn damage");
  assert.equal(await timeline.count(), 1);
  assert.match(await timeline.locator("summary").textContent(), /Éowyn/);
  await timeline.locator("summary").click();
  await shot("combat");
  await p.setViewportSize({ width: 390, height: 844 });
  await shot("mobile-combat");
  await dialog.getByLabel("Event type").selectOption("Card reveals");
  assert.equal(await timeline.count(), 0);
  await search.fill("necromancer’s exhausted");
  assert.equal(await timeline.count(), 1);
  await shot("mobile-search");
  await timeline.locator("summary").click();
  await button("Inspect The Necromancer's Reach").click();
  await p.getByRole("dialog", { name: "The Necromancer's Reach" }).waitFor();
  await p.keyboard.press("Escape");
  assert.equal(await search.inputValue(), "necromancer’s exhausted");
  assert.equal(await timeline.locator("summary").isVisible(), true);
  await p.setViewportSize({ width: 320, height: 680 });
  await shot("small");
  await p.setViewportSize({ width: 680, height: 320 });
  await shot("landscape");
  await p.setViewportSize({ width: 320, height: 680 });
  await button("Reset").click();
  await button(/Rules log/).click();
  await dialog.getByLabel("Rule entry type").selectOption("chapter");
  await search.fill("mirkwood");
  assert.equal(await dialog.locator(".full-log > div").count(), 1);
  await shot("rules");
  await p.keyboard.press("Escape");
  await dialog.waitFor({ state: "hidden" });
  assert.equal(await state(), before);
  await p.setViewportSize({ width: 1280, height: 800 });
  await p.evaluate(() => {
    const key = "there-and-back-again.save.v1";
    const state = JSON.parse(localStorage.getItem(key));
    state.flow.history = [];
    localStorage.setItem(key, JSON.stringify(state));
  });
  await p.reload();
  await p.locator("#start-btn").click();
  await p.getByRole("button", { name: "Chronicle", exact: true }).click();
  await dialog.locator(".full-log").waitFor();
  assert.ok(await button(/Timeline/).isDisabled());
  assert.ok((await dialog.locator(".full-log > div").count()) > 0);
  assert.deepEqual(errors, []);
  console.log(
    "Chronicle search, rounds, card inspection and mobile layouts passed.",
  );
} finally {
  await browser.close();
}
