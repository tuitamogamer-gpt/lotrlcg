// Requires a production preview. This uses a fresh, temporary browser profile.
import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";

const base = process.env.GAME_URL ?? "http://127.0.0.1:5178";
const dir = "output/offline";
const intro = "/audio/voices/setting-out.mp3";
await mkdir(dir, { recursive: true });
const browser = await chromium.launch();
try {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce",
  });
  const errors = [];
  context.on("page", (page) =>
    page.on("pageerror", (e) => errors.push(e.message)),
  );
  const page = await context.newPage();
  const click = (page, name) =>
    page.getByRole("button", { name, exact: true }).click();
  const local = "Local saves and offline play";
  const noOverflow = async (p) =>
    assert.ok(
      await p.evaluate(
        () =>
          document.documentElement.scrollWidth <= innerWidth &&
          [...document.querySelectorAll("dialog[open]")].every(
            (d) => d.scrollWidth <= d.clientWidth + 1,
          ),
      ),
    );
  await page.goto(base);
  await page.locator(".landing-ready").click();
  assert.equal(
    await page.evaluate(() => document.activeElement.id),
    "adventure-preview",
  );
  await page.locator("#start-btn").click();
  await page.locator(".table-page").waitFor();
  await page.reload();
  await page.locator(".landing-save-dot").waitFor();
  assert.equal(
    await page.evaluate(
      async () => !!(await navigator.serviceWorker.getRegistration("/")),
    ),
    false,
  );
  await click(page, local);
  await noOverflow(page);
  await page.screenshot({ path: dir + "/saves.png" });
  await click(page, "Enable offline play");
  await page.getByText(/Ready on this device/).waitFor({ timeout: 60000 });
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  const cached = await page.evaluate(async () => {
    const name = (await caches.keys()).find((k) =>
      k.startsWith("there-and-back-again-offline-"),
    );
    const cache = await caches.open(name);
    return (await cache.keys()).map((r) => new URL(r.url).pathname);
  });
  assert.ok(cached.includes("/index.html") && cached.includes("/catalog.json"));
  assert.ok(cached.includes(intro), "The offline download includes narration");
  for (const scene of ["daybreak", "last-stand"]) {
    assert.ok(cached.includes(`/art/${scene}.webp`));
    assert.ok(cached.includes(`/motion/${scene}.mp4`));
  }
  for (const effect of ["steel-strike", "gilded-wind"]) {
    assert.ok(cached.includes(`/motion/${effect}.webp`));
  }
  assert.ok(!cached.some((path) => /^\/cards\/[^/]+\.(png|jpg)$/.test(path)));
  // Open the saved game once while online. Only artwork actually requested
  // after opting in should be present, separately from the core download.
  await page.keyboard.press("Escape");
  await click(page, "Resume your journey");
  await page.locator(".resolution-cards img").first().waitFor();
  await page.waitForFunction(async () => {
    const cards = (await caches.keys()).find((k) => k.endsWith("-viewed"));
    if (!cards) return false;
    const cache = await caches.open(cards);
    const requests = [...document.querySelectorAll(".resolution-cards img")];
    return (
      requests.length &&
      (await Promise.all(requests.map((img) => cache.match(img.src)))).every(
        Boolean,
      )
    );
  });
  await page.close();
  // Use a new tab, with both the network and browser HTTP cache disabled.
  await context.setOffline(true);
  const fresh = await context.newPage();
  const session = await context.newCDPSession(fresh);
  await session.send("Network.setCacheDisabled", { cacheDisabled: true });
  const response = await fresh.goto(base);
  assert.ok(response.fromServiceWorker());
  await fresh.locator(".landing-save-dot").waitFor();
  const duration = await fresh.evaluate(async (src) => {
    const response = await fetch(src);
    if (!response.ok)
      throw new Error(`Offline ${src} returned ${response.status}`);
    const context = new OfflineAudioContext(1, 1, 44100);
    const audio = await context.decodeAudioData(await response.arrayBuffer());
    return audio.duration;
  }, intro);
  assert.ok(duration > 0, "The opening narration decodes offline");
  await noOverflow(fresh);
  await fresh.screenshot({ path: dir + "/resume.png" });
  await click(fresh, "Resume your journey");
  await fresh.locator(".character-art").first().waitFor();
  await fresh.waitForFunction(() => {
    const cards = [...document.querySelectorAll(".resolution-cards img")];
    return cards.length && cards.every((img) => img.naturalWidth > 0);
  });
  await noOverflow(fresh);
  await fresh.screenshot({ path: dir + "/game.png" });
  await fresh.reload();
  // The catalogue must support a cold offline visit, including uncached
  // double-sided cards on a narrow screen with the HTTP cache disabled.
  await fresh.setViewportSize({ width: 320, height: 710 });
  await click(fresh, "Open navigation");
  await click(fresh, "Card library");
  await fresh.getByLabel("Search cards").fill("Up the Pass");
  await fresh
    .locator(
      '.catalog-card:has(.compact-face[data-card-code="octgn:0ec5f691-e5b3-41b5-bcec-2f963786ef4d"])',
    )
    .click();
  await click(fresh, "Enlarge card");
  const face = fresh.locator(".card-zoom .reading-rules");
  assert.match(await face.textContent(), /Setup:/);
  await click(fresh, "Flip");
  assert.match(await face.textContent(), /When Revealed:/);
  await click(fresh, "Zoom in");
  await noOverflow(fresh);
  await fresh.screenshot({ path: dir + "/offline-text.png" });
  await fresh.reload();
  await click(fresh, local);
  await noOverflow(fresh);
  await click(fresh, "Remove offline files");
  await fresh
    .getByRole("button", { name: "Enable offline play", exact: true })
    .waitFor();
  await fresh.waitForFunction(
    async () =>
      !(await caches.keys()).some((k) =>
        k.startsWith("there-and-back-again-offline-"),
      ),
  );
  assert.ok(
    await fresh.evaluate(() =>
      localStorage.getItem("there-and-back-again.save.v1"),
    ),
  );
  assert.deepEqual(errors, []);
  console.log(
    "PASS: preview shortcut, opt-in, offline restart, resume, offline card text and removal without save loss.",
    cached.length,
    "static files",
  );
} finally {
  await browser.close();
}
