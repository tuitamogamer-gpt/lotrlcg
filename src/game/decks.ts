import {
  messengerAlly,
  messengerDeckProblems,
  SORROW_PLAYER,
} from "./land-sorrow-player";
import { bondDeckProblems, bondHeroLimit } from "./fortress-nurn-player";
import { councilDeckProblems } from "./ash-mountains-player";
import { wandererDeckProblems } from "./wainriders-player-support";
import { huntersDeckProblems } from "./ulfast-player-support";
import { voyageDeckProblems } from "./perilous-voyage-support";
import { hasEncounterKeyword } from "./encounter-keyword";
import { isDeckCard } from "./collection";
export { startingThreat } from "./starting-threat";
import { card, playerCards, SCRIPTED } from "./cards";
import { BUILT_IN_DECKS } from "./built-in-decks";
import {
  burglarDeckProblems,
  burglarLootListValid,
} from "./burglar-contract-support";
import type { Card } from "./types";

/** A player-built deck. Only registered, scripted player cards can be included. */
export interface CustomDeck {
  id: string;
  name: string;
  heroes: string[];
  cards: Record<string, number>;
  /** Optional separate loot deck for The Burglar's Turn; never part of the fifty cards. */
  loot?: string[];
  updatedAt: number;
  /** Where the list came from, for example a RingsDB decklist URL. */
  source?: string;
  productId?: string;
  deckKind?: "official-preconstructed" | "custom";
}
export const DECKS_KEY = "there-and-back-again.decks.v1";
export const CUSTOM_PREFIX = "custom:";
export const isCustomId = (id: string) => id.startsWith(CUSTOM_PREFIX);
export const customId = (deck: CustomDeck) => CUSTOM_PREFIX + deck.id;
let nextDeckId = 0;
/** Two imports or new decks created in one millisecond must not overwrite one another. */
export const createDeckId = (now = Date.now()) =>
  `d${now.toString(36)}-${globalThis.crypto?.randomUUID?.() ?? ++nextDeckId}`;

/**
 * The Baggins Bilbo joins the first player in The Hobbit and the Fellowship
 * Ring-bearer in The Lord of the Rings Saga; neither is ever chosen.
 */
export const HERO_CARDS: Card[] = playerCards.filter(
  (c) =>
    c.type_code === "hero" &&
    SCRIPTED.has(c.code) &&
    c.sphere_code !== "baggins" &&
    c.sphere_code !== "fellowship",
);
export const DECK_CARDS: Card[] = playerCards.filter(isDeckCard);
const heroCodes = new Set(HERO_CARDS.map((c) => c.code));
const deckCodes = new Set(DECK_CARDS.map((c) => c.code));
// RingsDB identifies a Messenger proxy by prefixing the original ally's
// complete code with 99. Never strip a prefix from an arbitrary unknown card.
const messengerProxies = new Map(
  DECK_CARDS.filter(messengerAlly).map((c) => ["99" + c.code, c]),
);
export const startingHeroLimit = (cards: Record<string, number>) =>
  cards[SORROW_PLAYER.king] ? 2 : bondHeroLimit(cards);
const names = new Map(playerCards.map((c) => [c.code, c.name]));
export const deckSize = (cards: Record<string, number>) =>
  Object.entries(cards).reduce(
    (n, [code, v]) =>
      n + (SCRIPTED.has(code) && card(code).type_code === "contract" ? 0 : v),
    0,
  );

/** Card has a matching printed hero sphere; effects may provide other ways to play it. */
export function legalSphere(code: string, heroes: string[]) {
  const sphere = card(code).sphere_code;
  return (
    sphere === "neutral" || heroes.some((h) => card(h).sphere_code === sphere)
  );
}

/** Deckbuilding rules from the Rules Reference, as readable problems. */
export function deckProblems(
  deck: Pick<CustomDeck, "heroes" | "cards" | "loot">,
) {
  const problems: string[] = [
    ...huntersDeckProblems(deck.cards),
    ...voyageDeckProblems(deck.cards),
    ...councilDeckProblems(deck.cards),
    ...messengerDeckProblems(deck.heroes, deck.cards),
    ...bondDeckProblems(deck.heroes, deck.cards),
    ...wandererDeckProblems(deck.heroes, deck.cards),
  ];
  const heroes = deck.heroes.filter((h) => heroCodes.has(h));
  for (const h of deck.heroes)
    if (!heroCodes.has(h))
      problems.push(`${names.get(h) ?? h} is not a supported hero.`);
  if (heroes.length < 1) problems.push("Choose at least one hero.");
  if (heroes.length > bondHeroLimit(deck.cards))
    problems.push(
      bondHeroLimit(deck.cards) === 4
        ? "Bond of Friendship allows at most four heroes."
        : "A deck has at most three heroes.",
    );
  if (new Set(heroes).size !== heroes.length)
    problems.push("Each hero can appear only once.");
  if (new Set(heroes.map((h) => card(h).name)).size !== heroes.length)
    problems.push(
      "Different versions of the same unique hero cannot share a deck.",
    );
  if (
    Object.entries(deck.cards).reduce(
      (n, [code, count]) =>
        n +
        (deckCodes.has(code) && card(code).type_code === "contract"
          ? count
          : 0),
      0,
    ) > 1
  )
    problems.push("Choose at most one contract to begin in play.");
  const size = deckSize(deck.cards);
  if (size < 50) problems.push(`Add ${50 - size} more cards to reach 50.`);
  if (size > 100)
    problems.push("A deck of more than 100 cards is not supported.");
  for (const [code, n] of Object.entries(deck.cards)) {
    if (!deckCodes.has(code)) {
      problems.push(
        `${names.get(code) ?? code} is not a scripted player card.`,
      );
      continue;
    }
    const limit = Math.min(3, card(code).deck_limit ?? 3);
    if (!Number.isInteger(n) || n < 0 || n > limit)
      problems.push(`${card(code).name}: at most ${limit} copies.`);
  }
  return [...problems, ...burglarDeckProblems(deck)];
}

/** Matching spheres are deckbuilding advice, not a deck legality requirement. */
export function deckWarnings(deck: Pick<CustomDeck, "heroes" | "cards">) {
  const heroes = deck.heroes.filter((h) => heroCodes.has(h));
  return Object.entries(deck.cards)
    .filter(
      ([code, n]) => deckCodes.has(code) && n > 0 && !legalSphere(code, heroes),
    )
    .map(([code]) =>
      card(code).sphere_code === "baggins"
        ? `${card(code).name} is paid with Bilbo Baggins' Baggins resources, so it can only be played in The Hobbit scenarios.`
        : card(code).sphere_code === "fellowship" &&
            card(code).pack_code === "ToS"
          ? `${card(code).name} is paid with the Fellowship Aragorn's resources, so it can only be played in The Treason of Saruman scenarios.`
          : card(code).sphere_code === "fellowship" &&
              card(code).pack_code === "FotW"
            ? `${card(code).name} is paid with the Fellowship Aragorn's resources, so it can only be played in The Flame of the West scenarios.`
            : card(code).sphere_code === "fellowship"
              ? `${card(code).name} is paid with the Ring-bearer's Fellowship resources, so it can only be played in The Lord of the Rings scenarios.`
              : `${card(code).name} has no matching hero sphere; plan an effect that lets you play it.`,
    );
}

export const sphereCounts = (cards: Record<string, number>) => {
  const counts: Record<string, number> = {};
  for (const [code, n] of Object.entries(cards))
    counts[card(code).sphere_code] = (counts[card(code).sphere_code] ?? 0) + n;
  return counts;
};
export const costCurve = (cards: Record<string, number>) => {
  const curve = [0, 0, 0, 0, 0, 0];
  for (const [code, n] of Object.entries(cards)) {
    const cost = Math.min(5, Math.max(0, Number(card(code).cost) || 0));
    curve[cost] += n;
  }
  return curve;
};

/** Public decklists have a public API; private /deck/view ids do not. */
export function ringsDbId(input: string): string | null {
  const trimmed = input.trim();
  if (/^\d{1,9}$/.test(trimmed)) return trimmed;
  try {
    const url = new URL(
      /^[\w.+-]+:\/\//.test(trimmed) ? trimmed : `https://${trimmed}`,
    );
    if (
      !["http:", "https:"].includes(url.protocol) ||
      !["ringsdb.com", "www.ringsdb.com"].includes(url.hostname)
    )
      return null;
    return (
      url.pathname.match(/^\/decklist\/view\/(\d{1,9})(?:\/|$)/)?.[1] ?? null
    );
  } catch {
    return null;
  }
}
export interface ImportReport {
  deck: CustomDeck;
  unsupported: { code: string; name: string; quantity: number }[];
  heroesDropped: string[];
  adjustments: string[];
}
/** Converts RingsDB decklist JSON into a custom deck, listing unsupported cards. */
export function parseRingsDbDeck(
  json: unknown,
  source: string,
  now = Date.now(),
): ImportReport {
  const object = (v: unknown): v is Record<string, unknown> =>
    !!v && typeof v === "object" && !Array.isArray(v);
  if (
    !object(json) ||
    !object(json.slots) ||
    (json.heroes !== undefined && !object(json.heroes))
  )
    throw new Error("RingsDB returned an invalid decklist.");
  const v = json as {
    name?: unknown;
    heroes?: Record<string, unknown>;
    slots?: Record<string, unknown>;
  };
  const cards: Record<string, number> = {};
  const unsupported: ImportReport["unsupported"] = [];
  const heroes: string[] = [];
  const heroesDropped: string[] = [];
  const adjustments: string[] = [];
  const known = new Map(playerCards.map((c) => [c.code, c]));
  const quantityOf = (code: string, qty: unknown) => {
    const n =
      typeof qty === "number" || (typeof qty === "string" && /^\d+$/.test(qty))
        ? Number(qty)
        : NaN;
    if (!Number.isSafeInteger(n) || n < 0) {
      adjustments.push(
        `${known.get(code)?.name ?? code} skipped (invalid quantity).`,
      );
      return 0;
    }
    return n;
  };
  // Some exports supply only part of the roster in heroes.
  const heroEntries = { ...v.heroes };
  for (const [code, qty] of Object.entries(v.slots ?? {})) {
    if (!heroCodes.has(code)) continue;
    if (Object.hasOwn(heroEntries, code)) {
      const inRoster = quantityOf(code, heroEntries[code]);
      const inSlots = quantityOf(code, qty);
      if (inRoster !== inSlots)
        adjustments.push(
          `${known.get(code)?.name ?? code} has conflicting hero quantities. Kept one copy.`,
        );
      heroEntries[code] = Math.max(inRoster, inSlots);
    } else heroEntries[code] = qty;
  }
  for (const [code, qty] of Object.entries(heroEntries)) {
    if (messengerProxies.has(code)) continue;
    if (!quantityOf(code, qty)) continue;
    if (
      heroCodes.has(code) &&
      heroes.length <
        bondHeroLimit(
          Object.fromEntries(
            Object.entries(v.slots ?? {}).map(([c, n]) => [c, Number(n) || 0]),
          ),
        )
    )
      heroes.push(code);
    else heroesDropped.push(known.get(code)?.name ?? code);
  }
  for (const [code, qty] of Object.entries(v.slots ?? {})) {
    if (
      heroCodes.has(code) ||
      messengerProxies.has(code) ||
      Object.hasOwn(heroEntries, code)
    )
      continue;
    const quantity = quantityOf(code, qty);
    if (!quantity) continue;
    if (known.has(code) && hasEncounterKeyword(known.get(code)!)) {
      adjustments.push(
        `${known.get(code)!.name} belongs in the set-aside reserve and does not count toward the player deck's 50-card minimum.`,
      );
      continue;
    }
    if (deckCodes.has(code)) {
      const limit = Math.min(3, known.get(code)?.deck_limit ?? 3);
      cards[code] = Math.min(limit, quantity);
      if (quantity > limit)
        adjustments.push(
          `${known.get(code)?.name ?? code}: ${quantity} copies reduced to the limit of ${limit}.`,
        );
    } else
      unsupported.push({
        code,
        name: known.get(code)?.name ?? code,
        quantity,
      });
  }
  // The same proxy can appear in heroes and slots. It represents one
  // physical ally in addition to any ordinary copies in the main deck.
  // Setup still performs the actual choice, threat increase and attachment.
  const proxies = new Map<string, number[]>();
  for (const entries of [v.slots, v.heroes])
    for (const [code, qty] of Object.entries(entries ?? {})) {
      if (!messengerProxies.has(code)) continue;
      proxies.set(code, [...(proxies.get(code) ?? []), quantityOf(code, qty)]);
    }
  for (const [code, copies] of proxies)
    if (!copies.some(Boolean)) proxies.delete(code);
  for (const [code, quantities] of proxies) {
    const ally = messengerProxies.get(code)!;
    if (proxies.size > 1 || quantities.some((n) => n !== 1)) {
      heroesDropped.push(`(MotK) ${ally.name}`);
      adjustments.push("Messenger of the King requires a single virtual hero.");
      continue;
    }
    const copies = cards[ally.code] ?? 0;
    const limit = Math.min(3, ally.deck_limit ?? 3);
    if (copies < limit) cards[ally.code] = copies + 1;
    else
      adjustments.push(`${ally.name} already has the maximum ${limit} copies.`);
    if (!cards[SORROW_PLAYER.king]) {
      cards[SORROW_PLAYER.king] = 1;
      adjustments.push("Added the missing Messenger of the King contract.");
    }
    adjustments.push(
      `(MotK) ${ally.name} uses the printed ally. Choose ${ally.name} (${ally.code}) during Messenger of the King setup if eligible.`,
    );
  }
  return {
    deck: {
      id: createDeckId(now),
      name:
        typeof v.name === "string" && v.name.trim()
          ? v.name.trim().slice(0, 60)
          : "Imported deck",
      heroes,
      cards,
      updatedAt: now,
      source,
    },
    unsupported,
    heroesDropped,
    adjustments,
  };
}

const validDeck = (d: unknown): d is CustomDeck => {
  if (!d || typeof d !== "object") return false;
  const v = d as CustomDeck;
  return (
    typeof v.id === "string" &&
    /^[\w-]{1,64}$/.test(v.id) &&
    typeof v.name === "string" &&
    v.name.length <= 60 &&
    Array.isArray(v.heroes) &&
    v.heroes.length <= bondHeroLimit(v.cards) &&
    new Set(v.heroes).size === v.heroes.length &&
    v.heroes.every((h) => typeof h === "string" && heroCodes.has(h)) &&
    !!v.cards &&
    (v.loot === undefined || burglarLootListValid(v.loot)) &&
    typeof v.cards === "object" &&
    !Array.isArray(v.cards) &&
    Object.entries(v.cards).every(
      ([code, n]) =>
        deckCodes.has(code) && Number.isInteger(n) && n >= 0 && n <= 3,
    ) &&
    Number.isSafeInteger(v.updatedAt) &&
    v.updatedAt >= 0 &&
    (v.source === undefined ||
      (typeof v.source === "string" && v.source.length <= 2048)) &&
    (v.productId === undefined ||
      (typeof v.productId === "string" && v.productId.length <= 128)) &&
    (v.deckKind === undefined ||
      ["official-preconstructed", "custom"].includes(v.deckKind))
  );
};
export const MAX_CUSTOM_DECKS = 50;
export type DeckStorageIssue =
  "capacity" | "invalid" | "unreadable" | "unavailable";

/** A failed write must not silently discard decks, including recovered lists. */
export function deckStorageProblem(decks: unknown): DeckStorageIssue | null {
  if (!Array.isArray(decks)) return "invalid";
  if (decks.length > MAX_CUSTOM_DECKS) return "capacity";
  if (
    !decks.every(validDeck) ||
    new Set(decks.map((d) => d.id)).size !== decks.length
  )
    return "invalid";
  return null;
}

/** Known drafts can be displayed while the original unreadable data is retained. */
export function readDeckStorage(): {
  decks: CustomDeck[];
  raw: string | null;
  issue: DeckStorageIssue | null;
} {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(DECKS_KEY);
  } catch {
    return { decks: [], raw, issue: "unavailable" };
  }
  if (raw === null) return { decks: [], raw, issue: null };
  let list: unknown;
  try {
    list = JSON.parse(raw);
  } catch {
    return { decks: [], raw, issue: "unreadable" };
  }
  if (!Array.isArray(list)) return { decks: [], raw, issue: "invalid" };
  const ids = new Set<string>();
  const decks = list
    .filter((d) => {
      if (!validDeck(d) || ids.has(d.id)) return false;
      ids.add(d.id);
      return true;
    })
    .slice(0, MAX_CUSTOM_DECKS);
  return { decks, raw, issue: deckStorageProblem(list) };
}

export function readDecks(): CustomDeck[] {
  return readDeckStorage().decks;
}

/** The optional snapshot detects a stale tab; it is not an atomic cross-tab lock. */
export function writeDecks(decks: CustomDeck[], expectedRaw?: string | null) {
  if (deckStorageProblem(decks)) return false;
  const stored = readDeckStorage();
  if (stored.issue || (expectedRaw !== undefined && stored.raw !== expectedRaw))
    return false;
  try {
    localStorage.setItem(DECKS_KEY, JSON.stringify(decks));
    return true;
  } catch {
    return false;
  }
}
/** A starter-shaped description for the setup screens. */
export function describeDeck(id: string, decks: CustomDeck[]) {
  const starter = BUILT_IN_DECKS.find((d) => d.id === id);
  if (starter)
    return {
      ...starter,
      loot: undefined as string[] | undefined,
      custom: false as const,
    };
  const deck = decks.find((d) => customId(d) === id);
  if (!deck) return null;
  return {
    id,
    name: deck.name,
    subtitle: "Custom deck",
    description: `${deckSize(deck.cards)} cards in this saved list${deck.source ? "; its source is linked" : ""}.`,
    heroes: deck.heroes,
    cards: deck.cards,
    loot: deck.loot,
    source: deck.source,
    productId: deck.productId,
    deckKind: deck.deckKind,
    custom: true as const,
  };
}
