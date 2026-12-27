import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { chromium } from "playwright";

const base = process.env.GAME_URL ?? "http://127.0.0.1:5178";
const pools = JSON.parse(
  await readFile(new URL("../public/campaign-pools.json", import.meta.url)),
);
const browser = await chromium.launch();
try {
  for (const width of [1366, 320]) {
    const page = await browser.newPage({
      viewport: { width, height: 850 },
      reducedMotion: "reduce",
    });
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.route(
      (url) => url.origin !== new URL(base).origin,
      (route) => route.abort(),
    );
    const button = (name) => page.getByRole("button", { name, exact: true });
    const openArchive = async () => {
      if (await button("Open navigation").isVisible())
        await button("Open navigation").click();
      await button("Card library").click();
      await button("Scenario lists").click();
      await page.locator(".scenario-recipe").first().waitFor();
    };
    const chooseSiege = async (variant) => {
      await page
        .getByRole("textbox", { name: "Search scenarios" })
        .fill("Annuminas");
      await page
        .locator(".scenario-recipe")
        .filter({ hasText: variant })
        .click();
      await button("Choose adventure").click();
      await page
        .locator(".mission-the-siege-of-annuminas[aria-pressed=true]")
        .waitFor();
    };
    await page.goto(base, { timeout: 90000 });
    await button("Classic solo").click();
    await button("Choose Spirit").click();
    await openArchive();
    const mode = page.getByRole("combobox", { name: "Filter scenario mode" });
    const archive = page.locator(".scenario-archive");
    assert.match(
      await archive.locator(".library-summary").innerText(),
      /355 scenario lists · 7 campaign card pools/,
    );
    await mode.selectOption("pool");
    assert.equal(await page.locator(".scenario-recipe").count(), 0);
    assert.equal(await page.locator(".campaign-pool").count(), pools.length);
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    await page.screenshot({
      fullPage: true,
      path: `output/scenario-archive/pools-${width}.png`,
    });
    for (const pool of pools) {
      const opener = page
        .locator(".campaign-pool")
        .filter({ hasText: pool.name });
      await opener.click();
      const detail = page.locator(".published-deck-detail");
      assert.equal(await detail.locator("h2").innerText(), pool.name);
      assert.match(
        await detail.locator(".published-support").innerText(),
        /Campaign card pool/,
      );
      assert.doesNotMatch(await archive.innerText(), /pending|not automated/i);
      assert.equal(await button("Choose adventure").count(), 0);
      assert.equal(
        await detail.locator(".deck-card-link:enabled").count(),
        pool.cards.length,
      );
      await button("Back to campaign card pools").click();
      assert.ok(await opener.evaluate((el) => document.activeElement === el));
    }
    await mode.selectOption("campaign");
    assert.equal(await page.locator(".campaign-pool").count(), 0);
    assert.equal(await page.locator(".published-deck-detail").count(), 0);
    assert.equal(await page.locator(".scenario-recipe").count(), 20);
    await mode.selectOption("all");
    await chooseSiege("Epic The Siege");
    assert.equal(
      await button("Solo hot-seat").getAttribute("aria-pressed"),
      "true",
    );
    assert.equal(
      await button("Choose Spirit").getAttribute("aria-pressed"),
      "true",
    );
    const epic = page.locator(".epic-toggle input");
    assert.ok(await epic.isChecked());
    await page
      .locator(".epic-toggle")
      .screenshot({ path: `output/scenario-archive/epic-${width}.png` });
    const start = page.locator("#start-btn");
    await start.click();
    await page.waitForFunction(() =>
      Boolean(
        JSON.parse(localStorage.getItem("there-and-back-again.save.v1"))?.epic,
      ),
    );
    const saved = await page.evaluate(() =>
      JSON.parse(localStorage.getItem("there-and-back-again.save.v1")),
    );
    assert.equal(saved.epic.kind, "annuminas");
    assert.equal(saved.epic.teams.length, 3);
    assert.equal(saved.table.seats[0].deckId, "spirit");
    // Same title and decks, but choosing Standard must not resume Epic.
    await page.reload({ timeout: 90000 });
    assert.match(await start.innerText(), /Continue adventure/i);
    await openArchive();
    await chooseSiege("Standard The Siege");
    assert.equal(await epic.isChecked(), false);
    assert.match(await start.innerText(), /Begin adventure/i);
    await openArchive();
    await chooseSiege("Epic The Siege");
    assert.match(await start.innerText(), /Continue adventure/i);
    assert.deepEqual(errors, []);
    console.log(
      `PASS ${width}px: seven campaign pools, standard and epic Annúminas, three teams`,
    );
    await page.close();
  }
} finally {
  await browser.close();
}
