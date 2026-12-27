import {
  darkMirkwoodAttachmentLeaves,
  darkMirkwoodEncounter,
  darkMirkwoodEngaged,
  darkMirkwoodShadow,
  mendorLossChapter,
} from "./dark-mirkwood-campaign";
import { hasText } from "./text-alias";
import { epicEliminationReason } from "./epic";
import * as DreamCards from "./dreamchaser-campaign-cards";
import * as EredCards from "./ered-campaign-cards";
import {
  eredCampaignGuardCheck,
  eredCampaignLocationExplored,
} from "./ered-campaign";
import {
  angmarLootCommitted,
  angmarLootEnemyEngaged,
} from "./angmar-campaign-loot";
import {
  landSorrowPlayerAllyEntered,
  landSorrowPlayerAttachmentLeaves,
  landSorrowPlayerCharacterLeft,
  landSorrowPlayerCharacterReadied,
  landSorrowPlayerEliminated,
} from "./land-sorrow-player";
import { bondPlayerEliminated } from "./fortress-nurn-player";
import {
  ashPlayerAllyEntered,
  ashPlayerCommitted,
  ashPlayerEliminated,
  ashPlayerRoundBegin,
  ashPlayerResourceDraw,
} from "./ash-mountains-player";
import { wainridersPlayerCardPlayed } from "./wainriders-player-support";
import {
  wainridersPlayerCommitted,
  wainridersPlayerPhaseEnd,
  wainridersPlayerEliminated,
} from "./wainriders-player";
import {
  huntersPlayerEliminated,
  ulfastPlayerAllyEntered,
} from "./ulfast-player";
import * as ShadowEastPlayers from "./shadow-east-player";
import * as WrathPlayers from "./wrath-ruin-player";
import * as Burglar from "./burglar-contract";
import * as ShadowEastSupport from "./shadow-east-player-support";
import * as EredFinalPlayers from "./ered-final-player";
import * as EredPlayers from "./ered-mithrin-player";
import * as EredSupport from "./ered-mithrin-player-support";
import type { DamageContext } from "./damage-context";
import * as BatchPlayers from "./batch4-player";
import * as BlackRidersPlayers from "./black-riders-player-cards";
import * as TreasonPlayers from "./treason-saruman-player-cards";
import * as LandShadowPlayers from "./land-shadow-player-cards";
import * as FlameWestPlayers from "./flame-west-player-cards";
import * as MountainFirePlayers from "./mountain-fire-player-cards";
import { coreReprint } from "./core-reprints";
import * as RoadDarkensPlayers from "./road-darkens-player-cards";
import * as WildsPlayers from "./wilds-player";
import { batch4Scenario } from "./batch4-scenarios";
import { dealEnemyShadows } from "./considered-engagement";
import * as Sands from "./beneath-sands";
import * as Race from "./race-harad";
import * as RacePlayers from "./race-harad-player";
import {
  isPlayerCardSource,
  playerEffectImmune,
} from "./player-effect-immunity";
import { activePlayerAbilityCode } from "./player-ability-triggers";
import * as City from "./city";
import * as Umbar from "./escape-umbar";
import * as Desert from "./desert-crossing";
import * as Mordor from "./long-arm-mordor";
import * as Mumakil from "./mumakil";
import * as HaradPlayers from "./harad-player";
import * as MumakPlayers from "./mumakil-player";
import * as MumakSupport from "./mumakil-player-support";
import * as HaradResponses from "./harad-player-responses";
import * as CityHoldLine from "./city-hold-line";
import * as CityPlayers from "./city-player";
import { cityPlayerResourceBonus } from "./city-player-support";
import * as Cobas from "./cobas";
import * as Drowned from "./drowned";
import * as CobasReactive from "./cobas-reactive";
import * as DrownedCompanions from "./drowned-companions";
import * as DrownedPlayers from "./drowned-player";
import * as CobasEconomy from "./cobas-economy";
import { cobasPlayerPhaseEnd } from "./cobas-player";
import * as TemplePlayers from "./temple-player";
import * as TempleEncounters from "./temple-encounters";
import * as Temple from "./temple";
import * as Raid from "./raid-grey-havens";
import * as Storm from "./stormcaller";
import * as Depths from "./depths";
import * as StormPlayers from "./stormcaller-player";
import * as DepthsPlayers from "./depths-player";
import { stormcallerEffectiveThreat as effectiveThreat } from "./threat-read";
import * as Voyage from "./voyage-belegaer";
import * as Fate from "./fate-numenor";
import * as GreyPlayers from "./grey-havens-player";
import {
  dikeCannotLeaveDiscard,
  DIKE_DISCARD_REASON,
} from "./deadmens-discard";
import { DIKE } from "./deadmens-dike-support";
import {
  choosePlayerResponse,
  mandatoryPlayerResponse,
} from "./player-ability-triggers";
import { allQuestUnits } from "./quest-state";
import * as Dike from "./deadmens-dike";
import { CHETWOOD } from "./chetwood-support";
import * as Chetwood from "./chetwood";
import * as Weather from "./weather-hills";
import {
  removeCurrentQuestProgress,
  checkSideQuestDefeats,
} from "./side-quests";
import { selectedSideQuest } from "./side-quest-support";
import { addCurrentQuestProgress } from "./side-quests";
import { mainStageInfo } from "./core";
import { RANGER_NORTH, rangerRevealed } from "./ranger-north";
import { hasEncounterKeyword } from "./encounter-keyword";
import { surgeEffects } from "./surge";
import * as Realm from "./lost-realm-player";
import * as Angmar from "./angmar-player";
import * as Wastes from "./wastes-eriador";
import * as Gram from "./mount-gram";
import { gramState, isMountGram } from "./mount-gram-support";
import * as Etten from "./ettenmoors";
import * as Dread from "./dread-realm";
import * as Rhudaur from "./rhudaur";
import * as Carn from "./carn-dum";
import { isHero, isAlly, unitType } from "./card-types";
import * as Antlered from "./antlered";
import { celebrimborProtected } from "./celebrimbor-support";
import * as Celebrimbor from "./celebrimbor";
import { NIN } from "./nin-eilph-support";
import * as Nin from "./nin-eilph";
import {
  voyageEliminationCheck,
  voyagePlayerEliminated,
} from "./perilous-voyage";
import {
  sagaCampaignAbilityTriggered,
  sagaCampaignCannotCancel,
  sagaCampaignCharacterDestroyed,
  sagaCampaignCharacterExhausted,
  sagaCampaignCommitted,
  sagaCampaignDamageDealt,
  sagaCampaignEncounter,
  sagaCampaignAttachmentLeaves,
  sagaCampaignEventPlayed,
  sagaCampaignRemoveCharacter,
  sagaCampaignPlayerEliminating,
  sagaCampaignRemovedOnLeave,
  sagaCampaignPhaseEnd,
  sagaCampaignShadow,
  sagaTomBombadilOptions,
} from "./saga-campaign-cards";
import {
  angmarCampaignAttachmentLeaves,
  angmarCampaignDamageDealt,
  angmarCampaignEncounter,
  angmarCampaignShadow,
  angmarEventDoomed,
  angmarOfferResolute,
  angmarPendantRevealOptions,
} from "./angmar-campaign";
import { threatElimination } from "./tharbad-support";
import * as Tharbad from "./tharbad";
import * as Trials from "./three-trials";
import { playerCardImmune } from "./card-immunity";
import * as DunlandQuest from "./dunland-trap";
import { FANGORN } from "./fangorn-support";
import * as Fangorn from "./fangorn";
import { cannotReady, noPlayerCardEconomy } from "./core";
import * as Catch from "./catch-orc";
import * as Fords from "./fords-isen";
import { canLeaveHand } from "./hand-rules";
import {
  finalRingAllyEntering,
  finalRingAllyEntered,
  finalRingFollowFirst,
  finalRingDamageTaken,
  finalRingQuestProgress,
  finalRingHastyWindow,
} from "./ring-maker-final-player";
import {
  offerRingMakerDoomed,
  ringMakerAllyEntered,
  ringMakerCharacterLeft,
  ringMakerEventPlayed,
  ringMakerLocationExplored,
  ringMakerLocationRevealed,
  ringMakerThreatRaised,
} from "./ring-maker-player";
import * as Isengard from "./voice-isengard";
import * as BloodQuest from "./blood-gondor";
import * as MorgulQuest from "./morgul-vale";
import * as Druadan from "./druadan-forest";
import * as Amon from "./amon-din";
import * as Osgiliath from "./assault-osgiliath";
import { canGainResources } from "./core";
import { enemyAttackPrevented } from "./core";
import {
  dunlandAllyEntered,
  dunlandEventPlayed,
  dunlandFallResponses,
  offerCloseCall,
} from "./dunland-trap-player";
import {
  engagedEnemies,
  normalAttackPending,
  consideredEngaged,
} from "./considered-engagement";
import {
  advanceShadowFlame,
  shadowFlameIndestructible,
  shadowFlameCanMove,
  shadowFlameLocationProgressBlocked,
  shadowFlameEventCancelled,
  shadowFlameCharactersCommitted,
  shadowFlameCharactersLeft,
  shadowFlameEncounter,
  shadowFlameShadow,
} from "./shadow-flame";
import { druadanPlayerLeavesPlay } from "./druadan-player-cards";
import { morgulPlayerCharactersCommitted } from "./morgul-player-cards";
import { osgiliathPlayerAllyEntered } from "./osgiliath-player-cards";
import {
  bloodPlayerEnemyAddedToStaging,
  bloodPlayerPhaseEndEffects,
} from "./blood-gondor-player-cards";
import {
  advanceLongDark,
  longDarkProgressLocation,
  longDarkDamageDealt,
  longDarkRevealSurge,
  longDarkEngaged,
  longDarkEncounter,
  longDarkShadow,
  longDarkCheck,
} from "./long-dark";
import {
  heirsPlayerAllyEntered,
  heirsPlayerCardPlayed,
  heirsPlayerEnemyAddedToStaging,
  heirsPlayerLocationExplored,
} from "./heirs-player-cards";
import { takePlayerDeck } from "./core";
import {
  advanceHeirs,
  heirsAttachmentLeaves,
  heirsThreatRaised,
  heirsDamageAmount,
  heirsDamageDealt,
  heirsCharacterLeaves,
  heirsRemoveCharacter,
  heirsCheck,
  heirsExplored,
  heirsLocationProgressBlocked,
  heirsRoundEnd,
  heirsPhaseEnd,
  heirsEnemyEntered,
  heirsEngaged,
  heirsEncounter,
  heirsShadow,
  heirsCannotCancel,
} from "./heirs-numenor";
import {
  advanceStewardFear,
  stewardFearCheck,
  stewardFearQuestProgress,
  stewardFearCharacterExhausted,
  stewardFearCharacterReadied,
  stewardFearHeroAbilityTriggered,
  stewardFearCharacterDestroyed,
  stewardFearLocationEntered,
  stewardFearLocationLeft,
  stewardFearEventPlayed,
  stewardFearCannotCancel,
  stewardFearEncounter,
  stewardFearShadow,
} from "./steward-fear";
import {
  advanceFoundationsStone,
  foundationsCharactersCommitted,
  foundationsCheck,
  foundationsHeroMissingAllowed,
  foundationsEngaged,
  foundationsLocationExplored,
  foundationsEncounter,
  foundationsShadow,
} from "./foundations-stone";
import { mainQuestCode, mainQuestUnit } from "./quest-state";
import {
  collectorAllyEntered,
  collectorEncounterRevealed,
  collectorEnemyCancelOptions,
  collectorLocationExplored,
  collectorQuestDefeated,
} from "./collector-player-cards";
import {
  advanceWatcherWater,
  watcherWaterCannotExhaust,
  watcherWaterProgressLocation,
  watcherWaterProgressCapacity,
  watcherWaterProgressPlaced,
  watcherWaterProgressBlocked,
  watcherWaterEncounter,
  watcherWaterShadow,
} from "./watcher-water";
import {
  roadRivendellCheck,
  roadRivendellFollowFirstPlayer,
  roadRivendellCharacterExhausted,
  advanceRoadRivendell,
  roadRivendellEncounter,
  roadRivendellShadow,
  roadRivendellEngaged,
  roadRivendellEnemyEntered,
  roadRivendellRevealedEnemy,
  roadRivendellCannotCancel,
  roadRivendellProgressPlaced,
} from "./road-rivendell";
import {
  redhornCheck,
  redhornFollowFirstPlayer,
  redhornCharacterExhausted,
  redhornPhaseEnd,
  advanceRedhorn,
  redhornEncounter,
  redhornShadow,
} from "./redhorn-gate";
import {
  foundationsPlayerCharactersCommitted,
  foundationsPlayerCardDiscarded,
  foundationsPlayerDiscardTaken,
} from "./foundations-player-cards";
import { holdPlayedEvent } from "./event-resolution";
import {
  amonPlayerAllyEntered,
  amonPlayerEnemyEngaged,
  amonPlayerEnemyAddedToStaging,
  amonPlayerCanEngage,
  amonPlayerDiscardAtZero,
  offerGondorianDiscipline,
  amonPlayerInterceptReveal,
} from "./amon-din-player-cards";
import { dwarfCharactersCommitted } from "./dwarf-player-cards";
import { elfCharactersCommitted } from "./elf-player-cards";
import { rohanCharactersCommitted } from "./rohan-player-cards";
import {
  rohanCharactersLeft,
  rohanAllyEntered,
  rohanPhaseEnd,
  rohanOathPlayers,
} from "./rohan-player-cards";
import { attachmentHasTrait, effectiveTraits } from "./expansion-passives";
import {
  watcherPlayerLeavesPlay,
  watcherPlayerLocationEntered,
} from "./watcher-player-cards";
import {
  longDarkPlayerEnemyAddedToStaging,
  longDarkPlayerCardPlayed,
} from "./long-dark-player-cards";
import { watcherPlayerCharacterExhausted } from "./watcher-player-cards";
import { khazadCannotExhaust } from "./khazad-dum";
import {
  roadPlayerThreatRaised,
  roadPlayerLeavesPlay,
} from "./road-player-cards";
import {
  advanceKhazad,
  khazadDamageCancelled,
  khazadAttachmentLeaves,
  khazadExplored,
  khazadQuestProgress,
  khazadResourcePhase,
  khazadEngaged,
  khazadRevealedEnemy,
  khazadDiscardRevealedEnemy,
  khazadCannotCancel,
  khazadEncounter,
  khazadShadow,
} from "./khazad-dum";
import { redhornPlayerEventPlayed } from "./redhorn-player-cards";
// Board rules: damage, destruction, progress, quest advancement, phases, encounter reveals and shadows.
import { card, name } from "./cards";
import type { Attachment, Effect, GameState, Option, Unit } from "./types";
import { OBJECTIVES, CLUE } from "./scenarios";

import {
  activeSeat,
  allCharacters,
  allActiveLocations,
  allHeroes,
  allEngaged,
  eachSeat,
  eachArea,
  globalEachSeat,
  globalCharacters,
  globalEngaged,
  globalLivingSeats,
  globalPlayerOrder,
  firstPlayer,
  forOwner,
  livingSeats,
  ownerOf,
  playerOrder,
  seatName,
  seatView,
  selectSeat,
  syncSeat,
  startPhase,
  attachmentController,
  removeActiveLocation,
} from "./table";

import { pauseFor } from "./presentation";
import {
  characters,
  choose,
  draw,
  enqueue,
  followFirstPlayer,
  fx,
  get,
  inPlay,
  log,
  make,
  objectiveCount,
  opts,
  pay,
  prepend,
  random,
  requireRule,
  removeShadowCard,
  restrictAttachments,
  shuffle,
  skip,
  locationQuest,
  stats,
  syncedHealth,
  threatOf,
  units,
  globalUnits,
  hasClue,
  riverlandsInPlay,
  eavesPreventCancellation,
  canPay,
  playCost,
} from "./core";
import { rescuePrisoner } from "./scenario-rules";
import { nightmareHeld } from "./nightmare-core";
import { resolveCampaign } from "./campaign";
import {
  restrictedSlots,
  restrictedLimit,
  resourcePhaseBonus,
} from "./expansion-passives";
import {
  CARROCK,
  advanceCarrock,
  carrockEncounter,
  carrockShadow,
  carrockDefeated,
  carrockSacked,
  isSacked,
} from "./carrock";
import { isBagginsBilbo } from "./hobbit-codes";
import { ringBearerRevealOptions } from "./lotr-saga";
import {
  hobbitPlayerEnemyRevealed,
  hobbitPlayerResourceBonus,
} from "./hobbit-player-cards";
import {
  otdPlayerHeroLent,
  otdPlayerLocationEntered,
  otdPlayerPhaseEnd,
} from "./otd-player-cards";
import {
  advanceEmynMuil,
  emynMuilRevealSurge,
  emynMuilEncounter,
  emynMuilShadow,
} from "./emyn-muil";
import { syncAttachmentText } from "./attachment-text";
import {
  gondorAllyEntered,
  gondorLeavesPlay,
  gondorResourcesGained,
  gondorEnemyEngaged,
} from "./gondor-player-cards";
import {
  advanceRhosgobel,
  rhosgobelCheck,
  rhosgobelEncounter,
  rhosgobelShadow,
  rhosgobelExplored,
} from "./rhosgobel";
import {
  rhosgobelCharacterDestroyed,
  rhosgobelLocationExplored,
} from "./rhosgobel-player-cards";
import {
  huntResourceDrawBonus,
  huntAllyEntered,
  offerFrodoDamage,
  expansionLeavesPlay,
} from "./expansion-player-cards";
import {
  emynPlayerAllyEntered,
  emynPlayerLeavesPlay,
} from "./emyn-player-cards";
import {
  deadMarshesCheck,
  advanceDeadMarshes,
  deadMarshesEncounter,
} from "./dead-marshes";
import {
  marshPlayerThreatRaised,
  marshPlayerCharacterReadied,
  offerMarshDamageRedirect,
} from "./marsh-player-cards";
import {
  dwarfDeckDiscarded,
  dwarfDamageAssigned,
  dwarfAllyEntered,
  dwarfResourceDrawBonus,
} from "./dwarf-player-cards";

import {
  returnMirkwoodCheck,
  advanceReturnMirkwood,
  returnMirkwoodEncounter,
  returnMirkwoodShadow,
  returnMirkwoodEngaged,
  returnMirkwoodExplored,
} from "./return-mirkwood";

import {
  mirkwoodPlayerAllyEntered,
  mirkwoodPlayerLeavesPlay,
  type LeaveDestination,
} from "./mirkwood-player-cards";

import { khazadPlayerAllyEntered } from "./khazad-player-cards";

import {
  elfAllyEntered,
  elfEncounterRevealed,
  elfCharactersLeft,
} from "./elf-player-cards";

export type ThreatReason =
  | "quest-failure"
  | "encounter"
  | "quest-card"
  | "framework"
  | "player-card"
  | "cost";
export function raiseThreat(
  s: GameState,
  amount: number,
  reason: ThreatReason,
) {
  if (amount <= 0) return;
  s.threat += amount;
  batch4Scenario(s).threatRaised?.(s, activeSeat(s), amount, reason);
  marshPlayerThreatRaised(s, activeSeat(s), amount, reason);
  roadPlayerThreatRaised(s, activeSeat(s), amount);
  heirsThreatRaised(s, activeSeat(s), amount);
  ringMakerThreatRaised(s, amount, reason);
  DepthsPlayers.depthsPlayerThreatRaised(s, activeSeat(s), amount);
}
/** Framework and card effects share actual exhaustion timing. */
export function exhaustCharacter(s: GameState, u: Unit): boolean {
  syncAttachmentText(s, u);
  if (u.exhausted || khazadCannotExhaust(u) || watcherWaterCannotExhaust(u))
    return false;
  u.exhausted = true;
  Cobas.cobasExhausted(s, u);
  watcherPlayerCharacterExhausted(s, u);
  redhornCharacterExhausted(s, u);
  roadRivendellCharacterExhausted(s, u);
  stewardFearCharacterExhausted(s, u);
  batch4Scenario(s).characterExhausted?.(s, u);
  sagaCampaignCharacterExhausted(s, u);
  DreamCards.dreamchaserCharacterExhausted(s, u);
  EredCards.eredCampaignCharacterExhausted(s, u);
  return true;
}
/** Every addition to staging shares the response timing, including a return from engagement. */
export function enemyAddedToStaging(s: GameState, u: Unit) {
  const attachedBefore = new Set(u.attachments.map((a) => a.id));
  batch4Scenario(s).enemyEntered?.(s, u);
  TemplePlayers.templePlayerEnemyEntered(s, u);
  Weather.weatherOrcAdded(s, u);
  Rhudaur.rhudaurEnemyAdded(s, u);
  amonPlayerEnemyAddedToStaging(s, u);
  heirsPlayerEnemyAddedToStaging(s, u);
  bloodPlayerEnemyAddedToStaging(s, u);
  longDarkPlayerEnemyAddedToStaging(s, u);
  LandShadowPlayers.landShadowPlayerEnemyAddedToStaging(s, u, attachedBefore);
  EredCards.eredCampaignEnemyStaged(s, u);
}

/** Put a new enemy directly into play engaged, without staging-only Trap triggers. */
export function enterEnemyEngaged(
  s: GameState,
  u: Unit,
  player = activeSeat(s),
) {
  forOwner(s, player, () => {
    engage(s, u);
    if (allEngaged(s).some((enemy) => enemy.id === u.id))
      batch4Scenario(s).enemyEntered?.(s, u);
  });
}

/** An effect removes a quester; ordinary end-of-round cleanup is not a removal. */
export function removeFromQuest(s: GameState, u: Unit) {
  if (!u.committed) return;
  u.committed = false;
  CobasReactive.cobasReactiveRemovedFromQuest(s, u);
}

/** Responses to actual commitments, including commitments caused by card effects. */
export function charactersCommitted(
  s: GameState,
  committed: Unit[],
  exhaustedIds: string[] = [],
) {
  const actual = committed.filter(
    (u) => u.committed && allCharacters(s).some((c) => c.id === u.id),
  );
  shadowFlameCharactersCommitted(s, actual);
  batch4Scenario(s).charactersCommitted?.(s, actual);
  sagaCampaignCommitted(s, actual);
  angmarLootCommitted(s, actual);
  HaradResponses.haradCharactersCommitted(
    s,
    actual.map((u) => u.id),
  );
  Mordor.mordorCharactersCommitted(
    s,
    actual.map((u) => u.id),
  );
  MumakPlayers.mumakilCharactersCommitted(
    s,
    actual.map((u) => u.id),
  );
  BatchPlayers.batch4PlayerCharactersCommitted(
    s,
    actual.map((u) => u.id),
  );
  EredFinalPlayers.eredFinalPlayerCharactersCommitted(s, actual);
  ShadowEastPlayers.shadowEastPlayerCharactersCommitted(s, actual);
  wainridersPlayerCommitted(s, actual);
  ashPlayerCommitted(s, actual);
  WildsPlayers.wildsPlayerCharactersCommitted(s, actual);
  Storm.stormcallerCharactersCommitted(s, actual);
  TemplePlayers.templePlayerCharactersCommitted(s, actual);
  foundationsCharactersCommitted(s, actual);
  dwarfCharactersCommitted(s, actual);
  elfCharactersCommitted(s, actual);
  rohanCharactersCommitted(s, actual);
  MountainFirePlayers.mountainFirePlayerCharactersCommitted(s, actual);
  foundationsPlayerCharactersCommitted(s, actual, exhaustedIds);
  Angmar.angmarCharactersCommitted(
    s,
    actual.map((u) => u.id),
  );
  // Preserve the Core response order so Théodred can fund Aragorn's ready cost.
  for (const u of [
    ...actual.filter((u) => u.code === "01002"),
    ...actual.filter((u) => u.code !== "01002"),
  ]) {
    if (u.blanked) continue;
    const player = ownerOf(s, u);
    if (u.code === "01002" && !isSacked(u))
      enqueue(s, fx("theodred", { player }));
    if (hasText(u, "01001") && !isSacked(u))
      enqueue(s, fx("aragorn", { target: u.id, player }));
    if (u.code === "01044" && allActiveLocations(s).length)
      enqueue(
        s,
        coreCommitResponse(
          s,
          u,
          [
            fx("activeLocationEffect", {
              text: "locationProgress",
              value: 1,
              player,
            }),
          ],
          player,
        ),
      );
    if (u.code === "01045") {
      const effects = s.staging
        .filter((x) => card(x.code).type_code === "location")
        .map((x) => fx("locationProgress", { target: x.id, value: 1, player }));
      if (!effects.length) continue;
      enqueue(s, coreCommitResponse(s, u, effects, player));
    }
  }
  morgulPlayerCharactersCommitted(s, actual);
}

const coreGateActive = (s: GameState) =>
  allActiveLocations(s).some((u) => u.code === DIKE.gate && !u.blanked);
function coreCommitResponse(
  s: GameState,
  u: Unit,
  effects: Effect[],
  player: number,
): Effect {
  return coreGateActive(s)
    ? fx("coreResponseOffer", { source: u.id, code: u.code, effects, player })
    : mandatoryPlayerResponse(s, u.id, u.code, effects, player);
}

/** Preserve automatic Core responses while allowing a player to decline Gate's cost. */
export function coreBoardResponse(s: GameState, e: Effect): boolean {
  if (e.kind === "coreResponseAutomatic") {
    prepend(s, ...(e.effects ?? []));
    return true;
  }
  if (e.kind === "coreResponseOffer") {
    choosePlayerResponse(
      s,
      e.source!,
      e.code!,
      `${card(e.code!).name} · Response`,
      [
        {
          id: "use",
          label: `Use ${card(e.code!).name}'s response`,
          effects: e.effects ?? [],
        },
        skip,
      ],
    );
    return true;
  }
  if (e.kind === "coreGloinResources") {
    const hero = get(s, e.target);
    if (hero?.code === "01003" && !hero.blanked && canGainResources(s, hero)) {
      stewardFearHeroAbilityTriggered(s, hero);
      hero.resources += e.value ?? 0;
      gondorResourcesGained(s, hero, e.value ?? 0, true);
    }
    return true;
  }
  return false;
}

export function readyCharacter(s: GameState, u: Unit, cardEffect = true) {
  const abilitySource = activePlayerAbilityCode(s);
  if (
    cardEffect &&
    (Desert.desertCrossingCannotPlayerReady(s) ||
      batch4Scenario(s).cannotPlayerReady?.(s) ||
      batch4Scenario(s).cannotPlayerReadyCharacter?.(s, u)) &&
    (!abilitySource || isPlayerCardSource(abilitySource))
  )
    return;
  if (cardEffect && Drowned.drownedCannotReady(s)) return;
  syncAttachmentText(s, u);
  if (cannotReady(u, s)) return;
  if (u.exhausted && batch4Scenario(s).readyIntercepted?.(s, u, cardEffect))
    return;
  const wasExhausted = u.exhausted;
  u.exhausted = false;
  if (wasExhausted) Fangorn.fangornCharacterReadied(s, u);
  if (wasExhausted) marshPlayerCharacterReadied(s, u);
  if (wasExhausted) stewardFearCharacterReadied(s, u);
  if (wasExhausted) Angmar.angmarCharacterReadied(s, u);
  if (wasExhausted) batch4Scenario(s).characterReadied?.(s, u);
  if (wasExhausted) landSorrowPlayerCharacterReadied(s, u);
  if (wasExhausted && cardEffect)
    DreamCards.dreamchaserPlayerCardHealedOrReadied(s, u);
}
/** Move actual top cards atomically; deck-discard responses run after the causing effect. */
export function discardPlayerDeck(
  s: GameState,
  count: number,
  player = activeSeat(s),
  offerResponses = true,
  notifyDike = true,
): string[] {
  const discarded: string[] = [];
  forOwner(s, player, () => {
    for (let i = 0; i < Math.max(0, count) && s.deck.length; i++) {
      const u = takePlayerDeck(s);
      forOwner(s, u.owner ?? player, () => {
        s.discard.push(u.code);
        foundationsPlayerCardDiscarded(s, u);
        Dread.dreadPlayerCardDiscarded(s, u);
        DreamCards.dreamchaserPlayerCardDiscarded(s, u);
      });
      discarded.push(u.code);
    }
  });
  if (notifyDike) Dike.dikeDeckDiscarded(s, discarded, player);
  if (offerResponses) dwarfDeckDiscarded(s, discarded, player);
  return discarded;
}
/** Preserve an event's physical phase identity across discard and recovery. */
export function discardHandCard(
  s: GameState,
  id: string,
  options: { encounterEffect?: boolean } = {},
): Unit {
  const controller = activeSeat(s);
  const index = s.hand.findIndex((u) => u.id === id);
  requireRule(index >= 0, "That physical card must remain in your hand.");
  if (!canLeaveHand(s.hand[index])) return s.hand[index];
  const discardSource = activePlayerAbilityCode(s);
  requireRule(
    !batch4Scenario(s).cannotDiscardHand?.(
      s,
      s.hand[index],
      !options.encounterEffect &&
        !!discardSource &&
        isPlayerCardSource(discardSource),
    ),
    "This card cannot be discarded by a player card effect.",
  );
  const u = s.hand.splice(index, 1)[0];
  ringMakerCharacterLeft(s, u.id);
  if (batch4Scenario(s).handDiscardDestination?.(s, u)) return u;
  forOwner(s, u.owner ?? activeSeat(s), () => {
    s.discard.push(u.code);
    foundationsPlayerCardDiscarded(s, u);
    Dread.dreadPlayerCardDiscarded(s, u);
    Angmar.angmarHandDiscarded(s, u, controller, s.discard.length - 1);
    DreamCards.dreamchaserPlayerCardDiscarded(s, u);
  });
  return u;
}
export function takePlayerDiscard(
  s: GameState,
  index: number,
  options: { playerCardCost?: boolean; encounterEffect?: boolean } = {},
): Unit {
  requireRule(
    options.playerCardCost ||
      options.encounterEffect ||
      !dikeCannotLeaveDiscard(s),
    DIKE_DISCARD_REASON,
  );
  requireRule(
    index >= 0 && index < s.discard.length,
    "Choose an actual card in your discard pile.",
  );
  requireRule(
    !batch4Scenario(s).discardCardKept?.(s, s.discard[index]),
    "This card cannot leave the discard pile.",
  );
  Angmar.angmarDiscardTaken(s, index);
  const dreadIdentity = Dread.dreadPlayerDiscardTaken(s, index);
  const identity = foundationsPlayerDiscardTaken(s, index) ?? dreadIdentity,
    u = make(s, s.discard.splice(index, 1)[0]);
  if (identity) u.id = identity;
  return u;
}

export function advanceDefense(s: GameState) {
  if (s.phase !== "defense" || s.combat || s.weatherHills?.advancing) return;
  if (
    s.queue.some(
      (e) =>
        [
          "khazadRepeatAttack",
          "chetAttackEffects",
          "chetAttackFinished",
          "dikeAttackEffects",
          "dikeAttackFinished",
          "dikeStageReady",
          "carnAttackEffects",
          "carnAttackFinished",
          "carnStageReady",
          "carnFlip",
          "carnBossForced",
          "carnDealAll",
          "carnWolf",
          "wastesAttackEffects",
          "wastesAttackFinished",
          "combatStartEffects",
          "prepareCombat",
          "bloodTurnAll",
          "bloodTurn",
          "bloodFaceup",
          "immediateAttack",
        ].includes(e.kind) ||
        (e.kind === "startCombat" && e.flag),
    )
  )
    return;
  const next = globalPlayerOrder(s).find((i) =>
    engagedEnemies(seatView(s, i), i).some(
      (u) =>
        normalAttackPending(seatView(s, i), u, i) &&
        !enemyAttackPrevented(seatView(s, i), u, i),
    ),
  );
  if (next !== undefined) {
    if (s.table) {
      s.table.turn = next;
      if (!s.choice) selectSeat(s, next);
    }
  } else {
    if (Realm.realmEmptyCombatWindow(s)) return;
    startPhase(s, "attack");
    [
      ...globalEngaged(s),
      ...s.staging.filter((u) =>
        playerOrder(s).some((p) => consideredEngaged(s, u, p)),
      ),
    ].forEach((u) => {
      u.attacked = false;
    });
    const later = globalPlayerOrder(s).filter(
      (i) => !rohanOathPlayers(seatView(s, i)).includes(i),
    );
    if (!later.length) enqueue(s, fx("phaseEnd"), fx("endCombat"));
    else if (s.table) {
      s.table.turn = later[0];
      selectSeat(s, later[0]);
    }
  }
}

const IN_FLIGHT_ENCOUNTER = new Set([
  "resolveReveal",
  "placeEncounter",
  "revealCard",
]);

function inFlightEncounterCards(
  effects: Effect[] | undefined,
): { kind: string; code: string }[] {
  if (!effects) return [];
  const found: { kind: string; code: string }[] = [];
  for (const effect of effects) {
    if (
      effect.code &&
      IN_FLIGHT_ENCOUNTER.has(effect.kind) &&
      card(effect.code).sphere_code === "encounter"
    )
      found.push({ kind: effect.kind, code: effect.code });
    found.push(
      ...inFlightEncounterCards(effect.effects),
      ...inFlightEncounterCards(effect.costEffects),
    );
  }
  return found;
}

/** A drawn encounter card can exist only as a queued reveal. Ending the game
 * used to drop that continuation, so the copy never reached a zone. */
export function depositInFlightEncounterCards(s: GameState) {
  // Ghost of Framsburg leaves a non-treachery in the discover pile while its
  // revealCard continuation names that same copy.
  const stillHeld = new Map<string, number>();
  for (const unit of s.ghostFramsburg?.discoverCards ?? [])
    stillHeld.set(unit.code, (stillHeld.get(unit.code) ?? 0) + 1);
  const pending = [
    ...inFlightEncounterCards(s.queue),
    ...inFlightEncounterCards(
      s.choice?.options.find((option) => option.id === "resolve")?.effects,
    ),
  ]
    .filter((pending) => {
      if (pending.kind !== "revealCard") return true;
      const remaining = stillHeld.get(pending.code) ?? 0;
      if (!remaining) return true;
      stillHeld.set(pending.code, remaining - 1);
      return false;
    })
    .map((pending) => pending.code);
  if (pending.length) s.encounterDiscard.push(...pending);
}

export function check(s: GameState) {
  if (s.status !== "playing") {
    // A finished game keeps the text of its final board, as its restored save does.
    eachArea(s, () => syncAttachmentText(s));
    return;
  }
  const firstBefore = s.table?.first;
  Cobas.cobasCheck(s);
  City.cityCheck(s);
  Sands.beneathSandsCheck(s);
  batch4Scenario(s).check?.(s);
  Umbar.umbarCheck(s);
  Desert.desertCrossingCheck(s);
  Mordor.mordorCheck(s);
  const capturedDoomed = Mordor.mordorCapturedDoomed(s);
  if (capturedDoomed) {
    destroy(s, capturedDoomed);
    return;
  }
  Fate.fateCheck(s);
  Raid.raidCheck(s);
  DreamCards.dreamchaserCheck(s);
  // An Ered Mithrin treasure whose guard left play is claimed.
  eredCampaignGuardCheck(s);
  Depths.depthsCheck(s);
  Temple.templeCheck(s);
  Drowned.drownedCheck(s);
  DrownedCompanions.drownedCompanionCheck(s);
  TempleEncounters.templeEncounterCheck(s);
  // A game that ends here keeps the text of the final board, as its restored
  // save does (a location that blanked allies may just have left play).
  eachArea(s, () => syncAttachmentText(s));
  if (s.status !== "playing") return;
  EredSupport.eredMithrinPlayerRefresh(s);
  FlameWestPlayers.flameWestPlayerRefresh(s);
  ShadowEastPlayers.shadowEastPlayerCheck(s);
  BlackRidersPlayers.blackRidersPlayerCheck(s);
  if (s.status !== "playing") return;
  finalRingFollowFirst(s);
  Angmar.angmarSyncSwordThain(s);
  globalEachSeat(s, () => {
    for (const denethor of amonPlayerDiscardAtZero(s))
      if (get(s, denethor.id)) discardCharacter(s, denethor);
  });
  if (s.status !== "playing") return;
  const activeQuests = new Set(
    globalPlayerOrder(s).flatMap((player) =>
      allQuestUnits(seatView(s, player)).map((quest) => quest.code),
    ),
  );
  for (const [code, attachments] of Object.entries(s.questAttachments ?? {})) {
    if (activeQuests.has(code)) continue;
    const host = {
      ...mainQuestUnit(s)!,
      id: `quest:${code}`,
      code,
      attachments,
    };
    for (const a of [...attachments]) discardAttachment(s, host, a);
    delete s.questAttachments![code];
  }
  // Favor replaces actual dial elimination before a protected companion or
  // prisoner can lose the game because its controlling fellowship is eliminated.
  // A Perilous Voyage flips (Forced) before Favor of the Valar responds.
  globalEachSeat(s, () => voyageEliminationCheck(s));
  globalEachSeat(s, () => Angmar.angmarFavor(s, threatElimination(s)));
  rhosgobelCheck(s);
  returnMirkwoodCheck(s);
  deadMarshesCheck(s);
  redhornCheck(s);
  roadRivendellCheck(s);
  if (s.status !== "playing") return;
  Trials.trialsDiscardedKeys(s);
  if (s.prisoner) {
    const p = seatView(s, s.prisoner.owner ?? 0);
    if (
      p.threat >= threatElimination(p) ||
      (!p.heroes.length &&
        p.startingHeroes.some(
          (h) => h !== s.prisoner!.code && !nightmareHeld(s, h),
        ))
    ) {
      s.status = "lost";
      s.reason =
        "The prisoner's fellowship has been eliminated. The prisoner cannot be rescued.";
      depositInFlightEncounterCards(s);
      s.choice = null;
      s.queue = [];
      log(s, s.reason, "danger");
      return;
    }
  }
  globalEachSeat(s, () => {
    s.committedIds = s.committedIds.filter((id) =>
      characters(s).some(
        (u) =>
          u.id === id &&
          (!u.exhausted || GreyPlayers.greyHavensCanQuestExhausted(u)),
      ),
    );
  });
  if (
    ["quest", "staging"].includes(s.phase) &&
    !s.encounterDeck.length &&
    s.encounterDiscard.length
  ) {
    s.encounterDeck = shuffle(s, s.encounterDiscard.splice(0));
    log(s, "The empty encounter deck is refilled during the quest phase.");
  }
  let doomed: { unit: Unit; player: number } | undefined;
  eachArea(s, () => {
    if (doomed) return;
    // No unit moves during this search. Resolve passives on the whole area
    // once, including any attachment lost earlier in this same check.
    syncAttachmentText(s);
    const unit = [
      ...allCharacters(s),
      ...allEngaged(s),
      ...s.staging.filter((u) => ["enemy", "ship-enemy"].includes(unitType(u))),
    ].find(
      (u) =>
        !shadowFlameIndestructible(u) &&
        !Dike.dikeIndestructible(s, u) &&
        !Dread.dreadIndestructible(s, u) &&
        !Rhudaur.rhudaurIndestructible(s, u) &&
        !Carn.carnIndestructible(s, u) &&
        !Depths.depthsIndestructible(s, u) &&
        !City.cityIndestructible(s, u) &&
        !DreamCards.dreamchaserIndestructible(s, u) &&
        !Mumakil.mumakilIndestructible(s, u) &&
        !DunlandQuest.dunlandCannotLeave(u) &&
        !Trials.trialsCannotLeave(s, u) &&
        !batch4Scenario(s).cannotLeave?.(s, u) &&
        !batch4Scenario(s).indestructible?.(s, u) &&
        u.damage >= syncedHealth(s, u),
    );
    if (unit) doomed = { unit, player: activeSeat(s) };
  });
  if (doomed) {
    const target = doomed;
    forOwner(s, target.player, () => destroy(s, target.unit));
    return;
  }
  if (s.table) {
    globalEachSeat(s, (i) => {
      if (
        !Dike.dikePlayerDeckEmpty(s, i) &&
        !batch4Scenario(s).playerEliminationReason?.(s, i) &&
        s.threat < threatElimination(s) &&
        !s.used.includes("game:ship-controller-eliminated") &&
        !s.used.includes(CobasEconomy.COBAS_JUSTICE_ELIMINATED) &&
        !s.used.includes("game:mordor-objective-lost") &&
        !s.used.includes("game:race-harad-mumak-lost") &&
        (s.heroes.length ||
          s.prisoner?.owner === i ||
          ShadowEastSupport.shadowEastPlayerMissingHeroAllowed(s, i) ||
          batch4Scenario(s).missingHeroAllowed?.(s, i) ||
          foundationsHeroMissingAllowed(s, i) ||
          Gram.gramHeroMissingAllowed(s, i) ||
          otdPlayerHeroLent(s, i))
      )
        return;
      if (s.table!.seats[i].eliminated) return;
      batch4Scenario(s).playerEliminating?.(s, i);
      Burglar.burglarContractPlayerEliminating(s, i);
      sagaCampaignPlayerEliminating(s, i);
      for (const host of [
        ...s.staging,
        ...(s.stormcaller?.area ?? []),
        ...(s.raceHarad?.area ?? []),
        ...(s.temple?.outOfStaging ?? []),
        ...allEngaged(s),
        ...allActiveLocations(s),
        ...(s.wrathRuin?.controlled ?? []),
        ...(mainQuestUnit(s) ? [mainQuestUnit(s)!] : []),
      ]) {
        for (const a of [...host.attachments]) {
          if (
            card(a.code).sphere_code !== "encounter" &&
            attachmentController(s, host, a) === i
          )
            discardAttachment(s, host, a, true);
        }
        if (host.id.startsWith("quest:"))
          (s.questAttachments ??= {})[host.code] = host.attachments;
      }
      const traps = s.staging.filter(
        (u) => card(u.code).sphere_code !== "encounter" && ownerOf(s, u) === i,
      );
      for (const trap of traps) {
        s.staging = s.staging.filter((u) => u.id !== trap.id);
        seatView(s, trap.owner!).discard.push(trap.code);
      }
      Osgiliath.assaultOsgiliathPlayerEliminated(s, i);
      BloodQuest.bloodGondorEliminated(s, i);
      Catch.catchPlayerEliminated(s, i);
      Chetwood.chetwoodPlayerEliminated(s, i);
      Gram.gramPlayerEliminated(s, i);
      s.table!.seats[i].eliminated = true;
      log(
        s,
        `${seatName(s, i)} is eliminated. The remaining heroes continue.`,
        "danger",
      );
      const leavingCharacters = [...s.heroes, ...s.allies];
      for (const u of leavingCharacters) {
        for (const a of [...u.attachments]) discardAttachment(s, u, a, true);
        if (
          TempleEncounters.templeCompanionRemoved(s, u) ||
          DrownedCompanions.drownedCompanionRemoved(s, u)
        ) {
          seatView(s, u.owner ?? i).removed.push(u.code);
          continue;
        }
        (hasEncounterKeyword(card(u.code)) || sagaCampaignRemovedOnLeave(u.code)
          ? seatView(s, u.owner ?? i).removed
          : ["objective-ally", "ship-objective"].includes(unitType(u))
            ? s.encounterDiscard
            : seatView(s, u.owner ?? i).discard
        ).push(u.code);
        if (card(u.code).type_code === "hero")
          s.fallenThreat += card(u.code).threat ?? 0;
      }
      if (
        s.allies.some((u) => u.code === "rc135") &&
        s.campaign &&
        s.scenarioId !== "dol-guldur"
      ) {
        s.status = "lost";
        s.reason = "Mendor has left play. The campaign quest is lost.";
      }
      for (const u of s.hand) {
        seatView(s, u.owner ?? i).discard.push(u.code);
        ringMakerCharacterLeft(s, u.id);
      }
      while (s.deck.length) {
        const u = takePlayerDeck(s);
        seatView(s, u.owner ?? i).discard.push(u.code);
      }
      s.heroes = [];
      s.allies = [];
      s.hand = [];
      s.deck = [];
      s.used = s.used.filter(
        (key) =>
          !key.startsWith("phase:heavy-") &&
          !key.startsWith("game:foundations-hero-deck:"),
      );
      s.committedIds = [];
      // A Sailing test in progress loses the characters that left with the
      // player (the Dream-chaser committed by its eliminated controller).
      if (s.sailing?.test) {
        const gone = new Set(leavingCharacters.map((u) => u.id));
        s.sailing.test.committedIds = s.sailing.test.committedIds.filter(
          (id) => !gone.has(id),
        );
      }
      for (const u of s.engaged) {
        s.encounterDiscard.push(...u.shadows);
        u.shadows = [];
        delete u.faceupShadows;
        u.revealedShadowCount = 0;
        delete u.shadowCancelsDamage;
        delete u.shadowCancelsCombatDamage;
        u.attacked = false;
        s.staging.push(u);
        enemyAddedToStaging(s, u);
      }
      s.engaged = [];
      for (const u of leavingCharacters) {
        ringMakerCharacterLeft(s, u.id);
        druadanPlayerLeavesPlay(s, u);
        Isengard.isengardCharacterLeft(s, u);
        Amon.amonDinCharacterLeftPlay(s, u);
        BloodQuest.bloodGondorCharacterLeft(s, u);
        Osgiliath.assaultOsgiliathCharacterLeft(s);
      }
      ShadowEastPlayers.shadowEastPlayerEliminated(s, i);
      huntersPlayerEliminated(s, i);
      voyagePlayerEliminated(s, i);
      wainridersPlayerEliminated(s, i);
      ashPlayerEliminated(s, i);
      landSorrowPlayerEliminated(s, i);
      bondPlayerEliminated(s, i);
      batch4Scenario(s).playerEliminated?.(s, i);
      if (s.choice && activeSeat(s) === i) s.choice = null;
    });
    const alive = globalLivingSeats(s);
    // The game goes on: an eliminated first player's Gwaihir has left play.
    if (alive.length && s.sagaCards) delete s.sagaCards.gwaihirAtLoss;
    if (!alive.length) {
      s.status = "lost";
      // Epic multiplayer mode: every team loses.
      s.reason =
        s.epicTeam !== undefined
          ? epicEliminationReason(s)
          : "Every hero’s fellowship has fallen to the shadow.";
    } else {
      if (!alive.includes(s.table.first))
        s.table.first = globalPlayerOrder(s)[0];
      // The first player's Sailing test passes with the first player token;
      // its commitment choice reopens for the new first player.
      const test = s.sailing?.test;
      if (test && !alive.includes(test.player)) {
        test.player = s.table.first;
        if (
          test.phase === "committing" &&
          !s.choice &&
          !s.queue.some((e) => e.kind === "sailingChoose")
        )
          s.queue.push(fx("sailingChoose"));
      }
      if (!alive.includes(s.table.turn))
        s.table.turn =
          globalPlayerOrder(s).find((i) => !s.table!.passed.includes(i)) ??
          alive[0];
      if (s.table.seats[s.table.active].eliminated) selectSeat(s, s.table.turn);
    }
  } else if (
    batch4Scenario(s).playerEliminationReason?.(s, 0) ||
    Dike.dikePlayerDeckEmpty(s, 0) ||
    s.threat >= threatElimination(s) ||
    s.used.includes("game:ship-controller-eliminated") ||
    s.used.includes(CobasEconomy.COBAS_JUSTICE_ELIMINATED) ||
    s.used.includes("game:mordor-objective-lost") ||
    s.used.includes("game:race-harad-mumak-lost") ||
    (!s.heroes.length &&
      !s.prisoner &&
      !ShadowEastSupport.shadowEastPlayerMissingHeroAllowed(s, 0) &&
      !batch4Scenario(s).missingHeroAllowed?.(s, 0) &&
      !foundationsHeroMissingAllowed(s, 0) &&
      !Gram.gramHeroMissingAllowed(s, 0))
  ) {
    s.status = "lost";
    s.reason =
      batch4Scenario(s).playerEliminationReason?.(s, 0) ??
      (Dike.dikePlayerDeckEmpty(s, 0)
        ? "Your deck is empty. The dead overwhelm your fellowship."
        : s.used.includes("game:race-harad-mumak-lost")
          ? "Your Tamed Mûmak left play. Your fellowship is eliminated."
          : s.used.includes("game:mordor-objective-lost")
            ? "A Harad objective-hero left play. Your fellowship is eliminated."
            : s.used.includes(CobasEconomy.COBAS_JUSTICE_ELIMINATED)
              ? "Justice Shall Be Done eliminates your fellowship at the end of the round."
              : s.used.includes("game:ship-controller-eliminated")
                ? "Your Ship objective was destroyed. Your fellowship is eliminated."
                : s.threat >= threatElimination(s)
                  ? `Your threat reached ${threatElimination(s)}. The shadow has found you.`
                  : "The last hero has fallen.");
  }
  if (s.status === "lost") {
    const pending = s.pendingPlayerPlays ?? [];
    delete s.pendingPlayerPlays;
    for (const play of pending)
      forOwner(s, play.unit.owner ?? play.player, () => {
        s.discard.push(play.unit.code);
        foundationsPlayerCardDiscarded(s, play.unit);
        Dread.dreadPlayerCardDiscarded(s, play.unit);
      });
    depositInFlightEncounterCards(s);
    s.choice = null;
    s.queue = [];
    delete s.escapeTest;
    delete s.hideTest;
    if (s.sailing) delete s.sailing.test;
    s.reason = batch4Scenario(s).lossReason?.(s, s.reason) ?? s.reason;
    log(s, s.reason, "danger");
    syncAttachmentText(s);
  } else {
    Fate.fateCheck(s);
    Depths.depthsCheck(s);
    Temple.templeCheck(s);
    Drowned.drownedCheck(s);
    DrownedCompanions.drownedCompanionCheck(s);
    TempleEncounters.templeEncounterCheck(s);
    deadMarshesCheck(s);
    // Elimination can remove the final Clue as well as ordinary damage/discard.
    if (
      s.scenarioId === "hunt-for-gollum" &&
      s.stage === 3 &&
      !allHeroes(s).some(hasClue)
    ) {
      s.stage = 2;
      s.progress = 0;
      log(
        s,
        "No hero holds a Clue. The trail is lost and the quest returns to stage 2.",
        "danger",
      );
    }
    if (s.earlyAttackPlayers) {
      s.earlyAttackPlayers = s.earlyAttackPlayers.filter((i) =>
        globalLivingSeats(s).includes(i),
      );
      if (!s.earlyAttackPlayers.length) {
        delete s.earlyAttackPlayers;
        startPhase(s, "defense");
      } else if (s.table && !s.earlyAttackPlayers.includes(s.table.turn)) {
        s.table.turn = s.earlyAttackPlayers[0];
        selectSeat(s, s.table.turn);
      }
    }
    followFirstPlayer(s);
    Depths.depthsFirstPlayerChanged(s);
    TempleEncounters.templeFirstPlayerChanged(s);
    DrownedCompanions.drownedFirstPlayerChanged(s);
    if (s.table && s.table.first !== firstBefore)
      batch4Scenario(s).firstPlayerChanged?.(s, false);
    redhornFollowFirstPlayer(s);
    roadRivendellFollowFirstPlayer(s);
    longDarkCheck(s);
    foundationsCheck(s);
    heirsCheck(s);
    stewardFearCheck(s);
    Amon.amonDinCheck(s);
    BloodQuest.bloodGondorCheck(s);
    MorgulQuest.morgulValeCheck(s);
    Fords.fordsCheck(s);
    Catch.catchCheck(s);
    Fangorn.fangornCheck(s);
    DunlandQuest.dunlandCheck(s);
    Trials.trialsCheck(s);
    Tharbad.tharbadCheck(s);
    Celebrimbor.celebrimborCheck(s);
    Antlered.antleredCheck(s);
    Chetwood.chetwoodCheck(s);
    Weather.weatherCheck(s);
    Wastes.wastesCheck(s);
    Etten.ettenCheck(s);
    Rhudaur.rhudaurCheck(s);
    Carn.carnCheck(s);
    checkSideQuestDefeats(s);
    const overloaded = globalCharacters(s).find(
      (u) => restrictedSlots(u) > restrictedLimit(u, s),
    );
    if (overloaded) {
      if (!s.choice) restrictAttachments(s, overloaded);
      syncSeat(s);
      return;
    }
    advanceDefense(s);
    advanceQuest(s);
  }
  syncSeat(s);
}

/** The players win; a scenario passes its own victory text as the reason. */
export function win(s: GameState, reason?: string) {
  if (s.status !== "playing") return;
  s.status = "won";
  s.reason =
    reason ??
    (s.scenarioId === "deadmens-dike"
      ? "Thaurdir is overcome. Your fellowship and Iârion escape the haunted ruins of Fornost."
      : s.scenarioId === "the-weather-hills"
        ? "The Orc counter-attack is broken. Your fellowship survives the storm and clears Amon Forn."
        : s.scenarioId === "intruders-in-chetwood"
          ? "The Orc War Parties are defeated. Iârion and the Rangers keep Bree-land safe."
          : s.scenarioId === "the-antlered-crown"
            ? "The Raven Chief is defeated. Chief Turch unites the clans beneath the Antlered Crown."
            : s.scenarioId === "celebrimbors-secret"
              ? "Bellach is defeated. Your fellowship recovers Celebrimbor’s Mould and escapes the ruins of Ost-in-Edhil."
              : s.scenarioId === "the-nin-in-eilph"
                ? "The Ancient Marsh-dweller falls. Your fellowship and Nalir escape the shifting swamp."
                : s.scenarioId === "trouble-in-tharbad"
                  ? "Your heroes and Nalir cross the ruined bridge and escape Tharbad with the map."
                  : s.scenarioId === "the-three-trials"
                    ? "The three trials are complete. Your fellowship retrieves the Antlered Crown from the Hallowed Circle."
                    : s.scenarioId === "the-dunland-trap"
                      ? "Your heroes survive Chief Turch's final assault. The Dunland trap is broken."
                      : s.scenarioId === "the-druadan-forest"
                        ? "Drû-buri-Drû accepts your fellowship's peaceful intentions. The Woses let you pass through their forest."
                        : s.scenarioId === "encounter-at-amon-din"
                          ? "Ghulat is defeated. Your fellowship has rescued more villagers than the raiders killed."
                          : s.scenarioId === "assault-on-osgiliath"
                            ? "Your fellowships hold every Osgiliath location in play. The ruined city is reclaimed."
                            : s.scenarioId === "mirkwood"
                              ? "Your fellowship has passed safely through Mirkwood."
                              : s.scenarioId === "anduin"
                                ? "The ambush is broken. Your fellowship reaches the shores of Lórien."
                                : s.scenarioId === "hunt-for-gollum"
                                  ? "You have found a true sign of Gollum’s passing. The trail leads on."
                                  : s.scenarioId === "conflict-at-the-carrock"
                                    ? "The Trolls are defeated and the Carrock is free."
                                    : s.scenarioId === "hills-of-emyn-muil"
                                      ? "Your fellowship has explored Emyn Muil and collected at least 20 victory points."
                                      : s.scenarioId === "journey-to-rhosgobel"
                                        ? "Wilyador's wounds are healed. The Eagle survives your return to Rhosgobel."
                                        : s.scenarioId === "dead-marshes"
                                          ? "Your fellowship captures Gollum in the Dead Marshes."
                                          : s.scenarioId ===
                                              "return-to-mirkwood"
                                            ? "Gollum arrives safely at Thranduil’s halls and the ambush is defeated."
                                            : s.scenarioId ===
                                                "road-to-rivendell"
                                              ? "Arwen arrives safely in Rivendell with your fellowship."
                                              : s.scenarioId === "redhorn-gate"
                                                ? "Your fellowship escorts Arwen across Caradhras and through the snowbound pass."
                                                : s.scenarioId ===
                                                    "into-the-pit"
                                                  ? "Your fellowship survives the depths beneath the East-gate of Moria."
                                                  : s.scenarioId ===
                                                      "the-seventh-level"
                                                    ? "Your fellowship reaches the Seventh Level and uncovers the fate of Balin."
                                                    : s.scenarioId ===
                                                        "flight-from-moria"
                                                      ? "Your fellowship finds an exit and escapes the darkness of Moria."
                                                      : s.scenarioId ===
                                                          "dol-guldur"
                                                        ? "The prisoner is free, the Nazgûl defeated, and your fellowship has escaped Dol Guldur."
                                                        : "The players win the game.");
  if (s.ulfast && reason === undefined)
    s.reason = "Your fellowship defeats the City Guard and escapes Ulfast.";
  s.choice = null;
  s.queue = [];
  delete s.escapeTest;
  delete s.hideTest;
  if (s.sailing) delete s.sailing.test;
  if (s.campaign) resolveCampaign(s);
  log(s, `Victory! ${s.reason}`, "chapter");
}

/** Record a physical card moved into the shared victory display. */
export function addVictoryCard(s: GameState, code: string) {
  s.victoryCards ??= [];
  s.victoryCards.push(code);
  s.victory +=
    batch4Scenario(s).victoryValue?.(s, code) ?? card(code).victory ?? 0;
  if (s.khazad) s.khazad.victoryCards.push(code);
  EredSupport.eredMithrinPlayerRefresh(s);
}

export function damage(
  s: GameState,
  id: string,
  value: number,
  context: import("./damage-context").DamageContext = {},
): boolean {
  syncAttachmentText(s);
  const u = get(s, id);
  if (
    !u ||
    Trials.trialsCannotDamage(s, u) ||
    Antlered.antleredCannotDamage(s, u) ||
    Chetwood.chetwoodCannotDamage(s, u) ||
    Wastes.wastesCannotDamage(s, u) ||
    Carn.carnCannotDamage(s, u) ||
    Voyage.voyageCannotDamage(s, u) ||
    GreyPlayers.greyHavensCannotDamage(s, u) ||
    Umbar.umbarDamageBlocked(s, u)
  )
    return false;
  // Bilbo's Magic Ring cancels all damage from the current attack.
  if (
    context.combatDamage &&
    s.combat?.ringCancel &&
    context.enemyId === s.combat.enemyId
  )
    return false;
  if (
    !context.cost &&
    !context.combatDamage &&
    activePlayerAbilityCode(s) &&
    playerEffectImmune(s, u)
  )
    return false;
  if (
    !context.combatDamage &&
    ShadowEastSupport.shadowEastPlayerImmune(s, u, activePlayerAbilityCode(s))
  )
    return false;
  const raidLocation = Raid.raidDamageLocation(s, u, value);
  if (raidLocation !== undefined) return raidLocation;
  if (!context.cost && MorgulQuest.morgulRedirectDamage(s, u, value, context))
    return false;
  value = MorgulQuest.morgulDamageAmount(s, u, heirsDamageAmount(s, u, value));
  value = Raid.raidDamageAmount(s, u, value);
  value = Storm.stormcallerDamageAmount(s, u, value);
  value = Depths.depthsDamageAmount(s, u, value);
  value = DrownedCompanions.drownedSahirDamageAmount(s, u, value);
  value = City.cityDamageAmount(s, u, value);
  value = Mordor.mordorDamageAmount(s, u, value, context);
  value = Mumakil.mumakilDamageAmount(s, u, value);
  value = Race.raceHaradDamageAmount(s, u, value);
  value = Sands.beneathSandsDamageAmount(s, u, value);
  value = DreamCards.dreamchaserDamageAmount(s, u, value);
  value = EredCards.eredCampaignDamageAmount(s, u, value, context);
  if (batch4Scenario(s).replaceDamage?.(s, u, value, context)) return false;
  value = batch4Scenario(s).damageAmount?.(s, u, value, context) ?? value;
  if (value <= 0) return false;
  if (Dread.dreadCancelEnemyDamage(s, u, value)) return false;
  if (
    value > 0 &&
    (u.roundCannotTakeDamage ||
      u.shadowCancelsDamage ||
      (context.combatDamage && u.shadowCancelsCombatDamage))
  )
    return false;
  if (khazadDamageCancelled(s, u, value)) return false;
  if (context.combatDamage && context.enemyId) {
    const enemy = get(s, context.enemyId);
    if (enemy && Gram.gramCombatDamage(s, u, enemy, value)) return false;
  }
  if (
    !context.cost &&
    CobasReactive.cobasReactiveDamageAssigned(s, u, value, context)
  )
    return false;
  if (
    !context.cost &&
    !context.bypassAngmar &&
    Angmar.offerAngmarDamage(s, u, value, context)
  )
    return false;
  if (
    !context.cost &&
    EredFinalPlayers.offerEredFinalDamage(s, u, value, context)
  )
    return false;
  if (!context.cost && offerGondorianDiscipline(s, u, value, context))
    return false;
  if (!context.cost && offerCloseCall(s, u, value, context)) return false;
  if (!context.cost && FlameWestPlayers.offerLiveryDamage(s, u, value, context))
    return false;
  if (!context.cost && offerMarshDamageRedirect(s, u, value, context))
    return false;
  if (
    !context.cost &&
    !context.bypassDori &&
    dwarfDamageAssigned(s, u, value, context)
  )
    return false;
  if (
    !context.cost &&
    !context.bypassFrodo &&
    offerFrodoDamage(s, u, value, context)
  )
    return false;
  // The Angmar Awakened campaign's Resolute: cancel up to 2 of this damage.
  if (angmarOfferResolute(s, u, value, context)) return false;
  u.damage += value;
  CityHoldLine.cityHoldLineDamageDealt(s, u, value, context);
  Cobas.cobasDamageDealt(s, u, value, context);
  City.cityDamageDealt(s, u, value, context);
  Desert.desertCrossingDamageDealt(s, u, value, context);
  Sands.beneathSandsDamageDealt(s, u, value, context);
  batch4Scenario(s).damageDealt?.(s, u, value, context);
  Mumakil.mumakilDamageDealt(s, u, value, context);
  HaradResponses.haradPlayerDamageTaken(s, u, value, context);
  RoadDarkensPlayers.roadDarkensPlayerDamageTaken(s, u, value);
  sagaCampaignDamageDealt(s, u, value);
  angmarCampaignDamageDealt(s, u, value, context);
  DreamCards.dreamchaserDamageDealt(s, u, value);
  EredCards.eredCampaignDamageDealt(s, u, value, context);
  if (u.damage >= stats(s, u).health)
    City.cityCharacterDestroyed(s, u, context);
  if (u.damage >= stats(s, u).health)
    Umbar.umbarCharacterDestroyed(s, u, context);
  if (u.damage >= stats(s, u).health)
    Mordor.mordorCharacterDestroyed(s, u, context);
  if (u.damage >= stats(s, u).health)
    Mumakil.mumakilCharacterDestroyed(s, u, context);
  if (u.damage >= stats(s, u).health)
    Race.raceHaradCharacterDestroyed(s, u, context);
  Drowned.drownedDamageDealt(s, value, context);
  Voyage.voyageDamageDealt(s, u, value, context);
  Storm.stormcallerDamageDealt(s, u, value, context);
  if (u.damage >= stats(s, u).health) {
    Fate.fateCharacterDestroyed(s, u, context);
    Raid.raidCharacterDestroyed(s, u, context);
    DreamCards.dreamchaserCharacterDestroyed(s, u, context);
  }
  Etten.ettenDamageDealt(s, u, value, context);
  Rhudaur.rhudaurDamageDealt(s, u, value, context);
  syncAttachmentText(s, u);
  Fangorn.fangornDamageTaken(s, u);
  finalRingDamageTaken(s, u);
  Angmar.angmarDamageTaken(s, u, value);
  Druadan.druadanForestDamageDealt(s, u, value);
  heirsDamageDealt(s, u, value, context);
  longDarkDamageDealt(s, context.enemyId, value);
  if (value > 0 && s.combat && context.enemyId === s.combat.enemyId)
    s.combat.damageDealt = (s.combat.damageDealt ?? 0) + value;
  if (
    u.code === "01003" &&
    !u.blanked &&
    canGainResources(s, u) &&
    u.damage < stats(s, u).health
  ) {
    if (coreGateActive(s))
      prepend(
        s,
        fx("coreResponseOffer", {
          source: u.id,
          code: u.code,
          player: ownerOf(s, u),
          effects: [
            fx("coreGloinResources", {
              target: u.id,
              value,
              player: ownerOf(s, u),
            }),
          ],
        }),
      );
    else {
      // An automatic response outside the printed-ability framework.
      stewardFearHeroAbilityTriggered(s, u);
      sagaCampaignAbilityTriggered(s, u.id, u.code);
      u.resources += value;
      gondorResourcesGained(s, u, value, true);
    }
  }
  log(s, `${name(u)} takes ${value} damage.`, value > 1 ? "danger" : "normal");
  // Signs of Gollum: a damaged bearer returns the clue to the top of the encounter deck.
  if (value > 0 && isHero(u))
    for (const a of [...u.attachments].filter(
      (a) => !a.blanked && a.code === CLUE,
    ))
      discardAttachment(s, u, a, true);
  if (card(u.code).type_code !== "location" && u.damage >= stats(s, u).health) {
    stewardFearCharacterDestroyed(s, u, context);
    Amon.amonDinCharacterDestroyed(s, u, context);
    BloodQuest.bloodGondorCharacterDestroyed(s, u, context);
    MorgulQuest.morgulCharacterDestroyed(s, u, context);
    Fords.fordsCharacterDestroyed(s, u, context);
    Catch.catchCharacterDestroyed(s, u, context);
    Trials.trialsCharacterDestroyed(s, u, context);
    Nin.ninCharacterDestroyed(s, u, context);
    Celebrimbor.celebrimborCharacterDestroyed(s, u, context);
    Antlered.antleredCharacterDestroyed(s, u, context);
    Chetwood.chetwoodCharacterDestroyed(s, u, context);
    Weather.weatherCharacterDestroyed(s, u, context);
    Dike.dikeCharacterDestroyed(s, u, context);
    Wastes.wastesCharacterDestroyed(s, u, context);
    Dread.dreadCharacterDestroyed(s, u, context);
    Rhudaur.rhudaurCharacterDestroyed(s, u, context);
    Carn.carnCharacterDestroyed(s, u, context);
    TempleEncounters.templeCharacterDestroyed(s, u, context);
    DrownedCompanions.drownedCharacterDestroyed(s, u, context);
    Osgiliath.assaultOsgiliathCharacterDestroyed(s, u, context);
    destroy(s, u, true, "discard", false, context);
  }
  check(s);
  return true;
}

export function discardAttachment(
  s: GameState,
  u: Unit,
  a: Attachment,
  leaving = false,
  byCardEffect = true,
) {
  if (
    !leaving &&
    byCardEffect &&
    (card(a.code).text?.includes("Permanent") ||
      ShadowEastSupport.shadowEastAttachmentImmune(
        a,
        activePlayerAbilityCode(s),
      ) ||
      batch4Scenario(s).attachmentImmune?.(s, u, a, activePlayerAbilityCode(s)))
  )
    return;
  // The Tower of Cirith Ungol: an Item boon Shagrat guards returns to its
  // owner's hand.
  if (sagaCampaignAttachmentLeaves(s, a, leaving)) {
    u.attachments = u.attachments.filter((x) => x.id !== a.id);
    syncAttachmentText(s);
    return;
  }
  // The Angmar Awakened campaign: Thaurdir's burdens leave the game.
  if (angmarCampaignAttachmentLeaves(s, u, a)) {
    syncAttachmentText(s);
    return;
  }
  // The Dream-chaser campaign: Modification boons leave the game.
  if (DreamCards.dreamchaserAttachmentLeaves(s, u, a)) {
    syncAttachmentText(s);
    return;
  }
  // Guilty Conscience returns to the encounter discard pile.
  if (darkMirkwoodAttachmentLeaves(s, u, a)) {
    syncAttachmentText(s);
    return;
  }
  // Dragon-sickness (an Ered Mithrin burden) goes to the encounter discard pile.
  if (EredCards.eredCampaignAttachmentLeaves(s, u, a)) {
    syncAttachmentText(s);
    return;
  }
  if (landSorrowPlayerAttachmentLeaves(s, u, a, leaving, byCardEffect)) {
    syncAttachmentText(s);
    return;
  }
  ShadowEastPlayers.shadowEastPlayerAttachmentLeft(s, u, a);
  Burglar.burglarContractAttachmentLeft(s, a);
  Catch.catchAttachmentLeaves(s, u, a, leaving);
  u.attachments = u.attachments.filter((x) => x.id !== a.id);
  if (u.id.startsWith("quest:"))
    (s.questAttachments ??= {})[u.code] = u.attachments;
  syncAttachmentText(s);
  if (Temple.templeAttachmentLeaves(s, u, a)) return;
  if (Mordor.mordorAttachmentLeaves(s, u, a, leaving)) return;
  if (Race.raceHaradAttachmentLeaves(s, u, a, leaving)) return;
  if (batch4Scenario(s).attachmentLeaves?.(s, u, a, leaving)) return;
  if (Dread.dreadAttachmentLeaves(s, u, a, leaving)) return;
  if (Rhudaur.rhudaurAttachmentLeaves(s, u, a)) return;
  if (Celebrimbor.celebrimborAttachmentLeaves(s, u, a, leaving)) return;
  if (Trials.trialsAttachmentLeaves(s, a)) return;
  if (khazadAttachmentLeaves(s, u, a)) return;
  if (heirsAttachmentLeaves(s, u, a)) return;
  if (a.code === CLUE && leaving) {
    s.encounterDeck.unshift(a.code);
    log(
      s,
      `Signs of Gollum returns to the top of the encounter deck from ${name(u)}.`,
      "danger",
    );
    return;
  }
  if (OBJECTIVES.includes(a.code)) {
    s.staging.push(make(s, a.code));
    log(s, `${card(a.code).name} returns to staging, unclaimed.`);
    return;
  }
  // Permanent: "If a hero leaves play, attachments with the permanent keyword
  // attached to that hero are removed from the game."
  if (leaving && /(?:^|\n)Permanent\./.test(card(a.code).text ?? "")) {
    seatView(s, a.owner ?? ownerOf(s, u)).removed.push(a.code);
    log(s, `${card(a.code).name} is removed from the game with ${name(u)}.`);
    return;
  }
  (card(a.code).sphere_code === "encounter"
    ? s.encounterDiscard
    : seatView(s, a.owner ?? ownerOf(s, u)).discard
  ).push(a.code);
  log(s, `${card(a.code).name} is discarded from ${name(u)}.`);
}

/** Notify actual leaves of play with a precise physical destination, independently of destruction. */
export function characterLeftPlay(
  s: GameState,
  u: Unit,
  controller: number,
  destination: LeaveDestination,
  lastKnownAttack = stats(s, u).attack,
  lastKnownTraits = effectiveTraits(u),
  byCardEffect = false,
  lastKnownType = unitType(u),
) {
  ShadowEastPlayers.shadowEastPlayerCharacterLeft(s, u, controller);
  EredFinalPlayers.eredFinalPlayerUnitLeaving(s, u);
  TempleEncounters.templeCharacterLeft(s, u, destination);
  DrownedCompanions.drownedCharacterLeft(s, u, destination);
  Fate.fateCharacterLeft(s, u, destination);
  Gram.gramCardLeaves(s, u);
  Dread.dreadCharacterLeft(s, u, destination);
  if (!hasEncounterKeyword(card(u.code)))
    Celebrimbor.celebrimborCharacterLeft(s, u, destination);
  Tharbad.tharbadCharacterLeft(s, u, controller);
  ringMakerCharacterLeft(s, u.id);
  DepthsPlayers.depthsPlayerCharacterLeft(s, u);
  CobasEconomy.cobasEconomyCharacterLeft(s, u);
  CityPlayers.cityPlayerCharacterLeft(s, u);
  Mordor.mordorCharacterLeft(s, u, controller);
  Race.raceHaradCharacterLeft(s, u, controller);
  batch4Scenario(s).characterLeft?.(s, u, controller, destination.zone);
  landSorrowPlayerCharacterLeft(s, u, lastKnownType, lastKnownTraits);
  DrownedPlayers.drownedPlayerUnitLeft(s, u);
  // A later entry starts a new instance even when its physical card keeps its id.
  globalEachSeat(s, () => {
    const targetEffects = [
      `phase:forth-eorlingas:${u.id}`,
      `phase:against-shadow:${u.id}`,
      `phase:mutual:Gondor:${u.id}`,
      `phase:mutual:Rohan:${u.id}`,
      `round:durin-song:${u.id}`,
      `round:beacons:${u.id}`,
      `phase:unseen-strike:${u.id}`,
      `round:miruvor:${u.id}`,
      `round:harbor-master:${u.id}`,
      `round:hirgon:${u.id}`,
      `round:captain:${u.id}`,
      `round:celeborn:${u.id}`,
      `round:naith-guide:${u.id}`,
      `round:elf-entered:${u.id}`,
      ...MountainFirePlayers.mountainFirePlayerLeavingKeys(u.id),
    ];
    s.used = s.used.filter(
      (key) =>
        !targetEffects.includes(key) &&
        ![
          `round:arwen:${u.id}:`,
          `round:grave-cairn:${u.id}:`,
          `phase:nenya:${u.id}:`,
        ].some((prefix) => key.startsWith(prefix)),
    );
  });
  returnMirkwoodCheck(s);
  rhosgobelCheck(s);
  redhornCheck(s);
  roadRivendellCheck(s);
  if (s.status !== "playing") return;
  Angmar.angmarCharacterLeft(
    s,
    u,
    controller,
    destination,
    byCardEffect,
    lastKnownType,
  );
  rohanCharactersLeft(s, [u], controller, lastKnownTraits);
  watcherPlayerLeavesPlay(s, u, controller, lastKnownAttack);
  expansionLeavesPlay(s, u, controller);
  roadPlayerLeavesPlay(s, u, controller);
  gondorLeavesPlay(s, u, controller);
  emynPlayerLeavesPlay(s, u, controller);
  elfCharactersLeft(s, [u], controller);
  mirkwoodPlayerLeavesPlay(s, u, controller, destination);
  LandShadowPlayers.landShadowPlayerCharacterLeft(
    s,
    u,
    controller,
    destination,
    lastKnownType,
  );
  prepend(s, ...shadowFlameCharactersLeft(s));
  druadanPlayerLeavesPlay(s, u);
  heirsCharacterLeaves(s, u);
  Isengard.isengardCharacterLeft(s, u);
  Amon.amonDinCharacterLeftPlay(s, u);
  BloodQuest.bloodGondorCharacterLeft(s, u);
  Osgiliath.assaultOsgiliathCharacterLeft(s);
}

/** Destruction is distinct from discard costs and forced discard effects. */
export function destroy(
  s: GameState,
  u: Unit,
  destruction = true,
  destination: "discard" | "removed" = "discard",
  byCardEffect = !destruction,
  damageContext: DamageContext = {},
) {
  syncAttachmentText(s);
  if (
    byCardEffect &&
    ShadowEastSupport.shadowEastPlayerImmune(s, u, activePlayerAbilityCode(s))
  )
    return;
  if (byCardEffect && activePlayerAbilityCode(s) && playerEffectImmune(s, u))
    return;
  if (
    DunlandQuest.dunlandCannotLeave(u) ||
    Trials.trialsCannotLeave(s, u) ||
    Depths.depthsCannotLeave(s, u) ||
    Storm.stormcallerAreaCannotLeave(s, u) ||
    Race.raceHaradCannotLeave(s, u)
  )
    return;
  if (
    destruction &&
    (shadowFlameIndestructible(u) ||
      Dike.dikeIndestructible(s, u) ||
      Dread.dreadIndestructible(s, u) ||
      Rhudaur.rhudaurIndestructible(s, u) ||
      Carn.carnIndestructible(s, u) ||
      Depths.depthsIndestructible(s, u) ||
      City.cityIndestructible(s, u) ||
      DreamCards.dreamchaserIndestructible(s, u) ||
      Mumakil.mumakilIndestructible(s, u) ||
      batch4Scenario(s).indestructible?.(s, u))
  )
    return;
  if (!destruction && MorgulQuest.morgulCannotLeave(s, u)) return;
  if (batch4Scenario(s).cannotLeave?.(s, u, destruction)) return;
  if (batch4Scenario(s).beforeDestroy?.(s, u, destruction, damageContext))
    return;
  if (card(u.code).type_code === "location")
    Burglar.burglarContractLocationLeaving(
      s,
      u,
      false,
      allActiveLocations(s).some((location) => location.id === u.id),
    );
  if (destruction) batch4Scenario(s).characterDestroyed?.(s, u, damageContext);
  if (destruction) sagaCampaignCharacterDestroyed(s, u);
  batch4Scenario(s).hostLeaves?.(s, u, destruction);
  EredFinalPlayers.eredFinalPlayerUnitLeaving(s, u);
  EredPlayers.eredMithrinPlayerGuardLeaving(s, u);
  WildsPlayers.wildsPlayerGuardLeaving(s, u);
  City.cityDestroyed(s, u, destruction);
  Umbar.umbarEnemyDestroyed(s, u, destruction);
  Mordor.mordorEnemyLeaves(s, u, destruction);
  Mordor.mordorRemoveCaptured(s, u);
  const previous = activeSeat(s);
  const c = card(u.code);
  const splitGram = isMountGram(s) ? gramState(s) : undefined;
  const stagingArea =
    ["enemy", "ship-enemy"].includes(unitType(u)) && splitGram?.split
      ? splitGram.areas.find((area) =>
          (area.id === splitGram.activeArea && area.players.includes(previous)
            ? s.staging
            : area.staging
          ).some((enemy) => enemy.id === u.id),
        )
      : undefined;
  // A staged enemy's original owner may have left its merged dungeon. Remove
  // it in the physical area's projection without changing card ownership.
  const stagingPlayer = stagingArea
    ? stagingArea.players.includes(previous) &&
      !s.table?.seats[previous].eliminated
      ? previous
      : (globalPlayerOrder(s).find((player) =>
          stagingArea.players.includes(player),
        ) ?? stagingArea.players[0])
    : undefined;
  if (stagingPlayer !== undefined) selectSeat(s, stagingPlayer);
  const lastKnownAttack = stats(s, u).attack;
  const lastKnownThreat = threatOf(s, u);
  const lastKnownTraits = effectiveTraits(u);
  const lastKnownType = unitType(u);
  const lastKnownBlanked = !!u.blanked;
  const lastAttachments = [...u.attachments];
  if (isHero(u) || isAlly(u)) WildsPlayers.wildsPlayerCharacterLeaving(s, u);
  EredPlayers.eredMithrinPlayerCharacterLeaving(s, u);
  const wasEngaged = allEngaged(s).some((enemy) => enemy.id === u.id);
  if (s.sailing?.test)
    s.sailing.test.committedIds = s.sailing.test.committedIds.filter(
      (id) => id !== u.id,
    );
  Voyage.voyageCharacterLeaves(s, u, destruction);
  Storm.stormcallerAreaLeft(s, u);
  Race.raceHaradAreaLeft(s, u);
  Storm.stormcallerCharacterLeaves(s, u, destruction);
  Depths.depthsCharacterLeaves(s, u, destruction, lastKnownThreat);
  TempleEncounters.templeCharacterLeaves(s, u);
  DrownedCompanions.drownedCharacterLeaves(s, u);
  selectSeat(s, stagingPlayer ?? ownerOf(s, u));
  if (
    TempleEncounters.templeCompanionRemoved(s, u) ||
    DrownedCompanions.drownedCompanionRemoved(s, u) ||
    hasEncounterKeyword(c)
  )
    destination = "removed";
  if (
    destruction &&
    ["ally", "objective-ally", "ship-objective", "hero"].includes(lastKnownType)
  ) {
    RoadDarkensPlayers.roadDarkensPlayerCharacterDestroyed(s, u);
    for (const h of allHeroes(s))
      for (const a of h.attachments)
        if (
          h.id !== u.id &&
          !a.blanked &&
          a.code === "01042" &&
          canGainResources(s, h)
        ) {
          if (coreGateActive(s))
            prepend(
              s,
              fx("coreResponseOffer", {
                source: a.id,
                code: a.code,
                player: attachmentController(s, h, a) ?? ownerOf(s, h),
                effects: [
                  fx("resource", {
                    target: h.id,
                    value: 1,
                    player: ownerOf(s, h),
                  }),
                ],
              }),
            );
          else {
            h.resources++;
            gondorResourcesGained(s, h, 1, true);
          }
        }
  }
  if (
    ["ally", "objective-ally", "ship-objective", "hero"].includes(lastKnownType)
  ) {
    raiseThreat(
      s,
      characters(s).reduce(
        (n, h) =>
          n +
          h.attachments.filter((a) => !a.blanked && a.code === "rc138").length,
        0,
      ),
      "encounter",
    );
  }
  for (const a of [...u.attachments]) discardAttachment(s, u, a, true);
  if (["enemy", "ship-enemy"].includes(lastKnownType)) {
    Gram.gramCardLeaves(s, u);
    DrownedPlayers.drownedPlayerUnitLeft(s, u);
    s.staging = s.staging.filter((x) => x.id !== u.id);
    s.engaged = s.engaged.filter((x) => x.id !== u.id);
    s.encounterDiscard.push(...u.shadows);
    if (u.facedownCard)
      forOwner(s, u.owner ?? activeSeat(s), () => {
        s.discard.push(u.facedownCard!);
        Dread.dreadPlayerCardDiscarded(s, {
          ...u,
          id: u.facedownCardId ?? u.id,
          code: u.facedownCard!,
        });
        if (u.facedownCardId)
          foundationsPlayerCardDiscarded(s, {
            ...u,
            id: u.facedownCardId,
            code: u.facedownCard!,
          });
      });
    else if (
      Cobas.cobasEnemyDestination(
        s,
        u,
        destruction,
        wasEngaged,
        lastKnownBlanked,
      )
    ) {
    } else if (
      ShadowEastPlayers.shadowEastPlayerEnemyDestination(s, u, destruction)
    ) {
    } else if (
      batch4Scenario(s).enemyDestination?.(s, u, destruction, wasEngaged)
    ) {
    } else if (Dread.dreadEnemyLeaves(s, u)) {
    } else if (destruction && u.code === "01115" && !lastKnownBlanked) {
      s.encounterDeck.push(u.code);
      shuffle(s, s.encounterDeck);
    } else if (City.cityEnemyDestination(s, u, destruction)) {
    } else if (DreamCards.dreamchaserEnemyDestination(s, u, destruction)) {
    } else if (Raid.raidEliteGoesToVictory(s, u)) addVictoryCard(s, u.code);
    else if (destruction && c.victory) addVictoryCard(s, u.code);
    else if (
      !Tharbad.tharbadEnemyDestroyed(s, u, destruction) &&
      !Catch.catchEnemyDefeated(s, u, destruction) &&
      !(s.combat?.returnWolf && s.combat.enemyId === u.id)
    )
      if (!Voyage.voyageCorsairDiscard(s, u.code))
        s.encounterDiscard.push(u.code);
    if (destruction)
      TempleEncounters.templeEnemyDestroyed(s, u, wasEngaged, lastKnownThreat);
    if (destruction) Depths.depthsEnemyDestroyed(s, u, lastKnownThreat);
    if (destruction)
      DrownedCompanions.drownedEnemyDestroyed(
        s,
        u,
        wasEngaged,
        lastKnownThreat,
      );
    if (s.scenarioId === "the-thing-in-the-depths" && s.status !== "playing") {
      syncSeat(s);
      selectSeat(s, previous);
      return;
    }
    if (destruction) Fate.fateEnemyDestroyed(s, u, wasEngaged);
    if (destruction) Realm.realmEnemyDestroyed(s, u, lastAttachments);
    if (destruction) Weather.weatherEnemyDefeated(s, u);
    if (destruction) Wastes.wastesEnemyDefeated(s, u);
    if (destruction) Angmar.angmarEnemyDestroyed(s, u, []);
    Dread.dreadEnemyDefeated(s, u, destruction);
    if (destruction) Rhudaur.rhudaurEnemyDestroyed(s, u);
    if (destruction) Carn.carnEnemyDefeated(s, u);
    Antlered.antleredRoutePiles(s);
    if (u.code === "01102") s.nazgulDefeated = true;
    if (u.code === "01082" && s.campaign && s.scenarioId === "anduin")
      enqueue(
        s,
        ...playerOrder(s).map((player) =>
          fx("earnPermanent", { code: "rc133", player }),
        ),
      );
    if (destruction) log(s, `${c.name} is defeated.`, "good");
    else
      log(
        s,
        `${c.name} ${destination === "removed" ? "is removed from the game" : "is discarded"}.`,
      );
    carrockDefeated(s, u);
    if (destruction) Osgiliath.assaultOsgiliathEnemyDefeated(s);
    if (destruction) MorgulQuest.morgulEnemyDestroyed(s, u);
    Nin.ninEnemyDefeated(s, u, destruction);
    if (
      s.scenarioId === "mirkwood" &&
      s.stage === 3 &&
      s.branch === "spider" &&
      u.code === "01076"
    )
      win(s);
  } else {
    const removedByScenario =
      Cobas.cobasRemoveCharacter(s, u, destruction, lastKnownBlanked) ||
      heirsRemoveCharacter(s, u) ||
      sagaCampaignRemoveCharacter(s, u) ||
      DreamCards.dreamchaserRemoveCharacter(s, u);
    s.heroes = s.heroes.filter((x) => x.id !== u.id);
    s.allies = s.allies.filter((x) => x.id !== u.id);
    if (destination === "removed")
      seatView(s, u.owner ?? activeSeat(s)).removed.push(u.code);
    else if (u.code === "rc135") {
      s.removed.push(u.code);
      // Parts 1 and 2 of Mirkwood Paths: "If Mendor leaves play, the players
      // lose the game." (Not Escape from Dol Guldur or The Dark of Mirkwood.)
      if (mendorLossChapter(s)) {
        s.status = "lost";
        s.reason = "Mendor has left play. The campaign quest is lost.";
        s.choice = null;
        s.queue = [];
      }
    } else if (!removedByScenario)
      (["objective-ally", "ship-objective"].includes(lastKnownType)
        ? s.encounterDiscard
        : seatView(s, u.owner ?? activeSeat(s)).discard
      ).push(u.code);
    if (lastKnownType === "hero") s.fallenThreat += c.threat ?? 0;
    log(
      s,
      destruction
        ? `${c.name} has fallen.`
        : destination === "removed"
          ? `${c.name} is removed from the game.`
          : `${c.name} is discarded from play.`,
      "danger",
    );
    const physicalOwner = u.owner ?? activeSeat(s),
      physical = seatView(s, physicalOwner);
    characterLeftPlay(
      s,
      u,
      activeSeat(s),
      {
        zone:
          u.code === "rc135" || destination === "removed"
            ? "removed"
            : "discard",
        player: physicalOwner,
        index:
          (u.code === "rc135" || destination === "removed"
            ? physical.removed
            : physical.discard
          ).length - 1,
      },
      lastKnownAttack,
      lastKnownTraits,
      byCardEffect,
      lastKnownType,
    );
    if (destruction)
      StormPlayers.stormcallerCharacterDestroyed(s, u, lastKnownTraits);
    if (destruction) rhosgobelCharacterDestroyed(s, u, activeSeat(s));
    if (destruction) dunlandFallResponses(s, u, lastAttachments, activeSeat(s));
    if (["ally", "objective-ally"].includes(lastKnownType))
      enqueue(s, fx("valiant"));
    if (lastKnownType === "hero" && lastKnownTraits.includes("Dwarf"))
      enqueue(s, fx("brok"));
  }
  DunlandQuest.dunlandCharacterDestroyed(s, u, destruction);
  syncSeat(s);
  selectSeat(s, previous);
  check(s);
}

export const discardCharacter = (s: GameState, u: Unit) => destroy(s, u, false);

/** Discard a physical location without exploring it or claiming its victory points. */
/** Discard a location; an encounter card effect ignores immunity to player cards. */
/** Discard a location from play; false when it stays in play. */
export function discardLocation(
  s: GameState,
  u: Unit,
  encounterEffect = false,
): boolean {
  requireRule(
    !Temple.templeCannotLeave(s, u) && !Drowned.drownedIsDoubleSided(s, u),
    "Island Map locations cannot be discarded or moved.",
  );
  requireRule(
    encounterEffect || !playerCardImmune(u),
    "This location is immune to player card effects.",
  );
  if (!encounterEffect && batch4Scenario(s).playerDiscardBlocked?.(s, u)) {
    log(s, `${name(u)} cannot be discarded from play by player card effects.`);
    return false;
  }
  if (encounterEffect && EredCards.eredCampaignLocationProtected(s, u)) {
    log(
      s,
      `${name(u)} is unique: it cannot be discarded from play by encounter card effects (Mount Gundabad's campaign card).`,
    );
    return false;
  }
  if (batch4Scenario(s).cannotLeave?.(s, u)) return false;
  Burglar.burglarContractLocationLeaving(
    s,
    u,
    false,
    allActiveLocations(s).some((location) => location.id === u.id),
  );
  batch4Scenario(s).hostLeaves?.(s, u, false);
  EredFinalPlayers.eredFinalPlayerUnitLeaving(s, u);
  EredPlayers.eredMithrinPlayerGuardLeaving(s, u);
  WildsPlayers.wildsPlayerGuardLeaving(s, u);
  const wasActive = allActiveLocations(s).some(
    (location) => location.id === u.id,
  );
  if (!wasActive && !s.staging.some((location) => location.id === u.id))
    return false;
  if (wasActive) removeActiveLocation(s, u.id);
  else s.staging = s.staging.filter((location) => location.id !== u.id);
  Storm.stormcallerAreaLeft(s, u);
  Race.raceHaradAreaLeft(s, u);
  Gram.gramCardLeaves(s, u);
  Rhudaur.rhudaurLocationLeft(s, u, wasActive);
  stewardFearLocationLeft(s, u, false, wasActive);
  Amon.amonDinLocationLeft(s, u, false);
  for (const attachment of [...u.attachments])
    discardAttachment(s, u, attachment, true);
  s.encounterDiscard.push(u.code);
  Fate.fateLocationLeft(s, u);
  Depths.depthsLocationLeft(s, u, false, wasActive);
  log(s, `${name(u)} is discarded.`);
  return true;
}

/** Exploration on the Island Map keeps the physical location and attachments. */
export function templeMapLocationExplored(s: GameState, u: Unit) {
  if (!s.temple || !Temple.templeIsMapLocation(s, u)) return;
  const burglarEffects = Burglar.burglarContractExploreEffects(s, u, true);
  const attachments = [...u.attachments];
  heirsPlayerLocationExplored(s, u, undefined);
  Angmar.angmarLocationExplored(s, u, undefined, attachments, true);
  ringMakerLocationExplored(s);
  rhosgobelLocationExplored(s, u);
  rhosgobelExplored(s, u);
  returnMirkwoodExplored(s, u);
  prepend(
    s,
    ...(burglarEffects.length > 1
      ? [
          fx("fangornOrder", {
            effects: burglarEffects,
            text: "Explore · Choose the next contract",
            player: firstPlayer(s),
          }),
        ]
      : burglarEffects),
  );
  // The departed location was the active location (the Nightmare setup
  // card's Forced effect resolves first).
  batch4Scenario(s).explored?.(s, u, true);
}

export function progressLocation(s: GameState, u: Unit, value: number) {
  if (
    Desert.desertCrossingLocationProgressBlocked(s, u) ||
    Umbar.umbarLocationProgressBlocked(s, u) ||
    Race.raceHaradLocationProgressBlocked(s, u) ||
    Sands.beneathSandsLocationProgressBlocked(s, u) ||
    batch4Scenario(s).locationProgressBlocked?.(s, u)
  )
    return;
  if (Temple.templeProgressLocation(s, u, value)) return;
  if (Trials.trialsRedirectProgress(s, value, u)) return;
  if (Raid.raidLocationProgressBlocked(s, u)) return;
  if (Dread.dreadLocationProgressBlocked(s, u)) return;
  if (Tharbad.tharbadLocationBlocked(s, u)) return;
  if (Catch.catchLocationProgressBlocked(s, u)) return;
  if (heirsLocationProgressBlocked(s, u)) return;
  if (shadowFlameLocationProgressBlocked(s, u)) return;
  if (longDarkProgressLocation(s, u, value)) return;
  value = batch4Scenario(s).locationProgressAmount?.(s, u, value) ?? value;
  if (watcherWaterProgressLocation(s, u, value)) return;
  value = Math.min(
    Math.max(0, value),
    watcherWaterProgressCapacity(s, u) ?? Infinity,
    batch4Scenario(s).locationProgressCapacity?.(s, u) ?? Infinity,
  );
  u.progress += value;
  batch4Scenario(s).locationProgressPlaced?.(s, u, value);
  watcherWaterProgressPlaced(s, u, value);
  roadRivendellProgressPlaced(s, u, value);
  Celebrimbor.celebrimborProgressPlaced(s, u, value);
  if (u.progress < locationQuest(s, u)) return;
  if (
    Storm.stormcallerAreaCannotLeave(s, u) ||
    Race.raceHaradCannotLeave(s, u) ||
    batch4Scenario(s).cannotExplore?.(s, u)
  )
    return;
  const wasActive = allActiveLocations(s).some((l) => l.id === u.id);
  // Last known text: Thrór's Key blanks the location's own effects.
  const textBlank = !!u.blanked;
  const burglarEffects = Burglar.burglarContractExploreEffects(s, u, wasActive);
  Storm.stormcallerAreaLeft(s, u);
  Race.raceHaradAreaLeft(s, u);
  batch4Scenario(s).hostLeaves?.(s, u, false);
  EredFinalPlayers.eredFinalPlayerUnitLeaving(s, u);
  if (!s.wrathRuin || !burglarEffects.length) {
    EredPlayers.eredMithrinPlayerGuardLeaving(s, u);
    WildsPlayers.wildsPlayerGuardLeaving(s, u);
  }
  log(s, `${name(u)} is explored.`, "good");
  if (wasActive) removeActiveLocation(s, u.id);
  else s.staging = s.staging.filter((x) => x.id !== u.id);
  const captured =
    Drowned.drownedLocationDestination(s, u) ||
    Osgiliath.assaultOsgiliathCapture(s, u) ||
    !!batch4Scenario(s).locationDestination?.(s, u);
  let exploredDiscardIndex: number | undefined;
  if (!captured) {
    if (u.code === "01113" && !textBlank) s.encounterDeck.unshift(u.code);
    else if (card(u.code).victory) addVictoryCard(s, u.code);
    else {
      s.encounterDiscard.push(u.code);
      exploredDiscardIndex = s.encounterDiscard.length - 1;
    }
  }
  const exploredAttachments = [...u.attachments];
  EredPlayers.eredMithrinPlayerLocationExplored(
    s,
    u,
    wasActive,
    exploredAttachments,
  );
  stewardFearLocationLeft(s, u, true, wasActive);
  Amon.amonDinLocationLeft(s, u, true);
  BloodQuest.bloodGondorExplored(s, u);
  Catch.catchExplored(s, u);
  Weather.weatherExplored(s, u, wasActive);
  Desert.desertCrossingExplored(s, u, wasActive);
  Mumakil.mumakilExplored(s, u, wasActive);
  Race.raceHaradExplored(s, u, wasActive);
  Sands.beneathSandsExplored(s, u, wasActive);
  batch4Scenario(s).explored?.(s, u, wasActive);
  ShadowEastPlayers.shadowEastPlayerLocationExplored(s, u, wasActive);
  RacePlayers.raceHaradPlayerLocationExplored(s, u, wasActive);
  Mordor.mordorExplored(s, u);
  Rhudaur.rhudaurExplored(s, u, wasActive);
  Rhudaur.rhudaurLocationLeft(s, u, wasActive);
  Dike.dikeExplored(s, u, wasActive);
  DunlandQuest.dunlandExplored(s, u);
  Tharbad.tharbadExplored(s, u);
  Nin.ninExplored(s, u);
  MorgulQuest.morgulExplored(s, u);
  foundationsLocationExplored(s, u);
  heirsExplored(s, u);
  khazadExplored(s, u);
  rhosgobelLocationExplored(s, u);
  if (!captured || Drowned.drownedIsDoubleSided(s, u))
    for (const a of [...u.attachments]) discardAttachment(s, u, a);
  heirsPlayerLocationExplored(s, u, exploredDiscardIndex);
  collectorLocationExplored(s, u, exploredAttachments);
  DreamCards.dreamchaserLocationExplored(s, u, wasActive);
  eredCampaignLocationExplored(s, u);
  Angmar.angmarLocationExplored(
    s,
    u,
    exploredDiscardIndex,
    exploredAttachments,
    wasActive,
  );
  Gram.gramCardLeaves(s, u);
  Dread.dreadExplored(s, u);
  Fate.fateExplored(s, u, wasActive);
  Depths.depthsLocationLeft(s, u, true, wasActive);
  Drowned.drownedLocationExplored(s, u, wasActive);
  Raid.raidExplored(s, u);
  ringMakerLocationExplored(s);
  rhosgobelExplored(s, u);
  returnMirkwoodExplored(s, u);
  if (u.code === "01078" && !textBlank)
    prepend(
      s,
      ...playerOrder(s).map((player) => fx("mountainReward", { player })),
    );
  if (!batch4Scenario(s).explorationWhen?.(s, u, wasActive, burglarEffects))
    prepend(
      s,
      ...(burglarEffects.length > 1
        ? [
            fx("fangornOrder", {
              effects: burglarEffects,
              text: "Explore · Choose the next contract",
              player: firstPlayer(s),
            }),
          ]
        : burglarEffects),
    );
}

let resolvingQuestProgress = 0;
/** Quest resolution, rather than a card effect, is placing progress now. */
export const questResolutionProgress = () => resolvingQuestProgress > 0;
export function progress(
  s: GameState,
  n: number,
  playerEffect = false,
  fromSuccessfulQuest = false,
) {
  if (fromSuccessfulQuest) resolvingQuestProgress++;
  try {
    placeProgress(s, n, playerEffect, fromSuccessfulQuest);
  } finally {
    if (fromSuccessfulQuest) resolvingQuestProgress--;
  }
}
function placeProgress(
  s: GameState,
  n: number,
  playerEffect: boolean,
  fromSuccessfulQuest: boolean,
) {
  if (n <= 0 || s.status !== "playing") return;
  if (
    Trials.trialsRedirectProgress(
      s,
      n,
      undefined,
      playerEffect,
      fromSuccessfulQuest,
    )
  )
    return;
  const allLocations = allActiveLocations(s);
  const locations = allLocations.filter(
    (l) => !playerEffect || !playerCardImmune(l),
  );
  if (playerEffect && allLocations.length && !locations.length) {
    log(s, "The active location is immune to this progress effect.");
    return;
  }
  if (
    locations.some(
      (l) =>
        Raid.raidLocationProgressBlocked(s, l) ||
        shadowFlameLocationProgressBlocked(s, l) ||
        Dread.dreadLocationProgressBlocked(s, l),
    )
  )
    return;
  const capacity = (l: Unit) =>
    Math.max(
      0,
      Math.min(
        watcherWaterProgressCapacity(s, l) ?? locationQuest(s, l) - l.progress,
        batch4Scenario(s).locationProgressCapacity?.(s, l) ?? Infinity,
      ),
    );
  const ordered = batch4Scenario(s).progressLocations?.(s, locations);
  if (ordered) {
    for (const l of ordered) {
      if (n <= 0) break;
      const amount = Math.min(n, capacity(l));
      if (amount <= 0) continue;
      progressLocation(s, l, amount);
      n -= amount;
    }
  } else if (locations.length > 1) {
    const remaining = capacity;
    const total = locations.reduce((sum, l) => sum + remaining(l), 0);
    if (n > 0 && n < total) {
      selectSeat(s, firstPlayer(s));
      choose(
        s,
        "Divide progress between active locations",
        locations.flatMap((l) =>
          Array.from({ length: Math.min(n, remaining(l)) }, (_, i) => ({
            id: `${l.id}:${i + 1}`,
            label: `${name(l)} · ${i + 1} progress`,
            code: l.code,
            effects: [
              fx("allocateActiveProgress", {
                target: l.id,
                value: i + 1,
                count: n - i - 1,
                flag: playerEffect,
                text: fromSuccessfulQuest ? "quest" : undefined,
                player: firstPlayer(s),
              }),
            ],
          })),
        ),
        "Both locations buffer the quest. The first player chooses where to place this progress.",
      );
      return;
    }
    for (const l of locations) {
      const amount = remaining(l);
      if (
        longDarkProgressLocation(s, l, amount, [
          fx("continueProgress", {
            value: n - amount,
            flag: playerEffect,
            text: fromSuccessfulQuest ? "quest" : undefined,
            player: firstPlayer(s),
          }),
        ])
      )
        return;
      progressLocation(s, l, amount);
      n -= amount;
    }
  }
  if (!ordered && locations.length === 1) {
    const location = locations[0];
    const toLocation = Math.min(n, capacity(location));
    if (
      longDarkProgressLocation(s, location, toLocation, [
        fx("continueProgress", {
          value: n - toLocation,
          flag: playerEffect,
          text: fromSuccessfulQuest ? "quest" : undefined,
          player: firstPlayer(s),
        }),
      ])
    )
      return;
    progressLocation(s, location, toLocation);
    n -= toLocation;
  }
  if (
    !selectedSideQuest(s) &&
    fromSuccessfulQuest &&
    s.catchOrc?.cancelQuestProgress
  )
    return;
  if (
    n > 0 &&
    fromSuccessfulQuest &&
    !allActiveLocations(s).length &&
    finalRingQuestProgress(s, n)
  )
    return;
  if (
    (playerEffect && allActiveLocations(s).length) ||
    watcherWaterProgressBlocked(s)
  )
    return;
  if (n <= 0 || s.status !== "playing") return;
  if (fromSuccessfulQuest && GreyPlayers.greyHavensAlmanac(s, n)) return;
  if (selectedSideQuest(s)) {
    addCurrentQuestProgress(s, n);
    return;
  }
  if (
    fromSuccessfulQuest &&
    batch4Scenario(s).successfulQuestProgressBlocked?.(s)
  )
    return;
  if (playerEffect && batch4Scenario(s).playerQuestProgressBlocked?.(s)) return;
  if (Temple.templeQuestProgress(s, n)) return;
  if (Umbar.umbarProgress(s, n)) {
    advanceQuest(s);
    return;
  }
  if (Fate.fateQuestProgressBlocked(s)) return;
  if (
    Depths.depthsQuestProgressBlocked(s) ||
    Drowned.drownedQuestProgressBlocked(s) ||
    City.cityQuestProgressBlocked(s)
  )
    return;
  if (Raid.raidQuestProgress(s, n)) return;
  if (Gram.gramProgress(s, n)) return;
  if (Dread.dreadQuestProgress(s, n, playerEffect)) return;
  if (Catch.catchProgressBlocked(s)) return;
  if (Trials.trialsQuestProgress(s, n)) return;
  if (Tharbad.tharbadQuestProgress(s, n)) return;
  if (s.ninEilph && s.stage === 4) return;
  if (khazadQuestProgress(s, n)) return;
  if (stewardFearQuestProgress(s)) return;
  if (Amon.amonDinQuestProgress(s, n)) return;
  if (["assault-on-osgiliath", "the-morgul-vale"].includes(s.scenarioId)) {
    // The quest takes no progress; a Nightmare Deck may place it elsewhere
    // (Assault on Osgiliath's chosen location).
    const quest = mainQuestUnit(s);
    if (quest) batch4Scenario(s).progress?.(s, n, quest);
    return;
  }
  if (s.wainriders && playerEffect) return;
  addCurrentQuestProgress(s, n);
  Fangorn.fangornProgressPlaced(s);
  if (fromSuccessfulQuest) Mordor.mordorSuccessfulQuest(s, n);
  if (s.scenarioId === "dol-guldur" && s.stage === 2 && s.prisoner)
    rescuePrisoner(s);
  advanceQuest(s);
}

/** Leaving a quest discards its attachments; merely advancing does not defeat it. */
export function discardQuestAttachments(
  s: GameState,
  code: string,
  id?: string,
) {
  const host =
    s.staging.find((u) => u.code === code && (!id || u.id === id)) ??
    mainQuestUnit(s);
  if (!host || host.code !== code) return [];
  const attachments = [...host.attachments];
  const discarded = attachments.filter(
    (a) =>
      !Dread.dreadPreserveQuestAttachment(s, code, a) &&
      !batch4Scenario(s).preserveQuestAttachment?.(s, code, a),
  );
  for (const a of discarded) discardAttachment(s, host, a);
  if (s.questAttachments && !host.attachments.length)
    delete s.questAttachments[code];
  return discarded;
}
/** Discard physical quest attachments and finish defeat responses before changing stages. */
export function questDefeated(s: GameState, code: string): boolean {
  if (s.pendingQuestDefeat === code) return true;
  const attachments = discardQuestAttachments(s, code);
  if (!attachments.length) return false;
  const before = s.queue.length;
  collectorQuestDefeated(s, code, attachments);
  HaradPlayers.haradPlayerQuestDefeated(s, code, attachments);
  const responses = s.queue.splice(0, s.queue.length - before);
  if (!responses.length) return false;
  s.pendingQuestDefeat = code;
  prepend(s, ...responses, fx("finishQuestDefeat", { code }));
  return true;
}

export function advanceQuest(s: GameState) {
  if (
    s.status !== "playing" ||
    s.stageRevealing ||
    s.phase === "setup" ||
    s.sailing?.test
  )
    return;
  if (Raid.raidAdvance(s)) return;
  if (Cobas.cobasAdvance(s)) return;
  if (City.cityAdvance(s)) return;
  if (Umbar.umbarAdvance(s)) return;
  if (Desert.desertCrossingAdvance(s)) return;
  if (Mordor.mordorAdvance(s)) return;
  if (Mumakil.mumakilAdvance(s)) return;
  if (Race.raceHaradAdvance(s)) return;
  if (Sands.beneathSandsAdvance(s)) return;
  if (batch4Scenario(s).advance?.(s)) return;
  if (Drowned.drownedAdvance(s)) return;
  if (Temple.templeAdvance(s)) return;
  if (Depths.depthsAdvance(s)) return;
  if (Storm.stormcallerAdvance(s)) return;
  if (Voyage.voyageAdvance(s)) return;
  if (Fate.fateAdvance(s)) return;
  if (Druadan.advanceDruadanForest(s)) return;
  if (Amon.advanceAmonDin(s)) return;
  if (BloodQuest.advanceBloodGondor(s)) return;
  if (MorgulQuest.advanceMorgulVale(s)) return;
  if (Fords.advanceFordsIsen(s)) return;
  if (Catch.advanceCatchOrc(s)) return;
  if (Fangorn.advanceFangorn(s)) return;
  if (DunlandQuest.advanceDunlandTrap(s)) return;
  if (Trials.advanceThreeTrials(s)) return;
  if (Tharbad.advanceTharbad(s)) return;
  if (Nin.advanceNin(s)) return;
  if (Celebrimbor.advanceCelebrimbor(s)) return;
  if (Antlered.advanceAntlered(s)) return;
  if (Chetwood.advanceChetwood(s)) return;
  if (Weather.weatherAdvance(s)) return;
  if (Wastes.wastesAdvance(s)) return;
  if (Gram.gramAdvance(s)) return;
  if (Etten.ettenAdvance(s)) return;
  if (Dread.dreadAdvance(s)) return;
  if (Rhudaur.rhudaurAdvance(s)) return;
  if (Carn.carnAdvance(s)) return;
  if (Dike.dikeAdvance(s)) return;
  if (s.scenarioId === "assault-on-osgiliath") return;
  if (advanceHeirs(s)) return;
  if (advanceStewardFear(s)) return;
  if (advanceShadowFlame(s)) return;
  if (advanceFoundationsStone(s)) return;
  if (advanceLongDark(s)) return;
  if (advanceKhazad(s)) return;
  if (advanceWatcherWater(s)) return;
  if (advanceRoadRivendell(s)) return;
  if (advanceRedhorn(s)) return;
  if (advanceCarrock(s)) return;
  if (advanceEmynMuil(s)) return;
  if (advanceRhosgobel(s)) return;
  if (advanceDeadMarshes(s)) return;
  if (advanceReturnMirkwood(s)) return;
  if (s.stage === 3) {
    if (
      s.scenarioId === "anduin" &&
      !s.queue.length &&
      !s.choice &&
      ![...s.staging, ...allEngaged(s)].some((u) =>
        ["enemy", "ship-enemy"].includes(unitType(u)),
      )
    )
      win(s);
    else if (
      s.scenarioId === "dol-guldur" &&
      s.progress >= 7 &&
      s.nazgulDefeated &&
      !inPlay(s, "01102")
    )
      win(s);
    else if (
      s.scenarioId === "mirkwood" &&
      s.branch === "beorn" &&
      s.progress >= 10 &&
      !inPlay(s, "01076")
    )
      win(s);
    else if (s.scenarioId === "hunt-for-gollum" && s.progress >= 8) win(s);
    return;
  }
  if (s.progress < mainStageInfo(s).quest) return;
  if (s.scenarioId === "anduin" && s.stage === 1 && inPlay(s, "01082")) return;
  if (
    s.scenarioId === "dol-guldur" &&
    (objectiveCount(s) < (s.stage === 1 ? 1 : 3) ||
      (s.stage === 2 && s.prisoner))
  )
    return;
  if (questDefeated(s, mainQuestCode(s)!)) return;
  const mendor = allCharacters(s).find((u) => u.code === "rc135");
  if (mendor) {
    readyCharacter(s, mendor);
    eachSeat(s, () => draw(s, 1));
    log(
      s,
      "Mendor readies and you draw a card after defeating a quest stage.",
      "good",
    );
  }
  s.stage = (s.stage + 1) as 2 | 3;
  s.progress = 0;
  if (s.stage === 3 && s.scenarioId === "mirkwood") {
    s.branch = random(s) < 0.5 ? "beorn" : "spider";
    if (s.branch === "spider")
      prepend(
        s,
        ...playerOrder(s).map((player) => fx("findSpider", { player })),
      );
  }
  if (s.stage === 3 && s.scenarioId === "anduin") {
    s.stageRevealing = true;
    prepend(
      s,
      ...Array.from({ length: livingSeats(s).length * 2 }, () =>
        fx("reveal", { player: firstPlayer(s) }),
      ),
      fx("stageRevealed"),
    );
  }
  log(s, `A new chapter: ${mainStageInfo(s).name}.`, "chapter");
}

export function phaseEnd(s: GameState) {
  EredPlayers.eredMithrinPlayerPhaseEnd(s);
  const wainDepartures = wainridersPlayerPhaseEnd(s);
  const cityDepartures = CityPlayers.cityPlayerPhaseEnd(s);
  cobasPlayerPhaseEnd(s);
  Cobas.cobasPhaseEnd(s);
  TemplePlayers.templePlayerPhaseEnd(s);
  TempleEncounters.templeEncounterPhaseEnd(s);
  eachArea(s, () => Angmar.angmarPhaseEnd(s));
  const bloodEffects: Effect[] = [];
  eachArea(s, () => bloodEffects.push(...bloodPlayerPhaseEndEffects(s)));
  const otdEffects = otdPlayerPhaseEnd(s);
  const treasonEffects: Effect[] = [];
  globalEachSeat(s, () =>
    treasonEffects.push(...TreasonPlayers.treasonPlayerPhaseEnd(s)),
  );
  const departures = globalCharacters(s)
    .filter((u) => u.temporary || u.beornReturn)
    .map((u) => fx("allyDeparture", { target: u.id, player: ownerOf(s, u) }));
  const mountainFireEffects = MountainFirePlayers.mountainFirePlayerPhaseEnd(s);
  const sagaCampaignEffects = sagaCampaignPhaseEnd(s);
  const dreamchaserEffects = DreamCards.dreamchaserPhaseEnd(s);
  globalEachSeat(s, () => phaseEndPlayer(s));
  eachArea(s, () => redhornPhaseEnd(s));
  prepend(
    s,
    ...bloodEffects,
    ...departures,
    ...otdEffects,
    ...treasonEffects,
    ...mountainFireEffects,
    ...sagaCampaignEffects,
    ...dreamchaserEffects,
    ...cityDepartures,
    ...wainDepartures,
  );
  eachArea(s, () => rohanPhaseEnd(s));
  if (s.bloodGondor) s.bloodGondor.conflict = false;
  eachArea(s, () => heirsPhaseEnd(s));
}

export function phaseEndPlayer(s: GameState) {
  s.faramir = 0;
  s.gondor = false;
  s.questDebuff = 0;
  s.threatModifier = 0;
  s.fog = 0;
  s.standTogether = false;
  s.used = s.used.filter(
    (k) => !k.startsWith("protector:") && !k.startsWith("phase:"),
  );
  for (const x of [
    ...characters(s),
    ...s.engaged,
    ...s.staging,
    ...allActiveLocations(s),
  ]) {
    x.tempThreat = 0;
    x.tempWill = 0;
    x.tempAttack = 0;
    x.tempDefense = 0;
    x.suppressed = false;
    x.feinted = false;
    x.preventedAttacks = [];
    delete x.phaseResourceIcons;
  }
  for (const u of [...characters(s)]) {
    if (hasText(u, "01007")) u.boost = 0;
  }
}

/** `toDeck` shuffles the ally into its owner's deck; "bottom" places it last. */
export function returnAlly(
  s: GameState,
  u: Unit,
  toDeck: boolean | "bottom" = false,
) {
  if (toDeck && hasEncounterKeyword(card(u.code))) {
    destroy(s, u, false, "removed");
    return;
  }
  if (!toDeck) {
    returnAlliesToHand(s, [u]);
    return;
  }
  const controller = ownerOf(s, u),
    owner = u.owner ?? controller;
  const lastKnownAttack = stats(s, u).attack;
  const lastKnownTraits = effectiveTraits(u);
  const lastKnownType = unitType(u);
  WildsPlayers.wildsPlayerCharacterLeaving(s, u);
  EredPlayers.eredMithrinPlayerCharacterLeaving(s, u);
  for (const a of [...u.attachments]) discardAttachment(s, u, a, true);
  forOwner(s, controller, () => {
    s.allies = s.allies.filter((a) => a.id !== u.id);
  });
  let returnedId: string | undefined;
  forOwner(s, owner, () => {
    if (toDeck) {
      s.deck.push(u.code);
      if (toDeck !== "bottom") shuffle(s, s.deck);
    } else {
      const returned = make(s, u.code);
      returnedId = returned.id;
      s.hand.push(returned);
    }
  });
  log(
    s,
    toDeck === "bottom"
      ? `${name(u)} goes to the bottom of ${seatName(s, owner)}’s deck.`
      : `${name(u)} returns to ${seatName(s, owner)}’s ${toDeck ? "deck" : "hand"}.`,
  );
  prepend(s, fx("valiant", { player: controller }));
  characterLeftPlay(
    s,
    u,
    controller,
    {
      zone: toDeck ? "deck" : "hand",
      player: owner,
      id: returnedId,
      index:
        toDeck === "bottom"
          ? seatView(s, owner).deck.length - 1
          : toDeck
            ? seatView(s, owner).deck.indexOf(u.code)
            : undefined,
    },
    lastKnownAttack,
    lastKnownTraits,
    false,
    lastKnownType,
  );
}

/** Simultaneous returns leave every card out of play before any response is offered. */
export function returnAlliesToHand(s: GameState, allies: Unit[]) {
  const moves = [...new Map(allies.map((u) => [u.id, u])).values()]
    .filter((u) => allCharacters(s).some((c) => c.id === u.id) && isAlly(u))
    .map((u) => ({
      u,
      controller: ownerOf(s, u),
      owner: u.owner ?? ownerOf(s, u),
      lastKnownAttack: stats(s, u).attack,
      lastKnownTraits: effectiveTraits(u),
      lastKnownType: unitType(u),
      id: "",
    }));
  for (const move of moves) {
    WildsPlayers.wildsPlayerCharacterLeaving(s, move.u);
    EredPlayers.eredMithrinPlayerCharacterLeaving(s, move.u);
    for (const a of [...move.u.attachments])
      discardAttachment(s, move.u, a, true);
    forOwner(s, move.controller, () => {
      s.allies = s.allies.filter((u) => u.id !== move.u.id);
    });
    forOwner(s, move.owner, () => {
      if (move.u.code === "rc135" || hasEncounterKeyword(card(move.u.code)))
        s.removed.push(move.u.code);
      else {
        const returned = make(s, move.u.code);
        move.id = returned.id;
        s.hand.push(returned);
      }
    });
  }
  if (
    moves.some((move) => move.u.code === "rc135") &&
    s.campaign &&
    s.scenarioId !== "dol-guldur"
  ) {
    s.status = "lost";
    s.reason = "Mendor has left play. The campaign quest is lost.";
    s.choice = null;
    s.queue = [];
    log(s, s.reason, "danger");
  }
  check(s);
  for (const move of moves) {
    log(
      s,
      move.u.code === "rc135" || hasEncounterKeyword(card(move.u.code))
        ? `${name(move.u)} leaves play and is removed from the game.`
        : `${name(move.u)} returns to ${seatName(s, move.owner)}’s hand.`,
    );
    if (s.status !== "playing") continue;
    prepend(s, fx("valiant", { player: move.controller }));
    characterLeftPlay(
      s,
      move.u,
      move.controller,
      {
        zone:
          move.u.code === "rc135" || hasEncounterKeyword(card(move.u.code))
            ? "removed"
            : "hand",
        player: move.owner,
        id: move.id,
      },
      move.lastKnownAttack,
      move.lastKnownTraits,
      false,
      move.lastKnownType,
    );
  }
  return moves
    .filter((move) => move.id)
    .map((move) => ({ id: move.id, code: move.u.code, player: move.owner }));
}

export function nextRound(s: GameState) {
  Cobas.cobasRoundEnd(s);
  for (const u of globalUnits(s)) {
    delete u.roundThreat;
    delete u.roundAttack;
    delete u.roundDefense;
    delete u.roundWill;
    delete u.roundCannotTakeDamage;
  }
  heirsRoundEnd(s);
  for (const u of globalCharacters(s)) {
    delete u.roundKeywords;
  }
  s.round++;
  startPhase(s, "resource");
  s.alliesPlayed = 0;
  s.mendorBoost = false;
  delete s.refreshReadied;
  globalEachSeat(s, () => {
    s.used = s.used.filter((key) => key.startsWith("game:"));
    s.peek = null;
    s.optionalEngagement = false;
  });
  const responses = ashPlayerRoundBegin(s);
  if (responses.length) {
    prepend(s, ...responses, fx("resourceBegin"));
    return;
  }
  beginResources(s);
}

export function beginResources(s: GameState) {
  const scenarioStart = batch4Scenario(s).resourceStart?.(s) ?? [];
  if (scenarioStart.length) {
    prepend(s, ...scenarioStart, fx("resourceCollect"));
    return;
  }
  const cityResourceEffects = City.cityResourcesBegin(s);
  if (cityResourceEffects.length) {
    prepend(s, ...cityResourceEffects, fx("resourceCollect"));
    return;
  }
  if (Fangorn.fangornResourceStart(s)) return;
  collectResources(s);
}

export function collectResources(s: GameState) {
  EredSupport.eredMithrinPlayerRefresh(s);
  FlameWestPlayers.flameWestPlayerRefresh(s);
  const draws: Effect[] = [];
  let collected = false;
  globalEachSeat(s, (player) => {
    for (const h of s.heroes)
      if (
        !carrockSacked(h) &&
        khazadResourcePhase(s) &&
        !Etten.ettenCannotCollectResources(s, h) &&
        !batch4Scenario(s).cannotCollectResources?.(s, h) &&
        (collected = true)
      )
        h.resources +=
          1 +
          // Player card bonuses never add resources to the Baggins Bilbo.
          (noPlayerCardEconomy(s) || isBagginsBilbo(h.code)
            ? 0
            : resourcePhaseBonus(h) +
              Angmar.angmarResourceBonus(s, h) +
              cityPlayerResourceBonus(s, h) +
              hobbitPlayerResourceBonus(s, h));
    for (const ally of s.allies)
      if (
        ["02059", "08146"].includes(ally.code) &&
        !ally.blanked &&
        canGainResources(s, ally)
      )
        ally.resources++;
    const frameworkDraw = DunlandQuest.dunlandResourceDraw(s) ?? 1;
    const count =
      frameworkDraw === 0
        ? 0
        : frameworkDraw +
          ashPlayerResourceDraw(s, player) +
          huntResourceDrawBonus(s, player) +
          MumakSupport.mumakilResourceDrawBonus(s, player) +
          dwarfResourceDrawBonus(s, player) +
          Angmar.angmarResourceDrawBonus(s, player) +
          GreyPlayers.greyHavensResourceDrawBonus(s, player) +
          Voyage.voyageDrawBonus(s, player);
    // Resolve each player's draw reactions before moving to the next player.
    if (GreyPlayers.greyHavensResourceDrawBonus(s, player))
      draws.push(fx("greyHavensResourceDraw", { value: count, player }));
    else if (s.dunlandTrap) draws.push(fx("draw", { value: count, player }));
    else if (noPlayerCardEconomy(s)) draw(s, frameworkDraw, false);
    else draw(s, count, false);
  });
  if (
    [
      "voyage-across-belegaer",
      "the-fate-of-numenor",
      "raid-on-the-grey-havens",
      "flight-of-the-stormcaller",
      "the-thing-in-the-depths",
      "a-storm-on-cobas-haven",
    ].includes(s.scenarioId)
  )
    draws.push(fx("raidResourcesCollected"));
  prepend(s, ...draws);
  log(
    s,
    collected
      ? `Round ${s.round} · Each hero gains 1 resource.`
      : `Round ${s.round} · No hero gains a resource.`,
    "chapter",
  );
}

export function engage(s: GameState, u: Unit, optional = false) {
  if (
    batch4Scenario(s).cannotEngage?.(s, u) ||
    Depths.depthsCannotEngage(s, u) ||
    Drowned.drownedCannotEngage(s, u)
  )
    return;
  const designated =
    Depths.depthsEngagementPlayer(s, u) ??
    Raid.raidEngagementPlayer(s, u) ??
    Sands.beneathSandsEngagementPlayer(s, u);
  if (designated !== undefined && designated !== activeSeat(s)) {
    if (optional) return;
    forOwner(s, designated, () => engage(s, u, false));
    return;
  }
  const fromStaging = s.staging.some((e) => e.id === u.id);
  if (Storm.stormcallerAreaCannotLeave(s, u) || Race.raceHaradCannotLeave(s, u))
    return;
  if (celebrimborProtected(s, u) || Carn.carnCannotEngage(s, u)) return;
  if (batch4Scenario(s).cannotLeave?.(s, u)) return;
  if (!shadowFlameCanMove(s, u) || !amonPlayerCanEngage(s, u, activeSeat(s)))
    return;
  if (allEngaged(s).some((e) => e.id === u.id))
    forOwner(s, ownerOf(s, u), () => {
      s.engaged = s.engaged.filter((e) => e.id !== u.id);
    });
  s.staging = s.staging.filter((x) => x.id !== u.id);
  s.engaged.push(u);
  Storm.stormcallerAreaLeft(s, u);
  Race.raceHaradAreaLeft(s, u);
  if (!s.used.includes("round:engaged-enemy"))
    s.used.push("round:engaged-enemy");
  if (s.table && !u.facedownCard) u.owner = activeSeat(s);
  if (u.preventedAttacks)
    u.feinted = u.preventedAttacks.includes(activeSeat(s));
  log(s, `${name(u)} engages your fellowship.`, "danger");
  const realmBefore = s.queue.length;
  Voyage.voyageEngaged(s, u, fromStaging);
  Cobas.cobasEngaged(s, u);
  EredPlayers.eredMithrinPlayerEnemyEngaged(s, u, activeSeat(s));
  angmarLootEnemyEngaged(s, u, activeSeat(s));
  DreamCards.dreamchaserEnemyEngaged(s, u);
  EredCards.eredCampaignEnemyEngaged(s, u);
  BatchPlayers.batch4PlayerEnemyEngaged(s, u, activeSeat(s));
  BlackRidersPlayers.blackRidersPlayerEnemyEngaged(s, u);
  LandShadowPlayers.landShadowPlayerEnemyEngaged(s, u);
  FlameWestPlayers.flameWestPlayerEnemyEngaged(s, u, optional);
  MountainFirePlayers.mountainFirePlayerEnemyEngaged(s, u, optional);
  ShadowEastPlayers.shadowEastPlayerEngaged(s, u);
  Umbar.umbarEngaged(s, u);
  batch4Scenario(s).engaged?.(s, u, optional, fromStaging);
  Desert.desertCrossingEngaged(s, u);
  Mordor.mordorEngaged(s, u);
  HaradResponses.haradEnemyEngaged(s, u);
  MumakPlayers.mumakilPlayerEnemyEngaged(s, u, activeSeat(s));
  RacePlayers.raceHaradPlayerEnemyEngaged(s, u, activeSeat(s));
  Storm.stormcallerEngaged(s, u, fromStaging);
  Fate.fateEngaged(s, u);
  Raid.raidEngaged(s, u);
  Depths.depthsEngaged(s, u);
  TemplePlayers.templePlayerEngaged(s, u);
  TempleEncounters.templeEngaged(s, u);
  DrownedCompanions.drownedEngaged(s, u);
  BloodQuest.bloodGondorEngaged(s, u);
  MorgulQuest.morgulEngaged(s, u, optional);
  Fords.fordsEngaged(s, u);
  Antlered.antleredEngaged(s, u);
  Weather.weatherEngaged(s, u);
  Wastes.wastesEngaged(s, u);
  Etten.ettenEngaged(s, u);
  Dread.dreadEngaged(s, u);
  Rhudaur.rhudaurEngaged(s, u);
  Angmar.angmarEngaged(s, u);
  Dike.dikeEngaged(s, u);
  Catch.catchEngaged(s, u);
  DunlandQuest.dunlandEngaged(s, u);
  longDarkEngaged(s, u);
  foundationsEngaged(s, u);
  heirsEngaged(s, u, activeSeat(s), optional);
  gondorEnemyEngaged(s, u, activeSeat(s), optional);
  returnMirkwoodEngaged(s, u);
  roadRivendellEngaged(s, u);
  khazadEngaged(s, u);
  amonPlayerEnemyEngaged(s, u);
  if (u.code === "01096" && !u.blanked) u.boost += 1;
  if (u.code === "rc136") prepend(s, fx("chooseExhaust", { count: 2 }));
  // Stalking Goblin (The Dark of Mirkwood's campaign burden).
  darkMirkwoodEngaged(s, u);
  if (u.code === "01075" && !u.blanked)
    prepend(s, fx("chooseDamage", { value: 5, flag: true }));
  s.queue.splice(
    s.queue.length - realmBefore,
    0,
    Realm.realmEngagementResponse(s, u),
  );
}

export function returnTreachery(s: GameState, code: string) {
  // Iron Shackles is a counter on the first player, not a discarded card.
  // Caught in a Web stays in the discard until the player attaches that copy.
  if (code !== "01105") s.encounterDiscard.push(code);
}

export function revealed(
  s: GameState,
  code: string,
  guarding?: string,
  revealOrigin: Effect["revealOrigin"] = "encounter",
  resumed = false,
) {
  if (!resumed) {
    Angmar.angmarRevealed(s, code, revealOrigin);
    batch4Scenario(s).revealed?.(s, code, revealOrigin);
  }
  const thalinDefeats =
    revealOrigin === "encounter" &&
    ["enemy", "ship-enemy"].includes(card(code).type_code) &&
    (card(code).health ?? 0) <= 1 &&
    allHeroes(s).some((h) => h.code === "01006" && !h.blanked && h.committed);
  if (
    !resumed &&
    !thalinDefeats &&
    Wastes.wastesCancelAllowed(s) &&
    !Sands.beneathSandsCannotCancel(s) &&
    !batch4Scenario(s).cannotCancel?.(s, false, code) &&
    !sagaCampaignCannotCancel(s, code) &&
    !DreamCards.dreamchaserCannotCancel(s, code) &&
    Voyage.voyageCanCancelWhenRevealed(s, code) &&
    Storm.stormcallerCanCancelWhenRevealed(s, code) &&
    !eavesPreventCancellation(s)
  ) {
    const resume = fx("revealCard", {
      code,
      source: guarding,
      revealOrigin,
      text: "angmar-resume",
    });
    const options = [
      ...Angmar.angmarRevealOptions(s, code, revealOrigin, resume),
      ...(revealOrigin === "encounter"
        ? ShadowEastPlayers.shadowEastPlayerRevealOptions(s, code, resume)
        : []),
      ...ringBearerRevealOptions(s, code, revealOrigin, resume),
      ...(batch4Scenario(s).revealOptions?.(s, code, revealOrigin, resume) ??
        []),
    ];
    if (options.length) {
      choose(
        s,
        `Revealed · ${card(code).name}`,
        [
          ...options,
          {
            id: "resolve",
            label: "Continue the reveal",
            code,
            effects: [resume],
          },
        ],
        card(code).text,
      );
      return;
    }
  }
  if (revealOrigin === "encounter" && amonPlayerInterceptReveal(s, code)) {
    ringMakerLocationRevealed(s, code, true);
    return;
  }
  const c = card(code);
  s.lastReveal = code;
  if (revealOrigin === "encounter") {
    elfEncounterRevealed(s, code);
    collectorEncounterRevealed(s, code);
  }
  log(
    s,
    `Revealed ${c.name}.`,
    c.type_code === "treachery" ? "danger" : "normal",
  );
  const warden =
    revealOrigin === "encounter"
      ? ringMakerLocationRevealed(s, code)
      : { progress: 0, explored: false };
  if (warden.explored) {
    if (s.flow)
      pauseFor(s, {
        kind: "reveal",
        title: `Explored on reveal · ${c.name}`,
        detail:
          "Warden of Arnor explores this location before its keywords and When Revealed effects.",
        cards: [{ code, label: "Explored location" }],
      });
    return;
  }
  const thalinDamage =
    revealOrigin === "encounter" &&
    ["enemy", "ship-enemy"].includes(c.type_code) &&
    allHeroes(s).some((h) => h.code === "01006" && !h.blanked && h.committed)
      ? 1
      : 0;
  // Thalin's passive resolves before the pre-keyword response window.
  if (thalinDamage && (c.health ?? 0) <= 1) {
    resolveReveal(
      s,
      code,
      guarding,
      revealOrigin,
      false,
      warden.progress,
      thalinDamage,
    );
    return;
  }
  const revealKeywords = Druadan.druadanForestRevealEffects(
    s,
    code,
    revealOrigin,
  );
  revealKeywords.unshift(...finalRingHastyWindow(s));
  if (s.flow) {
    prepend(
      s,
      ...revealKeywords,
      fx("resolveReveal", {
        code,
        source: guarding,
        revealOrigin,
        count: warden.progress,
        value: thalinDamage,
      }),
    );
    pauseFor(s, {
      kind: "reveal",
      title: `Revealed · ${c.name}`,
      detail: "Read the encounter. Its revealed effects have not resolved yet.",
      cards: [
        { code, label: guarding ? "Objective guard" : "Encounter revealed" },
      ],
    });
    return;
  }
  if (revealKeywords.length) {
    prepend(
      s,
      ...revealKeywords,
      fx("resolveReveal", {
        code,
        source: guarding,
        revealOrigin,
        count: warden.progress,
        value: thalinDamage,
      }),
    );
    return;
  }
  resolveReveal(
    s,
    code,
    guarding,
    revealOrigin,
    false,
    warden.progress,
    thalinDamage,
  );
}

export function resolveReveal(
  s: GameState,
  code: string,
  guarding?: string,
  revealOrigin: Effect["revealOrigin"] = "encounter",
  doomedResolved = false,
  initialProgress = 0,
  thalinSnapshot?: number,
) {
  const c = card(code);
  let thalin = false;
  if (
    revealOrigin === "encounter" &&
    ["enemy", "ship-enemy"].includes(c.type_code) &&
    (thalinSnapshot === undefined
      ? allHeroes(s).some(
          (h) => h.code === "01006" && !h.blanked && h.committed,
        )
      : thalinSnapshot > 0)
  ) {
    thalin = true;
    if ((c.health ?? 0) <= 1) {
      const crow = make(s, code);
      roadRivendellRevealedEnemy(s, crow);
      khazadRevealedEnemy(s, crow);
      s.staging.push(crow);
      heirsEnemyEntered(s, crow, true);
      // The destroyed enemy still was the first enemy revealed this phase.
      hobbitPlayerEnemyRevealed(s, crow);
      destroy(s, crow);
      log(s, `Thalin defeats ${c.name} as it is revealed.`, "good");
      return;
    }
  }
  const revealText =
    c.type_code === "encounter-side-quest" && Etten.ettenSafeActive(s)
      ? ""
      : (c.text ?? "");
  const doomed = /Doomed (\d+)/.exec(revealText);
  const doomedAmount =
    (TempleEncounters.templePrintedDoomed(s, code) ??
      batch4Scenario(s).printedDoomed?.(s, code) ??
      Number(doomed?.[1] ?? 0)) +
    Etten.ettenRevealDoomed(s, code) +
    Rhudaur.rhudaurRevealDoomed(s, code) +
    (batch4Scenario(s).revealedDoomed?.(s, code, revealOrigin) ?? 0);
  if (doomedAmount && !doomedResolved) {
    prepend(
      s,
      fx("resolveReveal", {
        code,
        source: guarding,
        revealOrigin,
        flag: true,
        count: initialProgress,
        value: thalin ? 1 : 0,
      }),
    );
    Isengard.resolveDoomed(s, doomedAmount, "encounter");
    return;
  }
  const emynSurge = emynMuilRevealSurge(s, code);
  if (
    /(?:^|[.\n]\s*)Surge(?:[.\s]|$)/i.test(revealText) ||
    emynSurge ||
    longDarkRevealSurge(s, code) ||
    Fords.fordsRevealSurge(s, code) ||
    Weather.weatherRevealSurge(s, code, revealOrigin) ||
    Dike.dikeRevealSurge(s, code, revealOrigin) ||
    Rhudaur.rhudaurRevealSurge(s, code) ||
    Sands.beneathSandsRevealSurge(s, code) ||
    batch4Scenario(s).revealedSurge?.(s, code) ||
    (code === CHETWOOD.hills && Chetwood.chetwoodQuestCount(s) === 1)
  )
    prepend(s, ...surgeEffects(code));
  if (
    revealOrigin === "encounter" &&
    ["treachery", "encounter-side-quest"].includes(c.type_code)
  )
    prepend(
      s,
      fx("afterEncounterRevealed", {
        code,
        revealOrigin,
        player: activeSeat(s),
      }),
    );
  // The Eaves of Mirkwood: encounter card effects cannot be canceled.
  const canCancelWhenRevealed =
    (c.text ?? "").includes("When Revealed") &&
    !hasEncounterKeyword(c) &&
    code !== CARROCK.sacked &&
    code !== FANGORN.malice &&
    code !== NIN.remnants &&
    !Fords.fordsCannotCancel(s, code) &&
    !Sands.beneathSandsCannotCancel(s) &&
    !batch4Scenario(s).cannotCancel?.(s, false, code) &&
    !sagaCampaignCannotCancel(s, code) &&
    !DreamCards.dreamchaserCannotCancel(s, code) &&
    !Drowned.drownedCannotCancel(s, code) &&
    Wastes.wastesCancelAllowed(s) &&
    Voyage.voyageCanCancelWhenRevealed(s, code) &&
    Storm.stormcallerCanCancelWhenRevealed(s, code) &&
    !Etten.ettenIgnoreWhenRevealed(s, code) &&
    !khazadCannotCancel(code) &&
    !heirsCannotCancel(code) &&
    !stewardFearCannotCancel(code) &&
    !Osgiliath.assaultOsgiliathCannotCancel(code) &&
    !roadRivendellCannotCancel(s) &&
    !eavesPreventCancellation(s);
  const when = canCancelWhenRevealed && c.type_code !== "encounter-side-quest";
  const options: Option[] = [];
  const revealingPlayer = activeSeat(s);
  eachSeat(s, (player) => {
    if (
      when &&
      s.hand.some((u) => u.code === "01050") &&
      canPay(s, card("01050"))
    )
      options.push({
        id: s.table ? `cancel-${player}` : "cancel",
        label: `Play A Test of Will · ${playCost(s, card("01050"))} Spirit${s.table ? " · " + seatName(s, player) : ""}`,
        code: "01050",
        ability: {
          player,
          source: s.hand.find((u) => u.code === "01050")!.id,
          code: "01050",
          type: "response",
        },
        effects: [
          fx("eventPlay", {
            code: "01050",
            player,
            effects: [
              fx("afterPlayerAbility", {
                effects: [
                  fx("placeEncounter", {
                    text: "revealed",
                    code,
                    flag: true,
                    player: revealingPlayer,
                    value: thalin ? 1 : 0,
                    count: initialProgress,
                    source: guarding,
                    revealOrigin,
                  }),
                ],
              }),
            ],
            cancelledEffects: [
              fx("placeEncounter", {
                text: "revealed",
                code,
                player: revealingPlayer,
                value: thalin ? 1 : 0,
                count: initialProgress,
                source: guarding,
                revealOrigin,
              }),
            ],
          }),
        ],
      });
    const eleanor = s.heroes.find(
      (h) => h.code === "01008" && !h.exhausted && !h.blanked && !isSacked(h),
    );
    if (when && c.type_code === "treachery" && eleanor)
      options.push({
        id: s.table ? `eleanor-${player}` : "eleanor",
        label: "Exhaust Eleanor to cancel and replace",
        code: "01008",
        ability: {
          player,
          source: eleanor.id,
          code: eleanor.code,
          type: "response",
        },
        effects: [
          fx("exhaust", {
            target: eleanor.id,
            source: eleanor.id,
            code: eleanor.code,
          }),
          fx("cancelReplace", {
            code,
            source: guarding,
            revealOrigin,
            player: revealingPlayer,
          }),
        ],
      });
  });
  if (when && revealOrigin === "encounter")
    options.push(
      ...collectorEnemyCancelOptions(
        s,
        code,
        fx("placeEncounter", {
          text: "revealed",
          code,
          player: revealingPlayer,
          value: thalin ? 1 : 0,
          count: initialProgress,
          source: guarding,
          revealOrigin,
        }),
      ),
    );
  // Iârion's Pendant (an Angmar Awakened campaign boon).
  if (when && revealOrigin === "encounter")
    options.push(
      ...angmarPendantRevealOptions(
        s,
        fx("placeEncounter", {
          text: "revealed",
          code,
          player: revealingPlayer,
          value: thalin ? 1 : 0,
          count: initialProgress,
          source: guarding,
          revealOrigin,
        }),
      ),
    );
  // Ho! Tom Bombadil! (a Lord of the Rings campaign boon).
  if (when && revealOrigin === "encounter")
    options.push(
      ...sagaTomBombadilOptions(
        s,
        fx("placeEncounter", {
          text: "revealed",
          code,
          player: revealingPlayer,
          value: thalin ? 1 : 0,
          count: initialProgress,
          source: guarding,
          revealOrigin,
        }),
      ),
    );
  // Lay of Courage (an Ered Mithrin campaign boon).
  if (when && revealOrigin === "encounter")
    options.push(
      ...EredCards.eredLayOfCourageOptions(
        s,
        fx("placeEncounter", {
          text: "revealed",
          code,
          player: revealingPlayer,
          value: thalin ? 1 : 0,
          count: initialProgress,
          source: guarding,
          revealOrigin,
        }),
      ),
    );
  if (canCancelWhenRevealed && revealOrigin === "encounter")
    options.push(
      ...HaradResponses.haradWhenRevealedOptions(
        s,
        code,
        fx("placeEncounter", {
          text: "revealed",
          code,
          player: revealingPlayer,
          value: thalin ? 1 : 0,
          count: initialProgress,
          source: guarding,
          revealOrigin,
        }),
      ),
    );
  if (options.length) {
    choose(
      s,
      `Revealed: ${c.name}`,
      [
        ...options,
        {
          id: "resolve",
          label: "Resolve the encounter",
          code,
          effects: [
            fx("placeEncounter", {
              text: "revealed",
              code,
              value: thalin ? 1 : 0,
              count: initialProgress,
              source: guarding,
              revealOrigin,
            }),
          ],
        },
      ],
      c.text,
    );
    return;
  }
  prepend(
    s,
    fx("placeEncounter", {
      text: "revealed",
      code,
      value: thalin ? 1 : 0,
      count: initialProgress,
      source: guarding,
      revealOrigin,
    }),
  );
}

export function placeEncounter(
  s: GameState,
  code: string,
  cancel = false,
  initialDamage = 0,
  guarding?: string,
  fromReveal = false,
  revealOrigin: Effect["revealOrigin"] = "encounter",
  initialProgress = 0,
) {
  const c = card(code);
  if (c.type_code !== "treachery") {
    const fresh =
      Trials.trialsRevealedUnit(s, code) ??
      Weather.weatherRevealedUnit(s, code) ??
      make(s, code);
    Raid.raidCardEntered(s, fresh, fromReveal, revealOrigin);
    Trials.trialsCardEntered(s, fresh, fromReveal);
    Antlered.antleredCardEntered(s, fresh, fromReveal);
    Chetwood.chetwoodCardEntered(s, fresh, fromReveal);
    Dike.dikeCardEntered(s, fresh, fromReveal);
    Weather.weatherCardEntered(s, fresh, fromReveal);
    Gram.gramCardEntered(s, fresh, fromReveal);
    Etten.ettenCardEntered(s, fresh, fromReveal, guarding);
    fresh.progress = initialProgress;
    fresh.damage =
      initialDamage && khazadDamageCancelled(s, fresh, initialDamage)
        ? 0
        : initialDamage;
    if (guarding && ["enemy", "ship-enemy", "location"].includes(c.type_code))
      fresh.guarding = guarding;
    if (
      !Race.raceHaradCardEntered(s, fresh, fromReveal, cancel) &&
      !Storm.stormcallerCardEntered(s, fresh, fromReveal, cancel) &&
      !Depths.depthsCardEntered(s, fresh, fromReveal, cancel) &&
      !DreamCards.dreamchaserCardEntered(s, fresh, cancel)
    )
      s.staging.push(fresh);
    Cobas.cobasCardEntered(s, fresh, fromReveal, cancel);
    City.cityCardEntered(s, fresh, fromReveal, cancel);
    Mordor.mordorCardEntered(s, fresh, fromReveal, cancel);
    if (fromReveal && EredPlayers.eredMithrinPlayerEagleRevealed(s, fresh))
      return;
    if (
      fromReveal &&
      c.type_code === "location" &&
      revealOrigin === "encounter"
    )
      EredPlayers.eredMithrinPlayerLocationRevealed(s, fresh);
    if (fromReveal && BatchPlayers.batch4PlayerWindRevealed(s, fresh)) return;
    Sands.beneathSandsCardEntered(s, fresh, fromReveal, cancel);
    batch4Scenario(s).cardEntered?.(s, fresh, fromReveal, cancel);
    EredCards.eredCampaignCardEntered(s, fresh, fromReveal, cancel);
    if (
      fromReveal &&
      revealOrigin === "encounter" &&
      ["enemy", "ship-enemy"].includes(c.type_code)
    ) {
      khazadRevealedEnemy(s, fresh);
      khazadDiscardRevealedEnemy(s, fresh);
      hobbitPlayerEnemyRevealed(s, fresh);
    }
    if (
      ["enemy", "ship-enemy"].includes(c.type_code) &&
      s.staging.some((u) => u.id === fresh.id)
    )
      enemyAddedToStaging(s, fresh);
    if (["enemy", "ship-enemy"].includes(c.type_code))
      roadRivendellEnemyEntered(
        s,
        fresh,
        fromReveal && revealOrigin === "encounter",
      );
    if (["enemy", "ship-enemy"].includes(c.type_code))
      heirsEnemyEntered(s, fresh, fromReveal);
    if (c.type_code === "location") {
      stewardFearLocationEntered(s, fresh);
      Amon.amonDinLocationEntered(s, fresh);
      watcherPlayerLocationEntered(s, fresh);
      otdPlayerLocationEntered(s, fresh);
      if (fromReveal && revealOrigin === "encounter")
        prepend(s, fx("huntLocationResponse", { target: fresh.id }));
    }
    if (c.type_code === "objective") {
      prepend(
        s,
        ...(guarding ? [fx("guardObjective", { target: guarding })] : []),
        ...(/\bGuarded\b/i.test(c.text ?? "")
          ? [fx("guardObjective", { target: fresh.id })]
          : []),
      );
    }
  }
  if (code === RANGER_NORTH && fromReveal) {
    const ranger = [...s.staging].reverse().find((u) => u.code === code);
    if (ranger) rangerRevealed(s, ranger.id);
    return;
  }
  if (cancel) {
    Weather.weatherCanceled(s, code);
    batch4Scenario(s).whenRevealedCancelled?.(s, code);
    if (c.type_code === "treachery") s.encounterDiscard.push(code);
    log(s, `${c.name}’s when-revealed effect was cancelled.`, "good");
    return;
  }
  if (c.type_code === "encounter-side-quest" && Etten.ettenSafeActive(s)) {
    syncAttachmentText(s);
    return;
  }
  if (Etten.ettenIgnoreWhenRevealed(s, code)) {
    if (c.type_code === "treachery") s.encounterDiscard.push(code);
    log(s, `${c.name}’s When Revealed effect is ignored at the Safe location.`);
    return;
  }
  if (ShadowEastPlayers.shadowEastPlayerEncounter(s, code, false, fromReveal))
    return;
  if (WrathPlayers.wrathRuinPlayerEncounter(s, code, false, fromReveal)) return;
  if (sagaCampaignEncounter(s, code, false, fromReveal)) return;
  if (angmarCampaignEncounter(s, code, false, fromReveal)) return;
  if (DreamCards.dreamchaserCampaignEncounter(s, code, false, fromReveal))
    return;
  if (darkMirkwoodEncounter(s, code, false, fromReveal)) return;
  if (EredCards.eredCampaignEncounter(s, code, false, fromReveal)) return;
  if (batch4Scenario(s).encounter?.(s, code, false, fromReveal)) return;
  if (City.cityEncounter(s, code)) return;
  if (Umbar.umbarEncounter(s, code)) return;
  if (Desert.desertCrossingEncounter(s, code)) return;
  if (Mordor.mordorEncounter(s, code)) return;
  if (Mumakil.mumakilEncounter(s, code)) return;
  if (Race.raceHaradEncounter(s, code)) return;
  if (Sands.beneathSandsEncounter(s, code, false, fromReveal)) return;
  if (Cobas.cobasEncounter(s, code)) return;
  if (Raid.raidEncounter(s, code)) return;
  if (
    Drowned.drownedEncounter(s, code) ||
    DrownedCompanions.drownedCompanionEncounter(s, code)
  )
    return;
  if (TempleEncounters.templeEncounter(s, code)) return;
  if (Depths.depthsEncounter(s, code)) return;
  if (Storm.stormcallerEncounter(s, code)) return;
  if (Voyage.voyageEncounter(s, code)) return;
  if (Fate.fateEncounter(s, code)) return;
  if (shadowFlameEncounter(s, code)) return;
  if (Druadan.druadanForestEncounter(s, code)) return;
  if (Amon.amonDinEncounter(s, code)) return;
  if (Osgiliath.assaultOsgiliathEncounter(s, code)) return;
  if (BloodQuest.bloodGondorEncounter(s, code)) return;
  if (MorgulQuest.morgulEncounter(s, code)) return;
  if (Fords.fordsEncounter(s, code)) return;
  if (Catch.catchEncounter(s, code)) return;
  if (Fangorn.fangornEncounter(s, code)) return;
  if (DunlandQuest.dunlandEncounter(s, code)) return;
  if (Trials.trialsEncounter(s, code)) return;
  if (Tharbad.tharbadEncounter(s, code)) return;
  if (Nin.ninEncounter(s, code)) return;
  if (Celebrimbor.celebrimborEncounter(s, code)) return;
  if (Antlered.antleredEncounter(s, code)) return;
  if (Chetwood.chetwoodEncounter(s, code)) return;
  if (Wastes.wastesEncounter(s, code)) return;
  if (Gram.gramEncounter(s, code)) return;
  if (Etten.ettenEncounter(s, code)) return;
  if (Dread.dreadEncounter(s, code)) return;
  if (Rhudaur.rhudaurEncounter(s, code)) return;
  if (Carn.carnEncounter(s, code)) return;
  if (Weather.weatherEncounter(s, code)) return;
  if (Dike.dikeEncounter(s, code)) return;
  if (heirsEncounter(s, code)) return;
  if (stewardFearEncounter(s, code)) return;
  if (foundationsEncounter(s, code)) return;
  if (longDarkEncounter(s, code)) return;
  if (watcherWaterEncounter(s, code)) return;
  if (roadRivendellEncounter(s, code)) return;
  if (redhornEncounter(s, code)) return;
  if (khazadEncounter(s, code)) return;
  if (carrockEncounter(s, code)) return;
  if (emynMuilEncounter(s, code, !fromReveal)) return;
  if (rhosgobelEncounter(s, code)) return;
  if (returnMirkwoodEncounter(s, code)) return;
  if (deadMarshesEncounter(s, code)) return;
  // Reprints with the Core Set text follow its rules under their own identity.
  switch (coreReprint(code)) {
    case "01086":
      removeCurrentQuestProgress(s, 4);
      break;
    case "01104":
      s.threatModifier += livingSeats(s).length;
      break;
    case "01105":
      forOwner(s, firstPlayer(s), () => {
        s.shackles++;
      });
      break;
    case "01112":
      prepend(
        s,
        ...playerOrder(s).map(() => fx("reveal", { player: firstPlayer(s) })),
      );
      break;
    case "01116":
      eachSeat(s, () => {
        if (effectiveThreat(s) >= 35)
          for (const x of [...characters(s)]) damage(s, x.id, 1);
      });
      break;
    case "01117":
      eachSeat(s, () => {
        raiseThreat(
          s,
          characters(s).filter((x) => !x.committed).length,
          "encounter",
        );
      });
      break;
    case "01118":
      s.fog = (s.fog ?? 0) + 1;
      prepend(
        s,
        ...playerOrder(s)
          .filter((i) => effectiveThreat(s, i) >= 35)
          .map((player) => fx("discardHand", { player })),
      );
      break;
    case "rc137":
      prepend(s, ...playerOrder(s).map((player) => fx("venom", { player })));
      break;
    case "01074":
      prepend(
        s,
        ...playerOrder(s).map((player) =>
          fx("chooseExhaust", { count: 1, player }),
        ),
      );
      break;
    case "01076":
      s.questDebuff++;
      break;
    case "01079":
      eachSeat(s, () => {
        const events = s.hand.filter((u) => card(u.code).type_code === "event");
        for (const event of events) discardHandCard(s, event.id);
      });
      break;
    case "01080":
      choose(
        s,
        "Caught in a Web",
        opts(
          allHeroes(s).filter(
            (h) =>
              effectiveThreat(s, ownerOf(s, h)) ===
              Math.max(...livingSeats(s).map((i) => effectiveThreat(s, i))),
          ),
          (u) => [fx("web", { target: u.id, code })],
        ),
        "The player with the highest threat chooses one of their heroes. The web prevents normal refreshing unless that hero pays 2 resources.",
      );
      break;
    case "01089":
      choose(
        s,
        "Dol Guldur Orcs",
        opts(
          allCharacters(s).filter((u) => u.committed),
          (u) => [fx("damage", { target: u.id, value: 2 })],
        ),
        "Choose a character committed to the quest to take 2 damage.",
      );
      break;
    case "01092":
      if (s.staging.length)
        s.staging
          .filter((u) =>
            ["enemy", "ship-enemy", "location"].includes(unitType(u)),
          )
          .forEach((u) => {
            u.tempThreat = (u.tempThreat ?? 0) + 1;
          });
      else if (fromReveal) {
        const pendingWindow = s.queue.findIndex(
          (e) => e.kind === "amonSurgeWindow" && e.code === code,
        );
        if (pendingWindow >= 0)
          s.queue.splice(pendingWindow + 1, 0, fx("reveal"));
        else prepend(s, ...surgeEffects(code));
      }
      break;
    case "01093":
      for (const u of [...allCharacters(s)].filter((u) => u.exhausted))
        damage(s, u.id, 1);
      break;
    case "01098":
      prepend(s, ...playerOrder(s).map((player) => fx("bats", { player })));
      break;
    case "02020": {
      // Goblintown Scavengers: each player discards the top card of their deck.
      let total = 0;
      eachSeat(s, () => {
        const top = discardPlayerDeck(s, 1)[0];
        if (top) {
          total += Number(card(top).cost) || 0;
        }
      });
      const scavengers = [...s.staging].reverse().find((x) => x.code === code);
      if (scavengers)
        scavengers.tempThreat = (scavengers.tempThreat ?? 0) + total;
      log(
        s,
        `Goblintown Scavengers gain ${total} threat until the end of the phase.`,
        "danger",
      );
      break;
    }
    case "02022": {
      const inStaging = s.staging.filter((x) => x.code === CLUE);
      const held = allHeroes(s).flatMap((h) =>
        h.attachments.filter((a) => a.code === CLUE).map((a) => ({ h, a })),
      );
      if (!inStaging.length && !held.length) {
        log(s, "No Clue is in play. False Lead surges.", "danger");
        if (fromReveal) prepend(s, ...surgeEffects(code));
        break;
      }
      selectSeat(s, firstPlayer(s));
      choose(
        s,
        "False Lead",
        [
          ...opts(inStaging, (x) => [fx("clueShuffle", { target: x.id })]),
          ...held.map(({ h, a }) => ({
            id: `clue-${h.id}-${a.id}`,
            code: CLUE,
            label: `Signs of Gollum on ${name(h)}`,
            effects: [fx("clueShuffle", { target: h.id, source: a.id })],
          })),
        ],
        "Choose a Clue card in play and shuffle it back into the encounter deck.",
      );
      break;
    }
    case "02023":
      for (const x of riverlandsInPlay(s)) x.progress = 0;
      log(
        s,
        "Flooding washes all progress from the Riverland locations.",
        "danger",
      );
      break;
    case "02024":
      eachSeat(s, () => {
        for (const h of s.heroes) {
          if (h.resources > 0) h.resources--;
          else exhaustCharacter(s, h);
        }
      });
      break;
  }
  if (c.type_code === "treachery") returnTreachery(s, code);
}

/** Put-into-play legality is shared with normal play, without play costs or caps. */
export function allyCanEnter(s: GameState, code: string): boolean {
  const c = card(code);
  if (
    c.type_code !== "ally" ||
    City.cityAllyProblem(s) ||
    ShadowEastSupport.shadowEastPlayerAllyProblem(s, code) ||
    batch4Scenario(s).allyEntryProblem?.(s, code)
  )
    return false;
  if (s.scenarioId === "the-morgul-vale" && c.name === "Faramir") return false;
  const key = (title: string) =>
    title
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
  const title = key(c.name);
  if (
    ["redhorn-gate", "road-to-rivendell"].includes(s.scenarioId) &&
    title === "arwen undomiel"
  )
    return false;
  return (
    !c.is_unique ||
    !globalUnits(s).some(
      (u) =>
        key(card(u.code).name) === title ||
        u.attachments.some(
          (a) =>
            !a.facedown && !a.namelessCard && key(card(a.code).name) === title,
        ),
    )
  );
}

export function enterAlly(
  s: GameState,
  u: Unit,
  temporary = false,
  played = false,
  fromHand = played,
) {
  requireRule(
    allyCanEnter(s, u.code),
    "This ally cannot enter play: its unique title or scenario restriction is already in effect.",
  );
  if (fromHand && !played && batch4Scenario(s).handEntryBlocked?.(s)) {
    s.hand.push(u);
    log(s, `${name(u)} cannot be put into play from hand this round.`);
    return;
  }
  u.temporary = temporary;
  s.allies.push(u);
  City.cityAllyEntered(s, u);
  batch4Scenario(s).allyEntering?.(s, u);
  finalRingAllyEntering(u);
  Angmar.angmarAllyEntering(u);
  if (offerRingMakerDoomed(s, u, played, fromHand)) return;
  resolveAllyKeywords(s, u, played, fromHand);
}

export function resolveAllyKeywords(
  s: GameState,
  u: Unit,
  played: boolean,
  fromHand: boolean,
  gainedDoomed = 0,
) {
  if (
    Isengard.isengardPlayerPlayed(
      s,
      u,
      played && fromHand,
      fx("allyEntryResponses", {
        target: u.id,
        flag: played,
        value: fromHand ? 1 : 0,
      }),
      0,
      gainedDoomed,
      played,
    )
  )
    return;
  allyEntryResponses(s, u, played, fromHand);
}

/** Entry keywords precede the ally's optional responses, including older direct-choice handlers. */
export function allyEntryResponses(
  s: GameState,
  u: Unit,
  played: boolean,
  fromHand: boolean,
  forcedResolved = false,
  raceForcedResolved = false,
  batchForcedResolved = false,
) {
  if (
    !batchForcedResolved &&
    batch4Scenario(s).allyEntered?.(s, u, played, fromHand)
  )
    return;
  ShadowEastPlayers.shadowEastPlayerAllyEntered(s, u, played, fromHand);
  WrathPlayers.wrathRuinPlayerAllyEntered(s, u, played, fromHand);
  ulfastPlayerAllyEntered(s, u, played, fromHand);
  ashPlayerAllyEntered(s, u);
  landSorrowPlayerAllyEntered(s, u);
  BlackRidersPlayers.blackRidersPlayerAllyEntered(s, u);
  RoadDarkensPlayers.roadDarkensPlayerAllyEntered(s, u);
  TreasonPlayers.treasonPlayerAllyEntered(s, u);
  LandShadowPlayers.landShadowPlayerAllyEntered(s, u);
  MountainFirePlayers.mountainFirePlayerAllyEntered(s, u);
  EredFinalPlayers.eredFinalPlayerAllyEntered(s, u, played, fromHand);
  EredPlayers.eredMithrinPlayerAllyEntered(s, u, played);
  BatchPlayers.batch4PlayerAllyEntered(s, u, played);
  if (
    !forcedResolved &&
    Desert.desertCrossingAllyEntered(s, u, played, fromHand)
  )
    return;
  if (
    !raceForcedResolved &&
    RacePlayers.raceHaradPlayerAllyEntered(s, u, played, fromHand)
  )
    return;
  Drowned.drownedAllyPlayed(s, played);
  if (played) longDarkPlayerCardPlayed(s, card(u.code), activeSeat(s));
  if (played) heirsPlayerCardPlayed(s, card(u.code));
  heirsPlayerAllyEntered(s, u, played, fromHand);
  amonPlayerAllyEntered(s, u, played);
  osgiliathPlayerAllyEntered(s, u, played);
  collectorAllyEntered(s, u, played, fromHand);
  huntAllyEntered(s, u, played && fromHand);
  mirkwoodPlayerAllyEntered(s, u, played && fromHand);
  khazadPlayerAllyEntered(s, u);
  rohanAllyEntered(s, u);
  Realm.realmAllyPlayed(s, u, played);
  Isengard.isengardAllyEntered(s, u);
  dunlandAllyEntered(s, u);
  ringMakerAllyEntered(s, u, played, fromHand);
  finalRingAllyEntered(s, u);
  Realm.realmAllyEntered(s, u);
  Angmar.angmarAllyEntered(s, u);
  Etten.ettenAllyEntered(s, u);
  elfAllyEntered(s, u, played);
  gondorAllyEntered(s, u);
  emynPlayerAllyEntered(s, u, played);
  dwarfAllyEntered(s, u, played && fromHand);
  DepthsPlayers.depthsPlayerAllyEntered(s, u, played, fromHand);
  CobasEconomy.cobasEconomyAllyEntered(s, u, played, fromHand);
  CityPlayers.cityPlayerAllyEntered(s, u);
  DrownedPlayers.drownedPlayerAllyEntered(s, u, played, fromHand);
  switch (u.code) {
    case "01073":
      prepend(s, fx("gandalf", { source: u.id, code: u.code }));
      break;
    case "01016":
      choosePlayerResponse(
        s,
        u.id,
        u.code,
        "Snowbourn Scout",
        [
          ...opts(
            [
              ...s.staging.filter((x) => card(x.code).type_code === "location"),
              ...allActiveLocations(s),
            ].filter((x) => x.code !== CARROCK.carrock && !playerCardImmune(x)),
            (x) => [fx("locationProgress", { target: x.id, value: 1 })],
          ),
          skip,
        ],
        "Place 1 progress on a location.",
      );
      break;
    case "01015":
      choosePlayerResponse(
        s,
        u.id,
        u.code,
        "Son of Arnor",
        [
          ...opts(
            [
              ...s.staging.filter((x) =>
                ["enemy", "ship-enemy"].includes(unitType(x)),
              ),
              ...allEngaged(s).filter((x) => ownerOf(s, x) !== activeSeat(s)),
            ].filter((x) => !Carn.carnCannotEngage(s, x)),
            (x) => [fx("engage", { target: x.id })],
          ),
          skip,
        ],
        "You may engage an enemy from staging or another fellowship.",
      );
      break;
    case "01059": {
      if (!played || dikeCannotLeaveDiscard(s)) break;
      if (s.table) {
        choosePlayerResponse(s, u.id, u.code, "Erebor Hammersmith", [
          ...playerOrder(s).flatMap((player) => {
            const discard = seatView(s, player).discard;
            const code = [...discard]
              .reverse()
              .find((c) => card(c).type_code === "attachment");
            return code
              ? [
                  {
                    id: `player-${player}`,
                    label: `${card(code).name} · ${seatName(s, player)}`,
                    code,
                    effects: [fx("recoverAttachment", { player, code })],
                  },
                ]
              : [];
          }),
          skip,
        ]);
        break;
      }
      const attachment = [...s.discard]
        .reverse()
        .find((code) => card(code).type_code === "attachment");
      if (attachment) {
        if (coreGateActive(s)) {
          choosePlayerResponse(s, u.id, u.code, "Erebor Hammersmith", [
            {
              id: "recover",
              label: `Return ${card(attachment).name} to hand`,
              effects: [fx("recoverAttachment", { code: attachment })],
            },
            skip,
          ]);
          break;
        }
        const i = s.discard.lastIndexOf(attachment);
        s.hand.push(takePlayerDiscard(s, i));
        log(
          s,
          `Erebor Hammersmith returns ${card(attachment).name} to your hand.`,
        );
      }
      break;
    }
    case "01061":
      choosePlayerResponse(s, u.id, u.code, "Miner of the Iron Hills", [
        ...[
          ...units(s),
          ...(mainQuestUnit(s) ? [mainQuestUnit(s)!] : []),
        ].flatMap((h) =>
          h.attachments
            .filter(
              (a) =>
                attachmentHasTrait(a, "Condition") &&
                !card(a.code).text?.includes("Permanent"),
            )
            .map((a) => ({
              id: a.id,
              code: a.code,
              label: `Discard ${card(a.code).name} from ${name(h)}`,
              effects: [
                fx("discardAttachment", { target: h.id, source: a.id }),
              ],
            })),
        ),
        ...playerOrder(s)
          .filter((i) => seatView(s, i).shackles > 0)
          .map((player) => ({
            id: `shackles-${player}`,
            code: "01105",
            label: `Discard Iron Shackles · ${seatName(s, player)}`,
            effects: [fx("discardShackles", { player })],
          })),
        skip,
      ]);
      break;
    case "01018":
      if (coreGateActive(s)) {
        const targets = [...s.staging, ...allEngaged(s)].filter((x) =>
          card(x.code).traits?.includes("Orc"),
        );
        if (targets.length)
          choosePlayerResponse(s, u.id, u.code, "Longbeard Orc Slayer", [
            {
              id: "damage",
              label: "Deal 1 damage to each Orc enemy in play",
              effects: targets.map((x) =>
                fx("damage", { target: x.id, value: 1 }),
              ),
            },
            skip,
          ]);
        break;
      }
      for (const x of [...s.staging, ...allEngaged(s)].filter((x) =>
        card(x.code).traits?.includes("Orc"),
      ))
        damage(s, x.id, 1);
      break;
  }
}

export function spendEvent(
  s: GameState,
  code: string,
  id?: string,
  doomedX = 0,
) {
  const problem =
    Antlered.antleredPlayProblem(s, code) ??
    Nin.ninPlayProblem(s, code) ??
    batch4Scenario(s).playProblem?.(s, code);
  requireRule(!problem, problem ?? "");
  const u = s.hand.find((u) => u.code === code && (!id || u.id === id));
  requireRule(u, "That event is no longer in hand.");
  pay(s, { ...card(code), playOwner: u.owner ?? activeSeat(s) });
  redhornPlayerEventPlayed(s, code);
  dunlandEventPlayed(s, code);
  ringMakerEventPlayed(s, code);
  Angmar.angmarEventPlayed(s, code);
  Carn.carnEventPlayed(s, code);
  longDarkPlayerCardPlayed(s, card(code), activeSeat(s));
  s.hand = s.hand.filter((x) => x.id !== u.id);
  if (s.ninEilph) s.used.push("nin:played");
  holdPlayedEvent(s, u);
  sagaCampaignEventPlayed(s, u);
  EredCards.eredCampaignEventPlayed(s, u);
  wainridersPlayerCardPlayed(s, card(u.code));
  batch4Scenario(s).playerCardPlayed?.(s, u);
  Isengard.isengardPlayerPlayed(
    s,
    u,
    true,
    undefined,
    doomedX,
    angmarEventDoomed(s, code),
  );
  RacePlayers.raceHaradPlayerEventPlayed(s, u);
  stewardFearEventPlayed(s);
  log(s, `Played ${card(code).name}.`, "good");
  return !shadowFlameEventCancelled(s);
}

export function attachmentChoice(s: GameState, defenderOnly = false) {
  const c = s.combat;
  const list = defenderOnly
    ? (c?.defenderIds ?? (c?.defenderId ? [c.defenderId] : [])).map((id) =>
        get(s, id)!,
      )
    : [
        ...units(s),
        ...allQuestUnits(s).filter((u) => u.id.startsWith("quest:")),
      ];
  const options: Option[] = [];
  for (const u of list.filter(Boolean))
    for (const a of u.attachments) {
      if (
        !card(a.code).text?.includes("Permanent") &&
        (defenderOnly || attachmentController(s, u, a) === activeSeat(s))
      )
        options.push({
          id: a.id,
          label: `${card(a.code).name} · ${name(u)}`,
          code: a.code,
          effects: [fx("discardAttachment", { target: u.id, source: a.id })],
        });
    }
  choose(s, "Choose an attachment to discard", options);
}

export function shadow(s: GameState, code: string) {
  // The Ered Mithrin campaign's Urdug's Cunning.
  if (EredCards.eredCampaignShadow(s, code)) return;
  if (
    Drowned.drownedShadow(s, code) ||
    DrownedCompanions.drownedCompanionShadow(s, code)
  )
    return;
  if (TempleEncounters.templeShadow(s, code)) return;
  if (Depths.depthsShadow(s, code)) return;
  if (City.cityShadow(s, code)) return;
  if (Umbar.umbarShadow(s, code)) return;
  if (Desert.desertCrossingShadow(s, code)) return;
  if (Mordor.mordorShadow(s, code)) return;
  if (Mumakil.mumakilShadow(s, code)) return;
  if (Race.raceHaradShadow(s, code)) return;
  if (code === "17144") {
    const c = s.combat;
    for (const id of c?.defenderIds ?? (c?.defenderId ? [c.defenderId] : []))
      BatchPlayers.batch4PlayerWindShadow(s, get(s, id));
    return;
  }
  if (Sands.beneathSandsShadow(s, code)) return;
  if (ShadowEastPlayers.shadowEastPlayerShadow(s, code)) return;
  if (batch4Scenario(s).shadow?.(s, code)) return;
  if (Cobas.cobasShadow(s, code)) return;
  if (Storm.stormcallerShadow(s, code)) return;
  if (Raid.raidShadow(s, code)) return;
  if (Voyage.voyageShadow(s, code) || Fate.fateShadow(s, code)) return;
  if (Druadan.druadanForestShadow(s, code)) return;
  if (Amon.amonDinShadow(s, code)) return;
  if (Osgiliath.assaultOsgiliathShadow(s, code)) return;
  if (BloodQuest.bloodGondorShadow(s, code)) return;
  if (MorgulQuest.morgulShadow(s, code)) return;
  if (Fords.fordsShadow(s, code)) return;
  if (Catch.catchShadow(s, code)) return;
  if (Fangorn.fangornShadow(s, code)) return;
  if (DunlandQuest.dunlandShadow(s, code)) return;
  if (Trials.trialsShadow(s, code)) return;
  if (Tharbad.tharbadShadow(s, code)) return;
  if (Nin.ninShadow(s, code)) return;
  if (Celebrimbor.celebrimborShadow(s, code)) return;
  if (Antlered.antleredShadow(s, code)) return;
  if (Chetwood.chetwoodShadow(s, code)) return;
  if (Wastes.wastesShadow(s, code)) return;
  if (Gram.gramShadow(s, code)) return;
  if (Etten.ettenShadow(s, code)) return;
  if (Dread.dreadShadow(s, code)) return;
  if (Rhudaur.rhudaurShadow(s, code)) return;
  if (Carn.carnShadow(s, code)) return;
  if (Weather.weatherShadow(s, code)) return;
  if (Dike.dikeShadow(s, code)) return;
  if (heirsShadow(s, code)) return;
  if (stewardFearShadow(s, code)) return;
  if (shadowFlameShadow(s, code)) return;
  const foundationsAttacker = get(s, s.combat?.enemyId);
  if (foundationsAttacker && foundationsShadow(s, foundationsAttacker, code))
    return;
  const longDarkAttacker = get(s, s.combat?.enemyId);
  if (longDarkAttacker && longDarkShadow(s, longDarkAttacker, code)) return;
  if (sagaCampaignShadow(s, code)) return;
  if (angmarCampaignShadow(s, code)) return;
  if (DreamCards.dreamchaserCampaignShadow(s, code)) return;
  if (darkMirkwoodShadow(s, code)) return;
  if (watcherWaterShadow(s, code)) return;
  if (roadRivendellShadow(s, code)) return;
  if (redhornShadow(s, code)) return;
  if (khazadShadow(s, code)) return;
  if (returnMirkwoodShadow(s, code)) return;
  if (carrockShadow(s, code)) return;
  if (emynMuilShadow(s, code)) return;
  if (rhosgobelShadow(s, code)) return;
  const c = s.combat;
  if (!c) return;
  const undefended = !(
    c.defenderIds ?? (c.defenderId ? [c.defenderId] : [])
  ).some((id) => !!get(s, id));
  switch (coreReprint(code)) {
    case "01081":
      prepend(s, fx("wolfAttack"));
      break;
    case "01085":
      c.attackBonus += undefended ? 2 : 1;
      break;
    case "01086":
      c.ignoreDefense = true;
      break;
    case "01103":
      if (undefended) {
        for (const x of units(s))
          for (const a of [...x.attachments])
            if (attachmentController(s, x, a) === activeSeat(s))
              discardAttachment(s, x, a);
      } else attachmentChoice(s);
      break;
    case "01104":
      raiseThreat(s, s.engaged.length, "encounter");
      break;
    case "01105": {
      // The shadow card becomes a Condition on the deck. It must no longer be
      // discarded with this enemy's remaining shadow cards at combat end.
      const enemy = get(s, c.enemyId);
      const index = enemy?.shadows.indexOf(code) ?? -1;
      if (enemy && index >= 0) removeShadowCard(enemy, index);
      forOwner(s, firstPlayer(s), () => {
        s.shackles++;
      });
      break;
    }
    case "01111":
      removeCurrentQuestProgress(s, undefended ? 3 : 1);
      break;
    case "01112": {
      const enemy = get(s, c.enemyId),
        effects: Effect[] = [];
      for (const _player of livingSeats(s)) {
        if (enemy)
          effects.push(
            ...dealEnemyShadows(s, enemy).map((code) =>
              fx("shadowReveal", { code }),
            ),
          );
      }
      prepend(s, ...effects);
      break;
    }
    case "01115":
      c.attackBonus += effectiveThreat(s) >= 35 ? 2 : 1;
      break;
    case "01117": {
      const exhausted = s.allies.filter((a) => a.exhausted);
      if (!exhausted.length) raiseThreat(s, 3, "encounter");
      else
        choose(
          s,
          "Pursued by Shadow",
          opts(exhausted, (a) => [fx("returnAlly", { target: a.id })]),
        );
      break;
    }
    case "rc136": {
      const enemy = get(s, c.enemyId);
      if (enemy) removeShadowCard(enemy, enemy.shadows.indexOf(code));
      const swarm = make(s, code);
      s.staging.push(swarm);
      engage(s, swarm);
      break;
    }
    case "rc137":
      characters(s)
        .filter((x) => x.damage > 0)
        .forEach((x) => exhaustCharacter(s, x));
      break;
    case "01074":
      prepend(s, fx("chooseExhaust", { count: undefended ? 2 : 1 }));
      break;
    case "01075":
      for (const u of [...characters(s)]) damage(s, u.id, undefended ? 2 : 1);
      break;
    case "01076":
      raiseThreat(s, undefended ? 8 : 4, "encounter");
      break;
    case "01089":
      c.attackBonus += undefended ? 3 : 1;
      break;
    case "01092":
      if (undefended) {
        for (const u of units(s))
          for (const a of [...u.attachments])
            if (attachmentController(s, u, a) === activeSeat(s))
              discardAttachment(s, u, a);
      } else attachmentChoice(s, true);
      break;
    case "01096":
      attachmentChoice(s);
      break;
    case "01097":
      c.attackBonus++;
      if (undefended) raiseThreat(s, 3, "encounter");
      break;
    case "02015": {
      const rivers = riverlandsInPlay(s).length;
      prepend(
        s,
        ...allCharacters(s)
          .filter(
            (x) =>
              unitType(x) === "ally" &&
              (Number(card(x.code).cost) || 0) < rivers,
          )
          .map((x) =>
            fx("discardCharacter", { target: x.id, player: ownerOf(s, x) }),
          ),
      );
      break;
    }
    case "02017":
      removeCurrentQuestProgress(s, undefended ? 2 : 1);
      break;
    case "02018":
      if (!s.heroes.some(hasClue)) c.returnToStaging = true;
      break;
    case "02019": {
      const enemy = get(s, c.enemyId);
      if (enemy && !s.heroes.some(hasClue))
        c.attackBonus += card(enemy.code).attack ?? 0;
      break;
    }
    case "02021":
      for (const h of allHeroes(s).filter(hasClue))
        damage(s, h.id, undefended ? 3 : 1);
      break;
    case "02023":
      for (const x of riverlandsInPlay(s)) x.progress = 0;
      break;
  }
  check(s);
}
