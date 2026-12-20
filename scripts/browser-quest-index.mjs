// Run with a local dev server or production preview on GAME_URL.
import assert from "node:assert/strict";
import { chromium } from "playwright";

const url = process.env.GAME_URL ?? "http://127.0.0.1:5178";
const favoritesKey = "there-and-back-again.favorite-quests.v1";
const browser = await chromium.launch();
const errors = [];
try {
  for (const width of [1440, 320]) {
    const page = await browser.newPage({
      viewport: { width, height: 880 },
      reducedMotion: "reduce",
    });
    page.on("pageerror", (error) => errors.push(error.message));
    const missions = page.locator(".mission-card");
    const search = page.getByRole("searchbox", { name: "Search adventures" });
    const difficulty = page.getByLabel("Filter adventures by difficulty");
    const collection = page.getByLabel("Filter adventures by collection");
    const favorites = page.getByRole("button", {
      name: "Favorites",
      exact: true,
    });
    const anduin = page.locator(".mission-anduin");
    const star = page.getByRole("checkbox", {
      name: "Favorite Journey Along the Anduin",
    });
    const focused = async (locator) =>
      assert.ok(await locator.evaluate((el) => el === document.activeElement));

    await page.goto(url);
    await search.waitFor();
    const total = await missions.count();
    assert.ok(total > 100);
    await search.fill("framsburg mithrin");
    assert.equal(await missions.count(), 1);
    await search.press("Enter");
    await focused(page.locator(".mission-the-ghost-of-framsburg.selected"));
    await page.keyboard.press("Escape");
    await focused(search);
    await search.fill("");
    await search.press("ArrowDown");
    await focused(missions.first());
    await page.keyboard.press("End");
    await focused(missions.last());
    await page.keyboard.press("Home");
    await page.keyboard.press("ArrowDown");
    await focused(anduin);
    await page.keyboard.press("Tab");
    await focused(star);
    await page.keyboard.press("Space");
    assert.ok(await star.isChecked());
    assert.equal(await anduin.getAttribute("aria-pressed"), "false");
    await page.keyboard.press("Tab");
    await focused(page.locator(".mission-current"));

    await page.reload();
    await favorites.click();
    assert.equal(await missions.count(), 1);
    assert.ok(await star.isChecked());
    await collection.selectOption({ label: "Core Set" });
    await difficulty.selectOption("4-6");
    await search.fill("ANDUIN journey");
    assert.equal(await missions.count(), 1);
    await difficulty.selectOption("7-10");
    assert.equal(await missions.count(), 0);
    assert.ok(await page.locator(".adventure-empty").isVisible());
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth),
      width,
    );
    await page.getByRole("button", { name: "Clear filters" }).click();
    await focused(search);
    assert.equal(await missions.count(), total);
    assert.equal(await difficulty.inputValue(), "");
    await favorites.click();
    // Unstarring removes the checkbox from this view immediately.
    await star.click();
    await focused(favorites);
    assert.equal(await missions.count(), 0);
    await page.getByRole("button", { name: /Campaign mode/ }).click();
    assert.equal(await page.locator(".mission-card:enabled").count(), 1);
    assert.equal(await page.locator(".quest-star").count(), 0);
    await page.getByRole("button", { name: /Normal game/ }).click();
    await page.getByRole("button", { name: "Show all adventures" }).click();

    // A storage error should leave the archive usable and the star visible.
    await page.evaluate((key) => {
      const write = Storage.prototype.setItem;
      Storage.prototype.setItem = function (name, value) {
        if (name === key) throw new DOMException("Full", "QuotaExceededError");
        write.call(this, name, value);
      };
    }, favoritesKey);
    await star.check();
    assert.ok(await page.locator(".quest-save-warning").isVisible());
    await favorites.click();
    assert.equal(await missions.count(), 1);
    await anduin.click();
    assert.equal(await anduin.getAttribute("aria-pressed"), "true");
    await page.close();
    console.log(
      `PASS quest archive filters, keyboard and favorites @ ${width}`,
    );
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
