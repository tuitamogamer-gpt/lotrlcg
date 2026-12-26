import { HERO_CARDS } from "../game/decks";
import { DISCOVERABLE_TREASURES } from "../game/hobbit-codes";
import {
  TREASURE_RECORDS_KEY,
  heroGroup,
  type TreasureRecord,
} from "../game/hobbit-treasure-records";
import type { ScenarioId } from "../game/types";
import { FAVORITES_KEY, isFavoriteId } from "./quest-favorites";
import {
  RECORDS_KEY,
  RECORD_LIMIT,
  validRecord,
  type GameRecord,
} from "./records";

export interface RecoveryProgress {
  records: GameRecord[];
  treasures: TreasureRecord[];
  favorites: ScenarioId[];
}

/** Copy only known fields from a file, including pre-Nightmare records. */
export function parseBackupRecord(value: unknown): GameRecord | undefined {
  if (!validRecord(value)) return;
  const {
    key,
    at,
    scenarioId,
    playMode,
    deck,
    heroes,
    players,
    result,
    rounds,
    threat,
    score,
    easy,
    nightmare,
  } = value;
  return {
    key,
    at,
    scenarioId,
    playMode,
    deck,
    heroes,
    players,
    result,
    rounds,
    threat,
    score,
    easy,
    ...(nightmare === undefined ? {} : { nightmare }),
  };
}

const heroes = new Set(HERO_CARDS.map((c) => c.code));
export function parseBackupTreasure(
  value: unknown,
): TreasureRecord | undefined {
  if (!value || typeof value !== "object" || Array.isArray(value)) return;
  const { heroes: group, treasures } = value as Partial<TreasureRecord>;
  if (
    !Array.isArray(group) ||
    !group.length ||
    // Four fellowships may each have Bond of Friendship.
    group.length > 16 ||
    !group.every((code) => heroes.has(code)) ||
    new Set(group).size !== group.length ||
    !Array.isArray(treasures) ||
    !treasures.length ||
    treasures.length > DISCOVERABLE_TREASURES.length ||
    !treasures.every((code) => DISCOVERABLE_TREASURES.includes(code)) ||
    new Set(treasures).size !== treasures.length
  )
    return;
  return { heroes: heroGroup(group), treasures };
}

interface ProgressPlan {
  key: string;
  label: string;
  original: string | null;
  updated: string | null;
  count: number;
  overflow: number;
  blocked: boolean;
}

/** Each progress list has its own review and an independent, single-key write. */
export function planProgressImport(
  incoming: RecoveryProgress,
  read: (key: string) => string | null = (key) => localStorage.getItem(key),
): ProgressPlan[] {
  const plans: ProgressPlan[] = [];
  function preview<T>(
    key: string,
    label: string,
    items: T[],
    valid: (row: unknown) => boolean,
    identify: (row: T) => string,
    merge: (local: T[]) => { rows: T[]; count: number; overflow?: number },
  ) {
    if (!items.length) return;
    try {
      const original = read(key);
      const local: unknown = JSON.parse(original ?? "[]");
      if (
        Array.isArray(local) &&
        local.every(valid) &&
        new Set(local.map(identify)).size === local.length
      ) {
        const { rows, count, overflow = 0 } = merge(local);
        plans.push({
          key,
          label,
          original,
          updated: count ? JSON.stringify(rows) : null,
          count,
          overflow,
          blocked: false,
        });
        return;
      }
    } catch {
      // Never replace unreadable, damaged or unsupported local progress.
    }
    plans.push({
      key,
      label,
      original: null,
      updated: null,
      count: 0,
      overflow: 0,
      blocked: true,
    });
  }

  preview(
    RECORDS_KEY,
    "journey records",
    incoming.records,
    validRecord,
    (r) => r.key,
    (local) => {
      const seen = new Set(local.map((r) => r.key));
      const fresh = incoming.records.filter((r) => {
        if (seen.has(r.key)) return false;
        seen.add(r.key);
        return true;
      });
      const adds = fresh
        .sort((a, b) => b.at - a.at)
        .slice(0, Math.max(0, RECORD_LIMIT - local.length));
      return {
        rows: [...local, ...adds].sort((a, b) => a.at - b.at),
        count: adds.length,
        overflow: fresh.length - adds.length,
      };
    },
  );

  const groupId = (r: TreasureRecord) => JSON.stringify(heroGroup(r.heroes));
  preview(
    TREASURE_RECORDS_KEY,
    "Hobbit treasures",
    incoming.treasures,
    (r) => !!parseBackupTreasure(r),
    groupId,
    (local) => {
      const groups = new Map(local.map((r) => [groupId(r), r]));
      let count = 0;
      for (const row of incoming.treasures) {
        const id = groupId(row);
        const found = groups.get(id);
        const treasures = new Set(found?.treasures);
        const previous = treasures.size;
        for (const code of row.treasures) treasures.add(code);
        count += treasures.size - previous;
        groups.set(id, { ...(found ?? row), treasures: [...treasures] });
      }
      return { rows: [...groups.values()], count };
    },
  );

  preview(
    FAVORITES_KEY,
    "favorite quests",
    incoming.favorites,
    isFavoriteId,
    (id) => id,
    (local) => {
      const rows = [...new Set([...local, ...incoming.favorites])];
      return { rows, count: rows.length - local.length };
    },
  );
  return plans;
}

export function storeProgressImport(
  plan: ProgressPlan,
  storage?: Pick<Storage, "getItem" | "setItem">,
) {
  if (plan.blocked || !plan.updated) return false;
  try {
    const target = storage ?? localStorage;
    if (target.getItem(plan.key) === plan.original) {
      target.setItem(plan.key, plan.updated);
      return true;
    }
  } catch {
    throw new Error(
      `Could not save ${plan.label}. Check browser storage and keep your backup.`,
    );
  }
  throw new Error(
    `Your ${plan.label} changed during review. Reopen the backup to try again.`,
  );
}
