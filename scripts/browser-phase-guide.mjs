import assert from "node:assert/strict";
import { chromium } from "playwright";
import {
  finishResourcePhase,
  installReviewHandler,
  reviewedState,
} from "./browser-review-helpers.mjs";

const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    hasTouch: true,
    reducedMotion: "reduce",
  });
  page.setDefaultTimeout(60000);
  await installReviewHandler(page);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(process.env.GAME_URL ?? "http://127.0.0.1:5178");
  await page.locator(".landing-ready").click();
  await page.locator("#start-btn").click();
  await page.getByRole("button", { name: "Keep hand", exact: true }).click();
  const planning = await finishResourcePhase(page);
  assert.equal(planning.phase, "planning");
  const steps = page
    .getByRole("list", { name: "Round phases" })
    .getByRole("button");
  const panel = page.getByRole("region", { name: "Phase guide" });
  const current = page.locator('.phase-track [aria-current="step"] button');
  assert.equal(await steps.count(), 7);
  assert.equal(
    await steps.evaluateAll((nodes) => nodes.filter((n) => !n.tabIndex).length),
    1,
  );
  assert.equal(await current.getAttribute("tabindex"), "0");
  const names = [
    "Resource",
    "Planning",
    "Quest",
    "Travel",
    "Encounter",
    "Combat",
    "Refresh",
  ];
  for (const [i, name] of names.entries()) {
    await steps.nth(i).click();
    assert.equal(await panel.locator("strong").textContent(), name);
    assert.match(await current.getAttribute("aria-label"), /Planning, Current/);
    assert.equal(await steps.nth(i).getAttribute("aria-expanded"), "true");
    assert.ok((await panel.locator("p").textContent()).length > 0);
  }
  await page.screenshot({ path: "output/phase-guide/desktop.png" });
  await page.keyboard.press("ArrowRight");
  assert.match(await panel.innerText(), /Resource/);
  await page.keyboard.press("End");
  assert.match(await panel.innerText(), /Refresh/);
  await page.keyboard.press("Home");
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("Escape");
  assert.equal(await panel.count(), 0);
  assert.ok(
    await steps.last().evaluate((step) => step === document.activeElement),
  );
  await page.keyboard.press("Enter");
  await page.keyboard.press("Tab");
  assert.ok(
    await panel
      .getByRole("button", { name: "Close phase guide" })
      .evaluate((close) => close === document.activeElement),
  );
  await page.keyboard.press("Space");
  assert.equal(await panel.count(), 0);
  assert.ok(
    await steps.last().evaluate((step) => step === document.activeElement),
  );
  assert.deepEqual(await reviewedState(page), planning);

  for (const width of [320, 390, 768, 1100]) {
    await page.setViewportSize({ width, height: 800 });
    await page.evaluate(() => document.fonts.ready);
    await steps.nth(2).tap();
    assert.match(await panel.innerText(), /willpower/);
    assert.equal(
      await steps.evaluateAll((nodes) =>
        nodes.every((node) => {
          const box = node.getBoundingClientRect();
          return (
            box.width >= 24 &&
            box.height >= 24 &&
            box.left >= 0 &&
            box.right <= innerWidth
          );
        }),
      ),
      true,
      `Phase target bounds at width ${width}`,
    );
    await page.screenshot({ path: `output/phase-guide/width-${width}.png` });
    await steps.nth(2).tap();
    assert.equal(await panel.count(), 0);
  }
  assert.deepEqual(await reviewedState(page), planning);
  await steps.nth(1).click();
  await page.keyboard.press("n");
  await panel.waitFor({ state: "detached" });
  assert.equal((await reviewedState(page)).phase, "quest");
  assert.match(await current.getAttribute("aria-label"), /Quest, Current/);
  assert.deepEqual(errors, []);
  console.log(
    "Phase guide passed pointer, keyboard, touch and phase transition checks.",
  );
} finally {
  await browser.close();
}
