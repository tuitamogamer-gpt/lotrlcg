import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";

const host = process.env.GAME_URL ?? "http://127.0.0.1:5178";
const path = "output/journey-stats";
const records = Array.from({ length: 12 }, (_, i) => ({
  key: "entry-" + i,
  at: Date.UTC(2025, 1, i + 1),
  scenarioId: ["mirkwood", "anduin", "dol-guldur"][i % 3],
  playMode: i === 2 ? "campaign" : "normal",
  deck: ["Spirit", "Tactics", "Lore", "Leadership", "Custom", "Gondor"][i % 6],
  heroes: ["01001", "01002", "01003"],
  players: 1,
  result: i % 3 === 1 ? "lost" : "won",
  rounds: 5,
  threat: 30,
  score: i % 3 === 1 ? 0 : 63 + i,
  easy: i === 0,
  nightmare: i === 2,
}));
await mkdir(path, { recursive: true });
const browser = await chromium.launch();
try {
  for (const width of [1440, 390, 320]) {
    const page = await browser.newPage({
      viewport: { width, height: 900 },
      reducedMotion: "reduce",
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.addInitScript(
      (games) =>
        localStorage.setItem(
          "there-and-back-again.records.v1",
          JSON.stringify(games),
        ),
      records,
    );
    await page.goto(host, { waitUntil: "domcontentloaded", timeout: 90000 });
    await page.getByRole("button", { name: /Your record/ }).click();
    const dialog = page.getByRole("dialog", { name: "Your journey record" });
    const button = (name) => dialog.getByRole("button", { name, exact: true });
    const checkWidth = async () =>
      assert.ok(
        await dialog.evaluate((d) => d.scrollWidth <= d.clientWidth + 1),
        "dialog overflow at " + width,
      );
    await button("Statistics").press("Enter");
    await dialog.getByText("2 of 123 quests won", { exact: true }).waitFor();
    await page.evaluate(() => document.fonts.ready);
    const decks = dialog
      .getByRole("list", { name: "Deck performance" })
      .getByRole("listitem");
    assert.equal(await decks.count(), 5);
    assert.match(await dialog.innerText(), /Best score · 63/);
    assert.match(
      await dialog
        .getByRole("list", { name: "Toughest quests" })
        .getByRole("listitem")
        .first()
        .innerText(),
      /Anduin/,
    );
    await checkWidth();
    await page.screenshot({ path: path + "/statistics-" + width + ".png" });
    await button("Show all 6 decks").click();
    assert.equal(await decks.count(), 6);
    const difficulty = dialog.getByLabel("Statistics by difficulty");
    await difficulty.selectOption("nightmare");
    assert.match(await dialog.innerText(), /1 win in 1 game/);
    await dialog.getByLabel("Statistics by mode").selectOption("normal");
    await dialog.getByText("No games match these filters.").waitFor();
    await button("Achievements").click();
    const badges = dialog
      .getByRole("list", { name: "Achievement progress" })
      .getByRole("listitem");
    assert.equal(await badges.count(), 12);
    await checkWidth();
    await page.screenshot({ path: path + "/achievements-" + width + ".png" });
    await button("Earned").click();
    const earned = await badges.count();
    assert.ok(earned > 0);
    await dialog.getByText("Before dawn").waitFor();
    await button("To earn").click();
    assert.equal(await badges.count(), 12 - earned);
    await button("History").click();
    page.once("dialog", (d) => d.accept());
    await button("Clear record").click();
    await button("Achievements").click();
    await dialog.getByText("0 of 12 achievements earned").waitFor();
    await button("Statistics").click();
    await dialog
      .getByText("Finish an adventure to see your results here.")
      .waitFor();
    await page.keyboard.press("Escape");
    await dialog.waitFor({ state: "hidden" });
    assert.deepEqual(errors, []);
    await page.close();
    console.log(
      "PASS journey statistics, filters, achievements and reset at",
      width,
    );
  }
} finally {
  await browser.close();
}
