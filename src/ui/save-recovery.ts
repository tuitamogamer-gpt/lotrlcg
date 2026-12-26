import { DECKS_KEY, MAX_CUSTOM_DECKS, deckStorageProblem } from "../game/decks";
import type { CustomDeck } from "../game/decks";
import { restoreSave } from "../game/save";
import { TREASURE_RECORDS_KEY } from "../game/hobbit-treasure-records";
import { SCENARIOS } from "../game/scenarios";
import type { GameState, PlayMode } from "../game/types";
import { RECORDS_KEY, RECORD_LIMIT } from "./records";
import { FAVORITES_KEY, isFavoriteId } from "./quest-favorites";
import {
  parseBackupRecord,
  parseBackupTreasure,
  type RecoveryProgress,
} from "./recovery-progress";
import {
  CAMPAIGN_SHELF_KEY,
  CAMPAIGN_SHELF_LIMIT,
  parseCampaignShelf,
} from "./campaign-shelf";
import type { ShelvedCampaign } from "./campaign-shelf";
import {
  CHECKPOINT_KEY,
  CHECKPOINT_LIMIT,
  parseCheckpoint,
  type Checkpoint,
} from "./checkpoints";

export const ADVENTURE_SAVE_KEY = "there-and-back-again.save.v1";
export const CAMPAIGN_SAVE_KEY = "there-and-back-again.campaign.v1";
const SAVE_KEYS = [ADVENTURE_SAVE_KEY, CAMPAIGN_SAVE_KEY] as const;
const RECOVERY_KEYS = [
  ...SAVE_KEYS,
  DECKS_KEY,
  CAMPAIGN_SHELF_KEY,
  CHECKPOINT_KEY,
  RECORDS_KEY,
  TREASURE_RECORDS_KEY,
  FAVORITES_KEY,
];
type SaveKey = (typeof SAVE_KEYS)[number];

/** Raw strings retain damaged JSON and fields a newer app may understand. */
export interface RecoveryBundle {
  format: "there-and-back-again-recovery";
  version: 1;
  exportedAt: number;
  entries: Record<string, string>;
  unreadableKeys: string[];
}

export interface RecoveryCandidate {
  key: SaveKey;
  mode: PlayMode;
  game: GameState;
}

export interface RecoveryIssue {
  key: string;
  message: string;
}

export interface RecoveryImport extends RecoveryProgress {
  kind: "adventure" | "recovery";
  candidates: RecoveryCandidate[];
  issues: RecoveryIssue[];
  rawEntries: Record<string, string>;
  /** Valid drafts and playable decks, including lists not used by a save. */
  decks: CustomDeck[];
  /** The backup's saved campaigns (each one validated). */
  shelf: ShelvedCampaign[];
  checkpoints: Checkpoint[];
}

export function collectRecoveryBundle(
  read: (key: string) => string | null = (key) => localStorage.getItem(key),
  now = Date.now(),
): RecoveryBundle {
  const entries: Record<string, string> = {};
  const unreadableKeys: string[] = [];
  for (const key of RECOVERY_KEYS) {
    try {
      const raw = read(key);
      if (raw !== null) entries[key] = raw;
    } catch {
      unreadableKeys.push(key);
    }
  }
  return {
    format: "there-and-back-again-recovery",
    version: 1,
    exportedAt: now,
    entries,
    unreadableKeys,
  };
}

const object = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === "object" && !Array.isArray(value);

/** Keep local entries first, even when the backup has newer timestamps. */
export function planShelfImport<T extends { id: string }>(
  local: T[],
  incoming: T[],
  limit: number,
) {
  const seen = new Set(local.map((entry) => entry.id));
  const additions: T[] = [];
  let duplicates = 0;
  let overflow = 0;
  for (const entry of incoming) {
    if (seen.has(entry.id)) {
      duplicates++;
      continue;
    }
    seen.add(entry.id);
    if (local.length + additions.length >= limit) overflow++;
    else additions.push(entry);
  }
  return { additions, duplicates, overflow };
}

/** Validate individual rows so a bad draft cannot hide the rest of a shelf. */
function readBackupShelf<T>(
  raw: string | undefined,
  key: string,
  label: string,
  limit: number,
  parse: (row: unknown) => T | undefined,
  issues: RecoveryIssue[],
): T[] {
  if (raw === undefined) return [];
  let rows: unknown;
  try {
    rows = JSON.parse(raw);
  } catch {
    // Report damaged bytes and leave them intact in the backup.
  }
  if (!Array.isArray(rows)) {
    issues.push({ key, message: `The ${label} data could not be read.` });
    return [];
  }
  const entries: T[] = [];
  for (const row of rows.slice(0, limit)) {
    try {
      const entry = parse(row);
      if (entry) entries.push(entry);
    } catch {
      // An unsupported row must not prevent the other entries from loading.
    }
  }
  const skipped = rows.length - entries.length;
  if (skipped)
    issues.push({
      key,
      message: `Skipped ${skipped} invalid or excess ${label} ${skipped === 1 ? "entry" : "entries"}.`,
    });
  return entries;
}

function parseBackupDeck(row: unknown): CustomDeck | undefined {
  // A draft need not be legal to play yet. Reuse the storage schema and only
  // copy known fields into local storage, leaving unknown data in the backup.
  if (deckStorageProblem([row])) return;
  const {
    id,
    name,
    heroes,
    cards,
    loot,
    updatedAt,
    source,
    productId,
    deckKind,
  } = row as CustomDeck;
  return {
    id,
    name,
    heroes,
    cards,
    loot,
    updatedAt,
    source,
    productId,
    deckKind,
  };
}

/** This validates every candidate before the caller chooses or writes a save. */
export function parseRecoveryImport(value: unknown): RecoveryImport {
  const single = restoreSave(value);
  if (single) {
    const key =
      single.playMode === "campaign" ? CAMPAIGN_SAVE_KEY : ADVENTURE_SAVE_KEY;
    return {
      kind: "adventure",
      candidates: [{ key, mode: single.playMode, game: single }],
      issues: [],
      rawEntries: { [key]: JSON.stringify(value) },
      decks: [],
      shelf: [],
      checkpoints: [],
      records: [],
      treasures: [],
      favorites: [],
    };
  }
  if (!object(value)) throw new Error("This is not a valid adventure save.");
  const rawEntries: Record<string, string> = {};
  const issues: RecoveryIssue[] = [];
  if (value.format === "there-and-back-again-recovery") {
    if (
      value.version !== 1 ||
      !object(value.entries) ||
      !Object.values(value.entries).every((raw) => typeof raw === "string") ||
      !Array.isArray(value.unreadableKeys) ||
      !value.unreadableKeys.every((key) => typeof key === "string")
    )
      throw new Error("This recovery backup has an unsupported format.");
    for (const key of RECOVERY_KEYS) {
      if (typeof value.entries[key] === "string")
        rawEntries[key] = value.entries[key];
    }
    for (const key of RECOVERY_KEYS.filter((key) =>
      (value.unreadableKeys as string[]).includes(key),
    )) {
      issues.push({
        key,
        message: "The original browser could not read this storage entry.",
      });
    }
  } else if (SAVE_KEYS.some((key) => Object.hasOwn(value, key))) {
    // Older error-boundary downloads contain parsed saves keyed by storage name.
    for (const key of SAVE_KEYS) {
      if (Object.hasOwn(value, key))
        rawEntries[key] = JSON.stringify(value[key]);
    }
  } else {
    throw new Error("This is not a valid adventure save.");
  }
  const candidates: RecoveryCandidate[] = [];
  for (const key of SAVE_KEYS) {
    if (!Object.hasOwn(rawEntries, key)) continue;
    let game: GameState | null = null;
    try {
      game = restoreSave(JSON.parse(rawEntries[key]));
    } catch {
      // The original bytes stay in rawEntries and in the downloaded backup.
    }
    const mode = key === CAMPAIGN_SAVE_KEY ? "campaign" : "normal";
    if (!game || game.playMode !== mode) {
      issues.push({
        key,
        message:
          "This entry is not a valid save for its game mode. Its original data remains in the backup.",
      });
      continue;
    }
    candidates.push({ key, mode, game });
  }
  const decks = readBackupShelf(
    rawEntries[DECKS_KEY],
    DECKS_KEY,
    "deck",
    MAX_CUSTOM_DECKS,
    parseBackupDeck,
    issues,
  );
  const shelf = readBackupShelf(
    rawEntries[CAMPAIGN_SHELF_KEY],
    CAMPAIGN_SHELF_KEY,
    "campaign",
    CAMPAIGN_SHELF_LIMIT,
    (row) => parseCampaignShelf(JSON.stringify([row]))[0],
    issues,
  );
  const checkpoints = readBackupShelf(
    rawEntries[CHECKPOINT_KEY],
    CHECKPOINT_KEY,
    "checkpoint",
    CHECKPOINT_LIMIT,
    parseCheckpoint,
    issues,
  );
  const records = readBackupShelf(
    rawEntries[RECORDS_KEY],
    RECORDS_KEY,
    "journey record",
    RECORD_LIMIT,
    parseBackupRecord,
    issues,
  );
  const treasures = readBackupShelf(
    rawEntries[TREASURE_RECORDS_KEY],
    TREASURE_RECORDS_KEY,
    "Hobbit treasure",
    // Each distinct fellowship may discover up to nine treasures.
    // The file size limit bounds how many groups the backup can contain.
    Infinity,
    parseBackupTreasure,
    issues,
  );
  const favorites = readBackupShelf(
    rawEntries[FAVORITES_KEY],
    FAVORITES_KEY,
    "favorite quest",
    SCENARIOS.length,
    (row) => (isFavoriteId(row) ? row : undefined),
    issues,
  );
  return {
    kind: "recovery",
    candidates,
    issues,
    rawEntries,
    decks,
    shelf,
    checkpoints,
    records,
    treasures,
    favorites,
  };
}
