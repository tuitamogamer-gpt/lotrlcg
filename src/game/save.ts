import { validateLandSorrow, sorrowExtraUnits } from "./land-sorrow-support";
import { validateLandSorrowPlayers } from "./land-sorrow-player";
import {
  fortressNurnBondPlayers,
  validateFortressNurnPlayers,
  thorongilHeroCard,
} from "./fortress-nurn-player";
import { THORONGIL } from "./text-alias";
import {
  fortressNurnUnits,
  validateFortressNurn,
} from "./fortress-nurn-support";
import { massingUnits, validateMassing } from "./massing-osgiliath-support";
import { validateWeMustAway, wmaUnits } from "./we-must-away-support";
import { ommUnits, validateMistyMountains } from "./misty-mountains-support";
import { ddcdUnits, validateDungeonsDeep } from "./dungeons-deep-support";
import { fasUnits, validateFliesSpiders } from "./flies-spiders-support";
import { tlmUnits, validateLonelyMountain } from "./lonely-mountain-support";
import {
  bofaUnits,
  validateBattleFiveArmies,
} from "./battle-five-armies-support";
import { lakeTownUnits, validateLakeTown } from "./lake-town-support";
import { shadowPastUnits, validateShadowPast } from "./shadow-past-support";
import { knifeDarkUnits, validateKnifeDark } from "./knife-dark-support";
import { flightFordUnits, validateFlightFord } from "./flight-ford-support";
import { stoneErechUnits, validateStoneErech } from "./stone-erech-support";
import { oldForestUnits, validateOldForest } from "./old-forest-support";
import { ringSouthUnits, validateRingSouth } from "./ring-south-support";
import { journeyDarkUnits, validateJourneyDark } from "./journey-dark-support";
import {
  breakingFellowshipUnits,
  validateBreakingFellowship,
} from "./breaking-fellowship-support";
import { fogBarrowUnits, validateFogBarrow } from "./fog-barrow-support";
import { urukHaiUnits, validateUrukHai } from "./uruk-hai-support";
import { helmsDeepUnits, validateHelmsDeep } from "./helms-deep-support";
import {
  roadIsengardUnits,
  validateRoadIsengard,
} from "./road-isengard-support";
import {
  passageMarshesUnits,
  validatePassageMarshes,
} from "./passage-marshes-support";
import { crossRoadsUnits, validateCrossRoads } from "./cross-roads-support";
import { shelobLairUnits, validateShelobLair } from "./shelob-lair-support";
import {
  GC,
  GREY_COMPANY_SCENARIO,
  greyCompanyUnits,
  validateGreyCompany,
} from "./grey-company-support";
import { siegeGondorUnits, validateSiegeGondor } from "./siege-gondor-support";
import {
  pelennorFieldsUnits,
  validatePelennorFields,
} from "./pelennor-fields-support";
import { cirithUngolUnits, validateCirithUngol } from "./cirith-ungol-support";
import { blackGateUnits, validateBlackGate } from "./black-gate-support";
import { mountDoomUnits, validateMountDoom } from "./mount-doom-support";
import { oathUnits, validateOath } from "./the-oath-support";
import { rbUnits, validateRuinsBelegost } from "./ruins-belegost-support";
import { ppUnits, validatePrancingPony } from "./prancing-pony-support";
import { saUnits, validateAnnuminas } from "./annuminas-support";
import { adgUnits, validateAttackDolGuldur } from "./attack-dol-guldur-support";
import { cavesUnits, validateCaves } from "./caves-nibin-dum-support";
import { validateWizardsQuest, wqUnits } from "./wizards-quest-support";
import { validateWoodlandRealm, wrUnits } from "./woodland-realm-support";
import { mmUnits, validateMinesMoria } from "./mines-moria-support";
import { ekUnits, validateEscapeKhazad } from "./escape-khazad-support";
import {
  HD,
  hdUnits,
  validateHuntDreadnaught,
} from "./hunt-dreadnaught-support";
import { validateHideTest } from "./hide-test";
import { validateAsh, ashExtraUnits } from "./ash-mountains-support";
import { validateAshPlayers } from "./ash-mountains-player";
import { validateWainridersPlayers } from "./wainriders-player-support";
import { validateWainriders } from "./wainriders-support";
import { shadowEastScenarioUnits } from "./shadow-east-scenario-state";
import { wrathRuinSavedExtraUnits } from "./wrath-ruin-state";
import { validateUlfast } from "./ulfast-support";
import { validateUlfastPlayers } from "./ulfast-player-support";
import { isSagaCampaign, validateSagaCampaign } from "./saga-campaign";
import {
  EPIC_SCENARIOS,
  epicKindOf,
  epicTeamRange,
  epicTeamScenario,
} from "./epic";
import {
  FELLOWSHIP_EVENT_SCENARIOS,
  sameFellowshipPair,
} from "./fellowship-event-support";
import { ME } from "./mof-epic-support";
import { ADG } from "./attack-dol-guldur-support";
const MOF_EYE_DOOM: string = ME.eyeDoom;
const MOF_EYE_GATE: string = ME.eyeGate;
import { isAngmarCampaign, validateAngmarCampaign } from "./angmar-campaign";
import {
  isEredCampaign,
  validEredState,
  validateEredCampaign,
} from "./ered-campaign";
import {
  isDreamchaserCampaign,
  validateDreamchaserCampaign,
} from "./dreamchaser-campaign";
import { validateSagaCards } from "./saga-campaign-cards";
import { validatePerilousVoyage } from "./perilous-voyage-support";
import { validateWrathRuin } from "./wrath-ruin-support";
import { validateWrathRuinPlayers } from "./wrath-ruin-player-support";
import { validateBurglarContract } from "./burglar-contract-support";
import {
  shadowEastPlayerUnits,
  validateShadowEastPlayers,
} from "./shadow-east-player-support";
import { validateRiverRunning } from "./river-running-support";
import { validateDangerDorwinion } from "./danger-dorwinion-support";
import { validateTempleDoom } from "./temple-doom-support";
import { validateBlackSerpent } from "./black-serpent-support";
import { validateWitheredHeath } from "./withered-heath-support";
import { validateRoamRhovanion } from "./roam-rhovanion-support";
import { validateFireNight } from "./fire-night-support";
import { validateGhostFramsburg } from "./ghost-framsburg-support";
import { validateMountGundabad } from "./mount-gundabad-support";
import { validateFateWilderland } from "./fate-wilderland-support";
import { validDamageContextEffectText } from "./damage-context";
import { eredScenarioUnits } from "./ered-scenario-state";
import { validateCirithGurat } from "./cirith-gurat-support";
import { validateCrossingsPoros } from "./crossings-poros-support";
import {
  validateWildsRhovanion,
  WILDS_RHOVANION,
} from "./wilds-rhovanion-support";
import { validEredPool } from "./ered-campaign-pool";
import {
  NIGHTMARE_AA,
  nightmareStageCount,
  nightmareSupported,
} from "./nightmare";
import { validNightmareCore } from "./nightmare-core";
import { validNightmareSom } from "./nightmare-som";
import { validNightmareRhos } from "./nightmare-rhosgobel";
import { validNightmareEmyn } from "./nightmare-emyn";
import { validNightmarePit } from "./nightmare-pit";
import { validNightmareFlight } from "./nightmare-flight";
import { validNightmareRedhorn } from "./nightmare-redhorn";
import { validNightmareRivendell } from "./nightmare-rivendell";
import { validNightmareWatcher } from "./nightmare-watcher";
import { validNightmareLongDark } from "./nightmare-longdark";
import { validNightmareFoundations } from "./nightmare-foundations";
import { validNightmareShadowFlame } from "./nightmare-shadowflame";
import { validNightmarePelargir } from "./nightmare-pelargir";
import { validNightmareIthilien } from "./nightmare-ithilien";
import { validNightmareCairAndros } from "./nightmare-cairandros";
import { validNightmareSteward } from "./nightmare-steward";
import { validNightmareDruadan } from "./nightmare-druadan";
import { validNightmareAmonDin } from "./nightmare-amondin";
import { validNightmareOsgiliath } from "./nightmare-osgiliath";
import { validNightmareBlood } from "./nightmare-blood";
import { validNightmareMorgul } from "./nightmare-morgul";
import { validNightmareOmm } from "./nightmare-omm";
import { validNightmareDdcd } from "./nightmare-ddcd";
import { validNightmareTlm } from "./nightmare-tlm";
import { validNightmareBofa } from "./nightmare-bofa";
import { validNightmareFords } from "./nightmare-fords";
import { validNightmareCatch } from "./nightmare-catch";
import { validNightmareFangorn } from "./nightmare-fangorn";
import { validNightmareDunland } from "./nightmare-dunland";
import { validNightmareTrials } from "./nightmare-trials";
import { validNightmareTharbad } from "./nightmare-tharbad";
import { ninNightmareExtras, validNightmareNin } from "./nightmare-nin";
import {
  celebNightmareLocations,
  validNightmareCeleb,
} from "./nightmare-celeb";
import { crownNightmareRaven, validNightmareCrown } from "./nightmare-crown";
import { validNightmareRingSouth } from "./nightmare-trgs";
import { validNightmareJourneyDark } from "./nightmare-jitd";
import { validNightmareBreaking } from "./nightmare-botf";
import { validNightmareChetwood } from "./nightmare-chetwood";
import { validNightmareWeather } from "./nightmare-weather";
import { validNightmareDike } from "./nightmare-dike";
import { validNightmareUruk } from "./nightmare-uruk";
import { validNightmareHelm } from "./nightmare-helm";
import { validNightmareIsengard } from "./nightmare-isengard";
import { validNightmareGram } from "./nightmare-gram";
import { validNightmareEtten } from "./nightmare-ettenmoors";
import { validNightmareRhudaur } from "./nightmare-rhudaur";
import { validNightmareCarn } from "./nightmare-carn";
import { dreadSideTime, validNightmareDread } from "./nightmare-dread";
import { validNightmareCrossroads } from "./nightmare-crossroads";
import { validNightmareShelob } from "./nightmare-shelob";
import { validNightmareFate } from "./nightmare-fate";
import { validNightmareStormcaller } from "./nightmare-stormcaller";
import { validNightmareDepths } from "./nightmare-depths";
import { validNightmareTemple } from "./nightmare-temple";
import { validNightmareDrowned } from "./nightmare-drowned";
import { validNightmareCobas } from "./nightmare-cobas";
import { validNightmareCity } from "./nightmare-city";
import { nightmareEscapeTest } from "./nightmare-dead";
import { COBAS, validateCobas } from "./cobas-support";
import { validateCity } from "./city-support";
import { validateUmbar } from "./escape-umbar-support";
import { validateDesertCrossing } from "./desert-crossing-support";
import { validateMordor } from "./long-arm-mordor-support";
import { validateMumakil } from "./mumakil-support";
import { validateRaceHarad } from "./race-harad-support";
import { validateBeneathSands } from "./beneath-sands-support";
import { validateSailing } from "./sailing";
import { validateVoyage } from "./voyage-belegaer-support";
import { validateFateNumenor } from "./fate-numenor-support";
import { validateRaidGreyHavens } from "./raid-grey-havens-support";
import { validateStormcaller } from "./stormcaller-support";
import { validateDepths } from "./depths-support";
import { validateTemple } from "./temple-support";
import { validateDrowned } from "./drowned-support";
import { templeSyncMap } from "./temple";
import {
  validateDeadmensDike,
  dikeLocationTimeLimit,
} from "./deadmens-dike-support";
import { validateWastes } from "./wastes-eriador-support";
import { validateMountGram, gramSideTime } from "./mount-gram-support";
import { validateEttenmoors } from "./ettenmoors-support";
import { validateRhudaur } from "./rhudaur-support";
import { validateCarnDum } from "./carn-dum-support";
import { validateDreadRealm, DREAD } from "./dread-realm-support";
import { isHero, isAlly, unitType } from "./card-types";
import { ANGMAR } from "./angmar-player-support";
import {
  validateChetwood,
  chetwoodSideTime,
  CHETWOOD,
} from "./chetwood-support";
import { validateWeather, weatherSideTime } from "./weather-hills-support";
import { hasEncounterKeyword } from "./encounter-keyword";
import { validateAntlered, printedLocationTime } from "./antlered-support";
import { validateCelebrimbor } from "./celebrimbor-support";
import { validateNin } from "./nin-eilph-support";
import { validateTharbad } from "./tharbad-support";
import {
  validateThreeTrialsState,
  guardianTimeLimit,
} from "./three-trials-support";
import { validateDunlandTrapState } from "./dunland-trap-support";
import { validateFangornState } from "./fangorn-support";
import { validateCatchOrcState } from "./catch-orc-support";
import { validateFordsIsenState } from "./fords-isen-support";
import { validateIsengard } from "./voice-isengard";
import { validateRingMaker } from "./ring-maker-player";
import { validateBloodGondorState } from "./blood-gondor-support";
import { validateMorgulValeState } from "./morgul-vale-support";
import { validateDruadanForestState } from "./druadan-forest-support";
import { validateAmonDinState } from "./amon-din-support";
import { validateAssaultOsgiliathState } from "./assault-osgiliath-support";
import { hiddenPlayerCardIds } from "./physical-player-card";
// Save validation and restoration.
import { card, SCRIPTED, STARTERS } from "./cards";
import { BUILT_IN_DECKS } from "./built-in-decks";
import type { Attachment, Effect, GameState, Unit } from "./types";
import { SCENARIOS } from "./scenarios";

import {
  eachArea,
  globalEngaged,
  globalEachSeat,
  ownerOf,
  seatIndices,
  seatView,
  selectSeat,
  syncSeat,
  PLAYER_FIELDS,
} from "./table";

import { validFlow } from "./presentation";
import { characters, hasGondor, globalUnits } from "./core";
import { validateDeckList } from "./setup";
import { syncAttachmentText } from "./attachment-text";
import {
  ADAPTATIONS,
  DOM,
  mirkwoodPathsOrder,
  validDarkMirkwoodState,
  validMirkwoodLog,
} from "./dark-mirkwood-campaign";
import { DEAD } from "./dead-marshes";
import { validateFoundationsState } from "./foundations-stone-support";
import { validateStewardFearState } from "./steward-fear-support";
import { validateHeirsState } from "./heirs-numenor";

/** Epic multiplayer mode: a waiting team's game is validated without the teams it does not hold. */
let validatingEpicTeam = false;
/** Epic multiplayer mode: the teams' games, the barriers and the shared city strength. */
function validEpic(s: GameState): boolean {
  const e = s.epic!;
  if (!e || !(e.kind in EPIC_SCENARIOS)) return false;
  // The competitive mode: both teams play the chosen Fellowship event scenario.
  const competitive = e.kind === "competitive";
  if (competitive && !FELLOWSHIP_EVENT_SCENARIOS.includes(s.scenarioId))
    return false;
  // The competitive mode: each team plays the scenario or its companion.
  const scenarios = (Array.isArray(e.teams) ? e.teams : []).map((t, i) =>
    competitive
      ? i === e.active
        ? s.scenarioId
        : sameFellowshipPair(t?.scenarioId ?? "", s.scenarioId)
          ? t!.scenarioId
          : ""
      : epicTeamScenario(e.kind, i, s.scenarioId),
  );
  // The Hunt for the Dreadnaught: two to four groups.
  const [fewest, most] = epicTeamRange(e.kind);
  const count = Array.isArray(e.teams) ? e.teams.length : 0;
  if (count < fewest || count > most) return false;
  const teams = [...Array(count).keys()];
  const subset = (v: unknown) =>
    Array.isArray(v) &&
    v.every((x) => teams.includes(x)) &&
    new Set(v).size === v.length;
  const round = (v: unknown) =>
    v === undefined || (Number.isSafeInteger(v) && (v as number) >= 0);
  const annuminas = e.kind === "annuminas";
  const mountain = e.kind === "mountain-of-fire";
  const dolGuldur = e.kind === "dol-guldur";
  const dreadnaught = e.kind === "dreadnaught";
  if (
    !teams.includes(e.active) ||
    e.active !== s.epicTeam ||
    scenarios[e.active] !== s.scenarioId ||
    !Array.isArray(e.teams) ||
    e.teams.length !== teams.length ||
    e.teams[e.active] !== null ||
    !subset(e.held) ||
    !subset(e.pass) ||
    e.held.some((x) => e.pass.includes(x)) ||
    !Number.isSafeInteger(e.cityStrength) ||
    e.cityStrength < 0 ||
    ((mountain || dreadnaught || competitive) && e.cityStrength !== 0) ||
    (e.result !== undefined &&
      !(
        competitive &&
        typeof e.result === "object" &&
        (e.result.winner === null ||
          e.result.winner === 0 ||
          e.result.winner === 1) &&
        typeof e.result.text === "string" &&
        s.status !== "playing"
      )) ||
    !round(e.lieutenantRound) ||
    (!annuminas && e.lieutenantRound !== undefined) ||
    !round(e.eyeRound) ||
    (!mountain && e.eyeRound !== undefined)
  )
    return false;
  const games = e.teams.map((t, i) => (i === e.active ? s : t));
  // Attack on Dol Guldur: Dol Guldur stays in the third team's staging area,
  // and every team's siege tracker shows the one city strength.
  if (
    dolGuldur &&
    (games.some(
      (t, i) =>
        (t?.staging ?? []).filter((u) => u.code === ADG.city).length !==
        (i === 2 ? 1 : 0),
    ) ||
      games.some((t) => t?.attackDolGuldur?.cityStrength !== e.cityStrength))
  )
    return false;
  // The Hunt for the Dreadnaught: every group's global values count the
  // players of every group.
  if (
    dreadnaught &&
    games.some(
      (t) =>
        t?.huntDreadnaught?.globalPlayers !==
        games.reduce((n, g) => n + (g?.table?.seats.length ?? 0), 0),
    )
  )
    return false;
  // The competitive mode: 1v1 or 2v2, and a decided result ends both games.
  if (
    competitive &&
    (games.some(
      (t) =>
        (t?.table?.seats.length ?? 1) !== (s.table?.seats.length ?? 1) ||
        (t?.table?.seats.length ?? 1) > 2,
    ) ||
      (e.result !== undefined && games.some((t) => t?.status === "playing")))
  )
    return false;
  // The Mountain of Fire: The Eye of Sauron is in one staging area.
  if (
    mountain &&
    games.reduce(
      (n, t) =>
        n +
        (t?.staging ?? []).filter((u) =>
          [MOF_EYE_DOOM, MOF_EYE_GATE].includes(u.code),
        ).length,
      0,
    ) !== 1
  )
    return false;
  validatingEpicTeam = true;
  try {
    return e.teams.every(
      (t, i) =>
        i === e.active ||
        (!!t &&
          typeof t === "object" &&
          t.epicTeam === i &&
          t.scenarioId === scenarios[i] &&
          t.playMode === s.playMode &&
          validateSave(t)),
    );
  } finally {
    validatingEpicTeam = false;
  }
}

export function validateSave(
  value: unknown,
  inheritedSeatCount?: number,
): value is GameState {
  try {
    if (!value || typeof value !== "object") return false;
    const s = value as GameState;
    const seatCount = inheritedSeatCount ?? s.table?.seats.length ?? 1;
    if (!validFlow(s.flow)) return false;
    // Epic multiplayer mode: every team's game has its team; the active
    // team's holds the others (a waiting team's game holds none).
    if (
      inheritedSeatCount === undefined &&
      ((s.epicTeam !== undefined &&
        !(
          Number.isInteger(s.epicTeam) &&
          s.epicTeam >= 0 &&
          // The competitive mode's two teams at a Fellowship event scenario.
          ((FELLOWSHIP_EVENT_SCENARIOS.includes(s.scenarioId) &&
            s.epicTeam <= 1) ||
            (!!epicKindOf(s.scenarioId) &&
              EPIC_SCENARIOS[epicKindOf(s.scenarioId)!][s.epicTeam] ===
                s.scenarioId)) &&
          !!s.table
        )) ||
        (validatingEpicTeam
          ? s.epic !== undefined || s.epicTeam === undefined
          : (s.epic === undefined) !== (s.epicTeam === undefined)) ||
        // In Darkness Bind Them's round (The Mountain of Fire's epic mode).
        (s.epicBound !== undefined &&
          !(
            Number.isSafeInteger(s.epicBound) &&
            s.epicBound >= 0 &&
            s.epicTeam !== undefined &&
            epicKindOf(s.scenarioId) === "mountain-of-fire"
          )) ||
        (s.epic !== undefined && !validatingEpicTeam && !validEpic(s)))
    )
      return false;
    // The advanced build waits only for the scenario's setup.
    if (
      s.fellowshipAdvanced !== undefined &&
      (s.fellowshipAdvanced !== true || s.setupPending !== true)
    )
      return false;
    if (
      inheritedSeatCount === undefined &&
      s.setupPending !== undefined &&
      (s.setupPending !== true ||
        s.phase !== "setup" ||
        !s.queue?.some((e) => e.kind === "gameSetupContinue") ||
        (!s.shadowEastPlayers &&
          !s.wainridersPlayers?.contracts.length &&
          !s.landSorrowPlayers?.contracts.length &&
          // The Hunt for the Dreadnaught: the fleet is chosen before the hands.
          !(s.huntDreadnaught && !s.huntDreadnaught.mode)))
    )
      return false;
    if (
      s.refreshReadied !== undefined &&
      (!s.refreshReadied ||
        typeof s.refreshReadied !== "object" ||
        Array.isArray(s.refreshReadied) ||
        Object.entries(s.refreshReadied).some(
          ([key, ids]) =>
            !/^\d+$/.test(key) ||
            +key >= seatCount ||
            !Array.isArray(ids) ||
            ids.some((id) => typeof id !== "string") ||
            new Set(ids).size !== ids.length,
        ))
    )
      return false;
    const integer = (n: unknown) =>
      typeof n === "number" && Number.isInteger(n) && Number.isFinite(n);
    if (
      s.playerAttackContexts !== undefined &&
      (!Array.isArray(s.playerAttackContexts) ||
        s.playerAttackContexts.some(
          (c) =>
            !c ||
            typeof c.enemyId !== "string" ||
            !c.enemyId ||
            !integer(c.player) ||
            c.player < 0 ||
            c.player >= seatCount ||
            (inheritedSeatCount === undefined &&
              !s.queue?.some(
                (e) =>
                  e.kind === "playerAttackContextEnd" &&
                  e.target === c.enemyId &&
                  e.player === c.player,
              )),
        ))
    )
      return false;
    const codes = (v: unknown): v is string[] =>
      Array.isArray(v) &&
      v.every(
        (c) =>
          typeof c === "string" && SCRIPTED.has(c) && c !== DREAD.reanimated,
      );
    const customList = (v: unknown) => {
      if (!v || typeof v !== "object" || Array.isArray(v)) return false;
      try {
        validateDeckList(v as Record<string, number>);
        return true;
      } catch {
        return false;
      }
    };
    if (
      s.rangerReserves !== undefined &&
      (!s.rangerReserves ||
        typeof s.rangerReserves !== "object" ||
        Array.isArray(s.rangerReserves) ||
        Object.entries(s.rangerReserves).some(
          ([p, n]) =>
            !/^\d+$/.test(p) ||
            +p >= seatCount ||
            !integer(n) ||
            n < 0 ||
            n > 3,
        ))
    )
      return false;
    if (
      s.batch4WindReserves !== undefined &&
      (!s.batch4WindReserves ||
        typeof s.batch4WindReserves !== "object" ||
        Array.isArray(s.batch4WindReserves) ||
        Object.entries(s.batch4WindReserves).some(
          ([p, n]) =>
            !/^\d+$/.test(p) ||
            +p >= seatCount ||
            !integer(n) ||
            n < 0 ||
            n > 3,
        ))
    )
      return false;
    if (
      s.eredEagleReserves !== undefined &&
      (!s.eredEagleReserves ||
        typeof s.eredEagleReserves !== "object" ||
        Array.isArray(s.eredEagleReserves) ||
        Object.entries(s.eredEagleReserves).some(
          ([p, n]) =>
            !/^\d+$/.test(p) ||
            +p >= seatCount ||
            !integer(n) ||
            n < 0 ||
            n > 3,
        ))
    )
      return false;
    if (
      s.deck?.some((code) => hasEncounterKeyword(card(code))) ||
      s.hand?.some((u) => hasEncounterKeyword(card(u.code)))
    )
      return false;
    if (
      s.wrathBombadilReserves !== undefined &&
      (!s.wrathBombadilReserves ||
        typeof s.wrathBombadilReserves !== "object" ||
        Array.isArray(s.wrathBombadilReserves) ||
        Object.entries(s.wrathBombadilReserves).some(
          ([p, n]) =>
            !/^\d+$/.test(p) ||
            +p >= seatCount ||
            !integer(n) ||
            n < 0 ||
            n > 3,
        ))
    )
      return false;
    const knownQuest = (code: unknown) =>
      typeof code === "string" &&
      ["quest", "player-side-quest", "encounter-side-quest"].includes(
        card(code).type_code,
      );
    if (
      s.sideQuestSelections !== undefined &&
      (!s.sideQuestSelections ||
        typeof s.sideQuestSelections !== "object" ||
        Array.isArray(s.sideQuestSelections) ||
        Object.entries(s.sideQuestSelections).some(
          ([key, v]) =>
            !key ||
            key.length > 100 ||
            !v ||
            typeof v.id !== "string" ||
            !v.id ||
            typeof v.code !== "string" ||
            !SCRIPTED.has(v.code) ||
            !["player-side-quest", "encounter-side-quest"].includes(
              card(v.code).type_code,
            ) ||
            (v.defeated !== undefined && typeof v.defeated !== "boolean") ||
            (v.phase !== undefined &&
              ![
                "setup",
                "resource",
                "planning",
                "quest",
                "staging",
                "travel",
                "encounter",
                "defense",
                "attack",
                "refresh",
              ].includes(v.phase)),
        ))
    )
      return false;
    const validAttachment = (a: Attachment) =>
      !!a &&
      typeof a.id === "string" &&
      (a.controller === undefined ||
        (integer(a.controller) &&
          a.controller >= 0 &&
          a.controller < seatCount)) &&
      SCRIPTED.has(a.code) &&
      typeof a.exhausted === "boolean" &&
      (a.resourceTokens === undefined ||
        (integer(a.resourceTokens) && a.resourceTokens >= 0)) &&
      (a.facedown === undefined || typeof a.facedown === "boolean") &&
      a.namelessCard === undefined &&
      a.heroCard === undefined &&
      (a.blanked === undefined || typeof a.blanked === "boolean") &&
      (a.owner === undefined ||
        (integer(a.owner) && a.owner >= 0 && a.owner < seatCount));
    const validAttackExtension = (c: NonNullable<GameState["combat"]>) =>
      [
        c.riverPursuitOnKill,
        c.dorwinionUnderGuard,
        c.doomTributeOnKill,
        c.wrathReturnHighest,
        c.wrathExtraAttacks,
      ].every((n) => n === undefined || (integer(n) && n >= 0)) &&
      (c.wrathKilledPlayers === undefined ||
        (Array.isArray(c.wrathKilledPlayers) &&
          c.wrathKilledPlayers.every(
            (p) => integer(p) && p >= 0 && p < seatCount,
          ) &&
          new Set(c.wrathKilledPlayers).size ===
            c.wrathKilledPlayers.length)) &&
      [
        c.dorwinionKilledCharacter,
        c.dorwinionKilledAlly,
        c.doomUlchor,
        c.doomKilledCharacter,
        c.lakeKilled,
        c.lakeLeap,
        c.lakeReckless,
        c.lakeManor,
        c.spReturn,
        c.spPathless,
        c.ffUponUs,
        c.ffPain,
        c.ffDestroyed,
        c.seBanks,
        c.seDestroyed,
        c.otfStrange,
        c.otfDestroyed,
        c.otfReturn,
        c.noDamage,
        c.rgsHowling,
        c.rgsDestroyed,
        c.jtdUruk,
        c.jtdFool,
        c.jtdDestroyed,
        c.btfGrowing,
        c.nmDestroyed,
        c.nmUndefended,
        c.fbChill,
        c.fbNorth,
        c.uhOrders,
        c.uhKilled,
        c.hdKilled,
      ].every((b) => b === undefined || typeof b === "boolean") &&
      (c.uhKillPursuit === undefined ||
        (integer(c.uhKillPursuit) && c.uhKillPursuit >= 0)) &&
      (c.hdKillProgress === undefined ||
        (integer(c.hdKillProgress) && c.hdKillProgress >= 0)) &&
      (c.riKillDiscard === undefined ||
        (Array.isArray(c.riKillDiscard) &&
          c.riKillDiscard.every((n) => Number.isInteger(n) && n >= 0))) &&
      (c.pomMireOnKill === undefined || typeof c.pomMireOnKill === "boolean") &&
      [c.jtcKilled, c.jtcReturnOnKill, c.jtcGateOnKill, c.jtcGateAfter].every(
        (flag) => flag === undefined || typeof flag === "boolean",
      ) &&
      (c.slDiscardOnKill === undefined ||
        typeof c.slDiscardOnKill === "boolean") &&
      (c.gcNoPhantom === undefined || typeof c.gcNoPhantom === "boolean") &&
      [
        c.sgPort,
        c.sgPirate,
        c.sgRaiding,
        c.pfReturnOnKill,
        c.pfDart,
        c.pfRuin,
        c.cuReturnOnKill,
        c.cuRevealOnKill,
        c.bgNextPlayer,
        c.bgTrollKill,
      ].every((flag) => flag === undefined || typeof flag === "boolean") &&
      (c.fbVictims === undefined ||
        (Array.isArray(c.fbVictims) &&
          c.fbVictims.every((n) => Number.isInteger(n) && n >= 0))) &&
      (c.attackResolved === undefined ||
        typeof c.attackResolved === "boolean") &&
      (c.freshConsideredShadows === undefined ||
        typeof c.freshConsideredShadows === "boolean") &&
      (c.wilderAssaultOnKill === undefined ||
        (integer(c.wilderAssaultOnKill) && c.wilderAssaultOnKill >= 0)) &&
      (c.wilderKilledCharacter === undefined ||
        typeof c.wilderKilledCharacter === "boolean") &&
      (c.wilderDiscardAlly === undefined ||
        (integer(c.wilderDiscardAlly) && c.wilderDiscardAlly >= 0)) &&
      (c.wilderPackAttacks === undefined ||
        (integer(c.wilderPackAttacks) && c.wilderPackAttacks >= 0)) &&
      (c.heathSpiderDamageIds === undefined ||
        (Array.isArray(c.heathSpiderDamageIds) &&
          new Set(c.heathSpiderDamageIds).size ===
            c.heathSpiderDamageIds.length &&
          c.heathSpiderDamageIds.every((id) => typeof id === "string"))) &&
      (c.damagedDefenders === undefined ||
        (Array.isArray(c.damagedDefenders) &&
          c.damagedDefenders.every((id) => typeof id === "string"))) &&
      (c.immediatePreviousShadows === undefined ||
        codes(c.immediatePreviousShadows)) &&
      (c.immediatePreviousFaceupShadows === undefined ||
        (Array.isArray(c.immediatePreviousFaceupShadows) &&
          c.immediatePreviousFaceupShadows.length ===
            c.immediatePreviousShadows?.length &&
          c.immediatePreviousFaceupShadows.every(
            (v) => typeof v === "boolean",
          ))) &&
      (c.bloodKilledPlayers === undefined ||
        (Array.isArray(c.bloodKilledPlayers) &&
          c.bloodKilledPlayers.every(
            (v) =>
              v &&
              integer(v.player) &&
              v.player >= 0 &&
              v.player < (s.table?.seats.length ?? 1) &&
              typeof v.shadows === "boolean",
          ))) &&
      (c.dikeDestroyedPlayers === undefined ||
        (Array.isArray(c.dikeDestroyedPlayers) &&
          c.dikeDestroyedPlayers.every(
            (p) => integer(p) && p >= 0 && p < seatCount,
          ))) &&
      (c.immediatePreviousRevealedShadowCount === undefined ||
        (integer(c.immediatePreviousRevealedShadowCount) &&
          c.immediatePreviousRevealedShadowCount >= 0 &&
          c.immediatePreviousRevealedShadowCount <=
            (c.immediatePreviousShadows?.length ?? 0))) &&
      (c.cityKilledAllyCosts === undefined ||
        (Array.isArray(c.cityKilledAllyCosts) &&
          c.cityKilledAllyCosts.every(
            (value) => integer(value) && value >= 0,
          ))) &&
      (c.cityHoldLine === undefined ||
        (c.cityHoldLine &&
          Array.isArray(c.cityHoldLine.defenderIds) &&
          c.cityHoldLine.defenderIds.length <= 3 &&
          c.cityHoldLine.defenderIds.every(
            (id) => typeof id === "string" && id.length > 0,
          ) &&
          new Set(c.cityHoldLine.defenderIds).size ===
            c.cityHoldLine.defenderIds.length &&
          Array.isArray(c.cityHoldLine.damagedIds) &&
          c.cityHoldLine.damagedIds.every((id) =>
            c.cityHoldLine!.defenderIds.includes(id),
          ) &&
          new Set(c.cityHoldLine.damagedIds).size ===
            c.cityHoldLine.damagedIds.length &&
          typeof c.cityHoldLine.readyPaid === "boolean")) &&
      [
        c.celebCaptureDestroyed,
        c.ninLoseProgressOnKill,
        c.ninKilledCharacter,
        c.redirectedToEnemy,
        c.amonDinKilledCharacter,
        c.bloodTurnOnKill,
        c.morgulProgressOnKill,
        c.morgulKilledCharacter,
        c.osgiliathReturnIfKilled,
        c.osgiliathUndefended,
        c.fateBottomOnAllyKill,
        c.cobasRamming,
        c.voyageCharacterKilled,
        c.voyageShipDamaged,
        c.raidKilledCharacter,
        c.nrdInfiltration,
        c.ntdKnightReturn,
        c.ncbReturn,
        c.ncoFury,
        c.immediatePendingDeclaration,
        c.immediatePreviousShadowCancelsDamage,
        c.immediatePreviousShadowCancelsCombatDamage,
        c.chetwoodAllyKilled,
        c.weatherCharacterKilled,
        c.dikeCharacterKilled,
        c.chetwoodReturnOnAllyKill,
        c.chetwoodReturnAfterAttack,
        c.wastesCharacterKilled,
        c.gramCaptureDamage,
        c.mordorDestroyedCharacter,
        c.mumakilKilledCharacter,
        c.mumakilSavageReturn,
        c.raceHaradDestroyedCharacter,
        c.raceHaradReturnToOrcs,
        c.beneathSandsPoisonShadow,
        c.desertPoisonShadow,
        c.blackSerpentChaos,
        c.porosPoisonShadow,
        c.wildsBlankShadow,
        c.wildsDiscardAlly,
        (c as { eredPoolBlankShadow?: boolean }).eredPoolBlankShadow,
        (c as { eredPoolDiscardAlly?: boolean }).eredPoolDiscardAlly,
        c.wildsCannotReady,
        c.cancelCombatDamage,
        c.ulfastKilled,
        c.ashKilled,
        c.ashWolf,
        c.ashTroll,
        c.wainRacerKilled,
        c.wainReturnOnKill,
      ].every((v) => v === undefined || typeof v === "boolean") &&
      ((c as typeof c & { druadanReturnCount?: number }).druadanReturnCount ===
        undefined ||
        (integer(
          (c as typeof c & { druadanReturnCount?: number }).druadanReturnCount,
        ) &&
          (c as typeof c & { druadanReturnCount?: number })
            .druadanReturnCount! >= 0)) &&
      [
        c.cityWatchShadows,
        c.mordorSavageShadows,
        c.mordorAdditionalAttacks,
        c.raceHaradPursuerShadows,
        c.blackSerpentKilled,
        c.blackSerpentQuarter,
        c.porosKilled,
        c.porosDangerShadows,
        c.porosThreatShadows,
        c.wildsGuardDefense,
        c.umbarKilled,
        c.umbarInjuredShadows,
        c.cityBelfalasShadows,
        c.crownTimeOnKill,
        c.weatherRuinsThreat,
        c.dikeRevealOnCharacterKill,
        c.celebExcessCopies,
        c.celebThreatCopies,
        c.celebAllyCostCopies,
        c.tharbadDamageThreat,
        c.trialsGuardianThreat,
        c.trialsTimeOnKill,
        c.fordsExtraAttacks,
        c.fordsTimeOnKill,
        c.extraAttacks,
        c.ulfastAgent,
        c.ashExcess,
        c.ashDiscardOnKill,
        c.ashAttachmentOnKill,
        c.wainDamageOnKill,
        c.ulfastExcess,
        c.ulfastUnderGuard,
        c.timeOnKill,
        c.wastesNextPlayerAttacks,
        c.wastesExtraAttacks,
        c.wastesRemoveQuestOnKill,
        c.dreadReanimateOnKill,
        c.dreadRevealOnKill,
        c.rhudaurProgressPerDamage,
        c.rhudaurDestroyedWill,
        c.rhudaurCovenantShadows,
        c.carnFlipAfter,
        c.carnExtraAttacks,
        c.carnVileSearch,
        c.voyageShiftOnCharacterKilled,
        c.voyageShiftOnShipDamaged,
        c.voyageExcessCopies,
        c.raidFiresOnKill,
        c.templeRainOnKill,
        c.nmThreatOnKill,
        c.nmClearOnKill,
        c.nmEngageCarrier,
        c.nmHandDiscardOnKill,
        c.nmHandRefillOnKill,
        c.nmEngageNext,
        c.nmBladeTip,
        c.nmLifeOnKill,
        c.nmLocationOnKill,
        c.nmLocationsOnKill,
        c.nmDiscardPerDamage,
        c.nmUndeadHealOnKill,
        c.nmLifeDrain,
        c.nmReturnAfter,
        c.nmPowerOnKill,
        c.nmAttackAgain,
        c.nmMireOnKill,
        c.nmExcess,
        c.nlrStench,
        c.nfcGetaway,
        c.ncoAlarm,
      ].every((v) => v === undefined || (integer(v) && v >= 0)) &&
      (c.dreadKilled === undefined ||
        (Array.isArray(c.dreadKilled) &&
          c.dreadKilled.every(
            (u) =>
              !!u &&
              typeof u.id === "string" &&
              SCRIPTED.has(u.code) &&
              [u.player, u.owner].every(
                (p) => integer(p) && p >= 0 && p < seatCount,
              ),
          ))) &&
      (c.carnKilledAllies === undefined ||
        (Array.isArray(c.carnKilledAllies) &&
          c.carnKilledAllies.every(
            (code) => SCRIPTED.has(code) && card(code).type_code === "ally",
          ))) &&
      (c.amonDinShadowVillagers === undefined ||
        (integer(c.amonDinShadowVillagers) && c.amonDinShadowVillagers >= 0)) &&
      (c.damageDealt === undefined ||
        (integer(c.damageDealt) && c.damageDealt >= 0)) &&
      (c.celebCapturedIds === undefined ||
        (Array.isArray(c.celebCapturedIds) &&
          c.celebCapturedIds.every((id) => typeof id === "string"))) &&
      (c.ninDefensePenalties === undefined ||
        (!!c.ninDefensePenalties &&
          typeof c.ninDefensePenalties === "object" &&
          !Array.isArray(c.ninDefensePenalties) &&
          Object.values(c.ninDefensePenalties).every(
            (n) => integer(n) && n >= 0,
          ))) &&
      (c.defenseBonuses === undefined ||
        (!!c.defenseBonuses &&
          typeof c.defenseBonuses === "object" &&
          !Array.isArray(c.defenseBonuses) &&
          Object.values(c.defenseBonuses).every(
            (n) => integer(n) && n >= 0,
          ))) &&
      (c.desperateDefenderIds === undefined ||
        (Array.isArray(c.desperateDefenderIds) &&
          c.desperateDefenderIds.every((id) => typeof id === "string") &&
          new Set(c.desperateDefenderIds).size ===
            c.desperateDefenderIds.length)) &&
      (c.fwpBeregond === undefined ||
        (!!c.fwpBeregond &&
          typeof c.fwpBeregond === "object" &&
          !Array.isArray(c.fwpBeregond) &&
          Object.values(c.fwpBeregond).every((n) => integer(n) && n >= 0)));
    const validUnit = (u: Unit) =>
      (u?.fwpImrahilHero === undefined ||
        (u.fwpImrahilHero === true && u.code === "145005")) &&
      (u?.eredThalionHero === undefined ||
        (typeof u.eredThalionHero === "boolean" &&
          u.code === "19065" &&
          (!u.eredThalionHero ||
            (!u.blanked &&
              (s.victoryCards ?? []).filter((code) =>
                ["player-side-quest", "encounter-side-quest"].includes(
                  card(code).type_code,
                ),
              ).length >= 3)))) &&
      (u.cobasShipObjective === undefined ||
        (u.cobasShipObjective === true &&
          ((s.scenarioId === "a-storm-on-cobas-haven" &&
            u.code === COBAS.skirmisher) ||
            (s.scenarioId === "the-hunt-for-the-dreadnaught" &&
              u.code === HD.skirmisher)))) &&
      (u.raceHaradArea === undefined ||
        (typeof u.raceHaradArea === "boolean" &&
          s.scenarioId === "race-across-harad")) &&
      (u.stormcallerArea === undefined ||
        (typeof u.stormcallerArea === "boolean" &&
          s.scenarioId === "flight-of-the-stormcaller")) &&
      (u.timeCounters === undefined ||
        (integer(u.timeCounters) &&
          u.timeCounters >= 0 &&
          u.timeCounters <=
            Math.max(
              chetwoodSideTime(u.code),
              weatherSideTime(u.code),
              gramSideTime(u.code),
              dikeLocationTimeLimit(s, u.code, seatCount),
              guardianTimeLimit(u.code),
              printedLocationTime(u.code),
              dreadSideTime(u.code),
            ))) &&
      [
        u?.resourcesSpentRound,
        u?.ignoreThreatRound,
        u?.roundDefense,
        u?.raidCombatResourceBonus,
      ].every((n) => n === undefined || (integer(n) && n >= 0)) &&
      u &&
      typeof u.id === "string" &&
      (u.controller === undefined ||
        (integer(u.controller) &&
          u.controller >= 0 &&
          u.controller < seatCount)) &&
      (u.noEngagementRound === undefined ||
        (integer(u.noEngagementRound) && u.noEngagementRound >= 1)) &&
      [
        u.shadowCancelsDamage,
        u.shadowCancelsCombatDamage,
        u.roundCannotTakeDamage,
        u.immuneToPlayerEffects,
        u.flipped,
        u.printedKeywordsPreserved,
        u.printedTraitsPreserved,
        u.noResourceIcons,
      ].every((v) => v === undefined || typeof v === "boolean") &&
      (u.blanked === undefined || typeof u.blanked === "boolean") &&
      (u.owner === undefined ||
        (integer(u.owner) && u.owner >= 0 && u.owner < seatCount)) &&
      (u.consideredEnemyAttackedBy === undefined ||
        (Array.isArray(u.consideredEnemyAttackedBy) &&
          new Set(u.consideredEnemyAttackedBy).size ===
            u.consideredEnemyAttackedBy.length &&
          u.consideredEnemyAttackedBy.every(
            (i) => integer(i) && i >= 0 && i < seatCount,
          ))) &&
      (u.attackedBy === undefined ||
        (Array.isArray(u.attackedBy) &&
          u.attackedBy.every((i) => integer(i) && i >= 0 && i <= 3))) &&
      (u.preventedAttacks === undefined ||
        (Array.isArray(u.preventedAttacks) &&
          new Set(u.preventedAttacks).size === u.preventedAttacks.length &&
          u.preventedAttacks.every((i) => integer(i) && i >= 0 && i <= 3))) &&
      (u.phaseResourceIcons === undefined ||
        (Array.isArray(u.phaseResourceIcons) &&
          u.phaseResourceIcons.every((icon) =>
            ["leadership", "spirit", "tactics", "lore"].includes(icon),
          ))) &&
      [u.dynamicTraits, u.dynamicKeywords].every(
        (v) =>
          v === undefined ||
          (Array.isArray(v) &&
            v.every((k) => typeof k === "string" && k.length <= 80)),
      ) &&
      (u.roundKeywords === undefined ||
        (Array.isArray(u.roundKeywords) &&
          u.roundKeywords.every((keyword) =>
            ["Sentinel", "Ranged"].includes(keyword),
          ))) &&
      [
        u.tempWill,
        u.tempAttack,
        u.tempDefense,
        u.tempThreat,
        u.tempEngagement,
        u.roundAttack,
        u.roundWill,
      ].every((n) => n === undefined || integer(n)) &&
      SCRIPTED.has(u.code) &&
      [u.damage, u.progress, u.resources, u.boost].every(integer) &&
      u.damage >= 0 &&
      u.progress >= 0 &&
      u.resources >= 0 &&
      typeof u.exhausted === "boolean" &&
      typeof u.committed === "boolean" &&
      typeof u.attacked === "boolean" &&
      Array.isArray(u.attachments) &&
      u.attachments.every(
        (a) =>
          typeof a.id === "string" &&
          (a.controller === undefined ||
            (integer(a.controller) &&
              a.controller >= 0 &&
              a.controller < seatCount)) &&
          SCRIPTED.has(a.code) &&
          typeof a.exhausted === "boolean" &&
          (a.dynamicTraits === undefined ||
            (Array.isArray(a.dynamicTraits) &&
              a.dynamicTraits.every(
                (t) => typeof t === "string" && t.length <= 80,
              ))) &&
          (a.resourceTokens === undefined ||
            (integer(a.resourceTokens) && a.resourceTokens >= 0)) &&
          (a.facedown === undefined || typeof a.facedown === "boolean") &&
          // A card from the top of a player's deck feeds any Nameless enemy
          // (a Nightmare Deck's too).
          (a.namelessCard === undefined ||
            (a.namelessCard === true &&
              (card(u.code).traits ?? "")
                .split(".")
                .some((t) => t.trim() === "Nameless"))) &&
          // Thorongil's hero card: a hero card of the collection.
          (a.heroCard === undefined ||
            (a.code === THORONGIL && thorongilHeroCard(a.heroCard))) &&
          (a.blanked === undefined || typeof a.blanked === "boolean") &&
          (a.owner === undefined ||
            (integer(a.owner) && a.owner >= 0 && a.owner < seatCount)),
      ) &&
      (u.roundThreat === undefined ||
        (integer(u.roundThreat) && u.roundThreat >= 0)) &&
      (u.morgulExtraAttacks === undefined ||
        (integer(u.morgulExtraAttacks) && u.morgulExtraAttacks >= 0)) &&
      codes(u.shadows) &&
      (u.faceupShadows === undefined ||
        (Array.isArray(u.faceupShadows) &&
          u.faceupShadows.length === u.shadows.length &&
          u.faceupShadows.every((x) => typeof x === "boolean"))) &&
      (u.revealedShadowCount === undefined ||
        (integer(u.revealedShadowCount) &&
          u.revealedShadowCount >= 0 &&
          u.revealedShadowCount <= u.shadows.length)) &&
      (u.guarding === undefined || typeof u.guarding === "string") &&
      (u.cobasGuarding === undefined ||
        (((s.scenarioId === "a-storm-on-cobas-haven" &&
          u.code === COBAS.heavy) ||
          (s.scenarioId === "lost-in-mirkwood" &&
            u.code === WILDS_RHOVANION.patrol)) &&
          Array.isArray(u.cobasGuarding) &&
          u.cobasGuarding.length > 0 &&
          u.cobasGuarding.every(
            (id) => typeof id === "string" && id !== u.guarding,
          ) &&
          new Set(u.cobasGuarding).size === u.cobasGuarding.length)) &&
      (u.facedownCardId === undefined ||
        (typeof u.facedownCardId === "string" && !!u.facedownCard)) &&
      (u.facedownCard === undefined ||
        (SCRIPTED.has(u.facedownCard) &&
          card(u.facedownCard).sphere_code !== "encounter")) &&
      (u.code !== DREAD.reanimated ||
        (s.scenarioId === "the-dread-realm" &&
          typeof u.facedownCard === "string" &&
          u.facedownCardId === u.id &&
          integer(u.owner) &&
          u.owner! >= 0 &&
          u.owner! < seatCount));
    if (
      s.threatAttachments !== undefined &&
      (!Array.isArray(s.threatAttachments) ||
        s.threatAttachments.filter((a) => a?.code !== NIGHTMARE_AA.allIsLost)
          .length > 1 ||
        !s.threatAttachments.every(
          (a) =>
            validAttachment(a) &&
            (a.code === ANGMAR.favor ||
              // All is Lost (The Dread Realm's Nightmare Deck): an encounter
              // card on the first player's threat dial, any number of copies.
              (a.code === NIGHTMARE_AA.allIsLost &&
                s.scenarioId === "the-dread-realm" &&
                !!s.nightmareMode &&
                a.controller === undefined) ||
              (a.code === GC.fear &&
                // Overcome by Fear stays on the threat dials the Lord of the
                // Rings campaign records after The Passing of the Grey Company
                // (a seat is checked without the campaign; the table's check
                // below covers every seat).
                (s.scenarioId === GREY_COMPANY_SCENARIO ||
                  s.campaign?.kind === "saga" ||
                  inheritedSeatCount !== undefined))) &&
            !a.facedown &&
            (a.controller === undefined ||
              inheritedSeatCount !== undefined ||
              a.controller === (s.table?.active ?? 0)),
        ))
    )
      return false;
    if (
      s.pendingPlayerPlays !== undefined &&
      (!Array.isArray(s.pendingPlayerPlays) ||
        !s.pendingPlayerPlays.every(
          (entry) =>
            entry &&
            validUnit(entry.unit) &&
            card(entry.unit.code).sphere_code !== "encounter" &&
            ["ally", "attachment", "event", "player-side-quest"].includes(
              card(entry.unit.code).type_code,
            ) &&
            integer(entry.player) &&
            entry.player >= 0 &&
            entry.player < seatCount &&
            [entry.effectiveCost, entry.amount].every(
              (n) => typeof n === "number" && Number.isFinite(n) && n >= 0,
            ) &&
            [entry.played, entry.fromHand, entry.bottom].every(
              (b) => typeof b === "boolean",
            ) &&
            (entry.target === undefined || typeof entry.target === "string"),
        ))
    )
      return false;
    if (
      s.encounterHiddenHands !== undefined &&
      (!s.encounterHiddenHands ||
        typeof s.encounterHiddenHands !== "object" ||
        Array.isArray(s.encounterHiddenHands) ||
        Object.entries(s.encounterHiddenHands).some(
          ([p, list]) =>
            !/^c\d+$/.test(p) ||
            !Array.isArray(list) ||
            !list.every(
              (u) => validUnit(u) && card(u.code).sphere_code !== "encounter",
            ),
        ))
    )
      return false;
    if (inheritedSeatCount === undefined && s.encounterHiddenHands) {
      const rescues = [
        ...(s.queue ?? []),
        ...(s.choice?.options.flatMap((option) => option.effects) ?? []),
      ];
      for (const [id, list] of Object.entries(s.encounterHiddenHands))
        if (
          list.length &&
          !globalUnits(s).some(
            (u) => u.id === id && u.code === CHETWOOD.wilderness,
          ) &&
          !rescues.some(
            (e) =>
              e.kind === "chetRescueCards" &&
              e.target === id &&
              e.code === CHETWOOD.wilderness,
          )
        )
          return false;
    }
    if (s.removedEncounter !== undefined && !codes(s.removedEncounter))
      return false;
    if (
      s.resolvingEvents !== undefined &&
      (!Array.isArray(s.resolvingEvents) ||
        !s.resolvingEvents.every(
          (event) =>
            event &&
            (event.fromHand === undefined ||
              typeof event.fromHand === "boolean") &&
            validUnit(event.unit) &&
            (event.unit.owner === undefined || event.unit.owner < seatCount) &&
            card(event.unit.code).type_code === "event" &&
            integer(event.player) &&
            event.player >= 0 &&
            event.player < seatCount &&
            [
              "discard",
              "bottom",
              "removed",
              "victory",
              "hand",
              "spent",
            ].includes(event.destination) &&
            (event.destination !== "spent" ||
              (event.unit.code === "12119" &&
                !!s.victoryCards?.includes("12119")) ||
              (event.unit.code === "22005" &&
                !!s.victoryCards?.includes("22005")) ||
              !!s.roamRhovanion?.storedCards?.some(
                (entry) =>
                  entry.player === event.player &&
                  entry.cards.some(
                    (u) => u.id === event.unit.id && u.code === event.unit.code,
                  ),
              ) ||
              !!s.fateWilderland?.storedCards?.some(
                (entry) =>
                  entry.player === event.player &&
                  entry.cards.some(
                    (u) => u.id === event.unit.id && u.code === event.unit.code,
                  ),
              ) ||
              !!s.wildsRhovanion?.storedCards?.some(
                (entry) =>
                  entry.player === event.player &&
                  entry.cards.some(
                    (u) => u.id === event.unit.id && u.code === event.unit.code,
                  ),
              ) ||
              !!s.eredPool?.stored?.some(
                (entry) =>
                  entry.player === event.player &&
                  entry.cards.some(
                    (u) => u.id === event.unit.id && u.code === event.unit.code,
                  ),
              )),
        ))
    )
      return false;
    if (
      s.version !== 2 ||
      (s.fog !== undefined && (!integer(s.fog) || s.fog < 0)) ||
      (s.emynMuilTreacherySeen !== undefined &&
        typeof s.emynMuilTreacherySeen !== "boolean") ||
      (s.pendingWolfReturns !== undefined &&
        (!Array.isArray(s.pendingWolfReturns) ||
          !s.pendingWolfReturns.every((code) => code === "01081"))) ||
      (!BUILT_IN_DECKS.some((d) => d.id === s.deckId) &&
        s.deckId !== "custom") ||
      (s.easyMode !== undefined && typeof s.easyMode !== "boolean") ||
      // Nightmare mode: a supported Nightmare Deck, never with easy mode; in
      // campaign mode, each chapter of a Nightmare Lord of the Rings campaign
      // whose Nightmare Deck is supported, and no other.
      (s.nightmareMode !== undefined &&
        (s.nightmareMode !== true ||
          !nightmareSupported(s.scenarioId) ||
          !!s.easyMode)) ||
      (s.playMode === "campaign" &&
        ((s.campaign?.nightmare !== undefined &&
          (s.campaign.nightmare !== true ||
            !isSagaCampaign(s.campaign) ||
            !!s.easyMode)) ||
          !!s.nightmareMode !==
            (!!s.campaign?.nightmare && nightmareSupported(s.scenarioId)))) ||
      (s.customDeck !== undefined && !customList(s.customDeck)) ||
      (s.earlyAttackPlayers !== undefined &&
        (s.phase !== "attack" ||
          !Array.isArray(s.earlyAttackPlayers) ||
          !s.earlyAttackPlayers.length ||
          new Set(s.earlyAttackPlayers).size !== s.earlyAttackPlayers.length ||
          !s.earlyAttackPlayers.every(
            (i) => integer(i) && i >= 0 && i < (s.table?.seats.length ?? 1),
          ))) ||
      (s.startingThreat !== undefined &&
        (!integer(s.startingThreat) || s.startingThreat < 0)) ||
      (s.victoryCards !== undefined && !codes(s.victoryCards)) ||
      (s.playerAbilitySources !== undefined &&
        (!Array.isArray(s.playerAbilitySources) ||
          s.playerAbilitySources.length > 100 ||
          !s.playerAbilitySources.every(
            (frame) =>
              frame &&
              typeof frame.source === "string" &&
              frame.source.length > 0 &&
              typeof frame.code === "string" &&
              SCRIPTED.has(frame.code),
          ))) ||
      !Array.isArray(s.used) ||
      !s.used.every((x) => typeof x === "string") ||
      typeof s.standTogether !== "boolean"
    )
      return false;
    if (
      inheritedSeatCount === undefined &&
      !s.setupPending &&
      (!validateFortressNurn(s, validUnit as (v: unknown) => boolean) ||
        !validateMassing(s, validUnit as (v: unknown) => boolean) ||
        !validateWeMustAway(s, validUnit as (v: unknown) => boolean) ||
        !validateMistyMountains(s, validUnit as (v: unknown) => boolean) ||
        !validateDungeonsDeep(s, validUnit as (v: unknown) => boolean) ||
        !validateFliesSpiders(s, validUnit as (v: unknown) => boolean) ||
        !validateLonelyMountain(s, validUnit as (v: unknown) => boolean) ||
        !validateBattleFiveArmies(s, validUnit as (v: unknown) => boolean) ||
        !validateLakeTown(s, validUnit as (v: unknown) => boolean) ||
        !validateShadowPast(s, validUnit as (v: unknown) => boolean) ||
        !validateKnifeDark(s, validUnit as (v: unknown) => boolean) ||
        !validateFlightFord(s, validUnit as (v: unknown) => boolean) ||
        !validateStoneErech(s, validUnit as (v: unknown) => boolean) ||
        !validateOldForest(s, validUnit as (v: unknown) => boolean) ||
        !validateRingSouth(s, validUnit as (v: unknown) => boolean) ||
        !validateJourneyDark(s, validUnit as (v: unknown) => boolean) ||
        !validateBreakingFellowship(s, validUnit as (v: unknown) => boolean) ||
        !validateFogBarrow(s, validUnit as (v: unknown) => boolean) ||
        !validateUrukHai(s, validUnit as (v: unknown) => boolean) ||
        !validateHelmsDeep(s, validUnit as (v: unknown) => boolean) ||
        !validateRoadIsengard(s, validUnit as (v: unknown) => boolean) ||
        !validatePassageMarshes(s, validUnit as (v: unknown) => boolean) ||
        !validateCrossRoads(s, validUnit as (v: unknown) => boolean) ||
        !validateShelobLair(s, validUnit as (v: unknown) => boolean) ||
        !validateGreyCompany(s, validUnit as (v: unknown) => boolean) ||
        !validateSiegeGondor(s, validUnit as (v: unknown) => boolean) ||
        !validatePelennorFields(s, validUnit as (v: unknown) => boolean) ||
        !validateCirithUngol(s, validUnit as (v: unknown) => boolean) ||
        !validateBlackGate(s, validUnit as (v: unknown) => boolean) ||
        !validateMountDoom(s, validUnit as (v: unknown) => boolean) ||
        !validateOath(s, validUnit as (v: unknown) => boolean) ||
        !validateRuinsBelegost(s, validUnit as (v: unknown) => boolean) ||
        !validatePrancingPony(s, validUnit as (v: unknown) => boolean) ||
        !validateAnnuminas(s, validUnit as (v: unknown) => boolean) ||
        !validateAttackDolGuldur(s, validUnit as (v: unknown) => boolean) ||
        !validateCaves(s, validUnit as (v: unknown) => boolean) ||
        !validateWizardsQuest(s, validUnit as (v: unknown) => boolean) ||
        !validateWoodlandRealm(s, validUnit as (v: unknown) => boolean) ||
        !validateMinesMoria(s, validUnit as (v: unknown) => boolean) ||
        !validateEscapeKhazad(s, validUnit as (v: unknown) => boolean) ||
        !validateHuntDreadnaught(s, validUnit as (v: unknown) => boolean) ||
        !validateLandSorrow(s, validUnit as (v: unknown) => boolean) ||
        !validateAsh(s, validUnit as (v: unknown) => boolean) ||
        !validateWainriders(s, validUnit as (v: unknown) => boolean, (c) =>
          SCRIPTED.has(c),
        ) ||
        !validateUlfast(s, validUnit as (v: unknown) => boolean) ||
        !validateWrathRuin(s, validUnit as (v: unknown) => boolean) ||
        !validateRiverRunning(s, validUnit as (v: unknown) => boolean) ||
        !validateDangerDorwinion(s, validUnit as (v: unknown) => boolean) ||
        !validateTempleDoom(s, validUnit as (v: unknown) => boolean) ||
        !validateVoyage(s, validUnit as (value: unknown) => boolean) ||
        !validateFateNumenor(s, validUnit as (value: unknown) => boolean) ||
        !validateRaidGreyHavens(s, validUnit as (value: unknown) => boolean) ||
        !validateStormcaller(s, validUnit as (value: unknown) => boolean) ||
        !validateDepths(s, validUnit as (value: unknown) => boolean) ||
        !validateTemple(s, validUnit as (value: unknown) => boolean) ||
        !validateDrowned(s, validUnit as (value: unknown) => boolean) ||
        !validateCobas(s, validUnit as (value: unknown) => boolean) ||
        !validateCity(s, validUnit as (value: unknown) => boolean) ||
        !validateUmbar(s, validUnit as (value: unknown) => boolean) ||
        !validateDesertCrossing(s, validUnit as (value: unknown) => boolean) ||
        !validateMordor(s, validUnit as (value: unknown) => boolean) ||
        !validateMumakil(s, validUnit as (value: unknown) => boolean) ||
        !validateRaceHarad(s, validUnit as (value: unknown) => boolean) ||
        !validateBeneathSands(s, validUnit as (value: unknown) => boolean) ||
        !validateBlackSerpent(s, validUnit as (value: unknown) => boolean) ||
        !validateCirithGurat(
          s,
          validUnit as (value: unknown) => boolean,
          (code) => card(code).type_code,
        ) ||
        !validateCrossingsPoros(s, validUnit as (value: unknown) => boolean) ||
        !validateWildsRhovanion(s, validUnit as (value: unknown) => boolean) ||
        !validEredPool(s, validUnit as (value: unknown) => boolean) ||
        !validNightmareCore(s, validUnit as (value: unknown) => boolean) ||
        !validNightmareSom(s) ||
        !validNightmareRhos(s) ||
        !validNightmareEmyn(s) ||
        !validNightmarePit(s) ||
        !validNightmareFlight(s) ||
        !validNightmareRedhorn(s) ||
        !validNightmareRivendell(s, validUnit as (value: unknown) => boolean) ||
        !validNightmareWatcher(s) ||
        !validNightmareLongDark(s) ||
        !validNightmareFoundations(s) ||
        !validNightmareShadowFlame(s) ||
        !validNightmarePelargir(s) ||
        !validNightmareIthilien(s) ||
        !validNightmareCairAndros(s) ||
        !validNightmareSteward(s) ||
        !validNightmareDruadan(s) ||
        !validNightmareAmonDin(s) ||
        !validNightmareOsgiliath(s) ||
        !validNightmareBlood(s) ||
        !validNightmareMorgul(s) ||
        !validNightmareOmm(s) ||
        !validNightmareDdcd(s) ||
        !validNightmareTlm(s) ||
        !validNightmareBofa(s) ||
        !validNightmareFords(s) ||
        !validNightmareCatch(s) ||
        !validNightmareFangorn(s) ||
        !validNightmareDunland(s) ||
        !validNightmareTrials(s) ||
        !validNightmareTharbad(s) ||
        !validNightmareNin(s) ||
        !validNightmareCeleb(s) ||
        !validNightmareCrown(s) ||
        !validNightmareRingSouth(s) ||
        !validNightmareJourneyDark(s) ||
        !validNightmareBreaking(s) ||
        !validNightmareChetwood(s) ||
        !validNightmareWeather(s) ||
        !validNightmareDike(s) ||
        !validNightmareUruk(s) ||
        !validNightmareHelm(s) ||
        !validNightmareIsengard(s) ||
        !validNightmareGram(s) ||
        !validNightmareEtten(s) ||
        !validNightmareRhudaur(s) ||
        !validNightmareCarn(s) ||
        !validNightmareDread(s) ||
        !validNightmareCrossroads(s) ||
        !validNightmareShelob(s) ||
        !validNightmareFate(s) ||
        !validNightmareStormcaller(s) ||
        !validNightmareDepths(s) ||
        !validNightmareTemple(s) ||
        !validNightmareDrowned(s) ||
        !validNightmareCobas(s) ||
        !validNightmareCity(s) ||
        !validateWitheredHeath(s, validUnit as (value: unknown) => boolean) ||
        !validateRoamRhovanion(
          s,
          validUnit as (value: unknown) => boolean,
          (code) => card(code).type_code,
        ) ||
        !validateFireNight(s, validUnit as (value: unknown) => boolean) ||
        !validateGhostFramsburg(s, validUnit as (value: unknown) => boolean) ||
        !validateMountGundabad(s, validUnit as (value: unknown) => boolean) ||
        !validateFateWilderland(s, validUnit as (value: unknown) => boolean) ||
        !validateFoundationsState(
          s,
          validUnit as (value: unknown) => boolean,
        ) ||
        !validateStewardFearState(s) ||
        !validateHeirsState(s) ||
        !validateDruadanForestState(s) ||
        !validateAmonDinState(s) ||
        !validateIsengard(s, validUnit as (u: unknown) => boolean) ||
        !validateRingMaker(s, seatCount) ||
        !validateBloodGondorState(
          s,
          validUnit as (u: unknown) => boolean,
          (code) =>
            ["enemy", "location", "treachery"].includes(card(code).type_code),
        ) ||
        !validateMorgulValeState(s) ||
        !validateFordsIsenState(s) ||
        !validateFangornState(s) ||
        !validateTharbad(s, validUnit as (u: unknown) => boolean) ||
        !validateNin(
          s,
          validUnit as (u: unknown) => boolean,
          ninNightmareExtras(s),
        ) ||
        !validateCelebrimbor(
          s,
          validUnit as (u: unknown) => boolean,
          celebNightmareLocations(s),
        ) ||
        !validateAntlered(
          s,
          validUnit as (u: unknown) => boolean,
          crownNightmareRaven(s),
        ) ||
        !validateWeather(s, validUnit as (u: unknown) => boolean) ||
        !validateDeadmensDike(s, validUnit as (u: unknown) => boolean) ||
        !validateWastes(s, validUnit as (u: unknown) => boolean) ||
        !validateMountGram(
          s,
          validUnit as (u: unknown) => boolean,
          (u) =>
            ["hero", "ally", "objective-ally", "attachment"].includes(
              card(u.code).type_code,
            ) ||
            // Nightmare mode captures cards from the players' hands too.
            (!!s.nightmareMode &&
              ["event", "player-side-quest"].includes(card(u.code).type_code)),
        ) ||
        !validateEttenmoors(s, validUnit as (u: unknown) => boolean) ||
        !validateRhudaur(s, validUnit as (u: unknown) => boolean) ||
        !validateCarnDum(s, validUnit as (u: unknown) => boolean) ||
        !validateDreadRealm(s, validUnit as (u: unknown) => boolean) ||
        !validateChetwood(s, validUnit as (u: unknown) => boolean, (code) =>
          ["ally", "attachment", "event", "player-side-quest"].includes(
            card(code).type_code,
          ),
        ) ||
        !validateThreeTrialsState(s, validUnit as (u: unknown) => boolean) ||
        !validateDunlandTrapState(s, validUnit as (u: unknown) => boolean) ||
        !validateCatchOrcState(
          s,
          validUnit as (u: unknown) => boolean,
          (code) => card(code).sphere_code !== "encounter",
        ) ||
        !validateAssaultOsgiliathState(
          s,
          validUnit as (value: unknown) => boolean,
        ))
    )
      return false;
    if (
      !SCENARIOS.some((q) => q.id === s.scenarioId) ||
      !["normal", "campaign"].includes(s.playMode) ||
      !codes(s.startingHeroes) ||
      s.startingHeroes.length < 1 ||
      s.startingHeroes.length > (fortressNurnBondPlayers(s).length ? 4 : 3) ||
      new Set(s.startingHeroes).size !== s.startingHeroes.length ||
      !s.startingHeroes.every((c) => card(c).type_code === "hero") ||
      ![s.alliesPlayed, s.threatModifier, s.shackles].every(integer) ||
      s.alliesPlayed < 0 ||
      s.shackles < 0 ||
      ![
        s.nazgulDefeated,
        s.stageRevealing,
        s.mendorBoost,
        s.campaignScarred,
        s.includeSupport,
      ].every((x) => typeof x === "boolean") ||
      (s.prisoner !== null &&
        (!validUnit(s.prisoner) ||
          card(s.prisoner.code).type_code !== "hero")) ||
      (s.captiveMendor !== null &&
        (!validUnit(s.captiveMendor) || s.captiveMendor.code !== "rc135")) ||
      !Array.isArray(s.suspendedCombats) ||
      !s.suspendedCombats.every(
        (c) =>
          c &&
          typeof c.enemyId === "string" &&
          integer(c.attackBonus) &&
          validAttackExtension(c) &&
          (c.attackPlayer === undefined ||
            (integer(c.attackPlayer) &&
              c.attackPlayer >= 0 &&
              c.attackPlayer < (s.table?.seats.length ?? 1))) &&
          (c.undefendedTargetId === undefined ||
            typeof c.undefendedTargetId === "string") &&
          (c.defensePenalty === undefined || integer(c.defensePenalty)) &&
          (c.cancelEnemyDamage === undefined ||
            typeof c.cancelEnemyDamage === "boolean") &&
          (c.cancelCombatDamage === undefined ||
            typeof c.cancelCombatDamage === "boolean") &&
          (c.immediate === undefined || typeof c.immediate === "boolean") &&
          (c.immediatePreviousAttacked === undefined ||
            typeof c.immediatePreviousAttacked === "boolean"),
      )
    )
      return false;
    if (s.playMode === "normal" && s.campaign !== null) return false;
    if (s.playMode === "campaign" && isSagaCampaign(s.campaign)) {
      if (!validateSagaCampaign(s)) return false;
    } else if (s.playMode === "campaign" && isAngmarCampaign(s.campaign)) {
      if (!validateAngmarCampaign(s)) return false;
    } else if (s.playMode === "campaign" && isDreamchaserCampaign(s.campaign)) {
      if (!validateDreamchaserCampaign(s)) return false;
    } else if (s.playMode === "campaign" && isEredCampaign(s.campaign)) {
      if (!validateEredCampaign(s, seatCount)) return false;
    } else if (s.playMode === "campaign") {
      const c = s.campaign;
      if (
        !c ||
        !codes(c.heroes) ||
        c.heroes.length < 1 ||
        c.heroes.length > (s.table ? 12 : 3) ||
        new Set(c.heroes).size !== c.heroes.length ||
        !c.heroes.every((h) => card(h).type_code === "hero") ||
        !codes(c.fallen) ||
        !c.fallen.every((h) => card(h).type_code === "hero") ||
        !integer(c.threatPenalty) ||
        c.threatPenalty < 0 ||
        !codes(c.boons) ||
        !c.boons.every((x) =>
          ["rc132", "rc133", "rc135", ...ADAPTATIONS].includes(x),
        ) ||
        !codes(c.burdens) ||
        !c.burdens.every((x) =>
          [
            "rc136",
            "rc137",
            "rc138",
            DOM.stalking,
            DOM.shiny,
            DOM.guilty,
          ].includes(x),
        ) ||
        !validMirkwoodLog(c, seatCount) ||
        !c.permanent ||
        typeof c.permanent !== "object" ||
        Array.isArray(c.permanent) ||
        !Object.entries(c.permanent).every(
          ([h, cs]) =>
            card(h).type_code === "hero" &&
            codes(cs) &&
            cs.every((x) => ["rc133", "rc138"].includes(x)),
        ) ||
        (c.prisoner !== null &&
          (!SCRIPTED.has(c.prisoner) ||
            card(c.prisoner).type_code !== "hero")) ||
        typeof c.mendorSaved !== "boolean" ||
        !Array.isArray(c.completed) ||
        c.completed.length > mirkwoodPathsOrder(c).length ||
        !c.completed.every(
          (q, i) =>
            q.scenarioId === mirkwoodPathsOrder(c)[i] &&
            integer(q.score) &&
            integer(q.rounds) &&
            q.rounds >= 0,
        )
      )
        return false;
    }
    // Ranger Sense (any campaign) and The Dark of Mirkwood's game state.
    if (!validDarkMirkwoodState(s, seatCount)) return false;
    // The Ered Mithrin campaign's state during a chapter.
    if (!validEredState(s)) return false;
    if (
      s.campaign &&
      !s.campaign.kind &&
      s.campaign.completed.length !==
        mirkwoodPathsOrder(s.campaign).indexOf(s.scenarioId) +
          (s.status === "won" ? 1 : 0)
    )
      return false;
    if (
      ![
        "setup",
        "resource",
        "planning",
        "quest",
        "staging",
        "travel",
        "encounter",
        "defense",
        "attack",
        "refresh",
      ].includes(s.phase) ||
      !["playing", "won", "lost"].includes(s.status)
    )
      return false;
    if (
      ![
        s.seed,
        s.originalSeed,
        s.round,
        s.nextId,
        s.threat,
        s.progress,
        s.victory,
        s.fallenThreat,
        s.questDebuff,
        s.faramir,
      ].every(integer) ||
      s.round < 0 ||
      s.threat < 0 ||
      s.nextId < 1 ||
      !integer(s.stage) ||
      s.stage < 1 ||
      s.stage >
        (nightmareStageCount(s) ??
          SCENARIOS.find((q) => q.id === s.scenarioId)!.stages.length) ||
      !["unknown", "beorn", "spider"].includes(s.branch)
    )
      return false;
    if (
      ![
        s.deck,
        s.discard,
        s.removed,
        s.encounterDeck,
        s.encounterDiscard,
      ].every(codes)
    )
      return false;
    if (
      ![s.heroes, s.allies, s.hand, s.staging, s.engaged].every(
        (a) => Array.isArray(a) && a.every(validUnit),
      ) ||
      (s.activeLocation !== null &&
        (!validUnit(s.activeLocation) ||
          card(s.activeLocation.code).type_code !== "location")) ||
      (s.extraActiveLocations !== undefined &&
        (!Array.isArray(s.extraActiveLocations) ||
          (!s.activeLocation && s.extraActiveLocations.length > 0) ||
          !s.extraActiveLocations.every(
            (l) => validUnit(l) && card(l.code).type_code === "location",
          )))
    )
      return false;
    if (
      !s.heroes.every(isHero) ||
      !s.allies.every(isAlly) ||
      !s.engaged.every((u) => ["enemy", "ship-enemy"].includes(unitType(u)))
    )
      return false;
    if (
      !Array.isArray(s.committedIds) ||
      !s.committedIds.every((x) => typeof x === "string") ||
      ![s.eowynUsed, s.mulled, s.optionalEngagement, s.gondor].every(
        (b) => typeof b === "boolean",
      )
    )
      return false;
    if (
      s.questAttachments !== undefined &&
      (!s.questAttachments ||
        typeof s.questAttachments !== "object" ||
        Array.isArray(s.questAttachments) ||
        !Object.entries(s.questAttachments).every(
          ([code, attachments]) =>
            knownQuest(code) &&
            Array.isArray(attachments) &&
            attachments.every(validAttachment),
        ))
    )
      return false;
    if (s.pendingQuestDefeat !== undefined && !knownQuest(s.pendingQuestDefeat))
      return false;
    if (s.watcherWater !== undefined) {
      const w = s.watcherWater;
      if (
        s.scenarioId !== "watcher-in-the-water" ||
        !w ||
        !codes(w.setAside) ||
        !w.swampPlaced ||
        typeof w.swampPlaced !== "object" ||
        Array.isArray(w.swampPlaced) ||
        !Object.values(w.swampPlaced).every((n) => integer(n) && n >= 0) ||
        (w.doorsUsedRound !== undefined &&
          (!integer(w.doorsUsedRound) ||
            w.doorsUsedRound < 0 ||
            w.doorsUsedRound > s.round)) ||
        (w.thrashing !== undefined &&
          (!w.thrashing ||
            typeof w.thrashing.enemyId !== "string" ||
            !Array.isArray(w.thrashing.attackerIds) ||
            !w.thrashing.attackerIds.every((id) => typeof id === "string") ||
            !Array.isArray(w.thrashing.players) ||
            !w.thrashing.players.every(
              (i) => integer(i) && i >= 0 && i < (s.table?.seats.length ?? 1),
            )))
      )
        return false;
    }
    if (s.roadRivendell !== undefined) {
      const r = s.roadRivendell;
      if (
        s.scenarioId !== "road-to-rivendell" ||
        !r ||
        (r.gateSeenRound !== undefined &&
          (!integer(r.gateSeenRound) ||
            r.gateSeenRound < 0 ||
            r.gateSeenRound > s.round)) ||
        (r.gateEnemyId !== undefined && typeof r.gateEnemyId !== "string")
      )
        return false;
    }
    if (s.redhorn !== undefined) {
      const r = s.redhorn;
      if (
        s.scenarioId !== "redhorn-gate" ||
        !r ||
        !codes(r.setAside) ||
        !integer(r.snowstorms) ||
        r.snowstorms < 0 ||
        (r.fanuidholResolved !== undefined &&
          typeof r.fanuidholResolved !== "boolean") ||
        [r.fanuidholPaid, r.snowShadowIds].some(
          (ids) =>
            ids !== undefined &&
            (!Array.isArray(ids) ||
              new Set(ids).size !== ids.length ||
              !ids.every((id) => typeof id === "string")),
        )
      )
        return false;
    }
    if (s.khazad !== undefined) {
      const k = s.khazad;
      if (
        !["into-the-pit", "the-seventh-level", "flight-from-moria"].includes(
          s.scenarioId,
        ) ||
        !k ||
        !codes(k.victoryCards) ||
        !codes(k.questDeck) ||
        (k.activeQuest !== undefined &&
          (!SCRIPTED.has(k.activeQuest) ||
            card(k.activeQuest).type_code !== "quest")) ||
        (k.questSide !== undefined && !["A", "B"].includes(k.questSide)) ||
        (k.narrowIds !== undefined &&
          (!Array.isArray(k.narrowIds) ||
            !k.narrowIds.every((id) => typeof id === "string") ||
            new Set(k.narrowIds).size !== k.narrowIds.length)) ||
        (k.toolsFound !== undefined && typeof k.toolsFound !== "boolean")
      )
        return false;
    }
    if (
      inheritedSeatCount === undefined &&
      (!validateShadowEastPlayers(s, validUnit as (v: unknown) => boolean) ||
        !validateWrathRuinPlayers(s) ||
        !validateAshPlayers(s, validUnit as (v: unknown) => boolean) ||
        !validateLandSorrowPlayers(s, validUnit as (v: unknown) => boolean) ||
        !validateFortressNurnPlayers(s, validUnit as (v: unknown) => boolean) ||
        !validateWainridersPlayers(s, validUnit as (v: unknown) => boolean) ||
        !validateUlfastPlayers(s, validUnit as (v: unknown) => boolean) ||
        !validatePerilousVoyage(s, validUnit as (v: unknown) => boolean) ||
        !validateSagaCards(s) ||
        !validateBurglarContract(s, validUnit as (v: unknown) => boolean))
    )
      return false;
    const validEffect = (e: Effect): boolean =>
      [e?.effects, e?.cancelledEffects, e?.costEffects].every(
        (list) =>
          list === undefined ||
          (Array.isArray(list) && list.every(validEffect)),
      ) &&
      e &&
      (e.player === undefined ||
        (integer(e.player) &&
          e.player >= 0 &&
          e.player < (s.table?.seats.length ?? 1))) &&
      (e.noShadow === undefined || typeof e.noShadow === "boolean") &&
      (e.revealOrigin === undefined ||
        ["encounter", "underworld", "power", "discard"].includes(
          e.revealOrigin,
        )) &&
      (e.damageTarget === undefined || typeof e.damageTarget === "string") &&
      (e.shadowEnemyId === undefined || typeof e.shadowEnemyId === "string") &&
      validDamageContextEffectText(e.text) &&
      typeof e.kind === "string" &&
      (!e.code || SCRIPTED.has(e.code) || knownQuest(e.code)) &&
      (e.owner === undefined ||
        (integer(e.owner) &&
          e.owner >= 0 &&
          e.owner < (s.table?.seats.length ?? 1)));
    if (s.shadowFlame !== undefined) {
      const f = s.shadowFlame;
      if (
        s.scenarioId !== "shadow-and-flame" ||
        !f ||
        !integer(f.roundAttackBonus) ||
        f.roundAttackBonus < 0 ||
        (f.heroCommittedRound !== undefined &&
          (!integer(f.heroCommittedRound) ||
            f.heroCommittedRound < 0 ||
            f.heroCommittedRound > s.round))
      )
        return false;
    }
    if (s.longDark !== undefined) {
      const d = s.longDark,
        l = d?.locate;
      if (
        s.scenarioId !== "the-long-dark" ||
        !d ||
        !Array.isArray(d.adderDamagedIds) ||
        !d.adderDamagedIds.every((id) => typeof id === "string") ||
        new Set(d.adderDamagedIds).size !== d.adderDamagedIds.length ||
        (l !== undefined &&
          (!l ||
            !integer(l.player) ||
            l.player < 0 ||
            l.player >= (s.table?.seats.length ?? 1) ||
            typeof l.source !== "string" ||
            !Array.isArray(l.pass) ||
            !l.pass.every(validEffect) ||
            !Array.isArray(l.fail) ||
            !l.fail.every(validEffect)))
      )
        return false;
    }
    if (!Array.isArray(s.queue) || !s.queue.every(validEffect)) return false;
    if (
      [s.combat, ...s.suspendedCombats].some(
        (combat) =>
          combat?.depthsAfterAttack !== undefined &&
          (s.scenarioId !== "the-thing-in-the-depths" ||
            !Array.isArray(combat.depthsAfterAttack) ||
            !combat.depthsAfterAttack.every(validEffect)),
      )
    )
      return false;
    if (inheritedSeatCount === undefined && !validateSailing(s, validEffect))
      return false;
    if (inheritedSeatCount === undefined && !validateHideTest(s, validEffect))
      return false;
    if (s.escapeTest !== undefined) {
      const e = s.escapeTest;
      // The Dead Marshes (Nightmare): its cards' own escape tests.
      const nightmareTest = e ? nightmareEscapeTest(s, e.source) : undefined;
      if (
        !e ||
        s.scenarioId !== "dead-marshes" ||
        !["preparing", "committing", "actions"].includes(e.phase) ||
        (![
          DEAD.gollum,
          DEAD.nightfall,
          DEAD.mist,
          DEAD.lights,
          DEAD.capture,
        ].includes(e.source as typeof DEAD.gollum) &&
          !nightmareTest) ||
        !SCRIPTED.has(e.source) ||
        !integer(e.count) ||
        e.count < 0 ||
        e.count > 7 ||
        e.attack !== (e.source === DEAD.mist) ||
        e.capture !== (e.source === DEAD.capture) ||
        (nightmareTest
          ? e.count !== nightmareTest.count
          : e.source === DEAD.gollum
            ? e.count < 1 || e.count > 4
            : e.source !== DEAD.capture && e.count !== 2) ||
        e.stat !== nightmareTest?.stat ||
        (e.target !== undefined && typeof e.target !== "string") ||
        (e.phase === "preparing" &&
          (e.source !== DEAD.gollum || e.cursor !== 0)) ||
        !Array.isArray(e.participants) ||
        !e.participants.length ||
        new Set(e.participants).size !== e.participants.length ||
        !e.participants.every(
          (p) => integer(p) && p >= 0 && p < (s.table?.seats.length ?? 1),
        ) ||
        !integer(e.cursor) ||
        e.cursor < 0 ||
        e.cursor > e.participants.length ||
        (e.phase === "committing" && e.cursor >= e.participants.length) ||
        (e.phase === "actions" && e.cursor !== e.participants.length) ||
        !Array.isArray(e.committedIds) ||
        !e.committedIds.every((id) => typeof id === "string") ||
        new Set(e.committedIds).size !== e.committedIds.length ||
        typeof e.attack !== "boolean" ||
        typeof e.capture !== "boolean" ||
        !Array.isArray(e.continuation) ||
        !e.continuation.every(validEffect)
      )
        return false;
    }
    if (
      s.choice !== null &&
      (!s.choice ||
        typeof s.choice.title !== "string" ||
        !Array.isArray(s.choice.options) ||
        !s.choice.options.length ||
        !s.choice.options.every(
          (o) =>
            typeof o.id === "string" &&
            typeof o.label === "string" &&
            (!o.code || SCRIPTED.has(o.code) || knownQuest(o.code)) &&
            Array.isArray(o.effects) &&
            o.effects.every(validEffect) &&
            (o.ability === undefined ||
              (!!o.ability &&
                integer(o.ability.player) &&
                o.ability.player >= 0 &&
                o.ability.player < (s.table?.seats.length ?? 1) &&
                typeof o.ability.source === "string" &&
                typeof o.ability.code === "string" &&
                (SCRIPTED.has(o.ability.code) || knownQuest(o.ability.code)) &&
                ["action", "response"].includes(o.ability.type))),
        ))
    )
      return false;
    if (
      !Array.isArray(s.log) ||
      !s.log.every(
        (l) =>
          integer(l.id) &&
          integer(l.round) &&
          typeof l.text === "string" &&
          ["normal", "good", "danger", "chapter"].includes(l.kind),
      )
    )
      return false;
    if (
      s.combat !== null &&
      (!s.combat ||
        typeof s.combat.enemyId !== "string" ||
        !integer(s.combat.attackBonus) ||
        !validAttackExtension(s.combat) ||
        (s.combat.attackPlayer !== undefined &&
          (!integer(s.combat.attackPlayer) ||
            s.combat.attackPlayer < 0 ||
            s.combat.attackPlayer >= (s.table?.seats.length ?? 1))) ||
        (s.combat.undefendedTargetId !== undefined &&
          typeof s.combat.undefendedTargetId !== "string") ||
        (s.combat.defensePenalty !== undefined &&
          !integer(s.combat.defensePenalty)) ||
        (s.combat.cancelEnemyDamage !== undefined &&
          typeof s.combat.cancelEnemyDamage !== "boolean") ||
        (s.combat.cancelCombatDamage !== undefined &&
          typeof s.combat.cancelCombatDamage !== "boolean") ||
        (s.combat.immediate !== undefined &&
          typeof s.combat.immediate !== "boolean") ||
        (s.combat.immediatePreviousAttacked !== undefined &&
          typeof s.combat.immediatePreviousAttacked !== "boolean"))
    )
      return false;
    if (
      (s.lastReveal !== null && !SCRIPTED.has(s.lastReveal)) ||
      (s.peek !== null && !SCRIPTED.has(s.peek))
    )
      return false;
    if (s.table) {
      const t = s.table;
      if (
        !Array.isArray(t.seats) ||
        t.seats.length < 1 ||
        t.seats.length > 4 ||
        ![t.active, t.first, t.turn].every(
          (i) => integer(i) && i >= 0 && i < t.seats.length,
        ) ||
        !Array.isArray(t.passed) ||
        !t.passed.every((i) => integer(i) && i >= 0 && i < t.seats.length) ||
        new Set(t.passed).size !== t.passed.length
      )
        return false;
      if (
        new Set(t.seats.flatMap((p) => p.startingHeroes)).size !==
        t.seats.flatMap((p) => p.startingHeroes).length
      )
        return false;
      for (const p of t.seats) {
        if (
          (p.threatAttachments ?? []).some((a) => a?.code === GC.fear) &&
          s.scenarioId !== GREY_COMPANY_SCENARIO &&
          s.campaign?.kind !== "saga"
        )
          return false;
        const player = { ...s, ...p };
        for (const key of PLAYER_FIELDS)
          if (p[key] === undefined) delete player[key];
        if (
          typeof p.eliminated !== "boolean" ||
          p.startingHeroes.length < 1 ||
          p.startingHeroes.length >
            (fortressNurnBondPlayers(s).includes(t.seats.indexOf(p)) ? 4 : 3) ||
          !validateSave(
            {
              ...player,
              used: p.used.filter(
                (key) => !key.startsWith("game:foundations-hero-deck:"),
              ),
              table: undefined,
              escapeTest: undefined,
              hideTest: undefined,
              hideFailures: undefined,
              earlyAttackPlayers: undefined,
              combat: null,
              suspendedCombats: [],
              longDark: undefined,
              shadowFlame: undefined,
              resolvingEvents: undefined,
              pendingPlayerPlays: undefined,
              watcherWater: undefined,
              questAttachments: undefined,
              pendingQuestDefeat: undefined,
              queue: [],
              choice: null,
              playMode: "normal",
              campaign: null,
            },
            t.seats.length,
          )
        )
          return false;
      }
      if (
        s.campaign?.seatPenalties &&
        // The saga's grand finale: the Campaign Log counts both teams.
        (s.campaign.seatPenalties.length !==
          (s.campaign.finale?.teams.flat().length ?? t.seats.length) ||
          !s.campaign.seatPenalties.every((n) => integer(n) && n >= 0))
      )
        return false;
      const effects = [
        ...s.queue,
        ...(s.escapeTest?.continuation ?? []),
        ...(s.hideTest?.continuation ?? []),
        ...(s.sailing?.test?.continuation ?? []),
        ...(s.choice?.options.flatMap((o) => o.effects) ?? []),
      ];
      if (
        effects.some(
          (e) =>
            e.player !== undefined &&
            (!integer(e.player) || e.player < 0 || e.player >= t.seats.length),
        )
      )
        return false;
    }
    if (
      s.table &&
      globalUnits(s).some(
        (u) =>
          (u.owner !== undefined && u.owner >= s.table!.seats.length) ||
          u.preventedAttacks?.some((i) => i >= s.table!.seats.length) ||
          u.attachments.some(
            (a) => a.owner !== undefined && a.owner >= s.table!.seats.length,
          ),
      )
    )
      return false;
    const hiddenIds = seatIndices(s).flatMap(
      (i) => hiddenPlayerCardIds(seatView(s, i), seatCount) ?? [null],
    );
    if (hiddenIds.includes(null)) return false;
    const ids = [
      ...globalUnits(s),
      ...seatIndices(s).flatMap((i) => seatView(s, i).hand),
      ...(s.prisoner ? [s.prisoner] : []),
      ...(s.nightmare?.prisoners ?? []),
      ...(s.captiveMendor ? [s.captiveMendor] : []),
      ...(s.resolvingEvents
        ?.filter((event) => event.destination !== "spent")
        .map((event) => event.unit) ?? []),
      ...(s.pendingPlayerPlays?.map((entry) => entry.unit) ?? []),
      ...(s.dunlandTrap?.setAside ?? []),
      ...(s.tharbad?.setAside ?? []),
      ...(s.ninEilph?.setAside ?? []),
      ...(s.celebrimbor?.search ?? []),
      ...(s.antlered?.setAside ?? []),
      ...(s.weatherHills?.setAside ?? []),
      ...(s.deadmensDike?.setAside ?? []),
      ...(s.wastesEriador?.setAside ?? []),
      ...(s.mountGram?.setAside ?? []),
      ...(s.mountGram?.removedQuests ?? []),
      ...(s.mountGram?.areas.map((a) => a.quest) ?? []),
      ...Object.values(s.mountGram?.capturedDecks ?? {}).flat(),
      ...Object.values(s.mountGram?.captured ?? {}).flat(),
      ...(s.rhudaur?.setAside ?? []),
      ...(s.dreadRealm?.setAside ?? []),
      ...(s.cobas?.setAside ?? []),
      ...(s.city?.setAside ?? []),
      ...(s.mordor?.setAside ?? []),
      ...(s.mumakil?.setAside ?? []),
      ...(s.raceHarad?.setAside ?? []),
      ...(s.raceHarad?.removed ?? []),
      ...(s.beneathSands?.setAside ?? []),
      ...(s.blackSerpent?.setAside ?? []),
      ...(s.cirithGurat?.setAside ?? []),
      ...(s.cirithGurat?.captives ?? []),
      ...(s.crossingsPoros?.setAside ?? []),
      ...(s.crossingsPoros?.removed ?? []),
      ...(s.wildsRhovanion?.setAside ?? []),
      ...(s.wildsRhovanion?.cavesDeck ?? []),
      ...(s.wildsRhovanion?.removed ?? []),
      ...(s.wildsRhovanion?.storedCards.flatMap((p) => p.cards) ?? []),
      ...(s.wildsRhovanion?.guardedHeroes.map((p) => p.hero) ?? []),
      ...(s.wildsRhovanion?.guardedPlayerCards.map((p) => p.card) ?? []),
      ...eredScenarioUnits(s),
      ...shadowEastScenarioUnits(s),
      ...shadowEastPlayerUnits(s),
      ...wrathRuinSavedExtraUnits(s),
      ...(s.ulfast?.resolving ?? []),
      ...sorrowExtraUnits(s),
      ...fortressNurnUnits(s),
      ...massingUnits(s),
      ...wmaUnits(s),
      ...ommUnits(s),
      ...ddcdUnits(s),
      ...fasUnits(s),
      ...tlmUnits(s),
      ...bofaUnits(s),
      ...lakeTownUnits(s),
      ...shadowPastUnits(s),
      ...knifeDarkUnits(s),
      ...flightFordUnits(s),
      ...stoneErechUnits(s),
      ...oldForestUnits(s),
      ...ringSouthUnits(s),
      ...journeyDarkUnits(s),
      ...breakingFellowshipUnits(s),
      ...fogBarrowUnits(s),
      ...urukHaiUnits(s),
      ...helmsDeepUnits(s),
      ...roadIsengardUnits(s),
      ...passageMarshesUnits(s),
      ...crossRoadsUnits(s),
      ...shelobLairUnits(s),
      ...greyCompanyUnits(s),
      ...siegeGondorUnits(s),
      ...pelennorFieldsUnits(s),
      ...cirithUngolUnits(s),
      ...blackGateUnits(s),
      ...mountDoomUnits(s),
      ...oathUnits(s),
      ...rbUnits(s),
      ...ppUnits(s),
      ...saUnits(s),
      ...adgUnits(s),
      ...cavesUnits(s),
      ...wqUnits(s),
      ...wrUnits(s),
      ...mmUnits(s),
      ...ekUnits(s),
      ...hdUnits(s),
      ...(s.fortressNurnPlayers?.contracts.map((c) => c.unit) ?? []),
      ...(s.landSorrowPlayers?.contracts.flatMap((c) =>
        c.unit ? [c.unit] : [],
      ) ?? []),
      ...ashExtraUnits(s),
      ...(s.ashPlayers?.contracts.map((c) => c.unit) ?? []),
      ...(s.ashPlayers?.returnedHeroes ?? []),
      ...(s.wainriders?.resolving ?? []),
      ...(s.ulfastPlayers?.contracts.map((c) => c.unit) ?? []),
      ...(s.perilousVoyage?.contracts.map((c) => c.unit) ?? []),
      ...(s.wainridersPlayers?.contracts.map((c) => c.unit) ?? []),
      ...(s.umbar?.underAlley.flatMap((entry) => entry.enemies) ?? []),
      ...(s.cobas?.capturePending ?? []),
      ...(s.cobas?.belfalas.map((x) => x.enemy) ?? []),
      ...(s.voyageBelegaer?.setAside ?? []),
      ...(s.fateNumenor?.setAside ?? []),
      ...(s.raidGreyHavens?.setAside ?? []),
      ...(s.raidGreyHavens?.burned ?? []),
      ...(s.stormcaller?.setAside ?? []),
      ...(s.depths?.setAside ?? []),
      ...(s.depths?.grappled.map((g) => g.enemy) ?? []),
      ...(s.depths?.pendingEnemies ?? []),
      ...(s.depths?.removedUnits ?? []),
      ...(s.drowned?.grottoDeck ?? []),
      ...(s.drowned?.setAside ?? []),
      ...(s.drowned?.victoryLocations ?? []),
      ...(s.drowned?.removedUnits ?? []),
      ...(s.temple?.setAside ?? []),
      ...(s.temple?.victoryEnemies ?? []),
      ...(s.temple?.removedUnits ?? []),
      ...(s.dreadRealm?.pendingWraiths ?? []),
      ...(s.chetwood?.captive ? [s.chetwood.captive.unit] : []),
      ...Object.values(s.chetwood?.hiddenHands ?? {}).flat(),
      ...(s.threeTrials
        ? [...s.threeTrials.setAside, ...s.threeTrials.revealing]
        : []),
      ...(s.catchOrc
        ? [
            ...Object.values(s.catchOrc.decks).flat(),
            ...s.catchOrc.searched,
            ...s.catchOrc.setAside,
            ...(s.catchOrc.capturing ? [s.catchOrc.capturing] : []),
          ]
        : []),
    ]
      .flatMap((u) => [
        u.id,
        ...u.attachments.map((a) => a.id),
        ...(u.facedownCardId && u.facedownCardId !== u.id
          ? [u.facedownCardId]
          : []),
      ])
      .concat(
        Object.values(s.questAttachments ?? {})
          .flat()
          .map((a) => a.id),
        hiddenIds as string[],
        Object.values(s.encounterHiddenHands ?? {})
          .flat()
          .map((u) => u.id),
        seatIndices(s)
          .flatMap((i) => seatView(s, i).threatAttachments ?? [])
          .map((a) => a.id),
        s.dreadRealm?.discardBindings.map((b) => b.id) ?? [],
      );
    return new Set(ids).size === ids.length;
  } catch {
    return false;
  }
}

/**
 * Codes a release used before their catalog identity was registered: The
 * Battle of the Pelennor Fields' campaign Corsair Fleet (the box's card 72).
 */
const RENAMED_CODES: Readonly<Record<string, string>> = {
  "pelennor-corsair-fleet": "octgn:b002c7a6-f827-4a7d-8432-c3f2f995089e",
};
/** A copy of the saved state, with any renamed code replaced. */
function copyWithCurrentCodes(value: object): object {
  let text = JSON.stringify(value);
  const renamed = Object.entries(RENAMED_CODES).filter(([from]) =>
    text.includes(JSON.stringify(from)),
  );
  if (!renamed.length) return structuredClone(value);
  for (const [from, to] of renamed)
    text = text.replaceAll(JSON.stringify(from), JSON.stringify(to));
  return JSON.parse(text);
}
export function restoreSave(value: unknown): GameState | null {
  try {
    if (!value || typeof value !== "object") return null;
    const s = copyWithCurrentCodes(value) as GameState;
    if ((s.version as number) === 1) {
      Object.assign(s, {
        version: 2,
        scenarioId: "mirkwood",
        playMode: "normal",
        campaign: null,
        startingHeroes: STARTERS.find((d) => d.id === s.deckId)?.heroes ?? [
          ...s.heroes.map((h) => h.code),
          ...s.discard.filter((c) => card(c).type_code === "hero"),
        ],
        prisoner: null,
        captiveMendor: null,
        nazgulDefeated: false,
        stageRevealing: false,
        alliesPlayed: 0,
        threatModifier: 0,
        shackles: 0,
        mendorBoost: false,
        campaignScarred: false,
        includeSupport: true,
        suspendedCombats: [],
      });
    }
    if (!validateSave(s)) return null;
    // Text sync and legacy modifiers visit every living seat. That visitor
    // refuses to finish on an eliminated fellowship, but a pending encounter
    // effect can legally pause there. Remember the saved actor and return.
    const activeDuringRestore = s.table?.active;
    eachArea(s, () => syncAttachmentText(s));
    // Legacy version-two saves used player/global modifiers. Bind those bonuses
    // to the characters present at restore, then use the same snapshot rules.
    const gondor = s.gondor;
    globalEachSeat(s, () => {
      for (const u of characters(s)) {
        if (s.faramir) u.tempWill = (u.tempWill ?? 0) + s.faramir;
        if (gondor) {
          u.tempAttack = (u.tempAttack ?? 0) + 1;
          if (hasGondor(u)) u.tempDefense = (u.tempDefense ?? 0) + 1;
        }
      }
      s.faramir = 0;
    });
    s.gondor = false;
    for (const u of globalEngaged(s))
      if (u.feinted && u.preventedAttacks === undefined)
        u.preventedAttacks = [ownerOf(s, u)];
    if (
      s.table &&
      activeDuringRestore !== undefined &&
      s.table.active !== activeDuringRestore
    )
      selectSeat(s, activeDuringRestore);
    syncSeat(s);
    if (s.temple) {
      templeSyncMap(s);
      if (!validateSave(s)) return null;
    }
    return s;
  } catch {
    return null;
  }
}
