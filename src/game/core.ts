import * as DreamCards from "./dreamchaser-campaign-cards";
import { hasText } from "./text-alias";
import {
  eredCampaignCostReduction,
  eredCampaignCardsDrawn,
  eredCampaignStats,
  eredCampaignThreatBonus,
} from "./ered-campaign-cards";
import { angmarBroochWill } from "./angmar-campaign-loot";
import { wainridersQuestUnits } from "./wainriders-support";
import { angmarCampaignBoost } from "./angmar-campaign-boost";
import {
  sagaCampaignCannotReady,
  sagaCampaignCardsDrawn,
  sagaCampaignEngagementBonus,
  sagaCampaignEnemyCannotAttack,
  sagaCampaignThreatBonus,
  sagaCampaignWillBonus,
  sagaCampaignWillpowerOverride,
} from "./saga-campaign-cards";
import {
  landSorrowPlayerCannotReady,
  landSorrowPlayerCostReduction,
  landSorrowPlayerStats,
  landSorrowPlayerUnit,
} from "./land-sorrow-player";
import { fortressNurnPlayerUnit } from "./fortress-nurn-player";
import { hobbitPlayerExtraPayers } from "./hobbit-player-cards";
import * as BlackRidersPlayers from "./black-riders-player-cards";
import * as TreasonPlayers from "./treason-saruman-player-cards";
import * as LandShadowPlayers from "./land-shadow-player-cards";
import * as FlameWestPlayers from "./flame-west-player-cards";
import * as MountainFirePlayers from "./mountain-fire-player-cards";
import * as RoadDarkensPlayers from "./road-darkens-player-cards";
import { ereborCostReduction } from "./erebor-treasures";
import { wandererNoMatch, sarumanPays } from "./wainriders-player-support";
import {
  ulfastPlayerStats,
  huntersCostReduction,
} from "./ulfast-player-support";
import * as ShadowEastSupport from "./shadow-east-player-support";
import * as WrathSupport from "./wrath-ruin-player-support";
import { burglarContractLocationQuestBonus } from "./burglar-contract-support";
import * as EredFinalSupport from "./ered-final-player-support";
import * as EredSupport from "./ered-mithrin-player-support";
import * as BatchSupport from "./batch4-player-support";
import * as WildsSupport from "./wilds-player-support";
import { batch4Scenario } from "./batch4-scenarios";
import * as Sands from "./beneath-sands";
import { beneathSandsPlayerStats } from "./beneath-sands-player-support";
import * as Race from "./race-harad";
import { raceHaradStageInfo } from "./race-harad-support";
import * as RacePlayerSupport from "./race-harad-player-support";
import * as City from "./city";
import * as CityPlayers from "./city-player-support";
import * as HaradPlayers from "./harad-player-support";
import * as MumakSupport from "./mumakil-player-support";
import * as MumakPlayers from "./mumakil-player";
import * as Umbar from "./escape-umbar";
import * as Desert from "./desert-crossing";
import * as Mordor from "./long-arm-mordor";
import * as Mumakil from "./mumakil";
import { umbarStageInfo } from "./escape-umbar-support";
import { desertCrossingStageInfo } from "./desert-crossing-support";
import { mordorStageInfo } from "./long-arm-mordor-support";
import { mumakilStageInfo } from "./mumakil-support";
import * as Cobas from "./cobas";
import { cobasStageInfo } from "./cobas-support";
import { cityStageInfo } from "./city-support";
import * as Drowned from "./drowned";
import * as DrownedCompanions from "./drowned-companions";
import * as TemplePlayers from "./temple-player";
import * as TempleEncounters from "./temple-encounters";
import * as Temple from "./temple";
import * as Storm from "./stormcaller";
import * as Depths from "./depths";
import { stormcallerState, stormcallerStageInfo } from "./stormcaller-support";
import { depthsStageInfo } from "./depths-support";
import { drownedStageInfo } from "./drowned-support";
import { stormcallerEffectiveThreat as effectiveThreat } from "./threat-read";
import * as Raid from "./raid-grey-havens";
import * as Voyage from "./voyage-belegaer";
import * as Fate from "./fate-numenor";
import * as GreyPlayers from "./grey-havens-player";
import { depthsPlayerStats } from "./depths-player-support";
import { drownedPlayerDefense } from "./drowned-player-support";
import { COBAS_PLAYER, cobasPlayerStats } from "./cobas-player-support";
import { cobasEconomyCostReduction } from "./cobas-economy";
import { depthsPlayerCostReduction } from "./depths-player";
import { voyageStageInfo } from "./voyage-belegaer-support";
import * as Dike from "./deadmens-dike";
import * as Chetwood from "./chetwood";
import * as Weather from "./weather-hills";
import { selectedSideQuest } from "./side-quest-support";
import * as Realm from "./lost-realm-player";
import * as Angmar from "./angmar-player";
import * as Wastes from "./wastes-eriador";
import * as Gram from "./mount-gram";
import * as Etten from "./ettenmoors";
import * as Dread from "./dread-realm";
import * as Rhu from "./rhudaur";
import * as Carn from "./carn-dum";
import { gramAllAreaUnits, gramStageInfo } from "./mount-gram-support";
import { isHero, unitType } from "./card-types";
import * as Antlered from "./antlered";
import * as Celebrimbor from "./celebrimbor";
import { imageUrl } from "./cards";
import {
  ninNoCardEconomy,
  ninCurrentQuest,
  NIN_QUESTS,
} from "./nin-eilph-support";
import * as Nin from "./nin-eilph";
import * as Tharbad from "./tharbad";
import { trialsStageInfo } from "./three-trials-support";
import * as Trials from "./three-trials";
import { trialsGrantedImmunity } from "./three-trials-support";
import * as DunlandQuest from "./dunland-trap";
import { FANGORN } from "./fangorn-support";
import * as Fangorn from "./fangorn";
import * as Catch from "./catch-orc";
import * as Fords from "./fords-isen";
import * as Isengard from "./voice-isengard";
import { ringMakerSecrecy } from "./ring-maker-player";
import { finalRingFollowFirst } from "./ring-maker-final-player";
import * as BloodQuest from "./blood-gondor";
import * as MorgulQuest from "./morgul-vale";
import { playerOrder } from "./table";
import {
  druadanForestStats,
  druadanForestThreat,
  druadanForestThreatBonus,
  druadanForestCostIncrease,
  druadanForestCannotGainResources,
} from "./druadan-forest";
import { amonDinEnemyAttackBonus } from "./amon-din";
import {
  assaultOsgiliathAttackBonus,
  assaultOsgiliathQuestStat,
} from "./assault-osgiliath";
import { shadowFlameAttackBonus } from "./shadow-flame";
import {
  heirsStats,
  heirsStagingThreatBonus,
  heirsStagingQuestCharacters,
  heirsQuestStat,
  heirsEngagementCost,
  heirsCanSpendResources,
  heirsObjectiveFree,
} from "./heirs-numenor";
import {
  stewardFearLocationQuestBonus,
  stewardFearEnemyAttackBonus,
  stewardFearIsClue,
} from "./steward-fear";
import {
  foundationsAllAreaUnits,
  foundationsStageInfo,
} from "./foundations-stone-support";
import { fasAllAreaUnits } from "./flies-spiders-support";
import {
  foundationsStats,
  foundationsEnemyX,
  foundationsDrawHero,
  foundationsObjectiveFree,
} from "./foundations-stone";
import { globalCharacters, globalEngaged } from "./table";
import { morgulPlayerStats, morgulPlayerCost } from "./morgul-player-cards";
import {
  osgiliathPlayerStats,
  osgiliathPlayerCost,
} from "./osgiliath-player-cards";
import { bloodPlayerCost } from "./blood-gondor-player-cards";
import {
  druadanPlayerStats,
  druadanPlayerQuestStat,
  druadanPlayerDefenseStat,
} from "./druadan-player-cards";
import {
  amonPlayerStats,
  amonPlayerCost,
  amonPlayerEnemyCannotAttack,
} from "./amon-din-player-cards";
import {
  stewardPlayerStats,
  stewardPlayerCanPay,
} from "./steward-player-cards";
import { longDarkThreatBonus, longDarkDefenseBonus } from "./long-dark";
import {
  heirsPlayerCost,
  heirsPlayerStats,
  heirsPlayerThreatModifier,
} from "./heirs-player-cards";
import {
  deckCardTaken,
  deckCardInserted,
  deckCardsSwapped,
  deckCardsReordered,
} from "./physical-player-card";
import {
  collectorEnemyCannotAttack,
  collectorLocationQuestBonus,
} from "./collector-player-cards";
import { mainQuestUnit } from "./quest-state";
import {
  watcherWaterLocationQuest,
  watcherWaterZeroCombatStats,
  watcherWaterCannotExhaust,
  watcherWaterCannotReady,
} from "./watcher-water";
import {
  longDarkPlayerEnemyCannotAttack,
  longDarkPlayerStats,
} from "./long-dark-player-cards";
import { redhornStatBonus, redhornWillCounts } from "./redhorn-gate";
import { rohanStats, rohanPlayCost } from "./rohan-player-cards";
import { watcherPlayerStats } from "./watcher-player-cards";
import { redhornPlayerStats, redhornPlayerCost } from "./redhorn-player-cards";
import {
  khazadStatBonus,
  khazadThreatBonus,
  khazadLocationQuest,
  khazadWillCounts,
  khazadStageInfo,
  khazadCannotPlay,
  KHAZAD,
  khazadCannotExhaust,
  khazadCannotReady,
} from "./khazad-dum";
// Shared helpers: state access, randomness, logging, effect queue helpers, statistics and payments.
import { card, name } from "./cards";
import { shadowFlamePlayerStats } from "./shadow-flame-player-cards";
import type { Card, Effect, GameState, Option, Unit } from "./types";
import { scenario, OBJECTIVES, CLUE } from "./scenarios";

import {
  activeSeat,
  allCharacters,
  allActiveLocations,
  allHeroes,
  allEngaged,
  forOwner,
  ownerOf,
  seatName,
  seatView,
  selectSeat,
  scopedEffect,
} from "./table";

import { observe } from "./presentation";
import {
  expansionStats,
  hasTrait,
  hasResourceIcon,
  restrictedSlots,
  restrictedLimit,
  restrictedOn,
  secrecyDiscount,
  singlePoolCard,
} from "./expansion-passives";
import {
  carrockStatBonus,
  carrockThreatBonus,
  carrockPaysLeadership,
  carrockSacked,
  isSacked,
} from "./carrock";
import { isBagginsBilbo } from "./hobbit-codes";
import {
  emynMuilPlayCost,
  emynMuilThreatBonus,
  emynMuilStatBonus,
  emynMuilEventsBlocked,
} from "./emyn-muil";
import { syncAttachmentText } from "./attachment-text";
import { gondorRoundStats } from "./gondor-player-cards";
import {
  RHOS,
  rhosgobelFollowFirstPlayer,
  rhosgobelThreatBonus,
} from "./rhosgobel";
import {
  dwarfStats,
  dwarfAdditionalCost,
  dwarfCostReduction,
} from "./dwarf-player-cards";

import {
  returnMirkwoodCanFight,
  returnMirkwoodCannotPlay,
} from "./return-mirkwood";

import { mirkwoodPlayerStats } from "./mirkwood-player-cards";

import { khazadPlayerStats } from "./khazad-player-cards";

import {
  elfEnemyCannotAttack,
  elfStats,
  elfPlayCost,
} from "./elf-player-cards";
import {
  nightmareDefenseFloor,
  nightmareRefillsEncounterDeck,
} from "./nightmare";

export const observation = (s: GameState) =>
  s.flow ? observe(s, stats, stagingThreat, threatOf) : undefined;

export class RuleError extends Error {}

export function requireRule(ok: unknown, message: string): asserts ok {
  if (!ok) throw new RuleError(message);
}

export const fx = (kind: string, data: Omit<Effect, "kind"> = {}): Effect => ({
  kind,
  ...data,
});

export const skip: Option = {
  id: "skip",
  label: "Continue without using this ability",
  effects: [],
};

/** Player card effects cannot draw cards or gain resources (No End in Sight, Guard Tower). */
export const noPlayerCardEconomy = (s: GameState) =>
  ninNoCardEconomy(s) || !!batch4Scenario(s).playerCardEconomyBlocked?.(s);

/** Positive resource gains include transfers; the resource phase is not a card effect. */
export const canGainResources = (
  s: GameState,
  u: Unit,
  cardEffect = true,
  transfer = false,
) =>
  !(cardEffect && !transfer && noPlayerCardEconomy(s)) &&
  // The Baggins Bilbo cannot gain resources from player card effects.
  !(cardEffect && isBagginsBilbo(u.code)) &&
  !(cardEffect && batch4Scenario(s).cannotGainResources?.(s, u)) &&
  !carrockSacked(u) &&
  !druadanForestCannotGainResources(s, u, cardEffect) &&
  !Fords.fordsCannotGainResources(s, cardEffect);

export const cannotReady = (u: Unit, s?: GameState) =>
  khazadCannotReady(u) ||
  watcherWaterCannotReady(u) ||
  Catch.catchCannotReady(u) ||
  (!!s &&
    (TempleEncounters.templeCannotRefreshReady(s, u) ||
      Fate.fateCannotRefreshReady(s, u) ||
      Umbar.umbarCannotReady(s, u) ||
      Desert.desertCrossingCannotReady(s, u) ||
      Mumakil.mumakilCannotReady(s, u) ||
      Sands.beneathSandsCannotReady(s, u) ||
      batch4Scenario(s).cannotReady?.(s, u) ||
      landSorrowPlayerCannotReady(s, u) ||
      sagaCampaignCannotReady(s, u) ||
      Fangorn.fangornCannotReady(s, u) ||
      Etten.ettenCannotReady(s, u)));

export const characters = (s: GameState) => [...s.heroes, ...s.allies];

export const units = (s: GameState) => [
  ...(stormcallerState(s)?.area ?? []),
  ...(s.raceHarad?.area ?? []),
  ...(s.temple?.outOfStaging ?? []),
  ...allCharacters(s),
  ...s.staging,
  ...allEngaged(s),
  ...allActiveLocations(s),
  ...(s.assaultOsgiliath?.controlled ?? []),
  ...(s.wrathRuin?.controlled ?? []),
  ...(s.bloodGondor?.captured ?? []),
  ...(s.mordor?.captured ?? []),
];
/** Physical identity and uniqueness remain global across separated staging areas. */
export const globalUnits = (s: GameState) => [
  ...(stormcallerState(s)?.area ?? []),
  ...(s.raceHarad?.area ?? []),
  ...(s.temple?.outOfStaging ?? []),
  ...globalCharacters(s),
  ...globalEngaged(s),
  ...(s.mountGram?.split
    ? gramAllAreaUnits(s)
    : s.fliesSpiders?.split || s.breakingFellowship?.split
      ? fasAllAreaUnits(s)
      : foundationsAllAreaUnits(s)),
  ...(s.assaultOsgiliath?.controlled ?? []),
  ...(s.wrathRuin?.controlled ?? []),
  ...(s.bloodGondor?.captured ?? []),
  ...(s.mordor?.captured ?? []),
];

export const get = (s: GameState, id?: string) =>
  units(s).find((u) => u.id === id) ??
  wainridersQuestUnits(s).find((u) => u.id === id) ??
  landSorrowPlayerUnit(s, id) ??
  fortressNurnPlayerUnit(s, id) ??
  s.ashPlayers?.contracts.find((c) => c.unit.id === id)?.unit ??
  s.wainridersPlayers?.contracts.find((c) => c.unit.id === id)?.unit ??
  s.ulfastPlayers?.contracts.find((c) => c.unit.id === id)?.unit ??
  s.perilousVoyage?.contracts.find((c) => c.unit.id === id)?.unit ??
  (mainQuestUnit(s)?.id === id ? mainQuestUnit(s) : undefined) ??
  (id &&
  /^threat:[0-3]$/.test(id) &&
  playerOrder(s).includes(Number(id.split(":")[1]))
    ? Angmar.angmarThreatTarget(s, Number(id.split(":")[1]))
    : undefined);
/** Moving a physical shadow preserves which remaining cards are still facedown. */
export function removeShadowCard(enemy: Unit, index: number) {
  if (index < 0 || index >= enemy.shadows.length) return undefined;
  const removedCode = enemy.shadows[index];
  if (index < (enemy.revealedShadowCount ?? 0))
    enemy.revealedShadowCount = Math.max(
      0,
      (enemy.revealedShadowCount ?? 0) - 1,
    );
  const removed = enemy.shadows.splice(index, 1)[0];
  enemy.faceupShadows?.splice(index, 1);
  const resolved = enemy.shadows.slice(0, enemy.revealedShadowCount ?? 0);
  if (removedCode === KHAZAD.leader && !resolved.includes(KHAZAD.leader))
    delete enemy.shadowCancelsDamage;
  if (removedCode === KHAZAD.passage && !resolved.includes(KHAZAD.passage))
    delete enemy.shadowCancelsCombatDamage;
  return removed;
}

export const canPlayerAffectShadow = (s: GameState, enemy: Unit) =>
  !batch4Scenario(s).shadowImmune?.(s, enemy);
/** Discard legality at resolution, including printed restrictions on retained shadows. */
export const canPlayerDiscardShadow = (
  s: GameState,
  enemy: Unit,
  index: number,
) =>
  index >= 0 &&
  index < enemy.shadows.length &&
  canPlayerAffectShadow(s, enemy) &&
  !batch4Scenario(s).cannotDiscardShadow?.(s, enemy, enemy.shadows[index]);
/** A facedown card's hidden text must not change the choices shown to a player. */
export const canChoosePlayerShadowDiscard = (
  s: GameState,
  enemy: Unit,
  index: number,
) =>
  index >= 0 &&
  index < enemy.shadows.length &&
  canPlayerAffectShadow(s, enemy) &&
  ((!enemy.faceupShadows?.[index] &&
    index >= (enemy.revealedShadowCount ?? 0)) ||
    canPlayerDiscardShadow(s, enemy, index));
export const removePlayerShadowCard = (
  s: GameState,
  enemy: Unit,
  index: number,
) =>
  canPlayerDiscardShadow(s, enemy, index)
    ? removeShadowCard(enemy, index)
    : undefined;

export function random(s: GameState) {
  s.seed = (s.seed + 0x6d2b79f5) | 0;
  let t = Math.imul(s.seed ^ (s.seed >>> 15), 1 | s.seed);
  t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export function shuffle<T>(s: GameState, a: T[]) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random(s) * (i + 1));
    if (a === (s.deck as unknown)) deckCardsSwapped(s, i, j);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function make(s: GameState, code: string): Unit {
  return {
    id: `c${s.nextId++}`,
    ...(trialsGrantedImmunity(s, code) ? { immuneToPlayerEffects: true } : {}),
    ...(s.table ? { owner: activeSeat(s) } : {}),
    code,
    exhausted: false,
    damage: 0,
    progress: 0,
    resources: 0,
    committed: false,
    attachments: [],
    boost: 0,
    attacked: false,
    shadows: [],
  };
}

/** Remove the actual indexed card while retaining any phase identity. */
export function takePlayerDeck(s: GameState, index = 0): Unit {
  requireRule(
    index >= 0 && index < s.deck.length,
    "Choose an actual card in your player deck.",
  );
  const identity = deckCardTaken(s, index),
    u = make(s, s.deck.splice(index, 1)[0]);
  if (identity) {
    u.id = identity.id;
    if (identity.owner !== undefined) u.owner = identity.owner;
  }
  return u;
}
export function putPlayerDeck(s: GameState, u: Unit, index = s.deck.length) {
  requireRule(
    index >= 0 && index <= s.deck.length,
    "Choose a valid deck position.",
  );
  deckCardInserted(s, index, u);
  s.deck.splice(index, 0, u.code);
}
/** Permute the original indexed cards; identical printings retain separate identities. */
export function reorderPlayerDeck(
  s: GameState,
  start: number,
  order: number[],
) {
  requireRule(
    start >= 0 &&
      start + order.length <= s.deck.length &&
      new Set(order).size === order.length &&
      order.every((i) => Number.isInteger(i) && i >= 0 && i < order.length),
    "Order each original card exactly once.",
  );
  const original = s.deck.slice(start, start + order.length);
  deckCardsReordered(s, start, order);
  s.deck.splice(start, order.length, ...order.map((i) => original[i]));
}

export function log(
  s: GameState,
  text: string,
  kind: GameState["log"][number]["kind"] = "normal",
) {
  s.log.push({
    id: s.nextId++,
    round: s.round,
    text,
    kind,
    ...(s.table ? { player: activeSeat(s) } : {}),
  });
  if (s.log.length > 250) s.log.shift();
}

export function prepend(s: GameState, ...effects: Effect[]) {
  s.queue.unshift(...effects.map((e) => scopedEffect(s, e)));
}

export function enqueue(s: GameState, ...effects: Effect[]) {
  s.queue.push(...effects.map((e) => scopedEffect(s, e)));
}

export function choose(
  s: GameState,
  title: string,
  options: Option[],
  description?: string,
) {
  // A player who cannot trigger Actions or Responses is not offered them.
  const blocked = batch4Scenario(s).abilitiesBlocked;
  if (blocked && options.some((o) => o.ability)) {
    const allowed = options.filter(
      (o) => !o.ability || !blocked(s, o.ability.player),
    );
    if (allowed.length < options.length) {
      log(
        s,
        `${title}: the player cannot trigger Action or Response effects.`,
        "danger",
      );
      if (!allowed.some((o) => o.id !== "skip")) {
        prepend(s, ...(allowed[0]?.effects ?? []));
        return;
      }
      options = allowed;
    }
  }
  if (options.length)
    s.choice = {
      title,
      options: options.map((o) => ({
        ...o,
        effects: o.effects.map((e) => scopedEffect(s, e)),
      })),
      description,
    };
}

export function opts(
  list: Unit[],
  effect: (u: Unit) => Effect[],
  detail?: (u: Unit) => string,
): Option[] {
  return list.map((u) => ({
    id: u.id,
    label: name(u),
    code: u.code,
    detail: detail?.(u),
    effects: effect(u),
  }));
}

export const has = (u: Unit, code: string) =>
  u.attachments.some((a) => !a.blanked && a.code === code);

export const restricted = (u: Unit) =>
  u.attachments.filter((a) => !a.blanked && restrictedOn(u, a.code) > 0);

export function restrictAttachments(s: GameState, u: Unit) {
  syncAttachmentText(s, u);
  if (restrictedSlots(u) <= restrictedLimit(u, s)) return;
  selectSeat(s, ownerOf(s, u));
  choose(
    s,
    `Restricted attachments · ${name(u)}`,
    restricted(u).map((a) => ({
      id: a.id,
      code: a.code,
      label: `Discard ${card(a.code).name}`,
      effects: [
        fx("discardAttachment", { target: u.id, source: a.id, flag: true }),
      ],
    })),
    `Choose one attachment to discard. This character has ${restrictedSlots(u)} restricted slots used and may keep ${restrictedLimit(u, s)}.`,
  );
}

export function followFirstPlayer(s: GameState) {
  if (!s.table) return;
  finalRingFollowFirst(s);
  rhosgobelFollowFirstPlayer(s);
  const mendor = allCharacters(s).find((u) => u.code === "rc135");
  if (!mendor || ownerOf(s, mendor) === s.table.first) return;
  const from = ownerOf(s, mendor),
    to = s.table.first;
  forOwner(s, from, () => {
    s.allies = s.allies.filter((u) => u.id !== mendor.id);
  });
  forOwner(s, to, () => {
    s.allies.push(mendor);
  });
  log(s, `Mendor follows the first player: ${seatName(s, to)}.`);
}

export function hasGondor(u: Unit) {
  return hasTrait(u, "Gondor");
}

// A single health formula serves both the character sheet and the state checks
// after each effect. Keep these values local to the current board position.
function healthModifiers(s: GameState, u: Unit) {
  const c = card(u.code);
  const eredFinalBonus = EredFinalSupport.eredFinalPlayerStats(s, u);
  const shadowEastBonus = ShadowEastSupport.shadowEastPlayerStats(s, u);
  const bonus = expansionStats(s, u);
  const stewardBonus = stewardPlayerStats(s, u);
  const foundationsBonus = foundationsStats(s, u);
  const namelessX = foundationsEnemyX(s, u);
  const cobasBonus = cobasPlayerStats(s, u);
  const blackRidersBonus = BlackRidersPlayers.blackRidersPlayerStats(s, u);
  const mordorBonus = Mordor.mordorStats(s, u);
  const raceBonus = Race.raceHaradStats(s, u);
  const batchScenarioBonus = batch4Scenario(s).stats?.(s, u);
  const eredBonus = EredSupport.eredMithrinPlayerStats(s, u);
  const wildsBonus = WildsSupport.wildsPlayerStats(s, u);
  const dreadBonus = Dread.dreadStats(s, u);
  const dreamBonus = DreamCards.dreamchaserStats(s, u);
  const eredCampaignBonus = eredCampaignStats(s, u);
  const depthsBonus = Depths.depthsStats(s, u);
  const health =
    (namelessX ?? c.health ?? 0) +
    foundationsBonus.health +
    cobasBonus.health +
    mordorBonus.health +
    raceBonus.health +
    (batchScenarioBonus?.health ?? 0) +
    eredBonus.health +
    eredFinalBonus.health +
    shadowEastBonus.health +
    wildsBonus.health +
    dreadBonus.health +
    dreamBonus.health +
    eredCampaignBonus.health +
    depthsBonus.health +
    stewardBonus.health +
    blackRidersBonus.health +
    bonus.health +
    u.attachments.filter((a) => !a.blanked && a.code === "01040").length * 4;
  return {
    c,
    eredFinalBonus,
    shadowEastBonus,
    bonus,
    stewardBonus,
    foundationsBonus,
    namelessX,
    cobasBonus,
    blackRidersBonus,
    mordorBonus,
    raceBonus,
    batchScenarioBonus,
    eredBonus,
    wildsBonus,
    dreadBonus,
    dreamBonus,
    eredCampaignBonus,
    depthsBonus,
    health,
  };
}

/** Health for a unit already included in the current area’s text sync. */
export function syncedHealth(s: GameState, u: Unit) {
  return healthModifiers(s, u).health;
}

export function stats(s: GameState, u: Unit) {
  syncAttachmentText(s, u);
  const {
    c,
    eredFinalBonus,
    shadowEastBonus,
    bonus,
    stewardBonus,
    foundationsBonus,
    namelessX,
    cobasBonus,
    blackRidersBonus,
    mordorBonus,
    raceBonus,
    batchScenarioBonus,
    eredBonus,
    wildsBonus,
    dreadBonus,
    dreamBonus,
    eredCampaignBonus,
    depthsBonus,
    health,
  } = healthModifiers(s, u);
  const wrathBonus = WrathSupport.wrathRuinPlayerStats(s, u);
  const ulfastBonus = ulfastPlayerStats(s, u);
  bonus.will += ulfastBonus.will;
  const carrockBonus = carrockStatBonus(s, u);
  const gondorBonus = gondorRoundStats(s, u);
  const elfBonus = elfStats(s, u);
  const rohanBonus = rohanStats(s, u);
  const watcherBonus = watcherPlayerStats(s, u);
  const redhornBonus = redhornPlayerStats(s, u);
  const snowBonus = redhornStatBonus(s, u);
  const longDarkBonus = longDarkPlayerStats(s, u);
  const scenarioBonus = khazadStatBonus(s, u);
  const khazadBonus = khazadPlayerStats(s, u);
  const dwarfBonus = dwarfStats(s, u);
  const mirkwoodBonus = mirkwoodPlayerStats(s, u);
  const shadowFlameBonus = shadowFlamePlayerStats(s, u);
  const heirsBonus = heirsPlayerStats(s, u);
  const druadanBonus = druadanPlayerStats(s, u);
  const amonBonus = amonPlayerStats(s, u);
  const morgulBonus = morgulPlayerStats(s, u);
  const osgiliathBonus = osgiliathPlayerStats(s, u);
  const heirsScenarioBonus = heirsStats(s, u);
  const druadanScenarioBonus = druadanForestStats(s, u);
  const chetwoodBonus = Chetwood.chetwoodStats(s, u);
  const angmarBonus = Angmar.angmarStats(s, u);
  const templePlayerBonus = TemplePlayers.templePlayerStats(s, u);
  const templeEncounterBonus = TempleEncounters.templeEncounterStats(s, u);
  // A willpower reduction a card protects against, and a gain a scenario blocks
  // (The Redhorn Gate's Nightmare Deck, Frozen Silverlode: "characters cannot
  // gain [willpower] from player card effects").
  const willProtected = Realm.realmWillProtected(s, u);
  const willGainBlocked = !!batch4Scenario(s).willpowerGainBlocked?.(s, u);
  const result = {
    will: Math.max(
      0,
      (c.willpower ?? 0) +
        [
          batchScenarioBonus?.will ?? 0,
          sagaCampaignWillBonus(s, u),
          angmarCampaignBoost(s, u, "will"),
          angmarBroochWill(s, u),
          BatchSupport.batch4PlayerStats(s, u).will,
          landSorrowPlayerStats(s, u).will,
          eredFinalBonus.will + shadowEastBonus.will,
          eredBonus.will + wildsBonus.will,
          chetwoodBonus.will,
          cobasBonus.will,
          Mordor.mordorWillBonus(s, u),
          MumakSupport.mumakilPlayerWillBonus(s, u),
          RacePlayerSupport.raceHaradPlayerWillBonus(s, u),
          GreyPlayers.greyHavensStats(s, u).will,
          templePlayerBonus.will,
          templeEncounterBonus.will,
          depthsPlayerStats(s, u).will,
          depthsBonus.will,
          DrownedCompanions.drownedCompanionStats(s, u).will,
          Voyage.voyageStats(s, u).will,
          Cobas.cobasStats(s, u).will,
          angmarBonus.will,
          dreamBonus.will,
          eredCampaignBonus.will,
          Wastes.wastesWillBonus(s, u),
          Etten.ettenWillPenalty(s, u),
          dreadBonus.will,
          Rhu.rhudaurStats(s, u).will,
          Weather.weatherWillPenalty(s, u),
          foundationsBonus.will,
          druadanScenarioBonus.will,
          morgulBonus.will,
          osgiliathBonus.will,
          amonBonus.will,
          stewardBonus.will,
          bonus.will,
          dwarfBonus.will,
          mirkwoodBonus.will,
          khazadBonus.will,
          elfBonus.will,
          rohanBonus.will,
          Isengard.isengardWill(s, u),
          snowBonus.will,
          longDarkBonus.will,
          shadowFlameBonus.will,
          Realm.realmWillBonus(s, u),
          RoadDarkensPlayers.roadDarkensPlayerWillBonus(s, u),
          FlameWestPlayers.flameWestPlayerWillBonus(s, u),
          u.code === "rc135" && s.mendorBoost ? 2 : 0,
          u.attachments.filter((a) => !a.blanked && a.code === "01027").length *
            2,
          u.attachments.filter((a) => !a.blanked && a.code === "01055").length,
          -u.attachments.filter((a) => !a.blanked && a.code === "01071").length,
          u.tempWill ?? 0,
          u.roundWill ?? 0,
          -Nin.ninStatPenalty(s, u),
          hasText(u, "01007") ? u.boost : 0,
          -(u.committed ? s.questDebuff : 0),
        ].reduce((sum, value) => {
          const v = willProtected ? Math.max(0, value) : value;
          return sum + (willGainBlocked ? Math.min(0, v) : v);
        }, 0),
    ),
    attack: watcherWaterZeroCombatStats(u)
      ? 0
      : (namelessX ?? c.attack ?? 0) +
        chetwoodBonus.attack +
        angmarCampaignBoost(s, u, "attack") +
        GreyPlayers.greyHavensStats(s, u).attack +
        templePlayerBonus.attack +
        templeEncounterBonus.attack +
        depthsPlayerStats(s, u).attack +
        depthsBonus.attack +
        Drowned.drownedAttackBonus(s, u) +
        DrownedCompanions.drownedCompanionStats(s, u).attack +
        Voyage.voyageStats(s, u).attack +
        Cobas.cobasStats(s, u).attack +
        City.cityStats(s, u).attack +
        mordorBonus.attack +
        raceBonus.attack +
        Sands.beneathSandsStats(s, u).attack +
        (batchScenarioBonus?.attack ?? 0) +
        BatchSupport.batch4PlayerStats(s, u).attack +
        blackRidersBonus.attack +
        eredFinalBonus.attack +
        shadowEastBonus.attack +
        wrathBonus.attack +
        ulfastBonus.attack +
        eredBonus.attack +
        wildsBonus.attack +
        Mumakil.mumakilStats(s, u).attack +
        Umbar.umbarStats(s, u).attack +
        Desert.desertCrossingStats(s, u).attack +
        Storm.stormcallerStats(s, u).attack +
        Fate.fateStats(s, u).attack +
        Raid.raidStats(s, u).attack +
        angmarBonus.attack +
        dreamBonus.attack +
        eredCampaignBonus.attack +
        Wastes.wastesAttackBonus(s, u) +
        Gram.gramStats(s, u).attack +
        Etten.ettenStats(s, u).attack +
        dreadBonus.attack +
        foundationsBonus.attack +
        heirsScenarioBonus.attack +
        Fords.fordsAttackBonus(s, u) +
        Catch.catchAttackBonus(s, u) +
        DunlandQuest.dunlandCombatBonus(s, u) +
        Trials.trialsAttackBonus(s, u) +
        amonDinEnemyAttackBonus(s, u) +
        assaultOsgiliathAttackBonus(s, u) +
        stewardFearEnemyAttackBonus(s, u) +
        morgulBonus.attack +
        cobasBonus.attack +
        osgiliathBonus.attack +
        shadowFlameAttackBonus(s, u) +
        stewardBonus.attack +
        beneathSandsPlayerStats(s, u).attack +
        bonus.attack +
        dwarfBonus.attack +
        mirkwoodBonus.attack +
        elfBonus.attack +
        redhornBonus.attack +
        watcherBonus.attack +
        rohanBonus.attack +
        scenarioBonus.attack +
        snowBonus.attack +
        longDarkBonus.attack +
        carrockBonus.attack +
        gondorBonus.attack +
        MountainFirePlayers.mountainFirePlayerStats(s, u).attack +
        emynMuilStatBonus(s, u) +
        (u.code === "rc135" && s.mendorBoost ? 2 : 0) +
        (u.tempAttack ?? 0) -
        Nin.ninStatPenalty(s, u) +
        Nin.ninAttackBonus(u) +
        (u.roundAttack ?? 0) +
        (hasText(u, "01004") && !u.blanked ? u.damage : 0) +
        u.attachments.filter((a) => !a.blanked && a.code === "01041").length *
          (c.traits?.includes("Dwarf") ? 2 : 1) +
        (["enemy", "ship-enemy"].includes(unitType(u))
          ? u.boost +
            (u.code === "01090" && !u.blanked ? u.resources * 2 : 0) +
            (u.code === "02021" && !u.blanked ? 2 * cluesInPlay(s) : 0)
          : 0),
    defense: watcherWaterZeroCombatStats(u)
      ? 0
      : Math.max(
          0,
          (c.defense ?? 0) +
            (u.roundDefense ?? 0) +
            chetwoodBonus.defense +
            angmarCampaignBoost(s, u, "defense") +
            cobasBonus.defense +
            GreyPlayers.greyHavensStats(s, u).defense +
            templePlayerBonus.defense +
            templeEncounterBonus.defense +
            depthsPlayerStats(s, u).defense +
            depthsBonus.defense +
            Voyage.voyageStats(s, u).defense +
            Cobas.cobasStats(s, u).defense +
            City.cityStats(s, u).defense +
            mordorBonus.defense +
            raceBonus.defense +
            Sands.beneathSandsStats(s, u).defense +
            (batchScenarioBonus?.defense ?? 0) +
            BatchSupport.batch4PlayerStats(s, u).defense +
            eredFinalBonus.defense +
            shadowEastBonus.defense +
            wrathBonus.defense +
            eredBonus.defense +
            wildsBonus.defense +
            Umbar.umbarStats(s, u).defense +
            Desert.desertCrossingStats(s, u).defense +
            Raid.raidStats(s, u).defense +
            angmarBonus.defense +
            dreamBonus.defense +
            eredCampaignBonus.defense +
            Etten.ettenStats(s, u).defense +
            dreadBonus.defense +
            Carn.carnStats(s, u).defense +
            foundationsBonus.defense +
            heirsScenarioBonus.defense +
            DunlandQuest.dunlandCombatBonus(s, u) +
            druadanScenarioBonus.defense +
            osgiliathBonus.defense +
            druadanBonus.defense +
            stewardBonus.defense +
            longDarkDefenseBonus(s, u) +
            heirsBonus.defense +
            bonus.defense +
            dwarfBonus.defense +
            mirkwoodBonus.defense +
            elfBonus.defense +
            redhornBonus.defense +
            watcherBonus.defense +
            rohanBonus.defense +
            scenarioBonus.defense +
            carrockBonus.defense +
            gondorBonus.defense +
            MountainFirePlayers.mountainFirePlayerStats(s, u).defense +
            (u.code === "rc135" && s.mendorBoost ? 2 : 0) +
            (u.tempDefense ?? 0) +
            drownedPlayerDefense(s, u) -
            Nin.ninStatPenalty(s, u) -
            Realm.realmDefensePenalty(s, u) -
            (s.combat?.ninDefensePenalties?.[u.id] ?? 0) +
            (s.combat?.defenseBonuses?.[u.id] ?? 0),
        ),
    health,
  };
  if (Dread.dreadWillZero(s, u)) result.will = 0;
  if (druadanPlayerDefenseStat(s, u)) result.defense = result.will;
  const overrideWill =
    batch4Scenario(s).willpowerOverride?.(s, u) ??
    sagaCampaignWillpowerOverride(s, u);
  if (overrideWill !== undefined) result.will = overrideWill;
  result.attack = Math.max(0, result.attack);
  // Conflict at the Carrock (Nightmare): Rupert's [defense] cannot be reduced.
  const floor = nightmareDefenseFloor(s, u);
  if (floor !== undefined) result.defense = Math.max(result.defense, floor);
  return result;
}

/**
 * Signs of Gollum in play: in the staging area, attached to heroes, or (The
 * Hunt for Gollum's Nightmare Deck) attached to the Mordor enemies guarding
 * them.
 */
export const cluesInPlay = (s: GameState) =>
  s.staging.filter((u) => u.code === CLUE).length +
  [...allHeroes(s), ...s.staging, ...allEngaged(s)]
    .flatMap((h) => h.attachments)
    .filter((a) => a.code === CLUE).length;
export const hasClue = (u: Unit) => u.attachments.some((a) => a.code === CLUE);
export const riverlandsInPlay = (s: GameState) =>
  [...s.staging, ...allActiveLocations(s)].filter((u) =>
    card(u.code).traits?.includes("Riverland"),
  );
/** Each active copy of The Eaves of Mirkwood can prohibit cancellation. */
export const eavesPreventCancellation = (s: GameState) =>
  allActiveLocations(s).some((u) => u.code === "02016" && !u.blanked);
/** An objective with an encounter card guarding it cannot be claimed. */
export const isGuarded = (s: GameState, u: Unit) =>
  !!s.cobas?.pendingGuarded.includes(u.id) ||
  units(s).some((x) => Cobas.cobasGuardsObjective(x, u.id));
/** Printed cost plus active-location surcharges (The East Bank, The West Bank). */
export function playCost(s: GameState, c: Card, target?: Unit) {
  syncAttachmentText(s, target);
  const printed = c.code === "08010" ? playerOrder(s).length : Number(c.cost);
  if (!Number.isFinite(printed)) return 0;
  const active = allActiveLocations(s);
  const surcharge = active.reduce(
    (n, l) =>
      n +
      (!l.blanked &&
      ((l.code === "02018" && c.type_code === "ally") ||
        (l.code === "02019" && ["attachment", "event"].includes(c.type_code)))
        ? 1
        : 0),
    0,
  );
  const gondorDiscount =
    c.code === "22003" && effectiveThreat(s) < 40
      ? 4
      : c.code === "05004"
        ? allCharacters(s).filter(
            (u) => card(u.code).type_code === "ally" && hasTrait(u, "Gondor"),
          ).length
        : 0;
  const baseCost = amonPlayerCost(
    s,
    c,
    heirsPlayerCost(
      s,
      c,
      rohanPlayCost(
        s,
        c,
        redhornPlayerCost(
          s,
          c,
          elfPlayCost(
            s,
            c,
            Math.max(
              0,
              printed +
                surcharge +
                (c.type_code === "ally"
                  ? (batch4Scenario(s).allyCost?.(s) ?? 0)
                  : 0) -
                BatchSupport.batch4PlayerCostReduction(s, c) -
                ereborCostReduction(s, c) -
                dwarfCostReduction(s, c) -
                landSorrowPlayerCostReduction(s, c) -
                BlackRidersPlayers.blackRidersPlayerCostReduction(s, c) -
                TreasonPlayers.treasonPlayerCostReduction(s, c, target) -
                LandShadowPlayers.landShadowPlayerCostReduction(s, c) -
                FlameWestPlayers.flameWestPlayerCostReduction(s, c) -
                EredFinalSupport.eredFinalPlayerCostReduction(s, c) -
                ShadowEastSupport.shadowEastPlayerCostReduction(s, c) -
                huntersCostReduction(s, c, target) -
                WildsSupport.wildsPlayerCostReduction(s, c, target) -
                EredSupport.eredMithrinPlayerCostReduction(s, c, target) +
                Dike.dikePlayCost(
                  s,
                  c,
                  c.playOwner ??
                    (c.type_code === "event"
                      ? s.hand.find((u) => u.code === c.code)?.owner
                      : undefined) ??
                    activeSeat(s),
                ) +
                emynMuilPlayCost(s, c) +
                druadanForestCostIncrease(s) -
                secrecyDiscount(s, c) -
                ringMakerSecrecy(s, c) -
                gondorDiscount -
                depthsPlayerCostReduction(s, c.code) -
                cobasEconomyCostReduction(s, c.code) -
                CityPlayers.cityPlayerCostReduction(s, c) -
                HaradPlayers.haradPlayerCostReduction(s, c) -
                Drowned.drownedCostReduction(s, c) -
                eredCampaignCostReduction(s, c) -
                (batch4Scenario(s).playCostReduction?.(s, c) ?? 0),
            ) + dwarfAdditionalCost(c.code),
          ),
        ),
      ),
      target,
    ),
  );
  return GreyPlayers.greyHavensPlayCost(
    s,
    c,
    Math.max(
      0,
      Voyage.voyagePlayCost(s, c) +
        Angmar.angmarPlayCost(
          s,
          c,
          Realm.realmPlayCost(
            s,
            c,
            Isengard.isengardCost(
              s,
              c,
              bloodPlayerCost(
                s,
                c,
                osgiliathPlayerCost(s, c, morgulPlayerCost(s, c, baseCost)),
              ),
            ),
          ) +
            Etten.ettenPlayCost(s, c) +
            Dread.dreadPlayCost(s, c, c.playOwner ?? activeSeat(s)) +
            Carn.carnPlayCost(s, c, c.playOwner ?? activeSeat(s)),
        ),
    ),
  );
}
/** Current printed/modifier threat. Suppression only applies in staging. */
export const threatOf = (s: GameState, u: Unit) =>
  card(u.code).objectiveLocation
    ? 0
    : (u.suppressed || u.ignoreThreatRound === s.round) &&
        s.staging.some((x) => x.id === u.id)
      ? 0
      : Math.max(
          0,
          (BloodQuest.bloodGondorThreat(s, u) ??
            Raid.raidLocationThreat(s, u) ??
            Dike.dikeLocationThreat(s, u) ??
            Wastes.wastesLocationThreat(s, u) ??
            Gram.gramLocationThreat(s, u) ??
            Dread.dreadLocationThreat(s, u) ??
            Weather.weatherLocationThreat(s, u) ??
            MorgulQuest.morgulBridgeValue(s, u) ??
            druadanForestThreat(s, u) ??
            card(u.code).threat ??
            0) +
            Chetwood.chetwoodThreatBonus(s, u) +
            Voyage.voyageThreatBonus(s, u) +
            DreamCards.dreamchaserThreatBonus(s, u) +
            eredCampaignThreatBonus(s, u) +
            Cobas.cobasThreatBonus(s, u) +
            City.cityThreatBonus(s, u) +
            Mordor.mordorThreatBonus(s, u) +
            Mumakil.mumakilThreatBonus(s, u) +
            Race.raceHaradThreatBonus(s, u) +
            Sands.beneathSandsThreatBonus(s, u) +
            (batch4Scenario(s).threatBonus?.(s, u) ?? 0) +
            sagaCampaignThreatBonus(s, u) +
            Umbar.umbarThreatBonus(s, u) +
            Desert.desertCrossingThreatBonus(s, u) +
            Storm.stormcallerThreatBonus(s, u) +
            Depths.depthsThreatBonus(s, u) +
            Drowned.drownedThreatBonus(s, u) +
            TempleEncounters.templeEncounterStats(s, u).threat +
            Fate.fateThreatBonus(s, u) +
            Rhu.rhudaurThreatBonus(s, u) +
            Carn.carnThreatBonus(s, u) +
            Fords.fordsThreatBonus(s, u) +
            Catch.catchThreatBonus(s, u) +
            DunlandQuest.dunlandThreatBonus(s, u) +
            Trials.trialsThreatBonus(s, u) +
            Tharbad.tharbadThreatBonus(s, u) +
            Nin.ninThreatBonus(s, u) +
            Celebrimbor.celebrimborThreatBonus(s, u) +
            Fangorn.fangornForestBonus(s, u) +
            druadanForestThreatBonus(s, u) +
            carrockThreatBonus(s, u) +
            emynMuilThreatBonus(s, u) +
            rhosgobelThreatBonus(s, u) +
            khazadThreatBonus(s, u) +
            heirsPlayerThreatModifier(u) +
            heirsStats(s, u).threat +
            longDarkThreatBonus(s, u) +
            (u.code === "02021" && !u.blanked ? 2 * cluesInPlay(s) : 0) +
            (u.code === "02015" && !u.blanked
              ? allCharacters(s).filter(
                  (x) => card(x.code).type_code === "ally",
                ).length
              : 0) +
            (card(u.code).type_code === "location" &&
            s.staging.some((x) => x.id === u.id)
              ? (s.fog ?? 0)
              : 0) +
            (u.tempThreat ?? 0) +
            EredSupport.eredMithrinPlayerLocationThreat(s, u) -
            Realm.realmThreatPenalty(u) -
            u.attachments.filter((a) => !a.blanked && a.code === "01056")
              .length,
        );

export const stagingThreat = (s: GameState) =>
  Math.max(
    0,
    (batch4Scenario(s).stagingThreat?.(s) ?? 0) -
      BatchSupport.batch4PlayerStagingReduction(s) +
      Race.raceHaradStagingThreat(s) +
      Desert.desertCrossingStagingThreat(s) +
      s.threatModifier +
      Voyage.voyageStagingThreat(s) +
      Cobas.cobasStagingThreat(s) +
      Fate.fateStagingThreat(s) +
      TempleEncounters.templeEncounterThreat(s) +
      Dike.dikeStagingThreat(s) +
      Rhu.rhudaurStagingThreat(s) +
      Carn.carnStagingThreat(s) +
      Dread.dreadStagingThreat(s) +
      heirsStagingThreatBonus(s) +
      BloodQuest.bloodGondorStagingBonus(s) +
      s.staging
        .filter((u) =>
          ["enemy", "ship-enemy", "location"].includes(unitType(u)),
        )
        .filter(
          (u) => !RacePlayerSupport.raceHaradPlayerStagingThreatExcluded(s, u),
        )
        .reduce((n, u) => n + threatOf(s, u), 0),
  );

export const questWill = (s: GameState) =>
  [...allCharacters(s), ...heirsStagingQuestCharacters(s)]
    .filter(
      (u) =>
        redhornWillCounts(s, u) &&
        khazadWillCounts(s, u) &&
        (u.committed || seatView(s, ownerOf(s, u)).committedIds.includes(u.id)),
    )
    .reduce(
      (n, u) =>
        n + stats(s, u)[GreyPlayers.greyHavensQuestStat(s, u, questStat(s))],
      0,
    );

export const questStat = (s: GameState) =>
  batch4Scenario(s).questStat?.(s) ??
  Carn.carnQuestStat(s) ??
  (selectedSideQuest(s)
    ? /\bBattle\b/.test(card(selectedSideQuest(s)!.code).text ?? "")
      ? "attack"
      : /\bSiege\b/.test(card(selectedSideQuest(s)!.code).text ?? "")
        ? "defense"
        : druadanPlayerQuestStat(s)
    : (BloodQuest.bloodGondorQuestStat(s) ??
      assaultOsgiliathQuestStat(s) ??
      heirsQuestStat(s) ??
      druadanPlayerQuestStat(s)));

const baseLocationQuest = (s: GameState, u: Unit) =>
  Temple.templeLocationQuest(s, u) ??
  Depths.depthsLocationQuest(s, u) ??
  Fate.fateLocationQuest(s, u) ??
  MorgulQuest.morgulBridgeValue(s, u) ??
  watcherWaterLocationQuest(s, u) ??
  (khazadLocationQuest(s, u) ?? card(u.code).quest ?? 0) +
    Tharbad.tharbadLocationQuest(s, u) +
    Antlered.antleredLocationBonus(s, u) +
    Fords.fordsLocationBonus(s, u) +
    Fangorn.fangornLocationBonus(s, u) +
    collectorLocationQuestBonus(u) +
    ShadowEastSupport.shadowEastPlayerLocationQuestBonus(s, u) +
    BloodQuest.bloodGondorLocationBonus(s, u) +
    stewardFearLocationQuestBonus(s, u) +
    Rhu.rhudaurLocationQuestBonus(s, u) +
    (batch4Scenario(s).locationQuestBonus?.(s, u) ?? 0);
export const locationQuest = (s: GameState, u: Unit) =>
  EredSupport.eredMithrinPlayerLocationQuest(s, u, baseLocationQuest(s, u)) +
  burglarContractLocationQuestBonus(s, u);
export const engagementCost = (s: GameState, u: Unit) =>
  Wastes.wastesEngagementCost(s, u) ??
  heirsEngagementCost(s, u) ??
  Math.max(
    0,
    (card(u.code).engagement ?? 0) +
      (u.tempEngagement ?? 0) +
      Tharbad.tharbadEngagementModifier(s, u) +
      Nin.ninEngagementModifier(s, u) +
      Gram.gramEngagementCost(s, u) +
      Etten.ettenEngagementModifier(s) +
      Carn.carnEngagementModifier(s, u) +
      Voyage.voyageEngagementModifier(s, u) +
      Umbar.umbarEngagementModifier(s, u) +
      Desert.desertCrossingEngagementBonus(s, u) +
      Sands.beneathSandsEngagementBonus(s, u) +
      (batch4Scenario(s).engagementBonus?.(s, u) ?? 0) +
      sagaCampaignEngagementBonus(s, u) +
      Cobas.cobasEngagementModifier(s, u) +
      Mordor.mordorEngagementModifier(s, u) +
      TempleEncounters.templeEncounterEngagement(s, u) +
      BlackRidersPlayers.blackRidersPlayerEngagementBonus(s, u) +
      FlameWestPlayers.flameWestPlayerEngagementBonus(s, u),
  );

export const mainStageInfo = (s: GameState) => {
  const harad =
    umbarStageInfo(s) ??
    desertCrossingStageInfo(s) ??
    mordorStageInfo(s) ??
    mumakilStageInfo(s) ??
    raceHaradStageInfo(s) ??
    Sands.beneathSandsStageInfo(s) ??
    batch4Scenario(s).stageInfo?.(s);
  if (harad) return harad;
  const city = cityStageInfo(s);
  if (city) return city;
  const cobas = cobasStageInfo(s);
  if (cobas) return cobas;
  const drowned = drownedStageInfo(s);
  if (drowned) return drowned;
  const depths = depthsStageInfo(s);
  if (depths) return depths;
  const storm = stormcallerStageInfo(s);
  // Flight of the Stormcaller's Nightmare Deck adds quest points to the main
  // quest (its setup card and Cliffside Inlet).
  if (storm) {
    const bonus = batch4Scenario(s).mainQuestGoalBonus?.(s) ?? 0;
    return bonus ? { ...storm, quest: storm.quest + bonus } : storm;
  }
  const voyage = voyageStageInfo(s);
  if (voyage) return voyage;
  const ninCode = ninCurrentQuest(s);
  // A Nightmare Deck's stage cards come from the card registry.
  const nin = ninCode
    ? (NIN_QUESTS.find((c) => c.code === ninCode) ?? card(ninCode))
    : undefined;
  if (nin)
    return {
      name: nin.back_name ?? nin.name,
      quest: nin.back_quest ?? 0,
      cardCode: nin.code,
      story: nin.back_text!,
      questImage: imageUrl({ ...nin, imagesrc: nin.back_imagesrc }),
    };
  const trial = trialsStageInfo(s);
  if (trial) return trial;
  const gram = gramStageInfo(s);
  if (gram) return gram;
  const foundations = foundationsStageInfo(s);
  if (foundations) return foundations;
  const dynamic = khazadStageInfo(s);
  if (dynamic) return dynamic;
  if (s.scenarioId !== "mirkwood" || s.stage < 3) {
    const stage = scenario(s.scenarioId).stages[s.stage - 1];
    // A Nightmare card attached to the stage adds to its quest points.
    const bonus = batch4Scenario(s).mainQuestGoalBonus?.(s) ?? 0;
    if (stage && bonus && s.scenarioId !== "the-treachery-of-rhudaur")
      return { ...stage, quest: stage.quest + bonus };
    return stage && s.scenarioId === "the-treachery-of-rhudaur"
      ? {
          ...stage,
          quest: Math.max(
            0,
            stage.quest +
              Rhu.rhudaurMainQuestReduction(s) +
              (mainQuestUnit(s)
                ? Rhu.rhudaurQuestPoints(s, mainQuestUnit(s)!)
                : 0),
          ),
        }
      : stage;
  }
  return s.branch === "beorn"
    ? {
        name: "Beorn’s Path",
        quest: 10,
        story:
          "Leave the forest behind. Ungoliant’s Spawn must not remain in play.",
      }
    : {
        name: "Don’t Leave the Path!",
        quest: 0,
        story: "Find and defeat Ungoliant’s Spawn to escape Mirkwood.",
      };
};

export const enemyAttackPrevented = (
  s: GameState,
  u: Unit,
  player = activeSeat(s),
) =>
  (["defense", "attack"].includes(s.phase) && Fangorn.hasHinder(u)) ||
  Voyage.voyageEnemyCannotAttack(s, u) ||
  Depths.depthsCannotAttack(s, u) ||
  !!u.feinted ||
  !!u.preventedAttacks?.includes(player) ||
  !!batch4Scenario(s).enemyCannotAttack?.(s, u, player) ||
  sagaCampaignEnemyCannotAttack(s, u, player) ||
  ShadowEastSupport.shadowEastPlayerPreventAttack(s, u, player) ||
  EredFinalSupport.eredFinalPlayerPreventAttack(s, u, player) ||
  has(u, "01069") ||
  amonPlayerEnemyCannotAttack(s, u, player) ||
  elfEnemyCannotAttack(s, u, player) ||
  collectorEnemyCannotAttack(s, u, player) ||
  longDarkPlayerEnemyCannotAttack(s, u, player) ||
  MountainFirePlayers.mountainFirePlayerEnemyCannotAttack(s, u, player) ||
  MumakPlayers.mumakilEnemyCannotAttack(s, u, player);

export const canFight = (u: Unit) =>
  !EredFinalSupport.eredFinalPlayerCannotFight(u) &&
  !EredSupport.eredMithrinPlayerCannotFight(u) &&
  (u.code !== "08112" || !!u.blanked) &&
  (u.code !== "10089" || !!u.blanked) &&
  returnMirkwoodCanFight(u) &&
  u.code !== "03011" &&
  (u.code !== "12117" || !!u.blanked) &&
  !has(u, "01108") &&
  !isSacked(u) &&
  !khazadCannotExhaust(u) &&
  !watcherWaterCannotExhaust(u);

export const objectiveFree = (s: GameState, u: Unit) =>
  Temple.templeObjectiveFree(s, u) ??
  foundationsObjectiveFree(s, u) ??
  ((heirsObjectiveFree(s, u) ||
    stewardFearIsClue(u.code) ||
    OBJECTIVES.includes(u.code) ||
    u.code === FANGORN.mugash ||
    u.code === RHOS.athelas ||
    u.code === KHAZAD.book ||
    u.code === KHAZAD.tools ||
    !!batch4Scenario(s).claimableObjective?.(s, u)) &&
    !units(s).some((x) => x.guarding === u.id));

export const objectiveCount = (s: GameState) =>
  allHeroes(s)
    .flatMap((h) => h.attachments)
    .filter((a) => OBJECTIVES.includes(a.code)).length;

export const inPlay = (s: GameState, code: string) =>
  [...s.staging, ...allEngaged(s)].some((u) => u.code === code);

export const resources = (s: GameState, sphere?: string) => {
  syncAttachmentText(s);
  return characters(s)
    .filter(isHero)
    .filter(
      (h) =>
        !sphere ||
        hasResourceIcon(h, sphere) ||
        (sphere === "leadership" && carrockPaysLeadership(s, h)),
    )
    .reduce((n, h) => n + h.resources, 0);
};

export function eligiblePayers(s: GameState, c: Card, target?: Unit) {
  syncAttachmentText(s);
  const actualCost = playCost(s, c, target);
  const heroes = characters(s)
    .filter(isHero)
    .filter(
      (h) =>
        actualCost === 0 ||
        c.type_code !== "ally" ||
        h.code !== COBAS_PLAYER.naasiyah ||
        !!h.blanked,
    )
    .filter((h) => actualCost === 0 || heirsCanSpendResources(s, h))
    .filter(
      (h) =>
        wandererNoMatch(s, c) ||
        sarumanPays(h, c) ||
        stewardPlayerCanPay(s, h, c, actualCost) ||
        HaradPlayers.haradStormNoResourceMatch(s, c) ||
        MountainFirePlayers.mountainFirePlayerNoResourceMatch(s, c) ||
        EredSupport.eredMithrinPlayerNoResourceMatch(s, c) ||
        EredFinalSupport.eredFinalPlayerResourceMatch(s, h, c) ||
        WildsSupport.wildsPlayerNoResourceMatch(s, c) ||
        WildsSupport.wildsPlayerPayer(h, c) ||
        MumakSupport.mumakilKahlielPays(h, c) ||
        Mordor.mordorIgnoresResourceMatch(s) ||
        !!batch4Scenario(s).noResourceMatch?.(s, c) ||
        (c.code === "22062" && hasTrait(h, "Rohan")) ||
        hasResourceIcon(h, c.boon_sphere ?? c.sphere_code) ||
        RoadDarkensPlayers.gandalfDeckPayer(h, c) ||
        (actualCost > 0 &&
          c.type_code === "ally" &&
          h.code === "04128" &&
          !h.blanked) ||
        (c.sphere_code === "leadership" && carrockPaysLeadership(s, h)),
    );
  return [
    ...heroes,
    ...s.allies.filter(
      (u) =>
        !isHero(u) &&
        !u.blanked &&
        ((u.code === "02059" && hasTraitCard(c, "Creature")) ||
          (u.code === "08146" &&
            hasTraitCard(c, "Ent") &&
            c.playOrigin !== "deck" &&
            c.playOrigin !== "discard")),
    ),
    ...hobbitPlayerExtraPayers(s, c, heroes),
  ];
}

/** Card and ability costs share spending restrictions; transfers and losses do not. */
export function spendResources(
  s: GameState,
  hero: Unit,
  amount: number,
  notifyCity = true,
) {
  requireRule(
    Number.isInteger(amount) && amount >= 0 && hero.resources >= amount,
    "Not enough resources.",
  );
  requireRule(
    amount === 0 || !isHero(hero) || heirsCanSpendResources(s, hero),
    "Orc Vanguard prevents this hero from spending resources.",
  );
  hero.resources -= amount;
  if (amount > 0) hero.resourcesSpentRound = s.round;
  Etten.ettenResourcesSpent(s, hero, amount);
  Carn.carnResourceSpent(s, hero, amount);
  if (amount > 0) batch4Scenario(s).resourcesSpent?.(s, hero, amount);
  if (notifyCity) City.cityResourcesSpent(s, ownerOf(s, hero), amount);
}

/** A single cost can use several pools, but each paying player spends once. */
export function spendResourcePayment(
  s: GameState,
  payment: Record<string, number>,
) {
  const totals = new Map<number, number>();
  for (const [id, amount] of Object.entries(payment)) {
    const payer = get(s, id);
    requireRule(
      payer &&
        Number.isInteger(amount) &&
        amount >= 0 &&
        payer.resources >= amount,
      "Invalid resource payment.",
    );
    requireRule(
      amount === 0 || !isHero(payer) || heirsCanSpendResources(s, payer),
      "This hero cannot spend resources.",
    );
  }
  for (const [id, amount] of Object.entries(payment)) {
    if (!amount) continue;
    const payer = get(s, id)!;
    const player = ownerOf(s, payer);
    spendResources(s, payer, amount, false);
    totals.set(player, (totals.get(player) ?? 0) + amount);
  }
  for (const [player, amount] of totals)
    City.cityResourcesSpent(s, player, amount);
}

const hasTraitCard = (c: Card, trait: string) =>
  (c.traits ?? "").split(".").some((t) => t.trim() === trait);

/** Response offers must use the same sphere and active-location cost as payment. */
export const canPay = (s: GameState, c: Card) =>
  !Antlered.antleredPlayProblem(s, c.code) &&
  !Nin.ninPlayProblem(s, c.code) &&
  !batch4Scenario(s).playProblem?.(s, c.code) &&
  (!["01036", "08143", "10085", "19149"].includes(c.code) ||
    (playCost(s, c) >= 3 &&
      eligiblePayers(s, c).filter((h) => h.resources > 0 && isHero(h)).length >=
        3)) &&
  !khazadCannotPlay(s) &&
  !returnMirkwoodCannotPlay(s) &&
  !(c.type_code === "event" && emynMuilEventsBlocked(s)) &&
  eligiblePayers(s, c).length > 0 &&
  (singlePoolCard(c)
    ? eligiblePayers(s, c).some((h) => h.resources >= playCost(s, c))
    : eligiblePayers(s, c).reduce((n, h) => n + h.resources, 0) >=
      playCost(s, c));

export function pay(
  s: GameState,
  c: Card,
  payment?: Record<string, number>,
  target?: Unit,
): Record<string, number> {
  requireRule(
    !khazadCannotPlay(s),
    "Bridge of Khazad-dûm prevents playing cards while active.",
  );
  requireRule(
    !(c.type_code === "event" && emynMuilEventsBlocked(s)),
    "Amon Hen prevents players from playing events while active.",
  );
  requireRule(
    !returnMirkwoodCannotPlay(s),
    "Gollum’s guard cannot play cards during To the Elvin King’s Halls.",
  );
  let cost = playCost(s, c, target);
  const spent: Record<string, number> = {};
  const payers = eligiblePayers(s, c, target);
  if (["01036", "08143", "10085", "19149"].includes(c.code))
    requireRule(
      payment &&
        Object.entries(payment).filter(
          ([id, n]) =>
            n > 0 && characters(s).some((h) => h.id === id && isHero(h)),
        ).length === 3,
      "This card must use resources from three different heroes' pools.",
    );
  requireRule(payers.length > 0, "A matching sphere hero is required.");
  requireRule(
    payers.reduce((n, h) => n + h.resources, 0) >= cost,
    "Not enough matching resources.",
  );
  if (singlePoolCard(c))
    requireRule(
      payment
        ? Object.values(payment).filter((n) => n > 0).length === 1
        : payers.some((h) => h.resources >= cost),
      "This card must be paid from a single hero’s resource pool.",
    );
  if (payment) {
    requireRule(
      Object.values(payment).every((v) => Number.isInteger(v) && v >= 0) &&
        Object.values(payment).reduce((a, b) => a + b, 0) === cost,
      "Choose exactly the card’s resource cost.",
    );
    for (const [id, v] of Object.entries(payment)) {
      const h = payers.find((h) => h.id === id);
      requireRule(h && h.resources >= v, "Invalid resource payment.");
    }
    for (const [id, v] of Object.entries(payment)) {
      if (v > 0) spent[id] = v;
    }
  } else {
    for (const h of [...payers].sort((a, b) => b.resources - a.resources)) {
      const n = Math.min(cost, h.resources);
      if (n > 0) spent[h.id] = n;
      cost -= n;
    }
  }
  spendResourcePayment(s, spent);
  CityPlayers.cityPlayerCardPaid(s, c);
  Mordor.mordorCardPaid(s, c);
  return spent;
}

export function draw(
  s: GameState,
  count: number,
  cardEffect = true,
  fromBottom = false,
) {
  if (Fate.fateCannotDraw(s)) {
    log(s, "Shrine to Morgoth prevents card draw.", "danger");
    return;
  }
  if (batch4Scenario(s).drawBlocked?.(s)) {
    log(s, "An encounter card prevents drawing cards.", "danger");
    return;
  }
  if (cardEffect && noPlayerCardEconomy(s)) {
    log(
      s,
      ninNoCardEconomy(s)
        ? "No End in Sight prevents player-card draws."
        : "Guard Tower prevents player-card draws.",
    );
    return;
  }
  if (allActiveLocations(s).some((l) => l.code === "01095" && !l.blanked)) {
    log(s, "Enchanted Stream prevents card draw.", "danger");
    return;
  }
  if (cardEffect && batch4Scenario(s).cannotDraw?.(s)) {
    log(
      s,
      "An encounter card prevents drawing cards from card effects.",
      "danger",
    );
    return;
  }
  if (count > 0 && s.shackles > 0) {
    s.shackles--;
    s.encounterDiscard.push("01105");
    log(s, "Iron Shackles prevents this draw and is discarded.", "danger");
    return;
  }
  // Daechanar's Curse (The Dread Realm's Nightmare Deck) replaces the draw.
  if (
    count > 0 &&
    s.deck.length &&
    batch4Scenario(s).drawReplaced?.(s, count, cardEffect, fromBottom)
  )
    return;
  let n = 0;
  while (n < count && s.deck.length) {
    const u = takePlayerDeck(s, fromBottom ? s.deck.length - 1 : 0);
    if (!foundationsDrawHero(s, u)) s.hand.push(u);
    n++;
  }
  if (n) {
    log(s, `Drew ${n} ${n === 1 ? "card" : "cards"}.`);
    Fords.fordsCardsDrawn(s);
    batch4Scenario(s).cardsDrawn?.(s, activeSeat(s), n, cardEffect);
    sagaCampaignCardsDrawn(s, n);
    DreamCards.dreamchaserCardsDrawn(s, n);
    eredCampaignCardsDrawn(s, n);
  }
}

export function encounterDraw(s: GameState, shadow = false) {
  Antlered.antleredRoutePiles(s);
  Rhu.rhudaurBeforeEncounterReset(s);
  if (
    !s.encounterDeck.length &&
    s.encounterDiscard.length &&
    // Journey Along the Anduin (Nightmare) refills the deck at any time.
    ((!shadow && ["quest", "staging"].includes(s.phase)) ||
      nightmareRefillsEncounterDeck(s))
  ) {
    s.encounterDeck = shuffle(s, s.encounterDiscard.splice(0));
    if (s.rhudaur) s.rhudaur.deckEmptyHandled = false;
    log(s, "The encounter discard pile is shuffled back into its deck.");
  }
  const code = s.encounterDeck.shift();
  Rhu.rhudaurBeforeEncounterReset(s);
  return code;
}

export const stageInfo = (s: GameState) => {
  const side = selectedSideQuest(s);
  if (!side) return mainStageInfo(s);
  const c = card(side.code);
  return {
    name: c.name,
    quest:
      (c.quest ?? 0) +
      Rhu.rhudaurQuestPoints(
        s,
        s.staging.find((u) => u.id === side.id) ?? mainQuestUnit(s)!,
      ),
    cardCode: c.code,
    story: c.text ?? "",
    questImage: imageUrl(c),
  };
};
