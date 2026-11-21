import type { Card, GameState } from "./types";
import { card, playerCards, SCRIPTED } from "./cards";
import { globalUnits } from "./core";
import { hasEncounterKeyword } from "./encounter-keyword";
import { ownerOf, seatView } from "./table";

/**
 * "Your collection": the player cards a player owns outside the game. The
 * engine's collection is every player card it registers; an effect that
 * searches it "following deckbuilding rules" (Silent Mist, The Hunt for the
 * Dreadnaught) takes only the cards this player's deck could include.
 */

/** A player card the deck builder accepts in a player deck (heroes start in play). */
export const isDeckCard = (c: Card) =>
  c.type_code !== "hero" &&
  !hasEncounterKeyword(c) &&
  c.sphere_code !== "encounter" &&
  SCRIPTED.has(c.code) &&
  !c.code.startsWith("rc") &&
  !c.treasure;
/** [fellowship] and [baggins] cards belong to the sagas' decks. */
const SAGA_SPHERES = ["fellowship", "baggins"];
/** Contracts that limit copies by title: Council of the Wise (1), Bond of Friendship (2). */
const CONTRACT_TITLE_LIMITS: Record<string, number> = {
  "22091": 1,
  "22147": 2,
};
let playerCodes: Set<string> | undefined;
const isPlayerCard = (code: string) =>
  (playerCodes ??= new Set(playerCards.map((c) => c.code))).has(code);
/**
 * The copies of each title a player already has: in their deck, hand and
 * discard pile, and the allies and attachments they own in play. Heroes begin
 * in play and never count toward the deck's limits.
 */
export function titleCopies(s: GameState, p: number) {
  const view = seatView(s, p);
  const titles = new Map<string, number>();
  const add = (code: string) => {
    if (!isPlayerCard(code)) return;
    const c = card(code);
    if (c.type_code === "hero") return;
    titles.set(c.name, (titles.get(c.name) ?? 0) + 1);
  };
  for (const code of view.deck) add(code);
  for (const code of view.discard) add(code);
  for (const u of view.hand) add(u.code);
  const owns = (owner: number | undefined) => !s.table || owner === p;
  for (const u of globalUnits(s)) {
    if (card(u.code).type_code !== "hero" && owns(u.owner ?? ownerOf(s, u)))
      add(u.code);
    for (const a of u.attachments) if (owns(a.owner)) add(a.code);
  }
  return titles;
}
/**
 * The cards of this type in a player's collection that their deck could
 * include under the deckbuilding rules: never [fellowship] or [baggins], and
 * at most 3 copies by title (fewer for a card's deck limit or the contract's
 * limit), counting the copies the player already has. One card per title,
 * sorted by title.
 */
export function collectionCards(s: GameState, p: number, type: string) {
  const copies = titleCopies(s, p);
  const list = seatView(s, p).customDeck ?? {};
  const contract = Math.min(
    3,
    ...Object.keys(CONTRACT_TITLE_LIMITS)
      .filter((code) => (list[code] ?? 0) > 0)
      .map((code) => CONTRACT_TITLE_LIMITS[code]),
  );
  const seen = new Set<string>();
  return playerCards
    .filter(
      (c) =>
        c.type_code === type &&
        isDeckCard(c) &&
        !SAGA_SPHERES.includes(c.sphere_code ?? ""),
    )
    .sort(
      (a, b) => a.name.localeCompare(b.name) || a.code.localeCompare(b.code),
    )
    .filter((c) => {
      if (seen.has(c.name)) return false;
      seen.add(c.name);
      return (copies.get(c.name) ?? 0) < Math.min(contract, c.deck_limit ?? 3);
    });
}
