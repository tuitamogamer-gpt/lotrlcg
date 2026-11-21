import { huntersRestrictedBonus } from "./ulfast-player-support";
import { CIRDAN, dcBase } from "./dreamchaser-campaign-support";
import { voyageNoQuestExhaust } from "./perilous-voyage-support";
import { hobbitPlayerNoQuestExhaust } from "./hobbit-player-cards";
import * as EredFinalSupport from "./ered-final-player-support";
import * as EredSupport from "./ered-mithrin-player-support";
import * as WildsSupport from "./wilds-player-support";
import { batch4Scenario } from "./batch4-scenarios";
import { beneathSandsPlayerDoesNotExhaustToQuest } from "./beneath-sands-player-support";
import { stormcallerEffectiveThreat as effectiveThreat } from "./threat-read";
import * as Realm from "./lost-realm-player";
import { playerCardImmune } from "./card-immunity";
import { khazadBookNoExhaust } from "./khazad-dum";
import definitions from "../data/passive-player-cards.json";
import type { Attachment, Card, GameState, Unit } from "./types";
import { cobasEconomyNoQuestExhaust } from "./cobas-economy";
import { card } from "./cards";
import {
  FLAME_WEST_ARAGORN,
  isOneRing,
  isRingBearerCode,
} from "./lotr-saga-codes";
import { isHero, isAlly, unitType } from "./card-types";
import { allActiveLocations, allCharacters, ownerOf, seatView } from "./table";
import { marshPlayerNoQuestExhaust } from "./marsh-player-cards";
import { mountainFireCaptainsNoQuestExhaust } from "./mountain-fire-player-support";

/** Explicit rules registrations. Unregistered reference text never grants support. */
import { elfNoQuestExhaust } from "./elf-player-cards";
import { THORONGIL, gainedHeroText, hasText } from "./text-alias";

export const PASSIVE_PLAYER_CARDS = definitions as Card[];
const SPHERES: Record<string, string> = {
  "02010": "leadership",
  "02034": "lore",
  "02081": "spirit",
  "02104": "tactics",
  // The Dark of Mirkwood's Adaptation boons: "Attached hero gains the
  // [sphere] resource icon."
  "41044": "lore",
  "41045": "tactics",
  "41046": "spirit",
  "41047": "leadership",
};
type AttachmentRule = {
  type?: "hero" | "ally" | "location";
  traits?: string[];
  sphere?: string;
  limit?: number;
  restricted?: number;
  keywords?: string[];
  grantsTraits?: string[];
  /** Traits the attached character loses. */
  removesTraits?: string[];
  will?: number;
  attack?: number;
  defense?: number;
  health?: number;
  names?: string[];
  requiresKeyword?: string;
  /** The host's printed text box must carry the keyword. */
  printedKeyword?: string;
  unique?: boolean;
};
const rules: Record<string, AttachmentRule> = {
  // A Journey to Rhosgobel (Nightmare): Shot from the Sky, "Attached
  // character loses the Eagle trait".
  "octgn:b91cc63a-7fa3-46b4-b5b2-9da1663f0034": { removesTraits: ["Eagle"] },
  // The Hobbit: Over Hill and Under Hill treasures.
  "131020": {
    names: ["Bilbo Baggins"],
    restricted: 1,
    will: 1,
    attack: 1,
    defense: 1,
  },
  "131021": { type: "hero", restricted: 1, attack: 2 },
  "131022": { restricted: 1, attack: 2 },
  // The Hobbit: On the Doorstep's Erebor treasures.
  "132020": { type: "hero" },
  "132021": { names: ["Bilbo Baggins"], defense: 1, health: 1 },
  "132022": { type: "hero", restricted: 1, attack: 2 },
  "132023": { type: "hero", restricted: 1, keywords: ["Ranged"] },
  "132024": { type: "hero" },
  // The other On the Doorstep player attachments.
  "132014": { type: "hero", printedKeyword: "Ranged", restricted: 1 },
  "132015": { type: "hero", requiresKeyword: "Ranged" },
  "132016": { type: "hero" },
  "132017": { type: "hero", limit: 1 },
  // The Lord of the Rings: The Black Riders. The conditional bonuses of the
  // Cloak and the Dagger are in black-riders-player-cards.ts.
  "141013": { type: "hero", traits: ["Hobbit"], limit: 1 },
  "141014": { type: "hero", restricted: 1, attack: 1 },
  "141015": { traits: ["Hobbit"], limit: 1 },
  // The Lord of the Rings campaign: The Road Darkens' player-card boons (the
  // Responses are in saga-campaign-cards.ts).
  "142011": {
    type: "hero",
    traits: ["Hobbit"],
    restricted: 1,
    will: 1,
    attack: 1,
    defense: 1,
  },
  "142012": { defense: 1, health: 1 },
  "142013": { restricted: 1, attack: 2 },
  "142014": { type: "hero", restricted: 1, will: 1, attack: 1, defense: 1 },
  // The Treason of Saruman's boons: Beyond All Hope and the Palantír.
  "143019": { type: "hero", will: 1, attack: 1, defense: 1 },
  "143020": { type: "hero", names: ["Aragorn"] },
  // The Lord of the Rings: The Road Darkens. Fellowship of the Ring's
  // willpower and the abilities are in road-darkens-player-cards.ts.
  "142008": { names: ["Gandalf"], restricted: 1 },
  "142009": { traits: ["Istari"], limit: 1 },
  "142010": { traits: ["Ring-bearer"] },
  // The Lord of the Rings: The Treason of Saruman. Arod's targets (a hero or
  // Legolas) and the abilities are in treason-saruman-player-cards.ts.
  "143008": {},
  "143010": { type: "hero", traits: ["Rohan"], restricted: 1 },
  "143014": { names: ["Gandalf"], keywords: ["Ranged", "Sentinel"] },
  // The Lord of the Rings: The Land of Shadow. The Responses of the Staff of
  // Lebethron and Snowmane are in land-shadow-player-cards.ts; Snowmane loses
  // Restricted while attached to Théoden (restrictedOn below).
  "144008": { type: "hero", traits: ["Gondor", "Hobbit"], restricted: 1 },
  "144010": { type: "hero", traits: ["Rohan"], restricted: 1 },
  "22110": { type: "hero", traits: ["Hobbit"], restricted: 1 },
  "22112": { type: "hero", limit: 1 },
  "22115": { health: 1 },
  "22084": { type: "hero", will: 2, restricted: 1 },
  "22085": { type: "hero", health: 1, limit: 1 },
  "22055": { type: "hero", limit: 1, will: 1 },
  "22063": { names: ["Saruman"], restricted: 1 },
  "22031": {
    type: "hero",
    sphere: "lore",
    limit: 1,
    restricted: 1,
    keywords: ["Ranged"],
  },
  "17030": {
    type: "hero",
    traits: ["Dúnedain", "Dunedain", "Ranger"],
    restricted: 1,
  },
  "17031": { type: "hero", limit: 1, grantsTraits: ["Warrior"] },
  "17007": { traits: ["Dwarf"], limit: 1 },
  "17010": { names: ["Kahliel"], restricted: 1 },
  "16010": { type: "hero", traits: ["Dwarf"], restricted: 1, defense: 1 },
  "12110": { type: "hero", traits: ["Ranger"], sphere: "leadership" },
  "12145": { traits: ["Ranger"], restricted: 1, attack: 1 },
  "12146": { names: ["Prince Imrahil"], grantsTraits: ["Outlands"] },
  "12113": { traits: ["Warrior"], limit: 1 },
  "12116": { type: "hero", restricted: 1 },
  "12059": { restricted: 1 },
  "08088": {
    traits: ["Silvan"],
    requiresKeyword: "Ranged",
    restricted: 1,
    attack: 1,
  },
  "08093": { type: "ally", unique: true },
  "08118": { names: ["Galadriel"] },
  "08139": { type: "hero", requiresKeyword: "Sentinel" },
  "08031": { type: "hero", traits: ["Scout"] },
  "08034": { type: "hero", limit: 1 },
  "07008": {
    type: "hero",
    sphere: "tactics",
    traits: ["Rohan"],
    restricted: 1,
  },
  "07009": { type: "hero", sphere: "spirit" },
  "07010": { type: "hero" },
  "02010": { type: "hero" },
  "02031": { grantsTraits: ["Rohan"] },
  // The Lord of the Rings campaign's Black Riders boons (Permanent).
  "141017": { traits: ["Ring-bearer"] },
  "141018": { type: "hero", defense: 1, grantsTraits: ["Ranger"] },
  "141019": { type: "hero", health: 2, grantsTraits: ["Healer"] },
  "141020": { type: "hero", attack: 1, grantsTraits: ["Warrior"] },
  "141021": { type: "hero", will: 1, grantsTraits: ["Noble"] },
  // The Angmar Awakened campaign's Iârion's Pendant.
  "10157": { will: 1 },
  // The Angmar Awakened campaign's Permanent boons (Hardy, Resolute, Ruthless, Stalwart).
  "10162": { type: "hero", health: 2 },
  "10163": { type: "hero", will: 1 },
  "10164": { type: "hero", attack: 1 },
  "10165": { type: "hero", defense: 1 },
  // Amarthiúl's Courage; Thaurdir's Legacy, Majesty and Spite on a hero.
  "10167": { names: ["Amarthiúl"], will: 1, health: 1 },
  "10168": { type: "hero", will: -2 },
  "10169": { type: "hero", attack: -2 },
  "10170": { type: "hero", defense: -2 },
  // Loot the Dungeons' Mail of Eärnur.
  "10180": { type: "hero", health: 2 },
  // The Treachery of Rhudaur's Clue boons (their extra point against Undead is in combat).
  "10185": { type: "hero", attack: 1 },
  "10186": { type: "hero", will: 1 },
  "10187": { type: "hero", defense: 1 },
  // The Dream-chaser campaign: Ballista (Upgraded) "gains ranged" (its other
  // bonuses and Response are in dreamchaser-campaign-cards.ts).
  "11173.B": { keywords: ["Ranged"] },
  // The Ered Mithrin campaign's treasures ("Attach to a character" unless
  // noted); their Responses and Actions are in ered-campaign-cards.ts.
  "12196": {},
  "12197": { restricted: 1, attack: 2 },
  "12198": { attack: 1 },
  "12199": { type: "hero" },
  "12200": { restricted: 1, will: 2 },
  "12201": { restricted: 1, defense: 1, keywords: ["Sentinel"] },
  "12202": { restricted: 1, defense: 2 },
  "12203": { will: 1 },
  "12204": { restricted: 1, attack: 1, keywords: ["Ranged"] },
  // The Withered Heath's Accolades (Permanent; "Setup: Attach to a hero").
  "12176": { type: "hero", health: 1 },
  "12177": { type: "hero", defense: 1 },
  "12178": { type: "hero", will: 1 },
  "12179": { type: "hero", attack: 1 },
  // The Battle of Carn Dûm's Raiment of the Second Age (its draw is in angmar-campaign-loot.ts).
  "10191": { attack: 2, health: 2, restricted: 1 },
  // The Battle of the Pelennor Fields' boons (Esquire of Rohan, Esquire of Gondor).
  "145014": { type: "hero", grantsTraits: ["Rohan"] },
  "145015": { type: "hero", grantsTraits: ["Gondor"] },
  // The Flame of the West player attachments: their Responses and bonuses
  // are in flame-west-player-cards.ts.
  "145010": { type: "hero", traits: ["Rohan"], restricted: 1 },
  "145011": { type: "hero", traits: ["Gondor"], restricted: 1 },
  "145012": { type: "hero", traits: ["Dúnedain"] },
  "145013": { names: ["Aragorn"] },
  // The Mountain of Fire player attachments: their Responses and bonuses are
  // in mountain-fire-player-cards.ts.
  "146009": { type: "hero", traits: ["Ring-bearer"], limit: 1 },
  "146011": { type: "hero", traits: ["Rohan"], restricted: 1 },
  // The Tower of Cirith Ungol: Last of the Company (the Ring-bearer trait;
  // the Fellowship sphere is in hasResourceIcon).
  "octgn:ad4739ac-fd18-4add-9b83-860c1fcc2b54": {
    type: "hero",
    grantsTraits: ["Ring-bearer"],
  },
  "02002": { type: "hero", attack: 1 },
  "02026": { type: "hero", defense: 1 },
  "02051": { type: "hero", will: 1 },
  "02056": { type: "location" },
  "02097": { type: "hero", keywords: ["Ranged"] },
  "02117": { type: "hero", keywords: ["Sentinel"] },
  "02120": { type: "hero", sphere: "tactics" },
  "02099": { type: "hero" },
  "02103": { traits: ["Hobbit"] },
  "02029": { type: "ally" },
  "02033": { sphere: "lore", restricted: 1 },
  "02034": { type: "hero" },
  "02081": { type: "hero" },
  "02104": { type: "hero" },
  "08113": { type: "hero", traits: ["Noble"] },
  "08140": { type: "hero", traits: ["Warrior"] },
  "03007": { traits: ["Dwarf"], restricted: 1, attack: 1 },
  "03013": { traits: ["Dwarf", "Hobbit"], limit: 1, health: 1 },
  "04055": { type: "hero" },
  "04057": { traits: ["Noldor", "Silvan"], limit: 1, keywords: ["Ranged"] },
  "04005": { type: "hero", limit: 1 },
  "04010": { type: "hero", traits: ["Hobbit"] },
  "04031": { traits: ["Noldor", "Silvan"], restricted: 1 },
  "04062": { type: "hero" },
  "04080": {
    traits: ["Dwarf", "Hobbit"],
    restricted: 1,
    health: 1,
    defense: 1,
  },
  "04082": { traits: ["Dwarf"] },
  "04085": { type: "hero", sphere: "lore", limit: 1 },
  "04107": { type: "hero", traits: ["Noldor", "Silvan"] },
  "04103": { type: "location" },
  "04109": { type: "hero", sphere: "lore" },
  "04110": { type: "hero", traits: ["Noldor", "Silvan"] },
  "04130": { type: "hero", sphere: "leadership" },
  "04133": { type: "hero" },
  "04137": { type: "hero", names: ["Elrond"] },
  "05009": { sphere: "tactics", limit: 1, restricted: 1 },
  "05013": { type: "hero", traits: ["Gondor", "Dúnedain"] },
  "06005": { type: "hero", limit: 1, restricted: 1 },
  "06007": { type: "hero" },
  "06035": { type: "hero", sphere: "tactics", limit: 1 },
  "06058": { type: "hero", traits: ["Gondor", "Outlands"] },
  "06059": { type: "hero", sphere: "tactics" },
  "06082": { type: "ally", traits: ["Gondor"], grantsTraits: ["Outlands"] },
  "06088": { traits: ["Ranger"], restricted: 1 },
  "06136": { type: "hero", traits: ["Gondor"] },
  "08029": {
    traits: ["Noldor", "Silvan"],
    restricted: 1,
    health: 2,
    keywords: ["Sentinel"],
  },
  "08120": { traits: ["Noldor", "Silvan"], limit: 1 },
  "10093": { grantsTraits: ["Noldor", "Silvan"] },
  "12003": { grantsTraits: ["Gondor"] },
  "12034": {
    traits: ["Warrior"],
    restricted: 2,
    attack: 1,
    defense: 1,
    health: 2,
  },
  "12084": { type: "hero" },
  "12088": { type: "location", limit: 1 },
  "12091": { type: "hero" },
  "143009": { limit: 1, health: 2 },
  "146012": { type: "hero", traits: ["Hobbit"] },
  "16011": {
    type: "hero",
    traits: ["Silvan"],
    restricted: 1,
    will: 1,
    attack: 1,
  },
  "17056": { traits: ["Harad"], restricted: 1 },
  "17063": { type: "hero", limit: 1, grantsTraits: ["Ranger"] },
  "17061": { type: "hero", traits: ["Hobbit"], limit: 1 },
  "17082": { type: "hero", limit: 1 },
  "17086": { type: "hero", limit: 1, grantsTraits: ["Scout"] },
  "17088": { traits: ["Dúnedain", "Dunedain"], limit: 1 },
  "17111": { type: "hero", limit: 1, grantsTraits: ["Noble"] },
  "17117": { type: "hero", restricted: 1 },
  "17143": { type: "hero", limit: 1 },
  "18007": { traits: ["Dale", "Warrior"], limit: 1, defense: 1 },
  "18008": { type: "hero", traits: ["Dale", "Esgaroth"] },
  "18009": { traits: ["Dale", "Warrior"], restricted: 1 },
  "18010": { traits: ["Dale", "Scout"], limit: 1 },
  "18011": { type: "hero" },
  "19003": { type: "ally", limit: 1, restricted: 1, health: 2 },
  "19028": {
    traits: ["Noble"],
    sphere: "leadership",
    limit: 1,
    restricted: 1,
    defense: 2,
    health: 2,
  },
  "19089": { traits: ["Warrior"], sphere: "tactics", limit: 1, restricted: 1 },
  "19092": { type: "ally" },
  "19120": {
    traits: ["Dale", "Dwarf"],
    restricted: 1,
    defense: 1,
    keywords: ["Sentinel"],
  },
  "22008": { type: "hero", sphere: "spirit", limit: 1, restricted: 1, will: 2 },
  "22032": { sphere: "tactics", limit: 1, restricted: 1 },
  "22060": { type: "hero", limit: 1 },
  "22083": { type: "hero", traits: ["Noble"], limit: 1, restricted: 1 },
  "22138": { type: "hero", traits: ["Noble"], limit: 1, restricted: 1 },
  "22143": {
    traits: ["Warrior"],
    restricted: 1,
    keywords: ["Ranged", "Sentinel"],
  },
};
export const passiveRule = (code: string) => rules[code];
export function effectiveTraits(u: Unit): string[] {
  const c = card(u.code) as Card & { back_traits?: string };
  const lost = u.attachments.flatMap((a) =>
    !a.blanked ? (rules[a.code]?.removesTraits ?? []) : [],
  );
  return [
    ...new Set([
      ...(u.blanked && !u.printedKeywordsPreserved && !u.printedTraitsPreserved
        ? ""
        : u.flipped
          ? (c.back_traits ?? c.traits ?? "")
          : (c.traits ?? "")
      )
        .split(".")
        .map((t) => t.trim())
        .filter(Boolean),
      ...(u.dynamicTraits ?? []),
      ...u.attachments.flatMap((a) =>
        !a.blanked ? (rules[a.code]?.grantsTraits ?? []) : [],
      ),
      ...(u.attachments.some((a) => !a.blanked && a.code === "01026")
        ? ["Gondor"]
        : []),
    ]),
  ].filter((t) => !lost.includes(t));
}
export const hasTrait = (u: Unit, trait: string) =>
  effectiveTraits(u).includes(trait);
/** Encounter cards can acquire an attachment trait through their printed text. */
export function attachmentHasTrait(a: Attachment, trait: string) {
  if (a.blanked || a.facedown || a.namelessCard) return false;
  return (
    (card(a.code).traits ?? "").split(".").some((t) => t.trim() === trait) ||
    !!a.dynamicTraits?.includes(trait) ||
    // An encounter card a shadow effect attaches may say so there (Blade
    // Tip, Life Drain).
    [
      ...`${card(a.code).text ?? ""}\n${card(a.code).shadow ?? ""}`.matchAll(
        /counts as a (Condition|Mount|Weapon) attachment/gi,
      ),
    ].some((match) => match[1].toLowerCase() === trait.toLowerCase())
  );
}
/** A keyword printed in the card's own text box, whatever blanks it. */
export function printedKeyword(u: Unit, keyword: string): boolean {
  const c = card(u.code);
  const printed = (
    (u.flipped ? (c.back_text ?? c.text) : c.text) ?? ""
  ).replace(/<[^>]*>/g, "");
  return new RegExp(`(?:^|[.\\n]\\s*)${keyword}(?:[.\\s]|$)`, "i").test(
    printed,
  );
}
/**
 * The Flame of the West's Aragorn: while he has an Artifact attached, he
 * gains sentinel and does not exhaust to quest.
 */
export const flameWestAragornArmed = (u: Unit) =>
  u.code === FLAME_WEST_ARAGORN &&
  !u.blanked &&
  u.attachments.some(
    (a) =>
      !a.blanked &&
      !a.facedown &&
      (card(a.code).traits ?? "")
        .split(".")
        .some((t) => t.trim() === "Artifact"),
  );
export function effectiveKeyword(u: Unit, keyword: string): boolean {
  const c = card(u.code);
  const printed = (
    (u.flipped ? (c.back_text ?? c.text) : c.text) ?? ""
  ).replace(/<[^>]*>/g, "");
  const exact = new RegExp(`(?:^|[.\\n]\\s*)${keyword}(?:[.\\s]|$)`, "i");
  const gained = gainedHeroText(u);
  return (
    WildsSupport.wildsPlayerKeyword(u, keyword) ||
    (keyword.toLowerCase() === "sentinel" && flameWestAragornArmed(u)) ||
    !!u.dynamicKeywords?.some(
      (k) => k.toLowerCase() === keyword.toLowerCase(),
    ) ||
    !!u.roundKeywords?.some((k) => k.toLowerCase() === keyword.toLowerCase()) ||
    ((!u.blanked || u.printedKeywordsPreserved) && exact.test(printed)) ||
    // Thorongil: the keywords of the gained hero card's game text.
    (gained !== undefined &&
      (!u.blanked || u.printedKeywordsPreserved) &&
      exact.test((card(gained).text ?? "").replace(/<[^>]*>/g, ""))) ||
    u.attachments.some(
      (a) =>
        !a.blanked &&
        rules[a.code]?.keywords?.some(
          (k) => k.toLowerCase() === keyword.toLowerCase(),
        ),
    )
  );
}
export function hasResourceIcon(u: Unit, sphere: string) {
  // Boon cards (Lord of the Rings campaign) are neutral player cards.
  const neutral = sphere === "neutral" || sphere === "boon";
  if (u.noResourceIcons && !neutral) return false;
  return (
    neutral ||
    card(u.code).sphere_code === sphere ||
    !!u.phaseResourceIcons?.includes(sphere) ||
    !!u.dynamicResourceIcons?.includes(sphere) ||
    u.attachments.some(
      (a) =>
        !a.blanked &&
        (SPHERES[a.code] === sphere ||
          // Thorongil: the attached hero card's resource icon.
          (a.code === THORONGIL &&
            !!a.heroCard &&
            card(a.heroCard).sphere_code === sphere) ||
          (a.code === "04137" && sphere === "spirit") ||
          (a.code === "04055" && sphere === "leadership") ||
          (a.code === "11015" && !a.facedown && sphere === "leadership") ||
          (a.code === "06007" &&
            card(u.code).name === "Aragorn" &&
            sphere === "lore") ||
          (a.code === "08121" && sphere === "lore") ||
          (a.code === "01027" &&
            card(u.code).name === "Aragorn" &&
            sphere === "spirit") ||
          // Last of the Company: the attached hero gains the Fellowship sphere.
          (a.code === "octgn:ad4739ac-fd18-4add-9b83-860c1fcc2b54" &&
            sphere === "fellowship") ||
          // Roheryn: if attached hero is Aragorn, he gains the Tactics icon.
          (a.code === "145012" &&
            !a.facedown &&
            card(u.code).name === "Aragorn" &&
            sphere === "tactics")),
    )
  );
}
export function expansionPlayTargets(s: GameState, c: Card): Unit[] | null {
  const rule = rules[c.code];
  if (!rule) return null;
  const candidates =
    rule.type === "location"
      ? [...s.staging, ...allActiveLocations(s)]
      : allCharacters(s);
  return candidates.filter((u) => {
    if (
      !u.blanked &&
      /cannot have restricted attachments/i.test(card(u.code).text ?? "") &&
      (rule.restricted ?? 0) > 0
    )
      return false;
    if (
      playerCardImmune(u) ||
      !EredFinalSupport.eredFinalPlayerCanHaveAttachments(u)
    )
      return false;
    if (
      rule.type &&
      (rule.type === "ally" ? !isAlly(u) : unitType(u) !== rule.type)
    )
      return false;
    if (rule.unique && !card(u.code).is_unique) return false;
    if (
      c.code === "08093" &&
      (u.code === "rc135" || /Objective-Ally/i.test(card(u.code).text ?? ""))
    )
      return false;
    if (rule.requiresKeyword && !effectiveKeyword(u, rule.requiresKeyword))
      return false;
    if (rule.printedKeyword && !printedKeyword(u, rule.printedKeyword))
      return false;
    if (rule.names && !rule.names.includes(card(u.code).name)) return false;
    if (c.code === "04062" && ownerOf(s, u) !== (s.table?.active ?? 0))
      return false;
    const traitMatch = rule.traits?.some((t) => hasTrait(u, t));
    // Hero resource icons also identify the spheres to which the hero belongs
    // (original Core rules, p. 8); gained icons therefore satisfy restrictions.
    const sphereMatch = rule.sphere && hasResourceIcon(u, rule.sphere);
    // Ancestral Armor and Warrior Sword say sphere OR trait.
    if (c.code === "131022") {
      // Glamdring: attach to a hero or Gandalf.
      if (unitType(u) !== "hero" && card(u.code).name !== "Gandalf")
        return false;
    } else if (c.code === "142012") {
      // Mithril Shirt (a campaign boon): attach to the Ring-bearer.
      if (
        !isRingBearerCode(u.code) &&
        !u.attachments.some((a) => isOneRing(a.code))
      )
        return false;
    } else if (c.code === "143020") {
      // Palantír of Orthanc: attach to [fellowship] Aragorn.
      if (card(u.code).sphere_code !== "fellowship") return false;
    } else if (c.code === "142013") {
      // Glamdring (a campaign boon): a Warrior hero or Gandalf.
      if (
        !(unitType(u) === "hero" && hasTrait(u, "Warrior")) &&
        card(u.code).name !== "Gandalf"
      )
        return false;
    } else if (c.code === "142014") {
      // Andúril (a campaign boon): a Noble hero or Aragorn.
      if (!hasTrait(u, "Noble") && card(u.code).name !== "Aragorn")
        return false;
    } else if (c.code === "04057") {
      if (!traitMatch && card(u.code).name !== "Aragorn") return false;
    } else if (c.code === "12116") {
      if (!hasResourceIcon(u, "spirit") && card(u.code).name !== "Éowyn")
        return false;
    } else if (["07008", "19028", "19089", "12110"].includes(c.code)) {
      if (!traitMatch && !sphereMatch) return false;
    } else {
      if (rule.traits && !traitMatch) return false;
      if (rule.sphere && !sphereMatch) return false;
    }
    return (
      !rule.limit ||
      u.attachments.filter((a) => a.code === c.code).length < rule.limit
    );
  });
}
export function expansionPlayProblem(s: GameState, c: Card): string | null {
  if (
    c.code === "143009" &&
    ![...s.heroes, ...s.allies].some((u) => hasTrait(u, "Ent"))
  )
    return "Ent Draught requires an Ent character you control.";
  if (
    c.code === "146012" &&
    allCharacters(s)
      .flatMap((u) => u.attachments)
      .filter((a) => a.code === c.code).length >= 2
  )
    return "Only two copies of Friend of Friends may be in play.";
  if (rules[c.code] && !expansionPlayTargets(s, c)?.length)
    return "This attachment has no eligible character or its printed limit is reached.";
  return null;
}
export const restrictedSlots = (u: Unit) =>
  u.attachments.reduce(
    (total, a) => total + (a.blanked ? 0 : restrictedOn(u, a.code)),
    0,
  );
/** The Restricted slots an attachment takes on this host. */
export const restrictedOn = (u: Unit, code: string) =>
  code === "144010" && card(u.code).name === "Théoden"
    ? 0
    : (rules[code]?.restricted ??
      (/\bRestricted\b/.test(card(code).text ?? "") ? 1 : 0));
export const restrictedLimit = (u: Unit, s?: GameState) =>
  2 +
  huntersRestrictedBonus(s, u) +
  u.attachments.filter((a) => !a.blanked && a.code === "22060").length;
export const restrictedAttachment = (code: string) =>
  (rules[code]?.restricted ??
    (/\bRestricted\b/.test(card(code).text ?? "") ? 1 : 0)) > 0;
export function questExhausts(s: GameState, u: Unit) {
  if (
    flameWestAragornArmed(u) ||
    batch4Scenario(s).doesNotExhaustToQuest?.(s, u) ||
    !WildsSupport.wildsPlayerQuestExhausts(s, u) ||
    !EredSupport.eredMithrinPlayerQuestExhausts(s, u) ||
    !EredFinalSupport.eredFinalPlayerQuestExhausts(s, u)
  )
    return false;
  if (beneathSandsPlayerDoesNotExhaustToQuest(s, u)) return false;
  // Command (Spirit), the Dream-chaser campaign: "Each character with
  // Círdan's Blessing on it does not exhaust to commit to a quest this round."
  if (
    s.dreamchaser?.blessedQuest === s.round &&
    u.attachments.some(
      (a) =>
        !a.blanked && (CIRDAN as readonly string[]).includes(dcBase(a.code)),
    )
  )
    return false;
  if (cobasEconomyNoQuestExhaust(s, u)) return false;
  if (voyageNoQuestExhaust(s, u)) return false;
  if (u.code === "11009" && !u.blanked) return false;
  if (hobbitPlayerNoQuestExhaust(u)) return false;
  if (Realm.realmNoQuestExhaust(s, u)) return false;
  if (khazadBookNoExhaust(u)) return false;
  if (elfNoQuestExhaust(s, u)) return false;
  if (pathOfNeed(s, u)) return false;
  if (marshPlayerNoQuestExhaust(s, u)) return false;
  if (mountainFireCaptainsNoQuestExhaust(s, u)) return false;
  const p = seatView(s, ownerOf(s, u));
  if (u.code === "22028" && effectiveThreat(s, ownerOf(s, u)) >= 40)
    return false;
  return !u.attachments.some(
    (a) =>
      !a.blanked &&
      (a.code === "04107" ||
        a.code === "19092" ||
        (a.code === "12091" && p.heroes.length <= 2)),
  );
}
export const pathOfNeed = (s: GameState, u: Unit) =>
  isHero(u) &&
  allActiveLocations(s).some((l) =>
    l.attachments.some((a) => !a.blanked && a.code === "04103"),
  );
export const resourcePhaseBonus = (u: Unit) =>
  WildsSupport.wildsPlayerResourceBonus(u) +
  u.attachments.filter((a) => !a.blanked && ["04062", "rc134"].includes(a.code))
    .length;
export const singlePoolCard = (c: Card) => c.code === "12139";
export function secrecyDiscount(s: GameState, c: Card) {
  if (effectiveThreat(s) > 20) return 0;
  return c.code === "04132"
    ? 4
    : ["04003", "04029", "04062", "04081", "04136"].includes(c.code)
      ? 3
      : ["04009", "04036", "08026", "08008", "08089"].includes(c.code)
        ? 2
        : 0;
}
export function expansionStats(s: GameState, u: Unit) {
  const result = { will: 0, attack: 0, defense: 0, health: 0 };
  const owner = ownerOf(s, u),
    p = seatView(s, owner);
  if (u.code === "08141" && !u.blanked)
    result.attack += [...p.heroes, ...p.allies].filter(
      (u) => u.damage > 0 && hasTrait(u, "Ent"),
    ).length;
  if (u.code === "22028" && effectiveThreat(s, ownerOf(s, u)) >= 40)
    result.attack += 2;
  if (u.code === "02055" && u.committed) result.will += 2;
  for (const a of u.attachments) {
    if (a.blanked) continue;
    const rule = rules[a.code];
    for (const key of ["will", "attack", "defense", "health"] as const)
      result[key] += rule?.[key] ?? 0;
    if (a.code === "06005") result.defense += hasTrait(u, "Gondor") ? 2 : 1;
    if (a.code === "06007")
      result.health += u.attachments.filter(
        (x) =>
          !x.blanked &&
          (card(x.code).traits ?? "")
            .split(".")
            .some((t) => t.trim() === "Artifact"),
      ).length;
    if (a.code === "08120")
      result.defense += allActiveLocations(s).some((l) => hasTrait(l, "Forest"))
        ? 2
        : 1;
    if (a.code === "12091" && p.heroes.length + p.allies.length <= 5)
      result.will += 2;
    if (
      a.code === "146012" &&
      allCharacters(s).some(
        (h) =>
          h.id !== u.id &&
          isHero(h) &&
          h.attachments.some((x) => x.code === "146012"),
      )
    )
      for (const key of ["will", "attack", "defense", "health"] as const)
        result[key]++;
    if (a.code === "17061")
      result.will += u.attachments.filter(
        (x) =>
          !x.blanked &&
          (card(x.code).traits ?? "")
            .split(".")
            .some((t) => t.trim() === "Song"),
      ).length;
    if (a.code === "18007" && effectiveKeyword(u, "Sentinel")) result.health++;
    if (a.code === "19089") result.attack += Math.min(3, p.engaged.length);
    if (a.code === "22032")
      result.attack += u.attachments.filter(
        (x) => !x.blanked && restrictedOn(u, x.code) > 0,
      ).length;
    if (a.code === "22083")
      result.attack += effectiveThreat(s, ownerOf(s, u)) >= 40 ? 2 : 1;
    if (a.code === "22138")
      result.defense += effectiveThreat(s, ownerOf(s, u)) >= 40 ? 2 : 1;
  }
  for (const host of allCharacters(s)) {
    if (
      hasText(host, "05002") &&
      !host.blanked &&
      host.resources > 0 &&
      isAlly(u) &&
      hasTrait(u, "Gondor")
    )
      result.attack++;
    for (const a of host.attachments) {
      if (a.blanked) continue;
      if (a.code === "04130" && hasTrait(u, "Dwarf")) result.health++;
      if (
        a.code === "04055" &&
        card(host.code).name === "Aragorn" &&
        ownerOf(s, host) === owner
      )
        result.will++;
      if (a.code === "06136" && host.resources > 0 && hasTrait(u, "Gondor"))
        result.will++;
    }
  }
  return result;
}
