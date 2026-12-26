// Production preview only. Use a temporary profile for the optional scan download.
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";

const base = process.env.GAME_URL ?? "http://127.0.0.1:5178";
const output = "output/offline-collection";
const browser = await chromium.launch();
try {
  await mkdir(output, { recursive: true });
  const context = await browser.newContext({
    viewport: { width: 320, height: 720 },
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const button = (name) => page.getByRole("button", { name, exact: true });
  const open = () => button("Local saves and offline play").click();
  const scans = page.getByRole("region", { name: "Offline card images" });
  const count = () => scans.locator("progress").evaluate((el) => el.value);
  const cached = () =>
    page.evaluate(async () => {
      const name = (await caches.keys()).find((key) =>
        key.startsWith("there-and-back-again-offline-collection-"),
      );
      return name ? (await (await caches.open(name)).keys()).length : 0;
    });
  await page.goto(base);
  await open();
  await button("Enable offline play").click();
  await button("Download card images").waitFor({ timeout: 90000 });
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  const files = await page.evaluate(
    async () => (await (await fetch("/offline-scans.json")).json()).files,
  );
  assert.equal(files.length, 4396);
  assert.equal(await cached(), 0);
  await page.evaluate(() => {
    Object.defineProperty(navigator.storage, "estimate", {
      configurable: true,
      value: async () => ({ usage: 999, quota: 1000 }),
    });
  });
  await button("Download card images").click();
  await scans.getByText(/Not enough space/).waitFor();
  assert.equal(await cached(), 0);
  await page.evaluate(() => delete navigator.storage.estimate);
  await button("Download card images").click();
  await page.waitForFunction(
    () => document.querySelector(".offline-scans progress")?.value > 80,
  );
  await button("Pause download").click();
  await button("Resume download").waitFor();
  const partial = await count();
  assert.ok(partial > 80 && partial < files.length);
  assert.equal(await cached(), partial);
  await scans.scrollIntoViewIfNeeded();
  await page.screenshot({ path: output + "/paused.png" });
  assert.ok(
    await scans.evaluate(
      (s) =>
        s.closest("dialog").scrollWidth <= s.closest("dialog").clientWidth + 1,
    ),
  );
  await page.reload();
  await open();
  await button("Resume download").waitFor();
  assert.equal(await count(), partial);
  await button("Resume download").click();
  await page.keyboard.press("Escape");
  await open();
  await scans.getByText(/All bundled scans/).waitFor({ timeout: 240000 });
  assert.equal(await cached(), files.length);
  await context.setOffline(true);
  const session = await context.newCDPSession(page);
  await session.send("Network.setCacheDisabled", { cacheDisabled: true });
  await page.reload();
  await open();
  await scans.getByText(/All bundled scans/).waitFor();
  await scans.scrollIntoViewIfNeeded();
  await page.screenshot({ path: output + "/complete.png" });
  const examples = [
    "/cards/rc132.jpg",
    "/cards/22081.UtAM.jpg",
    "/cards/quests/the-hunt-begins-1a.jpg",
    "/cards/quests/the-hunt-begins-1b.jpg",
    files.find(([path]) => path.endsWith(".B.jpg"))[0],
  ];
  const decoded = await page.evaluate(
    (paths) =>
      Promise.all(
        paths.map(async (path) => {
          const img = new Image();
          img.src = path;
          await img.decode();
          return img.naturalWidth > 0;
        }),
      ),
    examples,
  );
  assert.ok(decoded.every(Boolean));
  await button("Remove card images").click();
  await button("Download card images").waitFor();
  assert.equal(await cached(), 0);
  assert.ok(
    await page.evaluate(async () => !!(await caches.match("/catalog.json"))),
  );
  await button("Remove offline files").click();
  await button("Enable offline play").waitFor();
  assert.deepEqual(errors, []);
  console.log(
    "PASS: quota, pause, restart, resume, offline decoding and removal for",
    files.length,
    "local scans.",
  );
} finally {
  await browser.close();
}
