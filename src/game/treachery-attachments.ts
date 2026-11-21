import type { Unit } from "./types";

/**
 * Beyond All Hope (The Treason of Saruman's saga campaign boon): "Attached
 * hero ... cannot have treachery card attachments." A treachery that would
 * attach to a hero skips that hero; with no other legal hero it is discarded
 * without effect.
 */
export const BEYOND_ALL_HOPE = "143019";
/** The hero cannot have treachery card attachments (Beyond All Hope). */
export const cannotHaveTreachery = (u: Unit) =>
  u.attachments.some((a) => a.code === BEYOND_ALL_HOPE && !a.blanked);
