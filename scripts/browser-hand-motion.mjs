// Run with node --import tsx scripts/browser-hand-motion.mjs.
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import { chromium } from "playwright";
import "./browser-ui-fixtures.ts";
import {
  installReviewHandler,
  reviewedState,
} from "./browser-review-helpers.mjs";

const fixture = JSON.parse(
  await fs.readFile("output/ui-review/fixture.json", "utf8"),
);
const dir = "output/hand-motion";
await fs.mkdir(dir, { recursive: true });
const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
  });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await installReviewHandler(page);
  await page.addInitScript((state) => {
    localStorage.setItem("there-and-back-again.save.v1", JSON.stringify(state));
    localStorage.setItem("there-and-back-again.hover-cards", "off");
  }, fixture);
  await page.goto(process.env.GAME_URL ?? "http://127.0.0.1:5178");
  await page.locator(".landing-primary").click();
  const face = page.getByRole("button", {
    name: "Inspect Steward of Gondor",
    exact: true,
  });
  const host = page.locator(
    `.character-art[data-table-unit="${fixture.heroes[1].id}"]`,
  );
  const aim = page.locator(".hand-aim");
  const review = page.locator(".play-selection");
  const source = review.locator(".play-source .decision-face");
  const coin = review.locator(".payment-coin").first();
  const animation = (node) =>
    node.evaluate((el) => getComputedStyle(el).animationName);
  const shot = (file) => page.screenshot({ path: `${dir}/${file}.png` });
  const before = await reviewedState(page);

  for (const reducedMotion of ["no-preference", "reduce"]) {
    await page.emulateMedia({ reducedMotion });
    const reduced = reducedMotion === "reduce";
    await face.hover();
    await page.waitForTimeout(340);
    const from = await face.boundingBox();
    const target = await host.boundingBox();
    const x = from.x + from.width * 0.4;
    await page.mouse.move(x, from.y + from.height / 2);
    await page.mouse.down();
    await page.mouse.move(x, target.y - 32, { steps: 9 });
    await aim.waitFor();
    assert.equal(
      await animation(aim.locator(".hand-aim-trail")),
      reduced ? "none" : "hand-aim-track",
    );
    await page.mouse.move(
      target.x + target.width / 2,
      target.y + target.height / 2,
      { steps: 4 },
    );
    assert.equal(await aim.getAttribute("data-locked"), "true");
    assert.equal(await host.getAttribute("data-receiving"), "selected");
    await page.waitForTimeout(285);
    const ghost = await page.locator(".lifted-hand-card").boundingBox();
    assert.ok(
      ghost.y + ghost.height < target.y,
      "The preview floats clear of the entire hero row",
    );
    if (!reduced) await shot("target");
    await page.mouse.up();
    await review.waitFor();
    assert.equal(await aim.count(), 0);
    assert.equal(await page.locator("[data-receiving]").count(), 0);
    assert.equal(await animation(source), reduced ? "none" : "present-card");
    assert.equal(await animation(coin), reduced ? "none" : "pay-coin");
    await page.getByRole("button", { name: "Spend less from Aragorn" }).click();
    assert.equal(await coin.textContent(), "0");
    assert.ok(await page.locator(".decision-actions .primary").isDisabled());
    await page.getByRole("button", { name: "Spend more from Glóin" }).click();
    assert.ok(await page.locator(".decision-actions .primary").isEnabled());
    if (!reduced) {
      await page.waitForTimeout(360);
      await shot("payment");
    }
    await page.keyboard.press("Escape");
    assert.deepEqual(await reviewedState(page), before);
  }
  assert.deepEqual(errors, []);
  console.log(
    "Hand aiming, target visibility, payment animation, cancellation and reduced motion passed.",
  );
} finally {
  await browser.close();
}
