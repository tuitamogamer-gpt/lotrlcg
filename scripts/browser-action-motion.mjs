import assert from "node:assert/strict";
import { chromium } from "playwright";
import fs from "node:fs/promises";
import { base } from "../tests/against-shadow-final-fixtures.ts";
import { make } from "../src/game/core.ts";
import { startGuided } from "../src/game/presentation.ts";
import { validateSave } from "../src/game/engine.ts";

const dir = "output/action-motion";
const origin = process.env.GAME_URL ?? "http://127.0.0.1:5178";
await fs.mkdir(dir, { recursive: true });
const browser = await chromium.launch();
const errors = [];
const p = await browser.newPage({ viewport: { width: 1440, height: 900 } });
p.on("pageerror", (e) => errors.push(e.message));
p.setDefaultTimeout(15000);
const state = () => p.evaluate(() => window.render_game_to_text());
const shot = (name) => p.screenshot({ path: `${dir}/${name}.png` });
const review = p.locator("dialog.resolution-dialog[open]");
const stage = p.locator(".action-stage");
const impact = review.locator(".combat-scene");
const replay = review.locator(".motion-replay");
const ok = p.locator(".decision-dialog .decision-actions .primary");
async function load(mode, phase = "planning", blocked = false) {
  const s = base("mirkwood");
  s.phase = phase;
  s.hand = ["01013", "01026", "01022", "01020", "01023", "01016"].map((code) =>
    make(s, code),
  );
  s.heroes.forEach((h) => (h.resources = 2));
  if (phase !== "planning") {
    const enemy = make(s, "01089");
    delete enemy.owner;
    if (phase === "defense") enemy.shadows = [blocked ? "01099" : "01085"];
    s.engaged = [enemy];
  }
  startGuided(s).flow.mode = mode;
  assert.ok(validateSave(s));
  await p.evaluate(
    ({ s, mode }) => {
      for (const [key, value] of Object.entries({
        "save.v1": JSON.stringify(s),
        "mode.v1": "normal",
        "review-mode": mode,
        "hover-cards": "off",
        tutorial: "seen",
        coach: "off",
      }))
        localStorage.setItem("there-and-back-again." + key, value);
      localStorage.removeItem("there-and-back-again.choices.v1");
    },
    { s, mode },
  );
  await p.reload();
  await p.locator("#start-btn").click();
  await p.locator(".table-page").waitFor();
  await p.waitForTimeout(530);
}
async function play(id) {
  await p
    .locator(
      `.hand-card:has(img[data-card-code="${id}"]) .hand-play:not(.hand-ability)`,
    )
    .first()
    .click();
  if (id === "01026")
    await p.locator(".target-selection .decision-select").first().click();
  await p
    .locator(".decision-dialog")
    .getByRole("button", { name: "Play card", exact: true })
    .click();
}
async function attack(count) {
  await p.locator(".engaged-zone .card-action").click();
  const units = p.locator(".combat-company .decision-select");
  for (let i = 0; i < count; i++) await units.nth(i).click();
  await ok.click();
}
async function inspectReview(name, selector, kind) {
  await selector.waitFor({ timeout: 4000 });
  const before = await state();
  if (kind) assert.equal(await impact.getAttribute("data-impact"), kind);
  await replay.click();
  await p.waitForTimeout(405);
  await shot(name);
  assert.ok(
    await review.evaluate(
      (el) =>
        el.scrollWidth <= el.clientWidth + 1 &&
        el.querySelector(".resolution-body").scrollWidth <=
          el.querySelector(".resolution-body").clientWidth + 1,
    ),
  );
  await p.waitForTimeout(1050);
  assert.equal(await state(), before);
  await shot(name + "-settled");
  assert.ok(await review.locator(".resolution-continue").isEnabled());
  console.log("verified", name);
}
async function inspectBoard(name, type) {
  await stage.waitFor({ state: "attached", timeout: 2200 });
  assert.equal(await stage.getAttribute("data-motion"), type);
  assert.ok(
    await stage.evaluate(
      (el) =>
        getComputedStyle(el).pointerEvents === "none" &&
        el.getAnimations({ subtree: true }).length > 0,
    ),
  );
  const before = await state();
  await p.waitForTimeout(type === "play" ? 230 : 405);
  await shot(name);
  await stage.waitFor({ state: "detached", timeout: 2600 });
  assert.equal(await state(), before);
  assert.equal(await p.locator(".action-flight").count(), 0);
  console.log("verified", name);
}
try {
  await p.goto(origin);
  await load("hidden");
  await play("01013");
  await inspectBoard("ally", "play");
  assert.ok(
    await p
      .locator(".ally-company .character-art")
      .first()
      .evaluate((el) => {
        const row = el.closest(".fellowship-zone").getBoundingClientRect(),
          r = el.getBoundingClientRect();
        return r.right <= row.right + 1 && r.left >= row.left - 1;
      }),
    "arrival visible in card row",
  );
  await shot("ally-settled");
  await play("01026");
  await inspectBoard("attachment", "play");
  await play("01022");
  await inspectBoard("event", "play");
  await load("hidden", "attack");
  await attack(3);
  await inspectBoard("strike", "combat");
  await load("all");
  await play("01013");
  await inspectReview("play-review", review.locator(".played-animated"));
  assert.equal(
    await review
      .locator('.resolution-cards img[alt="Guard of the Citadel"]')
      .count(),
    1,
  );
  await p.reload();
  await p.locator("#start-btn").click();
  await review.waitFor();
  assert.equal(
    await review.locator(".played-animated").count(),
    0,
    "reload does not autoplay the action",
  );
  await load("hidden", "defense");
  await attack(1);
  for (let i = 0; i < 6 && !(await impact.count()); i++)
    await review.locator(".resolution-continue").click();
  await inspectReview("hit", impact, "hit");
  await p.setViewportSize({ width: 390, height: 844 });
  await load("hidden", "defense", true);
  await attack(1);
  for (let i = 0; i < 6 && !(await impact.count()); i++)
    await review.locator(".resolution-continue").click();
  await inspectReview("block-mobile", impact, "blocked");
  await p.setViewportSize({ width: 320, height: 680 });
  await load("all", "attack");
  await attack(3);
  for (let i = 0; i < 6 && !(await impact.count()); i++)
    await review.locator(".resolution-continue").click();
  await inspectReview("defeated-mobile", impact, "defeated");
  await p.setViewportSize({ width: 390, height: 844 });
  await load("all");
  await play("01013");
  await inspectReview("play-mobile", review.locator(".played-animated"));
  await p.emulateMedia({ reducedMotion: "reduce" });
  await load("decisions", "defense");
  await attack(1);
  await p.waitForTimeout(80);
  assert.equal(await stage.count(), 0);
  await load("all");
  await play("01013");
  await review.waitFor();
  assert.equal(
    await review
      .locator(".action-burst,.motion-replay,.played-animated")
      .count(),
    0,
  );
  assert.deepEqual(errors, []);
  console.log(
    "Table and review animations, replays, reload and reduced motion passed.",
  );
} catch (error) {
  console.error(errors, (await p.locator("body").innerText()).slice(-670));
  await shot("failure");
  throw error;
} finally {
  await browser.close();
}
