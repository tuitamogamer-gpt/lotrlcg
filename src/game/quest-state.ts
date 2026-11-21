import { wainridersQuestUnits } from "./wainriders-support";
import { stormcallerCurrentQuest } from "./stormcaller-support";
import { depthsCurrentQuest } from "./depths-support";
import { card } from "./cards";
import { selectedSideQuest, selectedSideQuestUnit } from "./side-quest-support";
import { ninCurrentQuest } from "./nin-eilph-support";
import { trialsCurrentQuest } from "./three-trials-support";
// Physical player attachments on the current encounter quest.
import type { Attachment, GameState, Unit } from "./types";
import { scenario } from "./scenarios";
import { foundationsCurrentQuest } from "./foundations-stone-support";
import { bfCurrentQuest } from "./breaking-fellowship-support";
import { fbCurrentQuest } from "./fog-barrow-support";
import { gramCurrentQuest, gramQuestUnit } from "./mount-gram-support";
import { voyageCurrentQuest } from "./voyage-belegaer-support";
import { fasCurrentQuest } from "./flies-spiders-support";
import {
  NIGHTMARE_AA,
  NIGHTMARE_DD,
  NIGHTMARE_GH,
  NIGHTMARE_KD,
  NIGHTMARE_SOM,
} from "./nightmare";

type QuestAttachmentState = GameState & {
  questAttachments?: Record<string, Attachment[]>;
};
const coreQuests: Record<string, readonly string[]> = {
  mirkwood: ["01119", "01120"],
  anduin: ["01126", "01127", "01128"],
  "dol-guldur": ["01123", "01124", "01125"],
  "hunt-for-gollum": ["02011", "02012", "02013"],
};

export function mainQuestCode(s: GameState): string | undefined {
  if (s.fortressNurn) return s.fortressNurn.currentQuest;
  if (s.massing) return s.massing.currentQuest;
  if (s.weMustAway) return s.weMustAway.currentQuest;
  if (s.mistyMountains) return s.mistyMountains.currentQuest;
  if (s.dungeonsDeep) return s.dungeonsDeep.currentQuest;
  if (s.fliesSpiders) return fasCurrentQuest(s);
  if (s.lonelyMountain) return s.lonelyMountain.currentQuest;
  if (s.battleFiveArmies) return s.battleFiveArmies.currentQuest;
  if (s.lakeTown) return s.lakeTown.currentQuest;
  if (s.shadowPast) return s.shadowPast.currentQuest;
  if (s.knifeDark) return s.knifeDark.currentQuest;
  if (s.flightFord) return s.flightFord.currentQuest;
  if (s.stoneErech) return s.stoneErech.currentQuest;
  if (s.oldForest) return s.oldForest.currentQuest;
  if (s.ringSouth) return s.ringSouth.currentQuest;
  if (s.journeyDark) return s.journeyDark.currentQuest;
  if (s.breakingFellowship) return bfCurrentQuest(s);
  if (s.fogBarrow) return fbCurrentQuest(s);
  if (s.urukHai) return s.urukHai.currentQuest;
  if (s.helmsDeep) return s.helmsDeep.currentQuest;
  if (s.roadIsengard) return s.roadIsengard.currentQuest;
  if (s.passageMarshes) return s.passageMarshes.currentQuest;
  if (s.crossRoads) return s.crossRoads.currentQuest;
  if (s.shelobLair) return s.shelobLair.currentQuest;
  if (s.greyCompany) return s.greyCompany.currentQuest;
  if (s.siegeGondor) return s.siegeGondor.currentQuest;
  if (s.pelennorFields) return s.pelennorFields.currentQuest;
  if (s.cirithUngol) return s.cirithUngol.currentQuest;
  if (s.blackGate) return s.blackGate.currentQuest;
  if (s.mountDoom) return s.mountDoom.currentQuest;
  if (s.oath) return s.oath.currentQuest;
  if (s.ruinsBelegost) return s.ruinsBelegost.currentQuest;
  if (s.prancingPony) return s.prancingPony.currentQuest;
  if (s.annuminas) return s.annuminas.currentQuest;
  if (s.attackDolGuldur) return s.attackDolGuldur.currentQuest;
  if (s.caves) return s.caves.currentQuest;
  // A companion's state (a mixed advanced build) follows the game's own.
  if (s.wizardsQuest && !s.wizardsQuest.companion)
    return s.wizardsQuest.currentQuest;
  if (s.woodlandRealm && !s.woodlandRealm.companion)
    return s.woodlandRealm.currentQuest;
  if (s.minesMoria && !s.minesMoria.companion) return s.minesMoria.currentQuest;
  if (s.escapeKhazad && !s.escapeKhazad.companion)
    return s.escapeKhazad.currentQuest;
  if (s.huntDreadnaught) return s.huntDreadnaught.currentQuest;
  if (s.landSorrow) return s.landSorrow.currentQuest;
  if (s.ashMountains) return s.ashMountains.currentQuest;
  if (s.wainriders) return s.wainriders.currentQuest;
  if (s.ulfast) return s.ulfast.currentQuest;
  if (s.wrathRuin) return s.wrathRuin.currentQuest;
  if (s.riverRunning) return s.riverRunning.currentQuest;
  if (s.dangerDorwinion) return s.dangerDorwinion.currentQuest;
  if (s.templeDoom) return s.templeDoom.currentQuest;
  if (s.umbar) return s.umbar.currentQuest;
  if (s.desertCrossing) return s.desertCrossing.currentQuest;
  if (s.mordor) return s.mordor.currentQuest;
  if (s.mumakil) return s.mumakil.currentQuest;
  if (s.raceHarad) return s.raceHarad.currentQuest;
  if (s.beneathSands) return s.beneathSands.currentQuest;
  if (s.blackSerpent) return s.blackSerpent.currentQuest;
  if (s.cirithGurat) return s.cirithGurat.currentQuest;
  if (s.crossingsPoros) return s.crossingsPoros.currentQuest;
  if (s.wildsRhovanion) return s.wildsRhovanion.currentQuest;
  if (s.witheredHeath) return s.witheredHeath.currentQuest;
  if (s.roamRhovanion) return s.roamRhovanion.currentQuest;
  if (s.fireNight) return s.fireNight.currentQuest;
  if (s.ghostFramsburg) return s.ghostFramsburg.currentQuest;
  if (s.mountGundabad) return s.mountGundabad.currentQuest;
  if (s.fateWilderland) return s.fateWilderland.currentQuest;
  if (s.drowned) return s.drowned.currentQuest;
  if (s.cobas) return s.cobas.currentQuest;
  if (s.city) return s.city.currentQuest;
  const depths = depthsCurrentQuest(s);
  if (depths) return depths;
  const storm = stormcallerCurrentQuest(s);
  if (storm) return storm;
  const voyage = voyageCurrentQuest(s);
  if (voyage) return voyage;
  const nin = ninCurrentQuest(s);
  if (nin) return nin;
  const trial = trialsCurrentQuest(s);
  if (trial) return trial;
  const gram = gramCurrentQuest(s);
  if (gram) return gram;
  const foundations = foundationsCurrentQuest(s);
  if (foundations) return foundations;
  if (s.scenarioId === "flight-from-moria") return s.khazad?.activeQuest;
  if (s.scenarioId === "mirkwood" && s.stage === 3)
    return s.branch === "beorn" ? "01122" : "01121";
  // Conflict at the Carrock (Nightmare): stage 3, Grimbeorn's Folly.
  if (
    s.scenarioId === "conflict-at-the-carrock" &&
    s.stage === 3 &&
    s.nightmareMode
  )
    return NIGHTMARE_SOM.folly;
  // Into the Pit (Nightmare): stage 2, Goblin Ambush.
  if (s.scenarioId === "into-the-pit" && s.stage === 2 && s.nightmareMode)
    return NIGHTMARE_KD.ambush;
  // Road to Rivendell (Nightmare): stage 2, Ambush in the Night.
  if (s.scenarioId === "road-to-rivendell" && s.stage === 2 && s.nightmareMode)
    return NIGHTMARE_DD.night;
  // Across the Ettenmoors (Nightmare): stage 1, the Nightmare Deck's Into
  // the Ettenmoors.
  if (
    s.scenarioId === "across-the-ettenmoors" &&
    s.stage === 1 &&
    s.nightmareMode
  )
    return NIGHTMARE_AA.ettenQuest;
  // Raid on the Grey Havens (Nightmare): stage 2, the Nightmare Deck's
  // Sahír's Advance.
  if (
    s.scenarioId === "raid-on-the-grey-havens" &&
    s.stage === 2 &&
    s.nightmareMode
  )
    return NIGHTMARE_GH.advance;
  const stage = scenario(s.scenarioId).stages[s.stage - 1];
  return stage && "cardCode" in stage
    ? stage.cardCode
    : coreQuests[s.scenarioId]?.[s.stage - 1];
}

/** This view never increments card IDs or changes the hidden quest deck. */
export function mainQuestUnit(s: GameState): Unit | undefined {
  if (s.wainriders) return wainridersQuestUnits(s)[s.stage - 1];
  const gram = gramQuestUnit(s);
  if (gram) {
    gram.progress = s.progress;
    return gram;
  }
  const code = mainQuestCode(s);
  if (!code) return undefined;
  return {
    id: `quest:${code}`,
    code,
    exhausted: false,
    damage: 0,
    progress: s.progress,
    resources: s.ulfast?.resources ?? 0,
    committed: false,
    boost: 0,
    attacked: false,
    shadows: [],
    attachments: (s as QuestAttachmentState).questAttachments?.[code] ?? [],
  };
}

export function attachToQuest(
  s: GameState,
  code: string,
  attachment: Attachment,
): boolean {
  const side = selectedSideQuestUnit(s);
  if (side?.code === code) {
    side.attachments.push(attachment);
    return true;
  }
  if (
    mainQuestCode(s) !== code &&
    !wainridersQuestUnits(s).some((u) => u.code === code)
  )
    return false;
  const gram = gramQuestUnit(s);
  if (gram) {
    gram.attachments.push(attachment);
    return true;
  }
  const state = s as QuestAttachmentState;
  (state.questAttachments ??= {})[code] ??= [];
  state.questAttachments[code].push(attachment);
  return true;
}

export const currentQuestCode = (s: GameState) =>
  selectedSideQuest(s)?.code ?? mainQuestCode(s);
export const currentQuestUnit = (s: GameState) =>
  selectedSideQuest(s) ? selectedSideQuestUnit(s) : mainQuestUnit(s);
export const currentQuestProgress = (s: GameState) => {
  const side = selectedSideQuest(s);
  return side
    ? side.defeated
      ? (card(side.code).quest ?? 0)
      : (selectedSideQuestUnit(s)?.progress ?? 0)
    : s.progress;
};
export const allQuestUnits = (s: GameState): Unit[] => [
  ...(s.wainriders
    ? wainridersQuestUnits(s)
    : [mainQuestUnit(s)].filter((u): u is Unit => !!u)),
  ...s.staging.filter((u) =>
    ["player-side-quest", "encounter-side-quest"].includes(
      card(u.code).type_code,
    ),
  ),
];
