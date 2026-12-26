import assert from "node:assert/strict";
import fs from "node:fs/promises";
import { chromium } from "playwright";
import { base } from "../tests/weather-hills-fixtures.ts";
import { score, validateSave } from "../src/game/engine.ts";
import { make } from "../src/game/core.ts";
import { syncSeat } from "../src/game/table.ts";
import { WEATHER as W } from "../src/game/weather-hills-support.ts";
import {
  acknowledgeReviews,
  legacyReviews,
} from "./browser-review-helpers.mjs";

const dir = "output/epilogue";
const url = process.env.GAME_URL ?? "http://127.0.0.1:5178";
await fs.mkdir(dir, { recursive: true });
const saved = (p) =>
  p.evaluate(() =>
    JSON.parse(localStorage.getItem("there-and-back-again.save.v1")),
  );
const browser = await chromium.launch({ headless: true });
const errors = [];
try {
  for (const [width, won, motion] of [
    [1440, true, "on"],
    [390, false, "on"],
    [320, true, "reduce"],
    [1280, false, "off"],
  ]) {
    const p = await browser.newPage({
      viewport: {
        width,
        height:
          width === 320
            ? 640
            : width === 1280
              ? 720
              : width === 390
                ? 844
                : 900,
      },
      reducedMotion: motion === "reduce" ? "reduce" : "no-preference",
    });
    await legacyReviews(p);
    const clips = [];
    p.on("request", (r) => {
      if (/(daybreak|last-stand)\.mp4/.test(r.url())) clips.push(r.url());
    });
    p.on("pageerror", (e) => errors.push(e.message));
    const s = base();
    s.stage = 2;
    s.round = 6;
    s.threat = 32;
    s.staging[0].flipped = true;
    s.staging[0].resources = won ? 4 : 1;
    s.weatherHills.orcDeck = [];
    s.weatherHills.setAside = [];
    if (won) {
      s.phase = "staging";
      Object.assign(s.heroes[0], {
        committed: true,
        exhausted: true,
        tempWill: 20,
      });
      s.committedIds = [s.heroes[0].id];
      s.progress = 19;
    } else {
      s.phase = "travel";
      s.staging.push(make(s, W.valley));
    }
    syncSeat(s);
    assert.ok(validateSave(s));
    await p.goto(url);
    await p.evaluate(
      ({ s, motion }) => {
        localStorage.setItem("there-and-back-again.save.v1", JSON.stringify(s));
        localStorage.setItem("there-and-back-again.mode.v1", "normal");
        localStorage.setItem("there-and-back-again.hover-cards", "off");
        localStorage.removeItem("there-and-back-again.choices.v1");
        localStorage.setItem(
          "there-and-back-again.scenery",
          motion === "off" ? "off" : "on",
        );
      },
      { s, motion },
    );
    await p.reload();
    await p.locator("#start-btn").click();
    await acknowledgeReviews(p);
    await p
      .locator(
        won
          ? ".turn-actions .primary:visible"
          : `.board-card:has(img[data-card-code="${W.valley}"]) .card-action`,
      )
      .click();
    await acknowledgeReviews(p);
    const d = p.getByRole("dialog", {
      name: won ? "Beyond the shadow" : "The fellowship has fallen",
    });
    await d.waitFor({ timeout: 12000 });
    const state = await saved(p);
    assert.equal(state.status, won ? "won" : "lost");
    assert.equal(
      await d.locator(".epilogue-metrics dd").nth(0).innerText(),
      "6",
    );
    if (motion === "on")
      await d.locator(".is-playing").waitFor({ timeout: 10000 });
    else await p.waitForTimeout(650);
    assert.equal(clips.length, motion === "on" ? 1 : 0);
    await p.waitForTimeout(2400);
    await p.screenshot({ path: `${dir}/${width}.png` });
    assert.ok(
      await d.evaluate(
        (el) => el.scrollWidth <= el.clientWidth + 1 && el.scrollTop === 0,
      ),
      "dialog fits viewport and begins at the top",
    );
    assert.ok(
      await d
        .locator(".primary")
        .evaluate(
          (el) =>
            el.getBoundingClientRect().bottom <=
            el.closest("dialog").getBoundingClientRect().bottom,
        ),
      "main action is visible",
    );
    if (won) {
      assert.equal(
        await d.locator(".epilogue-metrics dd").last().innerText(),
        String(score(state)),
      );
      await d.locator("summary").click();
      assert.equal(
        await d.locator(".epilogue-score dd").first().innerText(),
        "50",
      );
      assert.equal(
        await d.locator(".epilogue-score dd").last().innerText(),
        String(score(state)),
      );
      await p.screenshot({ path: `${dir}/${width}-score.png` });
      await d.locator("summary").click();
    } else assert.equal(await d.locator(".epilogue-score").count(), 0);
    const progress = d.getByRole("region", { name: "Journey progress" });
    await progress.getByRole("progressbar").waitFor();
    assert.equal(await progress.locator("li").count(), won ? 1 : 0);
    if (won) {
      assert.match(await progress.innerText(), /First recorded win/);
      assert.match(await progress.innerText(), /First victory/);
    } else {
      assert.equal(
        await progress.getByRole("progressbar").getAttribute("value"),
        "0",
      );
    }
    await progress.scrollIntoViewIfNeeded();
    await p.screenshot({ path: `${dir}/${width}-progress.png` });
    const viewRecord = progress.getByRole("button", { name: "Your record" });
    await viewRecord.click();
    const record = p.getByRole("dialog", { name: "Your journey record" });
    await record.getByRole("button", { name: "Achievements" }).click();
    assert.equal(
      await record.locator(".journey-badges .earned").count(),
      won ? 1 : 0,
    );
    if (width === 320) {
      await record.getByRole("button", { name: "History" }).click();
      p.once("dialog", (dialog) => dialog.accept());
      await record.getByRole("button", { name: "Clear record" }).click();
      await record
        .getByText("Finish an adventure and it will be recorded here.")
        .waitFor();
    }
    await p.keyboard.press("Escape");
    await record.waitFor({ state: "detached" });
    assert.ok(await viewRecord.evaluate((el) => el === document.activeElement));
    if (width === 320) {
      assert.equal(await progress.getByRole("progressbar").count(), 0);
      assert.equal(await progress.locator("li").count(), 0);
    }
    const log = d.getByRole("button", { name: "Chronicle" });
    await log.click();
    await p.locator(".chronicle-dialog[open]").waitFor();
    await p.keyboard.press("Escape");
    await p.locator(".chronicle-dialog[open]").waitFor({ state: "detached" });
    assert.ok(await log.evaluate((el) => el === document.activeElement));
    const pending = p.waitForEvent("download", { timeout: 12000 });
    await d.getByRole("button", { name: "Save scorecard" }).click();
    const dl = await pending;
    const out = `${dir}/${width}-card.png`;
    await dl.saveAs(out);
    const bytes = await fs.readFile(out);
    assert.deepEqual(
      [bytes.readUInt32BE(16), bytes.readUInt32BE(20)],
      [1680, 1040],
    );
    assert.deepEqual(await saved(p), state);
    await d
      .getByRole("button", {
        name: won ? "Choose another adventure" : "Retry this quest",
      })
      .click();
    await d.waitFor({ state: "detached", timeout: 6000 });
    if (!won) assert.equal((await saved(p)).status, "playing");
    console.log("Verified", width, state.status, motion);
    await p.close();
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
