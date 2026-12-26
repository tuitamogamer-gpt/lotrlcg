import assert from "node:assert/strict";
import { chromium } from "playwright";
import { STARTERS } from "../src/game/cards.ts";
import { createGame, validateSave } from "../src/game/engine.ts";
import { make } from "../src/game/core.ts";
import { syncSeat } from "../src/game/table.ts";
import { applyPlanningFixtureAction } from "./fixture-phase-helper.ts";
import { legacyReviews } from "./browser-review-helpers.mjs";

const origin = process.env.GAME_URL ?? "http://127.0.0.1:5178";
const browser = await chromium.launch();
const errors = [];
const image = (p, name) =>
  p.screenshot({ path: `output/battle-plan/${name}.png` });

function game(phase, ranged = false) {
  const d = STARTERS[0];
  let s = createGame(
    99,
    d.cards,
    d.heroes,
    d.id,
    ranged
      ? {
          seats: [
            { heroes: ["01001"], deckId: "leadership" },
            { heroes: ["01005"], deckId: "tactics" },
          ],
        }
      : {},
  );
  while (s.phase === "setup")
    s = applyPlanningFixtureAction(s, { type: "KEEP" });
  s.phase = phase;
  s.staging = [];
  s.engaged = [make(s, ranged ? "01082" : "01089")];
  if (phase === "defense") s.engaged[0].shadows = ["01085"];
  syncSeat(s);
  assert.ok(validateSave(s));
  return s;
}

try {
  const p = await browser.newPage({ hasTouch: true });
  await legacyReviews(p);
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto(origin);
  const dialog = p.locator("dialog.decision-dialog[open]");
  const side = dialog.locator(".combat-company .decision-select");
  const action = dialog.locator(".decision-actions .primary");
  const preview = dialog.locator(".duel-preview");
  const state = () => p.evaluate(() => window.render_game_to_text());
  const numbers = () => preview.locator("b").allInnerTexts();

  const load = async (s) => {
    await p.evaluate((s) => {
      localStorage.setItem("there-and-back-again.save.v1", JSON.stringify(s));
      localStorage.setItem("there-and-back-again.mode.v1", "normal");
      localStorage.setItem("there-and-back-again.hover-cards", "off");
      localStorage.removeItem("there-and-back-again.choices.v1");
    }, s);
    await p.reload();
    await p.locator("#start-btn").click();
    await p.locator(".engaged-zone .card-action").click();
    await preview.waitFor();
    return state();
  };
  const fits = async () => {
    assert.ok(await dialog.evaluate((d) => d.scrollWidth <= d.clientWidth + 1));
    assert.ok(
      await action.evaluate((b) => {
        const r = b.getBoundingClientRect();
        return r.height >= 44 && r.top >= 0 && r.bottom <= innerHeight + 1;
      }),
    );
  };
  for (const [width, height, reduced] of [
    [1440, 900, false],
    [390, 844, false],
    [320, 700, true],
    [720, 360, true],
  ]) {
    await p.setViewportSize({ width, height });
    await p.emulateMedia({
      reducedMotion: reduced ? "reduce" : "no-preference",
    });
    const prior = await load(game("defense"));
    assert.deepEqual(await numbers(), ["2", "—"]);
    assert.ok(await action.isDisabled());
    await side.nth(0).tap();
    assert.deepEqual(await numbers(), ["2", "2"]);
    const motion = await dialog
      .locator(".is-selected .decision-face")
      .evaluate((el) => getComputedStyle(el).animationName);
    assert.equal(motion, reduced ? "none" : "combat-brace");
    await fits();
    await p.waitForTimeout(570);
    await image(p, "defense-" + width);
    await side.nth(1).tap();
    assert.deepEqual(await numbers(), ["2", "1"]);
    await dialog.locator(".undefended").tap();
    assert.deepEqual(await numbers(), ["2", "0"]);
    assert.equal(await dialog.locator(".is-selected").count(), 0);
    assert.ok(await action.isEnabled());
    await fits();
    await image(p, "undefended-" + width);
    assert.equal(await state(), prior);
    await p.keyboard.press("Escape");
    assert.equal(await state(), prior);
  }
  await p.emulateMedia({ reducedMotion: "no-preference" });
  await p.setViewportSize({ width: 1440, height: 900 });
  const before = await load(game("attack"));
  assert.deepEqual(await numbers(), ["—", "0"]);
  await side.nth(0).click();
  await side.nth(1).click();
  assert.deepEqual(await numbers(), ["5", "0"]);
  assert.equal(
    await dialog
      .locator(".is-selected .decision-face")
      .first()
      .evaluate((el) => getComputedStyle(el).animationName),
    "combat-ready",
  );
  await p.waitForTimeout(580);
  await image(p, "attack");
  await side.nth(0).tap();
  assert.deepEqual(await numbers(), ["2", "0"]);
  assert.equal(await state(), before);

  const cooperative = await load(game("attack", true));
  await dialog.getByRole("button", { name: "Legolas", exact: true }).click();
  assert.ok(
    await action.isDisabled(),
    "an assisting ranged character cannot attack alone",
  );
  await dialog.getByRole("button", { name: "Aragorn", exact: true }).click();
  assert.ok(await action.isEnabled());
  assert.deepEqual(await numbers(), ["6", "3"]);
  await p.waitForTimeout(580);
  await image(p, "ranged");
  assert.equal(await state(), cooperative);
  assert.deepEqual(errors, []);
  console.log(
    "Combat preview passed defender swaps, undefended, group selection, ranged support, reduced motion and unchanged game states.",
  );
} finally {
  await browser.close();
}
