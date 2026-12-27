import { normalizeSearchText } from "../search-text";
import type { Card } from "./types";

/** Local reference data has its own namespace. It cannot grant a card an
 * engine handler, change a printed card or add a deck to the setup screen. */
export interface AlepSources {
  ringsdbPacks: { code: string; name: string }[];
  scenarioRecipes: { id: string; name: string }[];
}

// These are the same recipe prefixes used in scripts/sync-cards.mjs.
export function alepSetupMode(id: string) {
  const campaign = /^(C|[QEN]0C)/.test(id);
  const mode = id.startsWith("E")
    ? "easy"
    : id.startsWith("N")
      ? "nightmare"
      : campaign
        ? "campaign"
        : "standard";
  return { mode, campaign } as const;
}

interface Printing {
  pack_code: string;
  pack_name: string;
  octgnid?: string;
  position?: number;
  quantity?: number;
  illustrator?: string;
}

interface AlepCard extends Card {
  position?: number;
  packs?: Printing[];
  corner_text?: string;
  back_corner_text?: string;
  back_victory?: number;
  back_printed_stats?: Card["printed_stats"];
}

export interface AlepArchive {
  cards: AlepCard[];
  scenarios: {
    id: string;
    name: string;
    cards: { code: string; quantity: number; section: string; side?: string }[];
  }[];
}

const object = (x: unknown): x is Record<string, unknown> =>
  !!x && typeof x === "object" && !Array.isArray(x);
const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const number = (v: unknown) => {
  const n =
    typeof v === "number" || (typeof v === "string" && /^\d+$/.test(v))
      ? Number(v)
      : NaN;
  return Number.isSafeInteger(n) && n >= 0 ? n : undefined;
};
const packKey = (name: string) =>
  normalizeSearchText(name)
    .replace(/[^a-z0-9]/g, "")
    .replace(/^alep/, "");
const textOf = (side: Record<string, unknown>) =>
  [str(side.keywords), str(side.text)].filter(Boolean).join("\n");
const kind = (side: Record<string, unknown>) =>
  side.type === "Side Quest"
    ? side.sphere
      ? "player-side-quest"
      : "encounter-side-quest"
    : str(side.type_code || side.type)
        .toLowerCase()
        .replace(/[ _]+/g, "-");
const maxBytes = 64 * 1024 * 1024;

// The plugin export can be a JSON string containing a gzip/base64 document.
// Check the decompressed size while reading, before building the JSON string.
export async function readAlepFile(
  file: Blob,
  budget = { left: maxBytes },
): Promise<unknown> {
  if (file.size > budget.left)
    throw new Error("Choose up to 64 MB of JSON files.");
  const input: unknown = JSON.parse((await file.text()).replace(/^\uFEFF/, ""));
  if (typeof input !== "string") {
    budget.left -= file.size;
    return input;
  }
  const bytes = Uint8Array.from(atob(input), (c) => c.charCodeAt(0));
  const reader = new Blob([bytes])
    .stream()
    .pipeThrough(new DecompressionStream("gzip"))
    .getReader();
  const decoder = new TextDecoder();
  let size = 0;
  let body = "";
  for (;;) {
    const chunk = await reader.read();
    if (chunk.done) break;
    size += chunk.value.length;
    if (size > budget.left) {
      await reader.cancel();
      throw new Error("The expanded files exceed 64 MB.");
    }
    body += decoder.decode(chunk.value, { stream: true });
  }
  budget.left -= size;
  return JSON.parse(body + decoder.decode());
}

export async function readAlepSources(files: Blob[]) {
  const budget = { left: maxBytes };
  const inputs: unknown[] = [];
  let seenPlugin = false;
  for (const file of files) {
    const input = await readAlepFile(file, budget);
    if (!Array.isArray(input)) {
      if (seenPlugin) throw new Error("Select only one DragnCards export.");
      seenPlugin = true;
    }
    inputs.push(input);
  }
  return inputs;
}

function faceStats(a: Record<string, unknown>) {
  const hero = kind(a) === "hero";
  const stats = {
    cost: hero ? undefined : a.cost,
    threat: hero && (a.threat == null || a.threat === "") ? a.cost : a.threat,
    willpower: a.willpower,
    attack: a.attack,
    defense: a.defense,
    health: a.health ?? a.hitPoints,
    engagement: a.engagement ?? a.engagementCost,
    quest: a.quest ?? a.questPoints,
    victory: a.victory ?? a.victoryPoints,
  };
  return Object.entries(stats).filter(
    ([, v]) => str(v) || number(v) !== undefined,
  );
}

/** Accept local RingsDB cards/packs and a DragnCards export in any order.
 * Join by printing UUID only, never by a shared card title. */
export function prepareAlepArchive(
  sources: unknown[],
  index: AlepSources,
  official: Card[],
): AlepArchive {
  const packs = new Map<string, string>();
  const addPack = (code: string, name: string) => {
    if (!/^ALeP\b/i.test(name) || /MotKA$/i.test(code)) return;
    if (!/^[\w-]+$/.test(code)) throw new Error("Invalid ALeP pack code.");
    if (packs.has(code) && packKey(packs.get(code)!) !== packKey(name))
      throw new Error(`Conflicting names for pack ${code}.`);
    packs.set(code, name);
  };
  for (const p of index.ringsdbPacks) addPack(p.code, p.name);
  const rows: Record<string, unknown>[] = [];
  let plugin: Record<string, unknown> | undefined;
  for (const input of sources) {
    if (Array.isArray(input)) {
      for (const row of input) {
        if (!object(row)) throw new Error("Invalid entry in the JSON list.");
        if (row.pack_code || Array.isArray(row.packs)) {
          addPack(str(row.pack_code), str(row.pack_name));
          if (row.packs != null) {
            if (!Array.isArray(row.packs) || !row.packs.every(object))
              throw new Error("Invalid RingsDB printing list.");
            for (const p of row.packs)
              addPack(str(p.pack_code), str(p.pack_name));
          }
          rows.push(row);
        } else if (row.code && row.name) addPack(str(row.code), str(row.name));
        else throw new Error("Expected a RingsDB card or pack list.");
      }
    } else if (
      object(input) &&
      object(input.card_db) &&
      object(input.game_def)
    ) {
      if (plugin) throw new Error("Select only one DragnCards export.");
      plugin = input;
    } else
      throw new Error("Select RingsDB lists or a DragnCards plugin JSON file.");
  }
  const named = new Map(
    [...packs].map(([code, name]) => [packKey(name), code]),
  );
  const byId = new Map<string, string>();
  for (const c of official) {
    if (c.octgnid) byId.set(c.octgnid.toLowerCase(), c.code);
    for (const p of c.packs ?? [])
      if (
        typeof p !== "string" &&
        "octgnid" in p &&
        typeof p.octgnid === "string"
      )
        byId.set(p.octgnid.toLowerCase(), c.code);
  }
  const cards = new Map<string, AlepCard>();
  function register(
    code: string,
    pack: string,
    uuid: string,
    a: Record<string, unknown>,
    b: Record<string, unknown> = {},
    printings?: Printing[],
  ) {
    if (!str(a.name) || !kind(a))
      throw new Error(`Missing name or type for ${code}.`);
    if (cards.has(code) || (uuid && byId.has(uuid)))
      throw new Error(`Duplicate printing for ${code}.`);
    const printed = faceStats(a);
    const reverse = faceStats(b);
    cards.set(code, {
      code,
      name: str(a.name),
      type_code: kind(a),
      pack_code: pack,
      pack_name: packs.get(pack),
      octgnid: uuid || undefined,
      packs: printings,
      position: number(a.position ?? a.numberInPack),
      illustrator: str(a.illustrator) || undefined,
      side: a.side === "A" || a.side === "B" ? a.side : undefined,
      corner_text: str(a.corner_text ?? a.cornerText) || undefined,
      back_corner_text: str(b.cornerText ?? a.back_corner_text) || undefined,
      official: false,
      sphere_code: str(a.sphere_code ?? a.sphere).toLowerCase() || "encounter",
      traits: str(a.traits),
      text: textOf(a),
      shadow: str(a.shadow),
      encounter_set: str(a.encounterSet ?? a.encounter_set),
      is_unique: ["1", "yes", "true", "‰"].includes(
        String(a.is_unique ?? a.unique).toLowerCase(),
      ),
      quantity: number(a.quantity ?? a.deckbuilderQuantity),
      deck_limit: number(a.deck_limit),
      ...Object.fromEntries(printed.map(([k, v]) => [k, number(v)])),
      printed_stats: Object.fromEntries(
        printed.map(([k, v]) => [k, String(v)]),
      ),
      back_name: str(b.name ?? a.back_name) || undefined,
      back_text: textOf(b) || str(a.back_text) || undefined,
      back_shadow: str(b.shadow ?? a.back_shadow) || undefined,
      back_sphere_code:
        str(b.sphere_code ?? b.sphere ?? a.back_sphere_code).toLowerCase() ||
        (kind(b) && kind(b) !== kind(a) ? "encounter" : undefined),
      back_traits: str(b.traits ?? a.back_traits) || undefined,
      back_type_code: kind(b) || str(a.back_type_code) || undefined,
      back_quest: number(a.back_quest),
      ...Object.fromEntries(reverse.map(([k, v]) => ["back_" + k, number(v)])),
      ...(reverse.length && {
        back_printed_stats: Object.fromEntries(
          reverse.map(([k, v]) => [k, String(v)]),
        ),
      }),
    });
    if (uuid) byId.set(uuid, code);
    for (const p of printings ?? []) {
      if (!p.octgnid) continue;
      const owner = byId.get(p.octgnid);
      if (owner && owner !== code)
        throw new Error(`Duplicate printing for ${code}.`);
      byId.set(p.octgnid, code);
    }
  }
  const db = new Map<string, unknown>();
  if (object(plugin?.card_db))
    for (const [id, faces] of Object.entries(plugin.card_db)) {
      const key = id.toLowerCase();
      if (db.has(key)) throw new Error(`Duplicate printing for ${key}.`);
      db.set(key, faces);
    }
  for (const row of rows) {
    // A RingsDB row describes one card. Its primary pack can be outside
    // the selection, while an included printing is used by a setup list.
    const primary = str(row.pack_code);
    const uuid = str(row.octgnid).toLowerCase();
    const editions = Array.isArray(row.packs) ? row.packs.filter(object) : [];
    if (
      packs.has(primary) &&
      !editions.some(
        (p) =>
          p.pack_code === primary &&
          (!uuid || str(p.octgnid).toLowerCase() === uuid),
      )
    )
      editions.unshift(row);
    const printings: Printing[] = [];
    for (const p of editions) {
      const pack = str(p.pack_code);
      const name = packs.get(pack);
      if (!name) continue;
      const key = str(p.octgnid).toLowerCase();
      const physical = db.get(key);
      const front = object(physical) && object(physical.A) ? physical.A : {};
      printings.push({
        pack_code: pack,
        pack_name: name,
        octgnid: key || undefined,
        position: number(p.position ?? front.numberInPack),
        quantity: number(front.deckbuilderQuantity) ?? number(p.quantity),
        illustrator: str(p.illustrator) || undefined,
      });
    }
    if (!printings.length) continue;
    const id = str(row.code);
    if (!/^[\w-]+$/.test(id)) throw new Error("Invalid RingsDB card code.");
    const main =
      printings.find(
        (p) => p.pack_code === primary && (!uuid || p.octgnid === uuid),
      ) ?? printings[0];
    const faces = [main, ...printings]
      .map((p) => p.octgnid && db.get(p.octgnid))
      .filter(object);
    const front = faces.find((f) => object(f.A))?.A;
    const reverse = faces.find(
      (f) => object(f.B) && Object.keys(f.B).length,
    )?.B;
    register(
      `alep:${id}`,
      main.pack_code,
      main.octgnid ?? "",
      {
        ...(object(front) ? front : {}),
        ...row,
        position:
          main.position ??
          (main.pack_code === primary ? row.position : undefined),
        quantity: main.quantity ?? row.quantity,
        illustrator: main.illustrator ?? row.illustrator,
      },
      object(reverse) ? reverse : {},
      printings,
    );
  }
  for (const [id, faces] of db) {
    if (!object(faces) || !object(faces.A)) continue;
    const pack = named.get(packKey(str(faces.A.packName)));
    if (!pack || byId.has(id)) continue;
    if (!/^[\w-]+$/.test(id)) throw new Error("Invalid DragnCards identity.");
    register(
      `alep:octgn:${id}`,
      pack,
      id,
      faces.A,
      object(faces.B) ? faces.B : {},
    );
  }
  const scenarios: AlepArchive["scenarios"] = [];
  const game = plugin?.game_def;
  if (
    object(game) &&
    Object.hasOwn(game, "preBuiltDecks") &&
    !object(game.preBuiltDecks)
  )
    throw new Error("Invalid DragnCards setup lists.");
  const lists =
    object(game) && object(game.preBuiltDecks) ? game.preBuiltDecks : {};
  const ids = new Set(index.scenarioRecipes.map((s) => s.id));
  for (const [id, list] of Object.entries(lists)) {
    if (ids.has(id) && !object(list))
      throw new Error(`Invalid setup list ${id}.`);
    if (!object(list) || (!ids.has(id) && !/^[QENC]/.test(id))) continue;
    const name = str(list.label);
    if (!ids.has(id) && !/^ALeP\b/i.test(name)) continue;
    if (!name || !Array.isArray(list.cards) || !list.cards.length)
      throw new Error(`Invalid setup list ${id}.`);
    const entries = list.cards.map((row: unknown) => {
      if (!object(row)) throw new Error(`Invalid setup entry in ${id}.`);
      const code = byId.get(str(row.databaseId).toLowerCase());
      const section = str(row.loadGroupId);
      const quantity = number(row.quantity);
      if (!code || !quantity || !section)
        throw new Error(
          `Check ${id}. Missing card, section or quantity for ${str(row.databaseId)}.`,
        );
      return { code, quantity, section, side: str(row.side) || undefined };
    });
    if (!entries.some((r) => cards.has(r.code)))
      throw new Error(`No community card found in ${id}.`);
    scenarios.push({ id, name, cards: entries });
  }
  if (!cards.size) throw new Error("No ALeP cards found in these files.");
  return { cards: [...cards.values()], scenarios };
}
