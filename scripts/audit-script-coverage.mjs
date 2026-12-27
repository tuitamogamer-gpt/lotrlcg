import fs from "node:fs";
import assert from "node:assert/strict";
import { isDeepStrictEqual } from "node:util";
import { createHash } from "node:crypto";
import { SCRIPTED, cards } from "../src/game/cards.ts";
import {
  automationSummary,
  isAutomatedCard,
  automatedScenarioId,
} from "../src/game/support.ts";
import { cardProductInfo } from "../src/game/products.ts";

const catalogBytes = fs.readFileSync(
  new URL("../public/catalog.json", import.meta.url),
);
const catalog = JSON.parse(catalogBytes);
const recipes = JSON.parse(
  fs.readFileSync(new URL("../public/scenarios.json", import.meta.url)),
);
const pools = JSON.parse(
  fs.readFileSync(new URL("../public/campaign-pools.json", import.meta.url)),
);
const rows = catalog.map((card) => ({
  code: card.code,
  name: card.name,
  type: card.type_code,
  pack: card.pack_name,
  state: isAutomatedCard(card) ? "scripted" : "pending",
  originalProduct: cardProductInfo(card).original?.id ?? null,
}));
const playerTypes = new Set([
  "hero",
  "ally",
  "event",
  "attachment",
  "player-side-quest",
  "contract",
  "treasure",
]);
const scenarios = recipes.map((recipe) => ({
  id: recipe.id,
  name: recipe.name,
  mode: recipe.mode,
  engineId: automatedScenarioId(recipe),
  state: automatedScenarioId(recipe) ? "scripted" : "pending",
}));
const grouped = new Map();
for (const row of rows) {
  const key = row.originalProduct ?? row.pack;
  const summary = grouped.get(key) ?? {
    product: key,
    total: 0,
    scripted: 0,
    player: 0,
    playerScripted: 0,
  };
  summary.total++;
  summary.scripted += row.state === "scripted" ? 1 : 0;
  if (playerTypes.has(row.type)) {
    summary.player++;
    summary.playerScripted += row.state === "scripted" ? 1 : 0;
  }
  grouped.set(key, summary);
}
const report = {
  schema: "lotr-script-coverage/v1",
  catalogSha256: createHash("sha256").update(catalogBytes).digest("hex"),
  runtime: automationSummary(),
  catalog: {
    total: rows.length,
    scripted: rows.filter((r) => r.state === "scripted").length,
    pending: rows.filter((r) => r.state === "pending").length,
  },
  scenarioRecipes: {
    total: scenarios.length,
    scripted: scenarios.filter((r) => r.state === "scripted").length,
  },
  registeredCodes: [...SCRIPTED].sort(),
  products: [...grouped.values()].sort((a, b) =>
    String(a.product).localeCompare(String(b.product)),
  ),
  cards: rows,
  scenarios,
};
const target = new URL("../public/automation-coverage.json", import.meta.url);
const campaignCodes = new Set(
  pools.flatMap((pool) => pool.cards.map((c) => c.code)),
);
if (process.argv.includes("--check")) {
  // A campaign pool is a list of references. Only recipes map to adventures.
  const { counts } = JSON.parse(
    fs.readFileSync(new URL("../public/data-metadata.json", import.meta.url)),
  );
  assert.equal(catalog.length, counts.cards);
  assert.equal(recipes.length, counts.scenarioRecipes);
  assert.equal(pools.length, counts.campaignPools);
  assert.equal(
    new Set([...recipes, ...pools].map((r) => r.id)).size,
    recipes.length + pools.length,
    "Duplicate list identifier",
  );
  const byCode = new Map(catalog.map((c) => [c.code, c]));
  assert.equal(byCode.size, catalog.length, "Duplicate catalogue identifier");
  for (const c of catalog) {
    assert.ok(isAutomatedCard(c), `Unregistered card ${c.code}`);
    assert.ok(
      Object.hasOwn(cards, c.engine_code ?? c.code),
      `No definition for ${c.code}`,
    );
  }
  for (const list of [...recipes, ...pools]) {
    assert.ok(list.cards.length, `Empty list ${list.id}`);
    for (const c of list.cards) {
      assert.ok(byCode.has(c.code), `Unknown card ${c.code} in ${list.id}`);
      assert.ok(
        Number.isSafeInteger(c.quantity) && c.quantity > 0,
        `Invalid quantity in ${list.id}`,
      );
    }
    assert.deepEqual(
      new Set(list.card_codes),
      new Set(list.cards.map((c) => c.code)),
      list.id,
    );
  }
  assert.deepEqual(
    new Set(scenarios.map((s) => s.engineId)),
    new Set(report.runtime.scenarioIds),
  );
  assert.ok(
    isDeepStrictEqual(JSON.parse(fs.readFileSync(target, "utf8")), report),
    "The stored coverage report is stale. Run npm run audit:rules and review the diff.",
  );
} else {
  fs.writeFileSync(target, `${JSON.stringify(report, null, 2)}\n`);
}
console.log(
  JSON.stringify({
    runtime: report.runtime,
    catalog: report.catalog,
    scenarioRecipes: report.scenarioRecipes,
    campaignPools: {
      lists: pools.length,
      uniqueReferences: campaignCodes.size,
    },
  }),
);
