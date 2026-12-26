import assert from "node:assert/strict";
import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";

const browser = await chromium.launch();
const base = process.env.GAME_URL ?? "http://127.0.0.1:5178";
const report = "output/progress-backup";
const keys = {
  records: "there-and-back-again.records.v1",
  favorites: "there-and-back-again.favorite-quests.v1",
  treasures: "there-and-back-again.hobbit-treasures.v1",
};
const record = {
  key: "backup-test",
  at: 1750000000000,
  scenarioId: "mirkwood",
  playMode: "normal",
  deck: "Leadership",
  heroes: ["01001", "01002", "01003"],
  players: 1,
  result: "won",
  rounds: 6,
  threat: 30,
  score: 90,
  easy: false,
};
const contents = {
  [keys.records]: JSON.stringify([record]),
  [keys.favorites]: JSON.stringify(["mirkwood"]),
  [keys.treasures]: JSON.stringify([
    { heroes: record.heroes, treasures: ["132019"] },
  ]),
};
const errors = [];
async function open(width) {
  const page = await browser.newPage({
    viewport: { width, height: 920 },
    reducedMotion: "reduce",
  });
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(base, { timeout: 90000 });
  await page
    .getByRole("button", { name: "Local saves and offline play" })
    .click();
  return page;
}
try {
  await mkdir(report, { recursive: true });
  const writer = await open(1280);
  await writer.evaluate((data) => {
    for (const [key, value] of Object.entries(data))
      localStorage.setItem(key, value);
  }, contents);
  const downloading = writer.waitForEvent("download");
  await writer
    .getByRole("button", { name: "Export recovery backup" })
    .last()
    .click();
  const backup = await (await downloading).path();
  const reader = await open(390);
  await reader.evaluate(
    (key) => localStorage.setItem(key, JSON.stringify(["anduin"])),
    keys.favorites,
  );
  await reader.locator("#device-import").setInputFiles(backup);
  const review = reader.locator(".recovery-progress");
  await review.waitFor();
  await review.scrollIntoViewIfNeeded();
  await reader.screenshot({ path: report + "/review.png" });
  for (const label of [
    "journey records",
    "Hobbit treasures",
    "favorite quests",
  ])
    await review
      .getByRole("button", { name: "Add " + label + " (1)", exact: true })
      .click();
  const result = await reader.evaluate(
    (keys) =>
      Object.fromEntries(
        Object.entries(keys).map(([id, k]) => [
          id,
          JSON.parse(localStorage.getItem(k)),
        ]),
      ),
    keys,
  );
  assert.deepEqual(result.records, [record]);
  assert.deepEqual(result.treasures, JSON.parse(contents[keys.treasures]));
  assert.deepEqual(result.favorites, ["anduin", "mirkwood"]);
  assert.equal(
    await reader.evaluate(() =>
      localStorage.getItem("there-and-back-again.save.v1"),
    ),
    null,
  );
  await reader.keyboard.press("Escape");
  await reader.keyboard.press("Escape");
  await reader.getByRole("button", { name: /Your record/ }).click();
  await reader.getByRole("button", { name: "Statistics", exact: true }).click();
  await reader.getByText("1 of 123 quests won", { exact: true }).waitFor();
  assert.deepEqual(errors, []);
  console.log(
    "Transferred local history, favorite quests and Hobbit treasure between independent browser profiles and checked live statistics.",
  );
} finally {
  await browser.close();
}
