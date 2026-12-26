import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";

const url = process.env.GAME_URL ?? "http://127.0.0.1:5178";
const dir = "output/card-reading";
await mkdir(dir, { recursive: true });
const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    reducedMotion: "reduce",
    hasTouch: true,
  });
  page.setDefaultTimeout(45000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  // Never fetch external scans. Also simulate failure of a bundled image.
  await page.route(
    (u) =>
      u.origin !== new URL(url).origin || u.pathname === "/cards/01074.jpg",
    (r) => r.abort(),
  );
  const button = (name) => page.getByRole("button", { name, exact: true });
  const reader = page.locator(".card-zoom .card-reading");
  const stage = page.locator(".card-zoom-stage");
  const inspect = async (name, code) => {
    await page.getByLabel("Search cards").fill(name);
    const tile = page.locator(
      `.catalog-card:has(.compact-face[data-card-code="${code}"])`,
    );
    await tile.click();
    await page.locator(".reading-preview").waitFor();
    if (code === "08002") await shot("preview");
    await button("Enlarge card").click();
    await reader.waitFor();
    assert.equal(await page.locator(".card-view-switch").count(), 0);
    assert.equal(await reader.locator("h3").textContent(), name);
  };
  const close = async () => {
    await page.keyboard.press("Escape");
    await stage.waitFor({ state: "detached" });
    assert.ok(
      await button("Enlarge card").evaluate(
        (el) => document.activeElement === el,
      ),
    );
    await page.keyboard.press("Escape");
  };
  const fit = async () =>
    assert.ok(
      await stage.evaluate(
        (el) =>
          el.scrollWidth <= el.clientWidth + 1 &&
          el.closest("dialog").scrollWidth <=
            el.closest("dialog").clientWidth + 1,
      ),
    );
  const shot = (name) => page.screenshot({ path: `${dir}/${name}.png` });
  const openScan = async (name, code) => {
    await page.getByLabel("Search cards").fill(name);
    await page
      .locator(`.catalog-card:has(img[data-card-code="${code}"])`)
      .click();
    await button("Enlarge card").click();
    await button("Show text").waitFor();
  };
  const toolbarFits = async () =>
    assert.ok(
      await page
        .locator(".card-zoom-tools")
        .evaluate(
          (el) =>
            el.scrollWidth <= el.clientWidth + 1 &&
            el.scrollHeight <= el.clientHeight + 1 &&
            el.getBoundingClientRect().bottom <= innerHeight,
        ),
    );
  await page.goto(url, { timeout: 90000 });
  await button("Card library").click();
  await button("Reload library").waitFor();
  await inspect("Naith Guide", "08002");
  assert.match(
    await reader.locator(".reading-rules").textContent(),
    /Response: After Naith Guide/,
  );
  assert.deepEqual(await reader.locator("dt").allTextContents(), [
    "Cost",
    "Willpower",
    "Attack",
    "Defense",
    "Health",
  ]);
  await fit();
  await shot("ally");
  await close();
  await inspect("King Spider", "01074");
  assert.match(
    await reader.locator(".reading-shadow").textContent(),
    /Shadow:/,
  );
  await close();
  await inspect("Flies and Spiders", "01119");
  await button("Zoom in").click();
  await button("Flip").click();
  const image = stage.locator("img");
  await image.evaluate((el) => el.decode());
  await fit();
  assert.equal(await button("Fit card").textContent(), "Fit");
  await image.tap();
  assert.equal(await button("Fit card").textContent(), "200%");
  await button("Flip").click();
  await reader.waitFor();
  assert.equal(await button("Fit card").textContent(), "Fit");
  await close();
  await page.setViewportSize({ width: 320, height: 720 });
  await openScan("The Hunt Begins", "02011");
  await toolbarFits();
  await button("Show text").tap();
  await reader.waitFor();
  assert.equal(await image.isVisible(), false);
  assert.doesNotMatch(await reader.innerText(), /unavailable/i);
  assert.match(await reader.locator(".reading-rules").textContent(), /Setup:/);
  await button("Flip").tap();
  await button("Show image").waitFor();
  assert.match(await reader.locator(".reading-rules").textContent(), /Forced:/);
  await toolbarFits();
  await shot("manual");
  await page.setViewportSize({ width: 740, height: 320 });
  await toolbarFits();
  await button("Show image").tap();
  await image.evaluate((el) => el.decode());
  assert.equal(await image.isVisible(), true);
  assert.match(await image.getAttribute("src"), /1b.jpg$/);
  await fit();
  await close();
  await openScan(
    "An Unexpected Party",
    "octgn:51223bd0-ffd1-11df-a976-1801204c9013",
  );
  await button("Show text").click();
  await button("Flip").click();
  await image.evaluate((el) => el.decode());
  assert.equal(await image.isVisible(), true);
  assert.equal(await page.locator(".card-view-switch").count(), 0);
  await close();
  await page.setViewportSize({ width: 320, height: 720 });
  await page.context().setOffline(true);
  await inspect("Up the Pass", "octgn:0ec5f691-e5b3-41b5-bcec-2f963786ef4d");
  assert.match(await reader.locator(".reading-rules").textContent(), /Setup:/);
  const fontSize = () =>
    reader
      .locator(".reading-rules")
      .evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
  const before = await fontSize();
  await shot("quest");
  await page.keyboard.press("=");
  await button("Zoom in").tap();
  await fit();
  assert.equal(await fontSize(), before * 2);
  await page.keyboard.press("ArrowDown");
  assert.ok(await stage.evaluate((el) => el.scrollTop > 0));
  await button("Flip").tap();
  assert.equal(await reader.getAttribute("data-face"), "reverse");
  assert.equal(await button("Fit card").textContent(), "Fit");
  assert.deepEqual(await reader.locator("dd").allTextContents(), ["1", "9"]);
  assert.match(
    await reader.locator(".reading-rules").textContent(),
    /When Revealed:/,
  );
  await shot("reverse");
  await page.setViewportSize({ width: 740, height: 320 });
  for (let i = 0; i < 4; i++) await button("Zoom in").tap();
  await fit();
  await page.keyboard.press("0");
  await button("Flip").tap();
  assert.equal(await reader.getAttribute("data-face"), "front");
  await close();
  assert.deepEqual(errors, []);
  console.log(
    "PASS: unavailable and offline scans, rules, printed values, shadow, zoom, flip and keyboard focus.",
  );
} finally {
  await browser.close();
}
