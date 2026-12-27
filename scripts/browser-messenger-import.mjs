import assert from "node:assert/strict";
import { chromium } from "playwright";
import {
  installReviewHandler,
  reviewedState,
} from "./browser-review-helpers.mjs";

const base = process.env.GAME_URL ?? "http://127.0.0.1:5178";
const link = "https://ringsdb.com/decklist/view/424242";
const api = "https://ringsdb.com/api/public/decklist/424242.json";
// 49 Core events, one printed Faramir and a contract outside the deck count.
const events = Object.fromEntries(
  [20, 21, 22, 23, 24, 25, 32, 33, 34, 35, 36, 37, 38, 46, 47, 48, 49].map(
    (n) => [`010${n}`, n === 49 ? 1 : 3],
  ),
);
const heroes = { "01001": 1, "01002": 1, 9901014: 1 };
const fixture = {
  name: "Faramir as Messenger",
  heroes,
  slots: { ...heroes, ...events, 22134: 1 },
};
const browser = await chromium.launch();
try {
  for (const width of [1366, 320]) {
    const page = await browser.newPage({
      viewport: { width, height: 850 },
      reducedMotion: "reduce",
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await installReviewHandler(page);
    let calls = 0;
    await page.route(
      (url) => url.origin !== new URL(base).origin,
      (route) => {
        if (route.request().url() !== api) return route.abort();
        calls++;
        return route.fulfill({ json: fixture });
      },
    );
    const button = (name) => page.getByRole("button", { name, exact: true });
    const noOverflow = async () =>
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
    const storage = (key) =>
      page.evaluate(
        (name) =>
          JSON.parse(localStorage.getItem(`there-and-back-again.${name}.v1`)),
        key,
      );
    await page.goto(base, { timeout: 90000 });
    await page.locator("#start-btn").waitFor();
    if (await button("Open navigation").isVisible())
      await button("Open navigation").click();
    await button("Deck builder").click();
    await page
      .getByRole("textbox", { name: "RingsDB decklist link" })
      .fill(link);
    await button("Import").click();
    const report = page.locator(".import-report[role=status]");
    assert.match(
      await report.innerText(),
      /50 supported cards and 2 supported heroes imported/,
    );
    assert.match(await report.innerText(), /Choose Faramir \(01014\)/);
    assert.doesNotMatch(await report.innerText(), /skipped|left out/i);
    assert.equal(calls, 1);
    assert.match(
      await page.locator(".builder-hero-status").innerText(),
      /2\/2 · 20 threat before setup/i,
    );
    const note = page.locator(".builder-heroes .import-report");
    assert.match(await note.innerText(), /Faramir \(\+8\)/);
    await noOverflow();
    await note.screenshot({
      path: `output/messenger-import/editor-${width}.png`,
    });
    await button("Save deck").click();
    await page.locator(".deck-shelf-item").waitFor();
    const [deck] = await storage("decks");
    assert.equal(deck.source, link);
    assert.deepEqual(deck.heroes, ["01001", "01002"]);
    assert.deepEqual(deck.cards, { ...events, "01014": 1, 22134: 1 });
    await button("Play").click();
    await page.locator("#start-btn").click();
    const choice = page.getByRole("dialog", { name: /Messenger of the King/ });
    await choice.waitFor();
    await noOverflow();
    await page.screenshot({
      path: `output/messenger-import/choice-${width}.png`,
    });
    await choice
      .getByRole("button", { name: /^Faramir · \+8 starting threat/ })
      .click();
    await reviewedState(page);
    const contract = page.locator("[data-messenger-contract]");
    await contract.waitFor({ state: "attached" });
    assert.match(await contract.textContent(), /Faramir is a hero/);
    const state = await storage("save");
    const setup = state.flow.history.find((step) => step.kind === "setup");
    assert.deepEqual(
      setup.lines,
      state.log,
      "setup includes each log entry once",
    );
    assert.equal(state.startingThreat, 28);
    assert.equal(state.deck.includes("01014"), false);
    const faramir = state.heroes.filter((h) => h.code === "01014");
    assert.equal(faramir.length, 1);
    assert.deepEqual(
      faramir[0].attachments.map((a) => a.code),
      ["22134"],
    );
    assert.deepEqual(errors, []);
    console.log(
      `PASS ${width}px: Messenger import, saved 50-card deck, Faramir as a hero, threat 28`,
    );
    await page.close();
  }
} finally {
  await browser.close();
}
