import { restoreSave } from "../game/save";
import type { GameState } from "../game/types";

/**
 * Saved campaigns: campaigns kept aside while another one is played. Starting
 * a new campaign shelves the unfinished one instead of replacing it; resuming
 * a shelved campaign shelves the current one in its place.
 */
export const CAMPAIGN_SHELF_KEY = "there-and-back-again.campaign-shelf.v1";
/** Maximum number of inactive campaigns kept by the table. */
export const CAMPAIGN_SHELF_LIMIT = 8;
export interface ShelvedCampaign {
  id: string;
  savedAt: number;
  game: GameState;
}
/** A campaign save worth shelving: a game in campaign mode with its Campaign Log. */
export const isCampaignSave = (
  g: GameState | null | undefined,
): g is GameState => !!g && g.playMode === "campaign" && !!g.campaign;
/**
 * The shelf from its stored text: entries whose save no longer validates are
 * left out (their bytes stay in storage until the shelf is next written).
 */
export function parseCampaignShelf(raw: string | null): ShelvedCampaign[] {
  if (!raw) return [];
  try {
    const list: unknown = JSON.parse(raw);
    if (!Array.isArray(list)) return [];
    return list.flatMap((entry) => {
      if (
        !entry ||
        typeof entry !== "object" ||
        typeof entry.id !== "string" ||
        typeof entry.savedAt !== "number"
      )
        return [];
      const game = restoreSave(entry.game);
      return isCampaignSave(game)
        ? [{ id: entry.id, savedAt: entry.savedAt, game }]
        : [];
    });
  } catch {
    return [];
  }
}
export function readCampaignShelf(
  read: (key: string) => string | null = (key) => localStorage.getItem(key),
): ShelvedCampaign[] {
  try {
    return parseCampaignShelf(read(CAMPAIGN_SHELF_KEY));
  } catch {
    return [];
  }
}
/** Store the shelf: false when the browser refuses (the shelf stays in memory). */
export function writeCampaignShelf(
  shelf: ShelvedCampaign[],
  write: (key: string, value: string) => void = (key, value) =>
    localStorage.setItem(key, value),
): boolean {
  try {
    write(CAMPAIGN_SHELF_KEY, JSON.stringify(shelf));
    return true;
  } catch {
    return false;
  }
}
/**
 * Check the shelf the user saw before changing it. When resuming, keep both
 * campaigns until the active slot is written. An interrupted swap may leave
 * an extra copy, but cannot remove the only copy of either campaign.
 */
export function updateCampaignShelf(
  previous: ShelvedCampaign[],
  next: ShelvedCampaign[],
  activate?: () => boolean,
  storage?: Pick<Storage, "getItem" | "setItem">,
): "saved" | "failed" | "retained" {
  let activated = false;
  try {
    const target = storage ?? localStorage;
    const raw = target.getItem(CAMPAIGN_SHELF_KEY);
    const rows = raw === null ? [] : JSON.parse(raw);
    const ids = new Set(previous.map((entry) => entry.id));
    if (
      !Array.isArray(rows) ||
      rows.length !== previous.length ||
      ids.size !== previous.length ||
      JSON.stringify(parseCampaignShelf(raw)) !== JSON.stringify(previous) ||
      next.length > CAMPAIGN_SHELF_LIMIT ||
      new Set(next.map((entry) => entry.id)).size !== next.length
    )
      return "failed";
    const final = JSON.stringify(next);
    const additions = next.filter((entry) => !ids.has(entry.id));
    const staged =
      activate && additions.length
        ? JSON.stringify([
            ...next,
            ...previous.filter(
              (entry) => !next.some((item) => item.id === entry.id),
            ),
          ])
        : raw;
    if (target.getItem(CAMPAIGN_SHELF_KEY) !== raw) return "failed";
    if (staged !== null && staged !== raw)
      target.setItem(CAMPAIGN_SHELF_KEY, staged);
    if (activate) {
      try {
        activated = activate();
      } finally {
        if (
          !activated &&
          staged !== raw &&
          target.getItem(CAMPAIGN_SHELF_KEY) === staged
        )
          target.setItem(CAMPAIGN_SHELF_KEY, raw ?? "[]");
      }
      if (!activated) return "failed";
    }
    if (target.getItem(CAMPAIGN_SHELF_KEY) !== staged)
      return activated ? "retained" : "failed";
    if (staged !== final) target.setItem(CAMPAIGN_SHELF_KEY, final);
    return "saved";
  } catch {
    return activated ? "retained" : "failed";
  }
}

/** Shelve a campaign, newest first; a full shelf drops its oldest campaign. */
export function shelveCampaign(
  shelf: ShelvedCampaign[],
  game: GameState,
  now = Date.now(),
  id = `campaign-${now}-${Math.random().toString(36).slice(2, 8)}`,
): ShelvedCampaign[] {
  return [
    { id, savedAt: now, game },
    ...shelf.filter((entry) => entry.id !== id),
  ].slice(0, CAMPAIGN_SHELF_LIMIT);
}
/**
 * Take a campaign off the shelf to resume it; the current campaign, when
 * given, takes its place on the shelf.
 */
export function resumeShelvedCampaign(
  shelf: ShelvedCampaign[],
  id: string,
  current?: GameState | null,
  now = Date.now(),
): { game: GameState; shelf: ShelvedCampaign[] } | null {
  const entry = shelf.find((x) => x.id === id);
  if (!entry) return null;
  const rest = shelf.filter((x) => x.id !== id);
  return {
    game: entry.game,
    shelf: isCampaignSave(current) ? shelveCampaign(rest, current, now) : rest,
  };
}
/** Merge imported shelf entries into the local shelf (a local entry wins by id). */
export function mergeCampaignShelves(
  local: ShelvedCampaign[],
  imported: ShelvedCampaign[],
): ShelvedCampaign[] {
  const ids = new Set(local.map((x) => x.id));
  return [...local, ...imported.filter((x) => !ids.has(x.id))]
    .sort((a, b) => b.savedAt - a.savedAt)
    .slice(0, CAMPAIGN_SHELF_LIMIT);
}
