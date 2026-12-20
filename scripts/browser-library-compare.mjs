// Run against the normal development server or a production preview.
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";

const url = process.env.GAME_URL ?? "http://127.0.0.1:5178";
const browser = await chromium.launch();
const dir = "output/library-compare";
await mkdir(dir, { recursive: true });
const errors = [];
try {
  for (const width of [1440, 390, 320]) {
    const page = await browser.newPage({
      viewport: { width, height: width < 390 ? 680 : 870 },
      reducedMotion: "reduce",
    });
    page.on("pageerror", (e) => errors.push(e.message));
    const button = (name) => page.getByRole("button", { name, exact: true });
    const fits = () =>
      page.evaluate(
        () =>
          document.documentElement.scrollWidth <= innerWidth &&
          [...document.querySelectorAll("dialog[open],.library-pair")].every(
            (e) => e.scrollWidth <= e.clientWidth + 1,
          ),
      );
    await page.goto(url, { timeout: 30000 });
    await page.locator("#start-btn").waitFor({ timeout: 20000 });
    if (await button("Open navigation").isVisible())
      await button("Open navigation").click();
    await button("Card library").click();
    await button("Reload library").waitFor();
    await button("Heroes").click();
    const search = page.getByRole("textbox", { name: "Search cards" });
    await search.fill("leadership aragorn dunedain");
    const first = page.locator('.library-choice:has([data-card-code="01001"])');
    await first.locator(".catalog-card").click();
    await page.getByRole("dialog", { name: "Aragorn", exact: true }).waitFor();
    await page.keyboard.press("Escape");
    await first.locator(".library-pick").click();
    await button("Find a second card").click();
    assert.equal(
      await search.evaluate((e) => e === document.activeElement),
      true,
    );
    await search.fill("eowyn");
    assert.ok(
      (
        await page.locator(".catalog-card > div > span").allTextContents()
      ).every((s) => s.includes("Éowyn")),
    );
    await search.fill("01007");
    await page
      .locator('.library-choice:has([data-card-code="01007"]) .library-pick')
      .click();
    await button("Clear filters").click();
    assert.ok((await page.locator(".library-pick:disabled").count()) > 0);
    await page.locator(".catalog-grid").scrollIntoViewIfNeeded();
    assert.ok(await fits());
    await page.screenshot({ path: dir + "/selected-" + width + ".png" });
    await button("Compare cards").click();
    const comparison = page.getByRole("dialog", {
      name: "Compare cards",
      exact: true,
    });
    await comparison.waitFor();
    assert.deepEqual(
      await comparison
        .locator(".comparison-stat")
        .filter({ hasText: "Threat cost" })
        .locator("dd")
        .allTextContents(),
      ["12", "9"],
    );
    assert.deepEqual(
      await comparison
        .locator(".comparison-stat")
        .filter({ hasText: "Attack" })
        .locator("dd")
        .allTextContents(),
      ["3", "1"],
    );
    assert.ok(await fits());
    await page.screenshot({ path: dir + "/compare-" + width + ".png" });
    await comparison.locator(".comparison-covers button").last().click();
    await page.getByRole("dialog", { name: "Éowyn", exact: true }).waitFor();
    await page.keyboard.press("Escape");
    assert.ok(await comparison.isVisible());
    await page.keyboard.press("Escape");
    await button("Remove Éowyn from comparison").click();
    await button("All cards").click();
    await search.fill("01074");
    await page
      .locator('.library-choice:has([data-card-code="01074"]) .library-pick')
      .click();
    await button("Compare cards").click();
    await comparison.waitFor();
    assert.deepEqual(
      await comparison
        .locator(".comparison-stat")
        .filter({ hasText: "Threat cost" })
        .locator("dd")
        .allTextContents(),
      ["12", "—"],
    );
    assert.ok(await fits());
    await page.keyboard.press("Escape");
    await button("Clear both").click();
    assert.equal(await page.locator(".library-pair").count(), 0);
    await page.close();
    console.log(
      "PASS card comparison, search, filters and inspection @",
      width,
    );
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
