import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";

const host = process.env.GAME_URL ?? "http://127.0.0.1:5178";
const key = "there-and-back-again.records.v1";
const results = Array.from({ length: 200 }, (_, i) => ({
  key: "entry-" + i,
  at: Date.UTC(2025, 2, i + 1),
  scenarioId: i < 3 ? "mirkwood" : "anduin",
  playMode: i === 2 ? "campaign" : "normal",
  deck: i === 0 ? "Original" : "Leadership",
  heroes: ["01001", "01002", "01003"],
  players: 1,
  result: i === 1 ? "lost" : "won",
  rounds: 4,
  threat: 33,
  score: i === 1 ? 0 : 55 + i,
  easy: false,
  ...(i === 199 ? { nightmare: true } : {}),
}));
await mkdir("output/journey", { recursive: true });
const browser = await chromium.launch();
try {
  for (const width of [1440, 320]) {
    const page = await browser.newPage({
      viewport: { width, height: 900 },
      reducedMotion: "reduce",
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.addInitScript(
      ([name, data]) => localStorage.setItem(name, JSON.stringify(data)),
      [key, results],
    );
    await page.goto(host, { waitUntil: "domcontentloaded", timeout: 60000 });
    await page.getByRole("button", { name: /Your record/ }).click();
    const dialog = page.getByRole("dialog", { name: "Your journey record" });
    const games = dialog.locator(".recent-adventures-table tbody tr");
    const quests = dialog.locator(".quest-results-table tbody tr");
    const search = dialog.getByRole("searchbox", {
      name: "Search recorded games",
    });
    const mode = dialog.getByRole("combobox", {
      name: "Filter games by format",
    });
    const button = (name) => dialog.getByRole("button", { name, exact: true });
    const clear = button("Clear record");
    await search.waitFor();
    assert.equal(await games.count(), 200);
    assert.equal(await quests.count(), 2);
    assert.match(await quests.first().innerText(), /66\.7%\s+55/);
    assert.match(
      await dialog.locator(".records-summary").innerText(),
      /99\.5%/,
    );
    assert.ok(await dialog.evaluate((d) => d.scrollWidth <= d.clientWidth + 1));
    await page.screenshot({ path: "output/journey/history-" + width + ".png" });
    await search.fill("gloin MIRKWOOD original");
    assert.equal(await games.count(), 1);
    await games.first().locator("summary").click();
    assert.match(await games.first().innerText(), /Glóin/);
    assert.equal(await clear.count(), 0);
    await mode.selectOption("campaign");
    assert.equal(await games.count(), 0);
    await button("Clear filters").click();
    assert.ok(await search.evaluate((e) => e === document.activeElement));
    await mode.selectOption("nightmare");
    assert.equal(await games.count(), 1);
    await button("Clear filters").click();
    await quests.first().locator("button").click();
    assert.equal(await games.count(), 3);
    assert.equal(await quests.count(), 1);
    await page.screenshot({
      path: "output/journey/filtered-" + width + ".png",
    });
    await button("Clear filters").click();
    page.once("dialog", (dialog) => dialog.dismiss());
    await clear.click();
    assert.equal(await games.count(), 200);
    const updated = results.slice(1);
    await page.evaluate(
      ([name, data]) => localStorage.setItem(name, JSON.stringify(data)),
      [key, updated],
    );
    page.once("dialog", (dialog) => dialog.accept());
    await clear.click();
    await dialog.getByRole("alert").waitFor();
    assert.deepEqual(
      await page.evaluate(
        (name) => JSON.parse(localStorage.getItem(name)),
        key,
      ),
      updated,
    );
    assert.deepEqual(errors, []);
    await page.close();
    console.log(
      "PASS history, hero search, results by quest and safe clearing at",
      width,
    );
  }
} finally {
  await browser.close();
}
