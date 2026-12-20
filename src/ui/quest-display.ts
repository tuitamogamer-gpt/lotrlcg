import type { GameState } from "../game/types";
import { cachedImageSource } from "../game/cards";
import { stageInfo } from "../game/engine";
import { selectedSideQuest } from "../game/side-quest-support";
import carrockQuests from "../data/carrock-quest-cards.json";
import emynQuests from "../data/emyn-muil-quest-cards.json";

// Presentation only: the engine remains the source of every count and action.
export function questStageLabel(s: GameState) {
  if (selectedSideQuest(s)) return "Side quest";
  const stage = stageInfo(s);
  const number = "questNumber" in stage ? stage.questNumber : s.stage;
  const side = "side" in stage ? stage.side : "B";
  return `${number}${side}`;
}

export function questFace(s: GameState) {
  const stage = stageInfo(s);
  if ("questImage" in stage && typeof stage.questImage === "string") {
    return cachedImageSource(stage.questImage);
  }
  if ("back_imagesrc" in stage && typeof stage.back_imagesrc === "string") {
    return cachedImageSource(stage.back_imagesrc);
  }
  if ("cardCode" in stage) {
    const quest = [...carrockQuests, ...emynQuests].find(
      (c) => c.code === stage.cardCode,
    );
    if (quest) return quest.back_imagesrc ?? quest.imagesrc;
  }
  const faces: Partial<Record<GameState["scenarioId"], string[]>> = {
    mirkwood: [
      "flies-and-spiders-1b",
      "a-fork-in-the-road-2b",
      s.branch === "spider"
        ? "a-chosen-path-dont-leave-the-path-3b"
        : "a-chosen-path-beorns-path-3b",
    ],
    anduin: ["to-the-river-1b", "anduin-passage-2b", "ambush-on-the-shore-3b"],
    "dol-guldur": [
      "the-necromancers-tower-1b",
      "through-the-caverns-2b",
      "out-of-the-dungeons-3b",
    ],
    "hunt-for-gollum": [
      "the-hunt-begins-1b",
      "a-new-terror-abroad-2b",
      "on-the-trail-3b",
    ],
  };
  const face = faces[s.scenarioId]?.[s.stage - 1];
  return face ? `/cards/quests/${face}.jpg` : "";
}
