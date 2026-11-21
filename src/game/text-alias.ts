import type { Unit } from "./types";

/**
 * Thorongil (The Fortress of Nurn): "While Thorongil is in play, attached hero
 * gains the game text and resource icon of the attached hero card", a
 * different version of the same hero searched from the collection when
 * Thorongil is attached. Every hero ability in the engine is keyed to the card
 * that prints it; this layer makes those checks read "the character has this
 * card's game text": printed, or gained from the hero card on its Thorongil.
 * Like printed text, gained text is blanked with the character's text box
 * (each ability keeps its own blanking check).
 */
export const THORONGIL = "22146";
/** The hero card attached to this character's Thorongil (whose game text it gains), if any. */
export function gainedHeroText(u: Unit | undefined): string | undefined {
  for (const a of u?.attachments ?? [])
    if (a.code === THORONGIL && a.heroCard && !a.blanked && !a.facedown)
      return a.heroCard;
  return undefined;
}
/** The character has this hero card's game text: printed, or gained from Thorongil. */
export const hasText = (u: Unit | undefined, code: string): u is Unit =>
  !!u && (u.code === code || gainedHeroText(u) === code);
/** The cards whose game text the character has: its own, then any gained one. */
export const textCodes = (u: Unit) => {
  const gained = gainedHeroText(u);
  return gained ? [u.code, gained] : [u.code];
};
/**
 * The hero ability of this card triggered on the character: its own (the
 * activation names no attachment), or the gained copy (the activation names
 * the Thorongil holding that card).
 */
export const textAbility = (
  u: Unit,
  attachmentId: string | undefined,
  code: string,
) =>
  attachmentId === undefined
    ? u.code === code
    : u.attachments.some(
        (a) =>
          a.id === attachmentId &&
          a.code === THORONGIL &&
          a.heroCard === code &&
          !a.blanked &&
          !a.facedown,
      );
/** The Thorongil whose gained text the activation uses, if it names one. */
export const thorongilOf = (u: Unit, attachmentId: string | undefined) =>
  attachmentId === undefined
    ? undefined
    : u.attachments.find(
        (a) => a.id === attachmentId && a.code === THORONGIL && a.heroCard,
      );
/**
 * Which of these cards' hero abilities the activation triggers: the
 * character's own (the activation names no attachment), or the gained card's
 * (the activation names its Thorongil).
 */
export function abilityCode<T extends string>(
  u: Unit,
  attachmentId: string | undefined,
  codes: readonly T[],
): T | undefined {
  const code =
    attachmentId === undefined
      ? u.code
      : thorongilOf(u, attachmentId)?.heroCard;
  return (codes as readonly string[]).includes(code ?? "")
    ? (code as T)
    : undefined;
}
/**
 * How the character holds this card's hero ability: its own text (no
 * attachment), the gained copy (its Thorongil's id), or not at all.
 */
export function textSource(
  u: Unit | undefined,
  code: string,
): { attachmentId?: string } | undefined {
  if (!u) return undefined;
  if (u.code === code) return {};
  const a = u.attachments.find(
    (x) =>
      x.code === THORONGIL && x.heroCard === code && !x.blanked && !x.facedown,
  );
  return a ? { attachmentId: a.id } : undefined;
}
