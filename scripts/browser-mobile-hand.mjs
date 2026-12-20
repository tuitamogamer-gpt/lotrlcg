// Run with node --import tsx scripts/browser-mobile-hand.mjs on a local preview.
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import { chromium } from "playwright";
import "./browser-ui-fixtures.ts";
import {
  installReviewHandler,
  reviewedState,
} from "./browser-review-helpers.mjs";

const base = process.env.GAME_URL ?? "http://127.0.0.1:5178";
const dir = "output/mobile-hand";
await fs.mkdir(dir, { recursive: true });
const fixture = JSON.parse(
  await fs.readFile("output/ui-review/fixture.json", "utf8"),
);
const browser = await chromium.launch({ headless: true });
const errors = [];
try {
  const p = await browser.newPage({
    viewport: { width: 320, height: 740 },
    reducedMotion: "reduce",
    hasTouch: true,
  });
  await installReviewHandler(p);
  p.on("pageerror", (e) => errors.push(e.message));
  await p.addInitScript((save) => {
    if (!localStorage.getItem("there-and-back-again.save.v1"))
      localStorage.setItem(
        "there-and-back-again.save.v1",
        JSON.stringify(save),
      );
  }, fixture);
  await p.goto(base);
  await p.locator(".landing-primary").tap();
  const hand = p.locator("#your-hand");
  await hand.waitFor();
  const button = (name) => hand.getByRole("button", { name, exact: true });
  const original = (await reviewedState(p)).hand.map((u) => u.id);
  const check = async (width, mode) => {
    assert.equal(await button(mode).getAttribute("aria-pressed"), "true");
    await hand.scrollIntoViewIfNeeded();
    await hand
      .locator(".hand-art img")
      .evaluateAll((images) => Promise.all(images.map((img) => img.decode())));
    assert.equal(await hand.locator(".hand-art img").count(), original.length);
    await hand.screenshot({
      path: dir + "/" + mode.replace("Hand ", "") + "-" + width + ".png",
    });
    const clipped = await hand.evaluate((el) => {
      const cards = el.querySelector(".hand-cards");
      const problems = [];
      if (
        document.documentElement.scrollWidth > innerWidth ||
        cards.scrollWidth > cards.clientWidth + 1
      )
        problems.push("horizontal overflow");
      for (const target of el.querySelectorAll("button,select,.hand-caption")) {
        const rect = target.getBoundingClientRect();
        if (!rect.width) continue;
        if (
          rect.left < 0 ||
          rect.right > innerWidth ||
          target.scrollWidth > target.clientWidth + 1 ||
          (target.tagName !== "SPAN" && rect.height < 44)
        )
          problems.push([
            target.className,
            rect.x,
            rect.y,
            rect.width,
            rect.height,
            target.scrollWidth,
            target.clientWidth,
          ]);
      }
      return problems;
    });
    assert.deepEqual(clipped, [], mode + " at " + width + " px");
    assert.equal(
      await hand.locator(".hand-caption:visible").count(),
      original.length,
    );
    assert.equal(await hand.locator(".hand-play").count(), 3);
  };
  for (const width of [320, 390, 768]) {
    await p.setViewportSize({ width, height: 844 });
    if (width !== 320) await button("Hand list").tap();
    await check(width, "Hand list");
    await button("Hand grid").tap();
    await check(width, "Hand grid");
    console.log("PASS list and grid at", width);
  }
  await hand.getByRole("combobox", { name: "Sort hand" }).selectOption("cost");
  assert.equal(
    await hand.locator(".hand-caption strong").first().innerText(),
    "Common Cause",
  );
  await button("3 playable now").tap();
  assert.equal(await hand.locator(".hand-card").count(), 3);
  assert.deepEqual(
    (await reviewedState(p)).hand.map((u) => u.id),
    original,
  );
  await p.reload();
  await p.locator(".landing-primary").tap();
  assert.equal(await button("Hand grid").getAttribute("aria-pressed"), "true");
  await p.setViewportSize({ width: 1440, height: 1000 });
  assert.equal(await hand.locator(".hand-layout").isVisible(), false);
  assert.equal(await hand.locator(".hand-caption:visible").count(), 0);
  await p.setViewportSize({ width: 320, height: 740 });
  await button("Hand list").tap();
  await button("Inspect Steward of Gondor").tap();
  await p.getByRole("dialog", { name: "Steward of Gondor" }).waitFor();
  await p.keyboard.press("Escape");
  await hand
    .locator(".hand-card")
    .filter({
      has: p.getByRole("button", {
        name: "Inspect Steward of Gondor",
        exact: true,
      }),
    })
    .locator(".hand-play")
    .tap();
  await p
    .getByRole("dialog")
    .locator(
      '.target-selection [data-unit-id="' +
        fixture.heroes[0].id +
        '"] .decision-select',
    )
    .tap();
  await p
    .getByRole("dialog")
    .getByRole("button", { name: "Play card", exact: true })
    .tap();
  assert.ok(
    (await reviewedState(p)).heroes[0].attachments.some(
      (a) => a.code === "01026",
    ),
  );
  assert.deepEqual(errors, []);
  console.log(
    "PASS hand sort, filter, saved layout, desktop and touch inspect/play.",
  );
} finally {
  await browser.close();
}
