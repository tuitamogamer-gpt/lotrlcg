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
    const history = page.getByLabel("Filter adventures by journey record");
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
    assert.equal(await history.count(), 0);
    const deckChoices = page.locator("#fellowship-gallery .deck-choice-select");
    await deckChoices.first().press("ArrowRight");
    await focused(deckChoices.nth(1));
    assert.equal(
      await deckChoices.first().getAttribute("aria-pressed"),
      "true",
    );
    await page.keyboard.press("End");
    await focused(deckChoices.last());
    await page.keyboard.press("Home");
    await focused(deckChoices.first());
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

    await page.evaluate(() => {
      const games = [
        ["mirkwood", "won", 89],
        ["mirkwood", "won", 72],
        ["mirkwood", "lost", 0],
        ["anduin", "lost", 0],
      ].map(([scenarioId, result, score], i) => ({
        key: `quest-index-${i}`,
        at: Date.now(),
        scenarioId,
        result,
        score,
        playMode: "normal",
        deck: "Leadership",
        heroes: ["01001"],
        players: 1,
        rounds: 2,
        threat: 30,
        easy: false,
      }));
      localStorage.setItem(
        "there-and-back-again.records.v1",
        JSON.stringify(games),
      );
    });
    await page.reload();
    await history.selectOption("unplayed");
    assert.equal(await missions.count(), total - 2);
    await history.selectOption("won");
    assert.equal(await missions.count(), 1);
    assert.match(await missions.innerText(), /2 of 3 won · Best 72/);
    await history.selectOption("lost");
    assert.match(await anduin.innerText(), /1 defeat/);
    await favorites.click();
    assert.equal(await missions.count(), 1);
    await history.selectOption("won");
    assert.equal(await missions.count(), 0);
    await page.getByRole("button", { name: "Clear filters" }).click();
    assert.equal(await history.inputValue(), "");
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
    assert.equal(await history.count(), 0);
    assert.equal(await page.locator(".archive-result").count(), 0);
    assert.equal(await page.locator(".mission-card:enabled").count(), 1);
    assert.equal(await page.locator(".quest-star").count(), 0);
    assert.equal(await page.locator(".random-adventure").count(), 0);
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

    // The dice preview never replaces a game or changes settings on cancel.
    // One favorite fixes the quest, while a larger pool rerolls both parts.
    const random = page.getByRole("button", { name: "Random adventure" });
    const dialog = page.getByRole("dialog", { name: "Random adventure" });
    const reroll = dialog.getByRole("button", { name: "Reroll" });
    const quest = dialog.locator(".draw-quest strong");
    const deck = dialog.locator(".draw-company strong");
    const saved = () => page.evaluate(() => JSON.stringify(localStorage));
    const snapshot = await saved();
    await page
      .getByRole("button", { name: "Random deck for this quest" })
      .click();
    const first = await deck.textContent();
    await reroll.click();
    assert.equal(await quest.textContent(), "Journey Along the Anduin");
    assert.notEqual(await deck.textContent(), first);
    await dialog.getByRole("button", { name: "Cancel" }).click();
    assert.equal(await saved(), snapshot);
    await favorites.click();
    await collection.selectOption({ label: "Core Set" });
    await page.getByRole("button", { name: "2 players", exact: true }).click();
    assert.equal(await random.count(), 0);
    await page.getByRole("button", { name: "1 player", exact: true }).click();
    if (width === 320)
      await page.getByRole("button", { name: /Classic solo/ }).click();
    const pool = await missions.locator("strong").allTextContents();
    await random.click();
    const initial = await quest.textContent();
    assert.ok(pool.includes(initial));
    await reroll.click();
    const next = await quest.textContent();
    const company = await deck.textContent();
    assert.ok(pool.includes(next));
    assert.notEqual(next, initial);
    assert.ok(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth));
    await dialog.getByRole("button", { name: "Use setup" }).click();
    await page.locator("#adventure-preview:focus").waitFor();
    assert.equal(
      await page.locator(".mission-card.selected strong").textContent(),
      next,
    );
    assert.ok(
      (
        await page.locator("#adventure-preview .selected-company").textContent()
      ).includes(company),
    );
    assert.equal(
      await page.evaluate(() =>
        localStorage.getItem("there-and-back-again.save.v1"),
      ),
      null,
    );
    await page.locator("#start-btn").click();
    await page.locator(".gameboard").waitFor();
    await page.close();
    console.log(
      `PASS quest archive filters, keyboard, favorites and random adventures @ ${width}`,
    );
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
