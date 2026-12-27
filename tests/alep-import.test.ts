import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { gzipSync } from "node:zlib";
import {
  alepSetupMode,
  prepareAlepArchive,
  readAlepFile,
  readAlepSources,
} from "../src/game/alep";
import { isAutomatedCard } from "../src/game/support";

const index = JSON.parse(
  readFileSync("public/data-metadata.json", "utf8"),
).excluded;
const catalog = JSON.parse(readFileSync("public/catalog.json", "utf8"));
const player = {
  code: "test01",
  pack_code: "CoE",
  name: "Test ranger",
  type_code: "ally",
  sphere_code: "lore",
  cost: 1,
  octgnid: "p-1",
  text: "Test only",
  engine_code: "01014",
  official: true,
  imagesrc: "https://invalid.invalid/",
};
const stage = {
  A: {
    name: "Test hill",
    type: "Quest",
    packName: "Children of Eorl",
    questPoints: "X",
  },
  B: { name: "Beyond the hill", text: "Test reverse", questPoints: "6" },
};
const plugin = {
  card_db: {
    "p-1": {
      A: { name: "Test ranger", type: "Ally", packName: "Children of Eorl" },
    },
    "q-1": stage,
    "x-1": {
      A: { name: "Test ranger", type: "Ally", packName: "Custom deck" },
    },
  },
  game_def: {
    preBuiltDecks: {
      "QA1.1": {
        label: "Test hill",
        cards: [
          {
            databaseId: "q-1",
            quantity: 1,
            loadGroupId: "sharedQuestDeck",
            side: "B",
          },
          {
            databaseId: catalog[0].octgnid,
            quantity: 2,
            loadGroupId: "sharedSetAside",
          },
        ],
      },
      "Q01.1": { label: "Original setup", cards: [] },
    },
  },
};

test("local sources join only exact printing IDs and preserve both faces and shared official entries", async () => {
  const source = await readAlepFile(
    new Blob([
      JSON.stringify(gzipSync(JSON.stringify(plugin)).toString("base64")),
    ]),
  );
  const result = prepareAlepArchive(
    [source, [player, catalog[0]]],
    index,
    catalog,
  );
  assert.deepEqual(
    result,
    prepareAlepArchive([[player], plugin], index, catalog),
  );
  assert.equal(result.cards.length, 2);
  const [ally, quest] = result.cards;
  assert.equal(ally.code, "alep:test01");
  assert.equal(ally.cost, 1);
  assert.equal(ally.official, false);
  assert.equal(ally.engine_code, undefined);
  assert.equal(ally.imagesrc, undefined);
  assert.equal(quest.printed_stats?.quest, "X");
  assert.equal(quest.back_quest, 6);
  assert.equal(quest.back_name, "Beyond the hill");
  assert.ok(!result.cards.some(isAutomatedCard));
  assert.equal(result.scenarios.length, 1);
  assert.deepEqual(
    result.scenarios[0].cards.map((c) => [c.code, c.quantity, c.side]),
    [
      [quest.code, 1, "B"],
      [catalog[0].code, 2, undefined],
    ],
  );
});

test("a full mixed export resolves every bundled printing without importing official duplicates", () => {
  const printings = new Map<string, string>();
  for (const card of catalog)
    for (const printing of [card, ...(card.packs ?? [])])
      if (printing.octgnid) printings.set(printing.octgnid, card.code);
  assert.ok(printings.size > catalog.length);
  const cards = ["p-1", ...printings.keys()].map((databaseId) => ({
    databaseId,
    quantity: 1,
    loadGroupId: "sharedSetAside",
  }));
  const input = {
    card_db: {},
    game_def: { preBuiltDecks: { "QA1.1": { label: "Test mix", cards } } },
  };
  const archive = prepareAlepArchive(
    [[...catalog, player], input],
    index,
    catalog,
  );
  assert.equal(archive.cards.length, 1);
  assert.deepEqual(
    archive.scenarios[0].cards.map((c) => c.code),
    ["alep:test01", ...printings.values()],
  );
});

test("reprinted cards resolve by secondary printing ID even if only the reprint has a reverse", () => {
  const card = {
    ...player,
    position: 3,
    packs: [
      { pack_code: "CoE", octgnid: "p-1", position: 3 },
      {
        pack_code: "TAP",
        octgnid: "P-2",
        position: 7,
        quantity: 2,
        url: "ignored",
      },
    ],
  };
  const exportData = {
    card_db: {
      ...plugin.card_db,
      "p-2": {
        A: { name: player.name, type: "Ally", packName: "The Aldburg Plot" },
        B: { name: "Second face", text: "Reverse only" },
      },
    },
    game_def: {
      preBuiltDecks: {
        "QA1.1": {
          label: "Test list",
          cards: ["p-1", "p-2"].map((databaseId) => ({
            databaseId,
            loadGroupId: "sharedSetAside",
            quantity: 1,
          })),
        },
      },
    },
  };
  const result = prepareAlepArchive([[card], exportData], index, catalog);
  assert.equal(result.cards.length, 2);
  const [a] = result.cards;
  assert.deepEqual(
    result.scenarios[0].cards.map((r) => r.code),
    [a.code, a.code],
  );
  assert.equal(a.back_text, "Reverse only");
  assert.equal(a.packs?.length, 2);
  assert.equal(a.packs?.[1].position, 7);
  assert.equal(a.packs?.[1].quantity, 2);
  assert.ok(!JSON.stringify(a.packs).includes("ignored"));
  const conflict = {
    ...card,
    code: "c2",
    octgnid: "p-3",
    packs: [card.packs[1]],
  };
  assert.throws(
    () => prepareAlepArchive([[card, conflict]], index, catalog),
    /Duplicate/,
  );
});

test("only the community edition of a mixed printing list is imported", () => {
  const mixed = {
    ...player,
    pack_code: "Core",
    position: 1,
    octgnid: catalog[0].octgnid,
    packs: [
      { pack_code: "Core", octgnid: catalog[0].octgnid, position: 1 },
      {
        pack_code: "TAP",
        octgnid: "p-3",
        position: 5,
        illustrator: "Test artist",
      },
    ],
  };
  const {
    cards: [a],
  } = prepareAlepArchive([[mixed]], index, catalog);
  assert.equal(a.pack_code, "TAP");
  assert.equal(a.octgnid, "p-3");
  assert.equal(a.position, 5);
  assert.equal(a.illustrator, "Test artist");
  assert.equal(a.packs?.length, 1);
  assert.equal(isAutomatedCard(a), false);
});

test("physical numbers, corner labels and faces survive the DragnCards import", () => {
  const input = {
    card_db: {
      sample: {
        A: {
          ...stage.A,
          side: "A",
          cornerText: "Front label",
          numberInPack: "17",
        },
        B: { ...stage.B, cornerText: "Reverse label" },
      },
    },
    game_def: {},
  };
  const {
    cards: [a],
  } = prepareAlepArchive([input], index, catalog);
  assert.equal(a.position, 17);
  assert.equal(a.side, "A");
  assert.equal(a.corner_text, "Front label");
  assert.equal(a.back_corner_text, "Reverse label");
});

test("same-name setup lists retain their standalone and campaign modes", () => {
  assert.deepEqual(alepSetupMode("Q99.16"), {
    mode: "standard",
    campaign: false,
  });
  assert.deepEqual(alepSetupMode("Q0C.19"), {
    mode: "campaign",
    campaign: true,
  });
  assert.deepEqual(alepSetupMode("E99.16"), { mode: "easy", campaign: false });
  assert.deepEqual(alepSetupMode("E0C.19"), { mode: "easy", campaign: true });
});

test("all indexed ALeP packs and scenarios can be staged without changing the FFG registry", () => {
  const packs = index.ringsdbPacks.filter(
    (p: { code: string }) => !p.code.endsWith("MotKA"),
  );
  const rows = packs.map((p: { code: string }, i: number) => ({
    ...player,
    code: "card" + i,
    pack_code: p.code,
    octgnid: "player-" + i,
  }));
  const recipes = Object.fromEntries(
    index.scenarioRecipes.map((s: { id: string; name: string }) => [
      s.id,
      { ...plugin.game_def.preBuiltDecks["QA1.1"], label: s.name },
    ]),
  );
  const data = prepareAlepArchive(
    [
      rows,
      {
        card_db: { "q-1": stage },
        game_def: { preBuiltDecks: recipes },
      },
    ],
    index,
    catalog,
  );
  assert.equal(data.cards.length, packs.length + 1);
  assert.equal(data.scenarios.length, 35);
  assert.ok(!data.cards.some(isAutomatedCard));
  assert.ok(catalog.every(isAutomatedCard));
});

test("case-insensitive printing IDs preserve the reverse and a hero's printed cost", async () => {
  const db = {
    "P-1": {
      A: plugin.card_db["p-1"].A,
      B: { text: "Second face", attack: "X", victoryPoints: "3" },
    },
    "P-2": {
      A: {
        name: "Test hero",
        packName: "ALeP - Children of Eorl",
        type: "Hero",
        threat: "",
        cost: "11",
      },
    },
  };
  const input = { card_db: db, game_def: {} };
  const result = prepareAlepArchive([[player], input], index, catalog);
  assert.equal(result.cards.length, 2);
  assert.equal(result.cards[0].back_text, "Second face");
  assert.equal(result.cards[0].back_printed_stats.attack, "X");
  assert.equal(result.cards[0].back_victory, 3);
  assert.equal(result.cards[1].threat, 11);
  const file = new Blob([JSON.stringify(input)]);
  await assert.rejects(readAlepSources([file, file]), /only one/);
  const budget = { left: file.size };
  await readAlepFile(file, budget);
  await assert.rejects(readAlepFile(file, budget), /64 MB/);
  assert.throws(
    () =>
      prepareAlepArchive(
        [
          {
            card_db: db,
            game_def: { preBuiltDecks: { "QA1.1": null } },
          },
        ],
        index,
        catalog,
      ),
    /QA1.1/,
  );
});

test("an enemy reverse keeps its own sphere and shadow without copying front rules", () => {
  const reverse = { type: "Enemy", sphere: "Encounter", shadow: "Test effect" };
  const archive = prepareAlepArchive(
    [[player], { card_db: { "p-1": { B: reverse } }, game_def: {} }],
    index,
    catalog,
  );
  const [card] = archive.cards;
  assert.equal(card.back_type_code, "enemy");
  assert.equal(card.back_sphere_code, "encounter");
  assert.equal(card.back_shadow, reverse.shadow);
  assert.equal(card.back_text, undefined);
});

test("malformed, incomplete and conflicting uploads fail without importing a partial scenario", () => {
  for (const preBuiltDecks of [null, 2, []])
    assert.throws(
      () =>
        prepareAlepArchive(
          [{ ...plugin, game_def: { preBuiltDecks } }],
          index,
          catalog,
        ),
      /Invalid DragnCards setup lists/,
    );
  for (const entry of [
    { databaseId: "unknown" },
    { quantity: 0 },
    { quantity: 2.5 },
    { loadGroupId: "" },
  ]) {
    const modified = structuredClone(plugin);
    Object.assign(modified.game_def.preBuiltDecks["QA1.1"].cards[0], entry);
    assert.throws(
      () => prepareAlepArchive([modified], index, catalog),
      /QA1.1/,
    );
  }
  for (const sources of [
    null,
    [null],
    [player, player],
    [{ ...player, octgnid: catalog[0].octgnid }],
    [{ ...player, pack_code: "ALePMotKA" }],
    [catalog[0]],
  ])
    assert.throws(() => prepareAlepArchive([sources], index, catalog));
});
