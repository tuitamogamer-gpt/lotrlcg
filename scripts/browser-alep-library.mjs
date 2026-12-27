import assert from "node:assert/strict";
import { chromium } from "playwright";
import { gzipSync } from "node:zlib";

const base = process.env.GAME_URL ?? "http://127.0.0.1:5178";
const file = (name, data) => ({
  name,
  mimeType: "application/json",
  buffer: Buffer.from(JSON.stringify(data)),
});
const player = {
  name: "Test scout",
  code: "01014",
  pack_code: "TAP",
  type_code: "ally",
  sphere_code: "spirit",
  text: "A line of test text.",
  traits: "A test trait",
  back_name: "Scout reverse",
  back_type_code: "enemy",
  back_shadow: "Test shadow on the reverse.",
  back_sphere_code: "encounter",
  engine_code: "01014",
  imagesrc: "https://invalid.invalid/card.jpg",
};
const reprintedPlayer = {
  ...player,
  octgnid: "scout",
  packs: [
    {
      pack_code: "TAP",
      pack_name: "ALeP - The Aldburg Plot",
      octgnid: "scout",
      quantity: 1,
    },
    {
      pack_code: "TGoR",
      pack_name: "ALeP - The Gap of Rohan",
      octgnid: "scout-reprint",
      quantity: 1,
    },
  ],
};
const variants = [
  ["Q99.16", "Standard · Standalone"],
  ["Q0C.19", "Standard · Campaign"],
  ["E99.16", "Easy · Standalone"],
  ["E0C.19", "Easy · Campaign"],
];
const pairedLists = {
  card_db: {},
  game_def: {
    preBuiltDecks: Object.fromEntries(
      variants.map(([id]) => [
        id,
        {
          label: id.startsWith("E") ? "Test crossing (Easy)" : "Test crossing",
          cards: [
            {
              databaseId: "scout-reprint",
              quantity: 1,
              loadGroupId: "sharedSetAside",
              side: "B",
            },
          ],
        },
      ]),
    ),
  },
};
const plugin = {
  card_db: {
    stage: {
      A: {
        name: "Test expedition",
        type: "Quest",
        packName: "Children of Eorl",
        numberInPack: "17",
        cornerText: "Front label",
      },
      B: {
        name: "Test return",
        type: "Quest",
        cornerText: "Reverse label",
        text: "The second printed face.",
        questPoints: "6",
      },
    },
  },
  game_def: {
    preBuiltDecks: {
      "QA1.1": {
        label: "Test expedition",
        cards: [
          {
            databaseId: "stage",
            quantity: 1,
            loadGroupId: "sharedQuestDeck",
            side: "A",
          },
        ],
      },
    },
  },
};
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
      (r) => r.abort(),
    );
    const button = (name) => page.getByRole("button", { name, exact: true });
    const section = page.getByRole("region", { name: "Community library" });
    const input = section.getByLabel("Choose ALeP JSON files");
    const open = async () => {
      await page.locator("#start-btn").waitFor();
      if (await button("Open navigation").isVisible())
        await button("Open navigation").click();
      await button("Card library").click();
      await button("ALeP").click();
      await page.waitForFunction(
        () =>
          document.querySelector('input[type=file][aria-label*="ALeP"]')
            ?.disabled === false,
      );
    };
    const noOverflow = async () =>
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
    await page.goto(base, { timeout: 90000 });
    await open();
    await input.setInputFiles([
      file("cards.json", [player]),
      file("local.json", gzipSync(JSON.stringify(plugin)).toString("base64")),
    ]);
    await section.getByText("Preview · 2 cards · 1 setup list").waitFor();
    await button("Save ALeP library").click();
    await section.getByText(/saved in this browser/).waitFor();
    await section.locator("summary").click();
    await noOverflow();
    await section.screenshot({ path: `output/alep/review-${width}.png` });
    const pack = section.getByLabel("ALeP pack");
    await pack.selectOption({ label: "ALeP - The Aldburg Plot" });
    assert.equal(await section.locator("summary").count(), 0);
    assert.equal(await section.locator(".published-product").count(), 1);
    await noOverflow();
    await pack.selectOption("");
    await section.locator("summary").click();
    await section.locator(".deck-card-link").click();
    await page
      .getByText("The second printed face.", { exact: true })
      .first()
      .waitFor();
    const source = page.locator(".card-detail .source-note");
    assert.match(await source.innerText(), /Card #17/);
    assert.match(await source.innerText(), /Front label/);
    await button("Show reverse").click();
    await page
      .locator("[data-card-primary-name]", { hasText: "Test return" })
      .waitFor();
    assert.match(await source.innerText(), /Reverse label/);
    assert.doesNotMatch(await source.innerText(), /Front label/);
    assert.match(
      await page.locator("[data-card-primary-face]").innerText(),
      /6/,
    );
    await page.keyboard.press("Escape");
    await page.reload({ timeout: 90000 });
    await open();
    await section.getByText("Saved · 2 cards · 1 setup list").waitFor();
    assert.match(
      await section.locator("summary").innerText(),
      /Standard · Standalone · QA1\.1/,
    );
    await input.setInputFiles([
      file("reprint.json", [reprintedPlayer]),
      file("variants.json", pairedLists),
    ]);
    await section.getByText("Preview · 1 card · 4 setup lists").waitFor();
    const search = section.getByRole("searchbox");
    await pack.selectOption({ label: "ALeP - The Gap of Rohan" });
    assert.equal(await section.locator(".published-product").count(), 1);
    assert.equal(await section.locator("summary").count(), 4);
    await search.fill("Gap of Rohan");
    assert.equal(await section.locator(".published-product").count(), 1);
    await search.fill("campaign");
    assert.equal(await section.locator("summary").count(), 2);
    for (const [id, label] of variants) {
      await search.fill("crossing " + label.replace(" · ", " "));
      assert.equal(await section.locator("summary").count(), 1);
      assert.ok(
        (await section.locator("summary").innerText()).includes(
          `${label} · ${id}`,
        ),
      );
    }
    await section.locator("summary").click();
    await noOverflow();
    await section.locator(".deck-card-link").click();
    await page
      .locator("[data-card-primary-name]", { hasText: "Scout reverse" })
      .waitFor();
    await button("Show front").click();
    await page
      .locator("[data-card-primary-name]", { hasText: "Test scout" })
      .waitFor();
    await page.keyboard.press("Escape");
    await button("Cancel preview").click();
    await section.getByText("Saved · 2 cards · 1 setup list").waitFor();
    await input.setInputFiles(file("cards.json", [player]));
    await button("Replace saved ALeP library").click();
    await section.getByText("Saved · 1 card · 0 setup lists").waitFor();
    await input.setInputFiles([
      file("cards.json", [player]),
      file("plugin.json", plugin),
    ]);
    await section.getByText("Preview · 2 cards · 1 setup list").waitFor();
    await pack.selectOption({ label: "ALeP - Children of Eorl" });
    await section.getByRole("searchbox").fill("expedition");
    await input.setInputFiles(file("invalid.json", []));
    await section.getByText(/No ALeP cards found/).waitFor();
    assert.equal(await pack.count(), 0);
    assert.equal(await section.locator(".published-product").count(), 1);
    await section.getByRole("searchbox").fill("scout");
    await section.getByText("Test scout").click();
    await page.getByText(/Gameplay scripting is not available/).waitFor();
    await button("Show reverse").click();
    const reverse = page.locator("[data-card-primary-face]");
    await reverse.getByText("Scout reverse", { exact: true }).waitFor();
    const printed = await reverse.innerText();
    assert.match(printed, /enemy · encounter/i);
    assert.match(printed, /Test shadow on the reverse/);
    assert.doesNotMatch(printed, /A line of test text|A test trait/i);
    await page.keyboard.press("Escape");
    await button("Remove local library").click();
    await button("Confirm removal").click();
    await section.getByText(/library removed/).waitFor();
    await noOverflow();
    await button("Back to card library").click();
    await page.getByText(/4,?183 imported records/).waitFor();
    assert.deepEqual(errors, []);
    console.log(
      `PASS at ${width}px · local preview, variants, reprints, both faces, reload, invalid files, removal`,
    );
    await page.close();
  }
} finally {
  await browser.close();
}
