import assert from "node:assert/strict";
import { chromium } from "playwright";

const browser = await chromium.launch();
const errors = [];
try {
  const p = await browser.newPage({ hasTouch: true, reducedMotion: "reduce" });
  p.on("pageerror", (error) => errors.push(error.message));
  p.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  const button = (name) => p.getByRole("button", { name, exact: true });
  const detail = p.locator(".card-detail");
  const stage = p.locator(".card-zoom-stage");
  const image = stage.locator("img");
  const shot = (name) =>
    p.screenshot({ path: `output/inspection/${name}.png` });
  const press = (key) => p.keyboard.press(key);
  const inspect = async (name, code) => {
    await p.getByLabel("Search cards").fill(name);
    await p.locator(`.catalog-card:has(img[data-card-code="${code}"])`).click();
    await detail.locator("img").evaluate((img) => img.decode());
  };
  const checkFit = async () => {
    await image.evaluate((img) => img.decode());
    assert.ok(
      await stage.evaluate(
        (s) =>
          s.scrollWidth <= s.clientWidth + 1 &&
          s.scrollHeight <= s.clientHeight + 1,
      ),
    );
    assert.ok(
      await image.evaluate((img) => img.src.startsWith(location.origin + "/")),
    );
    assert.ok(
      await p
        .locator(".card-zoom")
        .evaluate(
          (d) =>
            d.scrollWidth <= d.clientWidth && d.scrollHeight <= d.clientHeight,
        ),
    );
  };
  await p.setViewportSize({ width: 1280, height: 800 });
  await p.goto(process.env.GAME_URL ?? "http://127.0.0.1:5178");
  await button("Card library").click();
  await button("Reload library").waitFor();
  p.setDefaultTimeout(6000);
  await inspect("Aragorn", "01001");
  assert.equal(await detail.locator(".printed-values dd").innerText(), "12");
  assert.equal(await detail.locator(".stat-badge").count(), 4);
  await shot("hero");
  const open = button("Enlarge card");
  await open.press("Enter");
  await checkFit();
  await shot("hero-fit");
  await press("=");
  await press("=");
  assert.equal(await button("Fit card").innerText(), "200%");
  const before = await stage.evaluate((s) => s.scrollTop);
  await press("ArrowUp");
  assert.ok((await stage.evaluate((s) => s.scrollTop)) < before);
  await p.mouse.move(640, 400);
  await p.mouse.down();
  await p.mouse.move(640, 480, { steps: 5 });
  await p.mouse.up();
  assert.ok((await stage.evaluate((s) => s.scrollTop)) < before - 90);
  await press("0");
  await checkFit();
  await press("Escape");
  await stage.waitFor({ state: "detached" });
  assert.ok(await open.evaluate((el) => document.activeElement === el));
  await press("Escape");
  await p.setViewportSize({ width: 320, height: 740 });
  await inspect("Old Forest Road", "01099");
  assert.deepEqual(
    await detail.locator(".printed-values dd").allTextContents(),
    ["1", "3"],
  );
  await shot("location");
  await press("Escape");
  await inspect(
    "Searching the Caves",
    "octgn:4297aa1e-8d53-4bd4-a750-ae5490fbb82b",
  );
  await shot("quest");
  await open.tap();
  await checkFit();
  await image.tap();
  assert.equal(await button("Fit card").innerText(), "200%");
  await button("Zoom in").tap();
  await button("Zoom out").tap();
  assert.ok(await stage.evaluate((s) => s.scrollWidth > s.clientWidth));
  await image.tap();
  await checkFit();
  await button("Zoom in").tap();
  await button("Flip").tap();
  await checkFit();
  assert.match(await image.getAttribute("src"), /\.B\.jpg$/);
  await shot("quest-reverse");
  await p.setViewportSize({ width: 740, height: 320 });
  await checkFit();
  assert.ok((await image.boundingBox()).height > 270);
  await shot("landscape");
  await p.locator(".card-zoom .icon-button").tap();
  await button("Show front").waitFor();
  assert.deepEqual(
    await detail.locator(".printed-values dd").allTextContents(),
    ["1", "5"],
  );
  await button("Show front").tap();
  assert.equal(await detail.locator(".printed-values dd").innerText(), "1");
  await press("Escape");
  assert.deepEqual(errors, []);
  console.log("Card inspection passed at 1280×800, 320×740 and 740×320.");
} finally {
  await browser.close();
}
