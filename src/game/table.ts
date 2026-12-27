import { batch4Scenario } from "./batch4-scenarios";
import { cobasCanAttackEnemy } from "./cobas";
import * as Drowned from "./drowned";
import * as Mordor from "./long-arm-mordor";
import * as Sands from "./beneath-sands";
import * as Desert from "./desert-crossing";
import { voyageCanAttackEnemy } from "./voyage-belegaer";
import { fateLoseRanged } from "./fate-numenor";
import { shipCanAttack, shipCanDefend } from "./ships";
import { druadanForestCanDefend } from "./druadan-forest";
import { consideredEngaged } from "./considered-engagement";
import { amonPlayerCanAttackEnemy } from "./amon-din-player-cards";
import { druadanPlayerPhaseStarted } from "./druadan-player-cards";
import { longDarkCanAttack } from "./long-dark";
import { canFight } from "./core";
import { redhornCanDefend } from "./redhorn-gate";
import { rohanStagingAttack } from "./rohan-player-cards";
import { khazadCanAttack, khazadCanRangedAttack, KHAZAD } from "./khazad-dum";
import type { Attachment, Effect, GameState, PlayerSeat, Unit } from "./types";
import { card } from "./cards";
import { isHero } from "./card-types";
import {
  gramAreaPlayers,
  gramAreaView,
  gramSyncArea,
  gramSelectArea,
} from "./mount-gram-support";
import { ettenCanAttack, ettenCanDefend } from "./ettenmoors";
import { angmarNoCombatExhaust } from "./angmar-player";
import { effectiveKeyword } from "./expansion-passives";
import { rhosgobelCanFight } from "./rhosgobel";
import { foundationsCanFight } from "./foundations-stone";
import { heirsCanDefend } from "./heirs-numenor";
import {
  foundationsAreaPlayers,
  foundationsAreaView,
  foundationsSyncArea,
  foundationsSelectArea,
} from "./foundations-stone-support";
import {
  fasAreaPlayers,
  fasAreaView,
  fasSelectArea,
  fasSyncArea,
} from "./flies-spiders-support";

// The top-level player fields are the active seat's projection. This keeps
// existing single-player saves and card scripts compatible with the shared table.
export const PLAYER_FIELDS = [
  "deckId",
  "customDeck",
  "startingHeroes",
  "startingThreat",
  "threat",
  "threatAttachments",
  "heroes",
  "allies",
  "hand",
  "deck",
  "discard",
  "removed",
  "engaged",
  "fallenThreat",
  "committedIds",
  "faramir",
  "eowynUsed",
  "mulled",
  "optionalEngagement",
  "shackles",
  "peek",
  "used",
  "standTogether",
] as const;
export const activeSeat = (s: GameState) => s.table?.active ?? 0;
export function snapshotSeat(s: GameState): PlayerSeat {
  return Object.fromEntries([
    // Optional fields stay absent rather than undefined so saves round-trip exactly.
    ...PLAYER_FIELDS.filter((k) => s[k] !== undefined).map((k) => [k, s[k]]),
    ["eliminated", s.table?.seats[activeSeat(s)]?.eliminated ?? false],
  ]) as PlayerSeat;
}
export function syncSeat(s: GameState) {
  foundationsSyncArea(s);
  gramSyncArea(s);
  fasSyncArea(s);
  if (s.table) {
    const seat = s.table.seats[s.table.active];
    for (const key of PLAYER_FIELDS) if (s[key] === undefined) delete seat[key];
    Object.assign(seat, snapshotSeat(s));
  }
}
export function selectSeat(s: GameState, i: number) {
  if (!s.table || i === s.table.active) return;
  syncSeat(s);
  s.table.active = i;
  foundationsSelectArea(s, i);
  gramSelectArea(s, i);
  fasSelectArea(s, i);
  for (const key of PLAYER_FIELDS) {
    if (s.table.seats[i][key] === undefined) delete s[key];
    else Object.assign(s, { [key]: s.table.seats[i][key] });
  }
}
export function seatView(s: GameState, i: number): GameState {
  if (!s.table || i === s.table.active) return s;
  foundationsSyncArea(s);
  gramSyncArea(s);
  fasSyncArea(s);
  const view = {
    ...s,
    ...s.table.seats[i],
    ...foundationsAreaView(s, i),
    ...gramAreaView(s, i),
    ...fasAreaView(s, i),
    table: { ...s.table, active: i },
  };
  for (const key of PLAYER_FIELDS)
    if (s.table.seats[i][key] === undefined) delete view[key];
  return view;
}
export const seatIndices = (s: GameState) =>
  s.table ? s.table.seats.map((_, i) => i) : [0];
export const globalLivingSeats = (s: GameState) =>
  seatIndices(s).filter((i) => !s.table?.seats[i].eliminated);
export const livingSeats = (s: GameState) => {
  const area =
    foundationsAreaPlayers(s) ?? gramAreaPlayers(s) ?? fasAreaPlayers(s);
  return globalLivingSeats(s).filter((i) => !area || area.includes(i));
};
export function globalPlayerOrder(s: GameState) {
  const first = s.table?.first ?? 0,
    count = s.table?.seats.length ?? 1;
  return Array.from({ length: count }, (_, i) => (i + first) % count).filter(
    (i) => !s.table?.seats[i].eliminated,
  );
}
export const playerOrder = (s: GameState) => {
  const area =
    foundationsAreaPlayers(s) ?? gramAreaPlayers(s) ?? fasAreaPlayers(s);
  return globalPlayerOrder(s).filter((i) => !area || area.includes(i));
};
export const firstPlayer = (s: GameState) =>
  playerOrder(s)[0] ?? s.table?.first ?? 0;
function restoreSeat(s: GameState, previous: number) {
  const fallback = s.table?.turn ?? previous;
  const player =
    s.status === "playing" && s.table?.seats[previous].eliminated
      ? !s.table.seats[fallback].eliminated
        ? fallback
        : (globalPlayerOrder(s)[0] ?? previous)
      : previous;
  selectSeat(s, player);
}
export function eachSeat(
  s: GameState,
  run: (seat: number) => void,
  includeEliminated = false,
) {
  const previous = activeSeat(s);
  const area =
    foundationsAreaPlayers(s) ?? gramAreaPlayers(s) ?? fasAreaPlayers(s);
  const players = includeEliminated
    ? seatIndices(s).filter((i) => !area || area.includes(i))
    : playerOrder(s);
  for (const i of players) {
    selectSeat(s, i);
    run(i);
    syncSeat(s);
  }
  restoreSeat(s, previous);
}
export function globalEachSeat(
  s: GameState,
  run: (seat: number) => void,
  includeEliminated = false,
) {
  const previous = activeSeat(s);
  for (const i of includeEliminated ? seatIndices(s) : globalPlayerOrder(s)) {
    selectSeat(s, i);
    run(i);
    syncSeat(s);
  }
  restoreSeat(s, previous);
}
/** Once per distinct staging area, in global first-player order. */
export function eachArea(s: GameState, run: () => void) {
  const previous = activeSeat(s);
  const visited = new Set<number>();
  for (const i of globalPlayerOrder(s)) {
    if (visited.has(i)) continue;
    selectSeat(s, i);
    for (const player of playerOrder(s)) visited.add(player);
    run();
    syncSeat(s);
  }
  restoreSeat(s, previous);
}
// Ownership and unit searches only need the four personal zones. The active
// player may already have moved a unit before syncSeat copies those arrays.
// Keep the area synchronisation in seatView for split quest boards.
function personalZones(s: GameState, i: number) {
  if (!s.table || i === s.table.active) return s;
  if (foundationsAreaPlayers(s) || gramAreaPlayers(s) || fasAreaPlayers(s))
    return seatView(s, i);
  return s.table.seats[i];
}
export const globalCharacters = (s: GameState) =>
  seatIndices(s).flatMap((i) => {
    const p = personalZones(s, i);
    return [...p.heroes, ...p.allies];
  });
export const allCharacters = (s: GameState) => {
  const area =
    foundationsAreaPlayers(s) ?? gramAreaPlayers(s) ?? fasAreaPlayers(s);
  return globalCharacters(s).filter(
    (u) => !area || area.includes(ownerOf(s, u)),
  );
};
export const globalHeroes = (s: GameState) =>
  globalCharacters(s).filter(isHero);
export const allHeroes = (s: GameState) => allCharacters(s).filter(isHero);
export const globalEngaged = (s: GameState) =>
  seatIndices(s).flatMap((i) => personalZones(s, i).engaged);
export const allEngaged = (s: GameState) => {
  const area =
    foundationsAreaPlayers(s) ?? gramAreaPlayers(s) ?? fasAreaPlayers(s);
  return globalEngaged(s).filter((u) => !area || area.includes(ownerOf(s, u)));
};
export const allActiveLocations = (s: GameState) => [
  ...(s.activeLocation ? [s.activeLocation] : []),
  ...(s.extraActiveLocations ?? []),
];
export function removeActiveLocation(s: GameState, id: string) {
  const remaining = allActiveLocations(s).filter((u) => u.id !== id);
  s.activeLocation = remaining.shift() ?? null;
  s.extraActiveLocations = remaining;
}
export function ownerOf(s: GameState, u: Unit) {
  return s.table
    ? (seatIndices(s).find((i) => {
        const p = personalZones(s, i);
        const match = (x: Unit) => x.id === u.id;
        return (
          p.heroes.some(match) ||
          p.allies.some(match) ||
          p.hand.some(match) ||
          p.engaged.some(match)
        );
      }) ??
        u.controller ??
        u.owner ??
        activeSeat(s))
    : 0;
}
/** Player attachments follow their host's controller; ownership never changes. */
export function attachmentController(s: GameState, host: Unit, a: Attachment) {
  if (s.burglarContract?.guarded.some((g) => g.attachmentId === a.id))
    return null;
  if (a.code === KHAZAD.fear) return ownerOf(s, host);
  return card(a.code).sphere_code === "encounter" &&
    card(a.code).type_code !== "objective"
    ? null
    : [
          "hero",
          "objective-hero",
          "ally",
          "objective-ally",
          "ship-objective",
        ].includes(card(host.code).type_code)
      ? ownerOf(s, host)
      : (a.controller ?? a.owner ?? activeSeat(s));
}
export function forOwner(s: GameState, owner: number, run: () => void) {
  const previous = activeSeat(s);
  selectSeat(s, owner);
  run();
  syncSeat(s);
  restoreSeat(s, previous);
}
export const scopedEffect = (s: GameState, e: Effect): Effect =>
  s.table && e.player === undefined ? { ...e, player: s.table.active } : e;
export function startPhase(s: GameState, phase: GameState["phase"]) {
  const previous = s.phase;
  s.phase = phase;
  if (
    previous !== phase &&
    !(
      ["quest", "staging"].includes(previous) &&
      ["quest", "staging"].includes(phase)
    )
  )
    delete s.sideQuestSelections;
  eachArea(s, () => druadanPlayerPhaseStarted(s, previous, phase));
  if (s.table) {
    s.table.passed = [];
    s.table.turn = globalPlayerOrder(s)[0] ?? 0;
    selectSeat(s, s.table.turn);
  }
}
export function passSeat(s: GameState) {
  if (!s.table) return true;
  if (!s.table.passed.includes(s.table.active))
    s.table.passed.push(s.table.active);
  const next = globalPlayerOrder(s).find((i) => !s.table!.passed.includes(i));
  if (next === undefined) return true;
  s.table.turn = next;
  selectSeat(s, next);
  return false;
}
export const seatName = (s: GameState, i: number) =>
  seatView(s, i)
    .startingHeroes.map((c) => card(c).name)
    .join(" & ");
export const hasKeyword = (u: Unit, keyword: string) =>
  effectiveKeyword(u, keyword);
/** Losing Ranged affects both attack declarations and costs requiring the keyword. */
export const losesRanged = (s: GameState, u: Unit) =>
  fateLoseRanged(s, u) || !!batch4Scenario(s).losesKeyword?.(s, u, "Ranged");
/** Characters the defending player must choose among, even if exhausted. */
export const forcedDefenders = (s: GameState, enemy?: Unit) =>
  enemy ? batch4Scenario(s).forcedDefenders?.(s, enemy) : undefined;
export const defendersFor = (s: GameState, enemy?: Unit) =>
  forcedDefenders(s, enemy) ??
  allCharacters(s).filter(
    (u) =>
      (!u.exhausted || angmarNoCombatExhaust(s, u)) &&
      canFight(u) &&
      (!enemy ||
        (shipCanDefend(enemy, u) &&
          rhosgobelCanFight(enemy, u) &&
          redhornCanDefend(enemy, u) &&
          foundationsCanFight(enemy, u) &&
          ettenCanDefend(s, enemy, u) &&
          heirsCanDefend(s, enemy, u) &&
          druadanForestCanDefend(s, enemy, u))) &&
      (!enemy ||
        (Mordor.mordorCanDefend(s, enemy, u) &&
          !Desert.desertCrossingCannotDefend(s, enemy) &&
          !Sands.beneathSandsCannotDefend(s, enemy) &&
          !batch4Scenario(s).cannotDefend?.(s, enemy, u))) &&
      (ownerOf(s, u) === activeSeat(s) ||
        (hasKeyword(u, "Sentinel") &&
          !batch4Scenario(s).losesKeyword?.(s, u, "Sentinel"))) &&
      !u.attachments.some((a) => !a.blanked && a.code === "01108"),
  );
export const attackersFor = (
  s: GameState,
  enemy: Unit,
  paidAttackerId?: string,
  asIfEngaged = false,
) =>
  allCharacters(s).filter(
    (u) =>
      (!u.exhausted ||
        u.id === paidAttackerId ||
        angmarNoCombatExhaust(s, u)) &&
      !batch4Scenario(s).cannotAttack?.(s, u, enemy) &&
      longDarkCanAttack(s, enemy) &&
      !Drowned.drownedCannotAttack(s) &&
      shipCanAttack(enemy, u) &&
      cobasCanAttackEnemy(s, enemy, u) &&
      voyageCanAttackEnemy(s, enemy, u) &&
      canFight(u) &&
      khazadCanAttack(u) &&
      khazadCanRangedAttack(
        s,
        enemy,
        u,
        (asIfEngaged ? activeSeat(s) : ownerOf(s, enemy)) !== ownerOf(s, u),
      ) &&
      rhosgobelCanFight(enemy, u) &&
      foundationsCanFight(enemy, u) &&
      ettenCanAttack(s, enemy, u) &&
      !u.attachments.some((a) => !a.blanked && a.code === "01108") &&
      (amonPlayerCanAttackEnemy(s, enemy, u) ||
        (asIfEngaged &&
          (ownerOf(s, u) === activeSeat(s) ||
            (hasKeyword(u, "Ranged") && !losesRanged(s, u)))) ||
        (ownerOf(s, u) === activeSeat(s) &&
          (consideredEngaged(s, enemy) ||
            (s.staging.some((e) => e.id === enemy.id)
              ? u.code === "01009" ||
                rohanStagingAttack(s, u) ||
                (enemy.code === KHAZAD.archer && hasKeyword(u, "Ranged"))
              : ownerOf(s, enemy) === activeSeat(s)))) ||
        ((!s.staging.some((e) => e.id === enemy.id) ||
          playerOrder(s).some((p) => consideredEngaged(s, enemy, p))) &&
          hasKeyword(u, "Ranged") &&
          !losesRanged(s, u))),
  );
