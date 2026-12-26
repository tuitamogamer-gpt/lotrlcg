// Run with node --import tsx scripts/browser-table-navigation.mjs.
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import { chromium } from "playwright";
import "./browser-ui-fixtures.ts";
import {
  installReviewHandler,
  reviewedState,
} from "./browser-review-helpers.mjs";

const base = process.env.GAME_URL ?? "http://127.0.0.1:5178";
const fixture = JSON.parse(
  await fs.readFile("output/ui-review/fixture.json", "utf8"),
);
const repeat = (cards, prefix, count) =>
  Array.from({ length: count }, (_, i) => ({
    ...cards[i % cards.length],
    id: prefix + i,
  }));
const crowded = {
  ...fixture,
  allies: repeat([fixture.hand[1], fixture.hand[4]], "ally", 7),
  hand: [...fixture.hand, ...repeat([fixture.hand[0]], "expensive", 16)],
  staging: repeat(fixture.staging, "stage", 8),
};
const browser = await chromium.launch();
const errors = [];
try {
  const p = await browser.newPage({
    reducedMotion: "reduce",
    viewport: { width: 1280, height: 720 },
  });
  p.on("pageerror", (error) => errors.push(error.message));
  await installReviewHandler(p);
  await p.addInitScript((save) => {
    const key = "there-and-back-again.save.v1";
    if (!localStorage.getItem(key))
      localStorage.setItem(key, JSON.stringify(save));
  }, crowded);
  async function resume() {
    await button("Resume your journey").click();
    await p.locator(".table-page").waitFor();
  }
  const button = (name) => p.getByRole("button", { name, exact: true });
  const jump = (name) =>
    p
      .locator(".table-jumps")
      .getByRole("button", { name, exact: true })
      .click();
  async function checkRow(label) {
    const next = button(`Next cards · ${label}`);
    const previous = button(`Previous cards · ${label}`);
    await next.waitFor();
    assert.equal(await previous.isDisabled(), true);
    await next.click();
    await previous.click();
    await p
      .getByRole("button", {
        name: `Previous cards · ${label}`,
        disabled: true,
      })
      .waitFor();
    for (let i = 0; i < 10 && (await next.isEnabled()); i++) {
      await next.click();
      // The native scroll event updates the button state on the next frame.
      await p.evaluate(
        () =>
          new Promise((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(resolve)),
          ),
      );
    }
    assert.equal(await next.isDisabled(), true, label + " last card reached");
    assert.equal(await previous.isEnabled(), true);
  }
  await p.goto(base);
  await resume();
  const before = await reviewedState(p);
  for (const zone of ["Staging", "Fellowship", "Hand"]) await checkRow(zone);
  await button("3 playable now").click();
  await p.locator("#your-hand .row-navigation").waitFor({ state: "hidden" });
  assert.equal(await p.locator(".hand-card").count(), 3);
  await button("3 playable now").click();
  await p.locator("#your-hand .row-navigation").waitFor({ state: "visible" });
  await p.setViewportSize({ width: 320, height: 680 });
  await p.evaluate(() =>
    document
      .querySelectorAll(".encounter-zone, .fellowship-zone")
      .forEach((zone) => (zone.scrollLeft = 0)),
  );
  for (const zone of ["Staging", "Fellowship"]) {
    await jump(zone);
    await checkRow(zone);
  }
  assert.deepEqual(
    await reviewedState(p),
    before,
    "row navigation never takes a game action",
  );

  await p.evaluate(
    (save) =>
      localStorage.setItem(
        "there-and-back-again.save.v1",
        JSON.stringify(save),
      ),
    fixture,
  );
  await p.reload();
  await resume();
  await p.keyboard.press("n");
  await reviewedState(p);
  await jump("Fellowship");
  const forecast = p.locator(".quest-comparison");
  await forecast.waitFor();
  assert.match(await forecast.innerText(), /\+3 threat/);
  const ready = p.locator(".character-art[aria-pressed]");
  await ready.first().click();
  await ready.last().click();
  assert.match(await forecast.innerText(), /\+3 progress/);
  assert.match(
    await p.locator(".forecast p").innerText(),
    /\+3 potential progress/,
  );
  for (const width of [320, 390, 768]) {
    await p.setViewportSize({ width, height: 844 });
    await jump("Fellowship");
    await forecast.waitFor();
    assert.ok(
      await p.evaluate(() =>
        [
          ".table-decks",
          ".fellowship-zone",
          ".mobile-action-bar",
          ".quest-comparison",
        ].every((selector) =>
          [...document.querySelectorAll(selector)].every(
            (element) => element.scrollWidth <= element.clientWidth + 1,
          ),
        ),
      ),
      "All controls fit at " + width,
    );
  }
  await jump("Table");
  await forecast.waitFor({ state: "hidden" });
  assert.deepEqual(errors, []);
  console.log(
    "PASS crowded table navigation, filtered fan, mobile quest forecast and attachment sizing",
  );
} finally {
  await browser.close();
}
