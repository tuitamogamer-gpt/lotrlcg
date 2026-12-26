// The home scene never advances a game. Its progress ring is also its clock.
import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";

const output = "output/illustrated-journey";
await mkdir(output, { recursive: true });
const browser = await chromium.launch();
try {
  const p = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    reducedMotion: "no-preference",
  });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  const click = (name) => p.getByRole("button", { name, exact: true }).click();
  const hero = p.locator(".landing-hero");
  const timer = p.locator(".landing-playback circle");
  const imageReady = async () => {
    await p.evaluate(() => document.fonts.ready);
    await p
      .locator(".landing-drift .is-active, .journey-steps img, .site-brand img")
      .evaluateAll((images) =>
        Promise.all(images.map((image) => image.decode())),
      );
  };
  const shot = (name) => p.screenshot({ path: output + "/" + name + ".png" });
  await p.goto(process.env.GAME_URL ?? "http://127.0.0.1:5178");
  await p.locator('.landing-hero[data-moving="true"]').waitFor();
  await imageReady();
  await hero.evaluate((node) =>
    Promise.all(
      node
        .querySelector(".landing-copy")
        .getAnimations({ subtree: true })
        .map((a) => a.finished),
    ),
  );
  await shot("home");
  assert.equal(
    await p.locator(".app").getAttribute("data-playmat"),
    "ranger-table",
  );
  assert.equal(await hero.getAttribute("data-scene"), "sunwood");
  await p.waitForFunction(
    () => document.querySelector(".landing-hero video")?.currentTime > 0.05,
  );
  const video = hero.locator("video");
  assert.ok(await video.evaluate((el) => el.muted && el.loop));
  assert.equal(await hero.locator(".scene-picker img").count(), 8);
  if (await p.evaluate(() => document.fullscreenEnabled)) {
    await click("Enter fullscreen");
    await p.waitForFunction(() => !!document.fullscreenElement);
    await click("Exit fullscreen");
    await p.waitForFunction(() => !document.fullscreenElement);
  }
  await click("Pause scenery");
  await p.waitForFunction(
    () => document.querySelector(".landing-hero video")?.paused,
  );
  assert.equal(
    await timer.evaluate((node) => getComputedStyle(node).animationPlayState),
    "paused",
  );
  await click("Show The Great River");
  await imageReady();
  assert.equal(await hero.getAttribute("data-scene"), "river-dawn");
  await click("Resume scenery");
  await p.waitForFunction(
    () =>
      document.querySelector(".landing-hero .is-playing")?.currentTime > 0.05,
  );
  await click("Pause scenery");
  await p.waitForFunction(
    () => document.querySelector(".landing-hero .is-playing")?.paused,
  );
  assert.ok(await video.evaluate((el) => el.muted));
  await click("Resume scenery");
  await timer.evaluate((el) => el.getAnimations()[0].finish());
  await p.locator('.landing-hero[data-scene="dol-guldur"]').waitFor();
  await click("Show The Winter Pass");
  await p
    .locator('.landing-drift img.is-active[src="/art/frostpass.webp"]')
    .waitFor();
  await p.keyboard.press("ArrowRight");
  await p
    .locator('.landing-drift img.is-active[src="/art/underhalls.webp"]')
    .waitFor();
  await p.keyboard.press("ArrowLeft");
  await p
    .locator('.landing-drift img.is-active[src="/art/frostpass.webp"]')
    .waitFor();
  await click("Choose your adventure");
  await p.locator('.landing-hero[data-moving="false"]').waitFor();
  assert.equal(
    await p.evaluate(() => document.activeElement.id),
    "quest-selection",
  );
  await p.emulateMedia({ reducedMotion: "reduce" });
  await p.locator(".landing-playback").waitFor({ state: "detached" });
  assert.equal(await p.locator("video.scenery-video").count(), 0);
  await p.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await click("Show The High Pass");
  assert.equal(await hero.getAttribute("data-moving"), "false");
  assert.equal(
    await hero.evaluate((node) => node.getAnimations({ subtree: true }).length),
    0,
  );
  for (const width of [320, 390, 701, 768, 1021, 1241, 1366, 1920]) {
    await p.setViewportSize({ width, height: width > 1400 ? 1080 : 844 });
    await imageReady();
    assert.ok(
      await p.evaluate(() => {
        const art = document
          .querySelector(".landing-hero")
          .getBoundingClientRect();
        const tools = document
          .querySelector(".site-tools")
          .getBoundingClientRect();
        const nav = document
          .querySelector("#navigation-panel")
          .getBoundingClientRect();
        return (
          document.documentElement.scrollWidth <= innerWidth + 1 &&
          art.x <= 1 &&
          art.right >= document.documentElement.clientWidth - 1 &&
          tools.right <= innerWidth + 1 &&
          nav.right <= tools.x
        );
      }),
      "Full-width art and accessible tools at " + width,
    );
    if (width === 390) await shot("phone");
    await click("Table preferences");
    const options = p.locator(".playmat-options button");
    const artwork = await p
      .locator(".playmat-thumbnail")
      .evaluateAll((nodes) =>
        nodes.map((el) => getComputedStyle(el).backgroundImage),
      );
    assert.equal(artwork.length, 12);
    assert.equal(new Set(artwork).size, 12);
    assert.equal(await p.locator(".playmat-thumbnail .film-icon").count(), 5);
    assert.ok(!artwork.includes("none"));
    assert.ok(
      await p
        .locator("dialog[open]")
        .evaluate((d) => d.scrollWidth <= d.clientWidth + 1),
    );
    if (width === 1366) await shot("mats");
    await options.filter({ hasText: "Trollshaws" }).click();
    await p.keyboard.press("Escape");
  }
  await p.reload();
  await p.locator(".landing-hero").waitFor();
  assert.equal(await hero.getAttribute("data-scene"), "high-pass");
  assert.equal(
    await p.locator(".app").getAttribute("data-playmat"),
    "we-must-away-ere-break-of-day",
  );
  await click("Table preferences");
  const sections = p.getByRole("navigation", {
    name: "Table preference sections",
  });
  for (const [name, selector] of [
    ["Audio", ".audio-settings"],
    ["Gameplay", ".gameplay-settings"],
    ["Shortcuts", ".keyboard-guide"],
    ["Playmat", ".table-collection"],
  ]) {
    await sections.getByRole("button", { name }).click();
    assert.ok(
      await p.locator(selector).evaluate((el) => el === document.activeElement),
    );
  }
  await p.getByRole("checkbox", { name: /Follow the adventure/ }).check();
  await p.keyboard.press("Escape");
  await p.locator(".landing-ready").click();
  assert.equal(
    await p.evaluate(() => document.activeElement.id),
    "adventure-preview",
  );
  assert.equal(
    await p.locator(".app").getAttribute("data-playmat"),
    "mirkwood",
  );
  assert.equal(
    await p.locator(".app").getAttribute("data-landscape"),
    "sunwood",
  );
  await p.emulateMedia({ reducedMotion: "no-preference" });
  await p.waitForFunction(
    () =>
      document.querySelector("#adventure-preview .is-playing")?.currentTime >
      0.05,
  );
  await click("Table preferences");
  await p.getByRole("checkbox", { name: /Animate scenery/ }).uncheck();
  await p.keyboard.press("Escape");
  await p.reload();
  await p.locator('.landing-hero[data-moving="false"]').waitFor();
  await p.getByRole("button", { name: "Resume scenery" }).waitFor();
  assert.equal(await p.locator(".scenery-video[src]").count(), 0);
  assert.deepEqual(errors, []);
  console.log(
    "PASS scenery controls, visibility, reduced motion, eight viewports, twelve playmats, persistence and review focus",
  );
} finally {
  await browser.close();
}
