import type { GameState, ScenarioId } from "../game/types";
import type { VoiceEvent } from "./voice-events";

export const reactions = {
  ally: ["with-you", "bow", "oath"],
  gear: ["ready", "gift"],
  advance: ["closer", "tracks", "press"],
  setback: ["back", "lost", "fail", "taunt"],
  travel: ["follow", "near", "hush"],
  engage: ["watch", "steel", "hiss", "stand-fast"],
  block: ["deflect", "safe", "parry"],
  wound: ["hurt", "bleed", "grunt", "gasp"],
  kill: ["down", "strike", "laugh", "rally"],
  danger: ["shadow", "cold"],
  heal: ["rest", "thanks"],
} as const satisfies Record<VoiceEvent, readonly string[]>;

// Only use location-specific lines for journeys that start in that landscape.
export const openings = {
  forest: ["mirkwood", "eyes"],
  river: ["river", "river-mist"],
  cavern: ["echo", "stone"],
  sea: ["sails", "waves"],
  battle: ["wall", "horns"],
  pass: ["snow"],
  marsh: ["marsh"],
  desert: ["heat"],
  fire: ["embers"],
  darkness: ["shadows"],
  journey: ["setting-out", "company", "road"],
  retry: ["again", "again-scout"],
} as const;

export type VoiceLine =
  | (typeof reactions)[VoiceEvent][number]
  | (typeof openings)[keyof typeof openings][number];

export const previews = {
  Narrator: "setting-out",
  Scout: "mirkwood",
  Guard: "steel",
  Shadow: "shadow",
} as const satisfies Record<string, VoiceLine>;
export type VoiceRole = keyof typeof previews;

const landscapes: Partial<Record<ScenarioId, keyof typeof openings>> = {
  mirkwood: "forest",
  "return-to-mirkwood": "forest",
  "lost-in-mirkwood": "forest",
  "the-woodland-realm": "forest",
  "the-old-forest": "forest",
  "the-druadan-forest": "forest",
  "into-fangorn": "forest",
  "flies-and-spiders": "forest",
  "intruders-in-chetwood": "forest",
  anduin: "river",
  "journey-up-the-anduin": "river",
  "the-river-running": "river",
  "into-the-pit": "cavern",
  "the-seventh-level": "cavern",
  "flight-from-moria": "cavern",
  "the-long-dark": "cavern",
  "foundations-of-stone": "cavern",
  "shadow-and-flame": "cavern",
  "the-mines-of-moria": "cavern",
  "escape-from-khazad-dum": "cavern",
  "journey-in-the-dark": "cavern",
  "the-caves-of-nibin-dum": "cavern",
  "the-caves-of-nibin-dum-2018": "cavern",
  "dungeons-deep-and-caverns-dim": "cavern",
  "under-the-ash-mountains": "cavern",
  "voyage-across-belegaer": "sea",
  "flight-of-the-stormcaller": "sea",
  "the-thing-in-the-depths": "sea",
  "a-storm-on-cobas-haven": "sea",
  "the-hunt-for-the-dreadnaught": "sea",
  "the-city-of-corsairs": "sea",
  "siege-of-cair-andros": "battle",
  "the-battle-of-carn-dum": "battle",
  "the-siege-of-annuminas": "battle",
  "helms-deep": "battle",
  "the-siege-of-gondor": "battle",
  "the-battle-of-five-armies": "battle",
  "the-battle-of-the-pelennor-fields": "battle",
  "the-black-gate-opens": "battle",
  "redhorn-gate": "pass",
  "over-the-misty-mountains-grim": "pass",
  "dead-marshes": "marsh",
  "the-passage-of-the-marshes": "marsh",
  "desert-crossing": "desert",
  "mount-doom": "fire",
  "dol-guldur": "darkness",
  "shelobs-lair": "darkness",
  "the-dread-realm": "darkness",
  "the-tower-of-cirith-ungol": "darkness",
};

export function openingFor(scenario: ScenarioId, retry: boolean) {
  return retry ? "retry" : (landscapes[scenario] ?? "journey");
}

// Replay fingerprints use only public progression and log identifiers. Never
// advance the game's RNG or keep card text in session storage.
export function reactionId(
  before: GameState,
  after: GameState,
  event: VoiceEvent,
) {
  return JSON.stringify([
    "voice",
    before.originalSeed,
    before.scenarioId,
    after.round,
    after.stage,
    before.phase,
    event,
    before.nextId,
    after.nextId,
    after.log[0]?.id,
    after.log.at(-1)?.id,
  ]);
}

export const voicePath = (line: VoiceLine) => `/audio/voices/${line}.mp3`;
