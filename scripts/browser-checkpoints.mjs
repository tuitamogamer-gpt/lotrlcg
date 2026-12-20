import assert from "node:assert/strict";
import fs from "node:fs/promises";
import { chromium } from "playwright";
import "./browser-ui-fixtures.ts";

const url = process.env.GAME_URL ?? "http://127.0.0.1:5178";
const saveKey = "there-and-back-again.save.v1";
const checkpointKey = "there-and-back-again.checkpoints.v1";
const dir = "output/checkpoints";
await fs.mkdir(dir, { recursive: true });
const fixture = JSON.parse(
  await fs.readFile("output/ui-review/fixture.json", "utf8"),
);
const browser = await chromium.launch();
const errors = [];
const raw = (p, key = saveKey) =>
  p.evaluate((k) => localStorage.getItem(k), key);
const button = (p, name) => p.getByRole("button", { name, exact: true });
async function table(p) {
  await p.goto(url);
  await p.locator(".landing-primary").click();
  await p.locator(".table-page").waitFor();
}
async function fits(p) {
  assert.ok(
    await p.evaluate(
      () =>
        document.documentElement.scrollWidth <= innerWidth &&
        [...document.querySelectorAll("dialog[open]")].every(
          (d) => d.scrollWidth <= d.clientWidth + 1,
        ),
    ),
  );
}
let p;
try {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce",
  });
  context.on("page", (page) =>
    page.on("pageerror", (e) => errors.push(e.message)),
  );
  await context.addInitScript(
    ({ fixture, saveKey }) => {
      if (location.protocol === "about:") return;
      if (!localStorage.getItem(saveKey))
        localStorage.setItem(saveKey, JSON.stringify(fixture));
      localStorage.setItem("there-and-back-again.tutorial", "seen");
      localStorage.setItem("there-and-back-again.review-mode", "decisions");
      localStorage.setItem("there-and-back-again.coach", "off");
    },
    { fixture, saveKey },
  );
  p = await context.newPage();
  p.setDefaultTimeout(7500);
  await table(p);
  await fits(p);
  const original = await raw(p);
  assert.equal(JSON.parse(original).phase, "planning");
  await button(p, "Open checkpoints").click();
  const manager = p.getByRole("dialog", { name: "Checkpoints" });
  await manager.getByRole("textbox").fill("Before the crossing");
  await button(manager, "Save checkpoint").click();
  await manager.getByText("Checkpoint saved on this device.").waitFor();
  await fits(p);
  await p.screenshot({ path: dir + "/saved-390.png" });
  assert.equal(await raw(p), original);
  assert.equal(JSON.parse(await raw(p, checkpointKey)).length, 1);
  const backup = p.waitForEvent("download");
  await button(manager, "Export recovery backup").click();
  const data = await fs.readFile(await (await backup).path());
  assert.equal(
    JSON.parse(data).entries[checkpointKey],
    await raw(p, checkpointKey),
  );
  await p.keyboard.press("Escape");
  await p.keyboard.press("n");
  await p.waitForFunction(
    (k) => JSON.parse(localStorage.getItem(k)).phase === "quest",
    saveKey,
  );
  const next = await raw(p);
  await button(p, "Undo last action").click();
  assert.equal(await raw(p), original);
  await p.keyboard.press("Shift+u");
  assert.equal(await raw(p), next);
  await p.keyboard.press("u");
  await button(p, "Redo last action").click();
  assert.equal(await raw(p), next);
  console.log(
    "PASS checkpoint, backup and exact undo/redo by keyboard and button",
  );
  await p.setViewportSize({ width: 320, height: 740 });
  await table(p);
  await fits(p);
  await p.keyboard.press("b");
  await fits(p);
  await button(manager, "Load Before the crossing").click();
  const review = p.getByRole("dialog", { name: "Review your backup" });
  await review.waitFor();
  await fits(p);
  assert.equal(await raw(p), next, "no write during review");
  await review
    .getByRole("button", { name: /Restore normal adventure/ })
    .click();
  await review.waitFor({ state: "detached" });
  assert.equal(JSON.parse(await raw(p)).phase, "planning");
  assert.ok(await button(p, "Redo last action").isDisabled());
  await button(p, "Open checkpoints").click();
  await button(manager, "Delete Before the crossing").click();
  await button(manager, "Cancel").click();
  assert.equal(JSON.parse(await raw(p, checkpointKey)).length, 1);
  await button(manager, "Delete Before the crossing").click();
  await button(manager, "Confirm delete").click();
  assert.equal(JSON.parse(await raw(p, checkpointKey)).length, 0);
  await p.keyboard.press("Escape");
  await button(p, "Local saves and offline play").click();
  await p.locator("#device-import").setInputFiles({
    name: "my-backup.json",
    mimeType: "application/json",
    buffer: data,
  });
  await review.getByRole("button", { name: /Add checkpoints/ }).click();
  assert.equal(JSON.parse(await raw(p, checkpointKey)).length, 1);
  await p.keyboard.press("Escape");
  console.log(
    "PASS restore after reload, cancel, delete and independent recovery at 320px",
  );
  const second = await context.newPage();
  await table(second);
  await p.keyboard.press("n");
  await p.waitForFunction(
    (k) => JSON.parse(localStorage.getItem(k)).phase === "quest",
    saveKey,
  );
  const otherTurn = await raw(p);
  await second
    .locator(".save-failure-banner.conflict")
    .waitFor({ timeout: 5000 });
  await fits(second);
  await second.screenshot({ path: dir + "/conflict.png" });
  assert.equal(await raw(second), otherTurn);
  second.once("dialog", (d) => d.dismiss());
  await button(second, "Keep this tab").click();
  assert.equal(await raw(second), otherTurn);
  await p.keyboard.press("u");
  await p.waitForFunction(
    (k) => JSON.parse(localStorage.getItem(k)).phase === "planning",
    saveKey,
  );
  await second.keyboard.press("n");
  await button(second, "Undo last action").waitFor();
  assert.equal(
    JSON.parse(await raw(second)).phase,
    "planning",
    "matching the old baseline does not resume saving",
  );
  await second.keyboard.press("u");
  await p.keyboard.press("Shift+u");
  await p.waitForFunction(
    (k) => JSON.parse(localStorage.getItem(k)).phase === "quest",
    saveKey,
  );
  second.once("dialog", (d) => d.accept());
  await button(second, "Keep this tab").click();
  await second.locator(".save-failure-banner").waitFor({ state: "hidden" });
  assert.equal(JSON.parse(await raw(p)).phase, "planning");
  await p.locator(".save-failure-banner.conflict").waitFor();
  await p.keyboard.press("u");
  await p.keyboard.press("n");
  assert.equal(
    JSON.parse(await raw(p)).phase,
    "planning",
    "old tab cannot silently replace save",
  );
  assert.deepEqual(errors, []);
  console.log(
    "PASS competing tabs, cancel, explicit takeover and guarded writes",
  );
} catch (e) {
  await p?.screenshot({ path: dir + "/failure.png" });
  throw e;
} finally {
  await browser.close();
}
