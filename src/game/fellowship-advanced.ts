/**
 * The Fellowship event scenarios' advanced build (the rulebooks'
 * "Advanced-build Rules"): instead of 7 encounter sets, the encounter deck is
 * exactly 35 encounter cards chosen one by one (the double-sided set-aside
 * card is not counted): at least 10 enemies, 10 locations and 10
 * treacheries, no more than 3 copies of each non-unique card and 1 of each
 * unique card, and no more than 21 total cost. The quest deck is built as in
 * the quick build. The cards come from the scenario's box: no more copies of
 * a card than the box holds. The scenario's own card data is passed in (the
 * module must not load the card registry, which loads every scenario).
 */
export const ADVANCED_SIZE = 35;
export const ADVANCED_EACH = 10;
export const ADVANCED_COST = 21;
export const ADVANCED_TYPES = ["enemy", "location", "treachery"] as const;
export type AdvancedType = (typeof ADVANCED_TYPES)[number];
/** A scenario's encounter cards: their cost and printed data. */
export interface AdvancedCards {
  cost: (code: string) => number;
  card: (
    code: string,
  ) => { name: string; type_code: string; is_unique?: boolean } | undefined;
}
const typeOf = (cfg: AdvancedCards, code: string) =>
  cfg.card(code)?.type_code ?? "";
/** The most copies of a card the deck may include. */
export const advancedLimit = (cfg: AdvancedCards, code: string) =>
  cfg.card(code)?.is_unique ? 1 : 3;
export interface AdvancedTally {
  size: number;
  cost: number;
  enemy: number;
  location: number;
  treachery: number;
}
export function advancedTally(
  cards: readonly string[],
  cfg: AdvancedCards,
): AdvancedTally {
  const t: AdvancedTally = {
    size: cards.length,
    cost: 0,
    enemy: 0,
    location: 0,
    treachery: 0,
  };
  for (const c of cards) {
    t.cost += cfg.cost(c);
    const type = typeOf(cfg, c);
    if (type === "enemy" || type === "location" || type === "treachery")
      t[type]++;
  }
  return t;
}
/**
 * How many more copies of each card may be chosen: the copies in the pool, no
 * more than the card's limit, less the copies already chosen (negative when
 * the choices break a limit).
 */
export function advancedAllowance(
  pool: readonly string[],
  chosen: readonly string[],
  cfg: AdvancedCards,
) {
  const allow = new Map<string, number>();
  for (const c of pool) allow.set(c, (allow.get(c) ?? 0) + 1);
  for (const [c, n] of allow) allow.set(c, Math.min(n, advancedLimit(cfg, c)));
  for (const c of chosen) allow.set(c, (allow.get(c) ?? 0) - 1);
  return allow;
}
/**
 * Whether these choices can still be completed into a legal deck: the
 * cheapest completion takes the cheapest cards of each type still needed to
 * reach 10, then the cheapest of any type up to 35, and must not exceed the
 * total cost.
 */
export function advancedFeasible(
  chosen: readonly string[],
  pool: readonly string[],
  cfg: AdvancedCards,
) {
  const t = advancedTally(chosen, cfg);
  if (t.size > ADVANCED_SIZE || t.cost > ADVANCED_COST) return false;
  const allow = advancedAllowance(pool, chosen, cfg);
  const items: { type: string; cost: number }[] = [];
  for (const [c, n] of allow) {
    if (n < 0) return false;
    for (let i = 0; i < n; i++)
      items.push({ type: typeOf(cfg, c), cost: cfg.cost(c) });
  }
  items.sort((a, b) => a.cost - b.cost);
  const left = ADVANCED_SIZE - t.size;
  const need = ADVANCED_TYPES.map((type) =>
    Math.max(0, ADVANCED_EACH - t[type]),
  );
  const needed = need.reduce((a, b) => a + b, 0);
  if (needed > left) return false;
  const used = new Set<number>();
  let total = t.cost;
  for (const [i, type] of ADVANCED_TYPES.entries()) {
    let n = need[i];
    for (let k = 0; k < items.length && n > 0; k++)
      if (!used.has(k) && items[k].type === type) {
        used.add(k);
        total += items[k].cost;
        n--;
      }
    if (n > 0) return false;
  }
  let rest = left - needed;
  for (let k = 0; k < items.length && rest > 0; k++)
    if (!used.has(k)) {
      used.add(k);
      total += items[k].cost;
      rest--;
    }
  return rest === 0 && total <= ADVANCED_COST;
}
/** The cards that may be chosen next, keeping a legal deck possible (enemies, locations, then treacheries, by name). */
export function advancedOptions(
  chosen: readonly string[],
  pool: readonly string[],
  cfg: AdvancedCards,
) {
  if (chosen.length >= ADVANCED_SIZE) return [];
  const allow = advancedAllowance(pool, chosen, cfg);
  const order = (c: string) =>
    ADVANCED_TYPES.indexOf(typeOf(cfg, c) as AdvancedType);
  const name = (c: string) => cfg.card(c)?.name ?? c;
  return [...allow.entries()]
    .filter(([c, n]) => n > 0 && advancedFeasible([...chosen, c], pool, cfg))
    .map(([c]) => c)
    .sort((a, b) => order(a) - order(b) || name(a).localeCompare(name(b)));
}
/** Why a deck (complete or, while building, partial) breaks the advanced-build rules, if it does. */
export function advancedProblem(
  cards: readonly string[],
  pool: readonly string[],
  cfg: AdvancedCards,
  complete: boolean,
): string | null {
  if (cards.some((c) => !pool.includes(c)))
    return "Only the scenario's encounter cards can be chosen.";
  if ([...advancedAllowance(pool, cards, cfg).values()].some((n) => n < 0))
    return "No more than 3 copies of each non-unique card and 1 of each unique card.";
  // A complete deck is feasible only when it already follows every rule.
  if (
    !advancedFeasible(cards, pool, cfg) ||
    (complete && cards.length !== ADVANCED_SIZE)
  )
    return "The deck must be exactly 35 encounter cards: at least 10 enemies, 10 locations and 10 treacheries, with no more than 21 total cost.";
  return null;
}
