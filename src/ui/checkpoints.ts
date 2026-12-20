import { restoreSave } from "../game/save";
import type { GameState } from "../game/types";

export const CHECKPOINT_KEY = "there-and-back-again.checkpoints.v1";
export const CHECKPOINT_LIMIT = 8;
export const NAME_LIMIT = 52;

export interface Checkpoint {
  id: string;
  savedAt: number;
  name: string;
  game: GameState;
}

export interface Shelf {
  raw: string | null;
  items: Checkpoint[];
  blocked: boolean;
}

export function parseCheckpoint(value: unknown): Checkpoint | undefined {
  if (!value || typeof value !== "object") return;
  const { id, name, savedAt, game } = value as Partial<Checkpoint>;
  if (
    typeof id !== "string" ||
    !/^[\w-]{1,90}$/.test(id) ||
    typeof name !== "string" ||
    !name.trim() ||
    name.length > NAME_LIMIT ||
    typeof savedAt !== "number" ||
    !Number.isSafeInteger(savedAt) ||
    savedAt <= 0 ||
    !Number.isFinite(new Date(savedAt).getTime())
  )
    return;
  const restored = restoreSave(game);
  if (!restored) return;
  return { id, name: name.trim(), savedAt, game: restored };
}

// Never rewrite partial or unsupported local data. Its exact bytes remain
// available to recovery export even when this build cannot use it.
export function readCheckpoints(
  read = () => localStorage.getItem(CHECKPOINT_KEY),
): Shelf {
  let raw: string | null = null;
  const items: Checkpoint[] = [];
  try {
    raw = read();
    if (raw === null) return { raw, items, blocked: false };
    const list: unknown = JSON.parse(raw);
    if (!Array.isArray(list) || list.length > CHECKPOINT_LIMIT)
      return { raw, items, blocked: true };
    const ids = new Set<string>();
    for (const value of list) {
      const entry = parseCheckpoint(value);
      if (!entry || ids.has(entry.id)) return { raw, items, blocked: true };
      items.push(entry);
      ids.add(entry.id);
    }
    return { raw, items, blocked: false };
  } catch {
    return { raw, items, blocked: true };
  }
}

export function storeCheckpoints(
  previous: Shelf,
  items: Checkpoint[],
  storage?: Pick<Storage, "getItem" | "setItem">,
): Shelf {
  if (previous.blocked)
    throw new Error(
      "Checkpoints could not be read. Export a recovery backup to keep the original data.",
    );
  if (items.length > CHECKPOINT_LIMIT)
    throw new Error("All slots are in use. Delete a checkpoint to make space.");
  const raw = JSON.stringify(items);
  if (readCheckpoints(() => raw).blocked)
    throw new Error(
      "The game could not verify this checkpoint. Your previous copies are unchanged.",
    );
  let changed = false;
  try {
    const target = storage ?? localStorage;
    changed = target.getItem(CHECKPOINT_KEY) !== previous.raw;
    if (!changed) target.setItem(CHECKPOINT_KEY, raw);
  } catch {
    throw new Error(
      "Could not save checkpoints. Check browser storage or export your game.",
    );
  }
  if (changed)
    throw new Error(
      "Checkpoints changed in another tab. Reopen them before trying again.",
    );
  return { raw, items, blocked: false };
}

// Each open game remembers exactly which bytes it loaded or last saved.
// A stale tab may keep playing and exporting, but it must not silently
// replace the save made by another tab.
export function writeAutosave(
  key: string,
  expected: string | null | undefined,
  game: GameState,
  storage?: Pick<Storage, "getItem" | "setItem">,
) {
  try {
    const target = storage ?? localStorage;
    const raw = JSON.stringify(game);
    const current = target.getItem(key);
    // Undo may coincidentally land on the exact turn in the other tab.
    // Matching a position must not grant permission to take over saving.
    if (expected !== current) return { status: "conflict" as const };
    if (current !== raw) target.setItem(key, raw);
    return { status: "saved" as const, raw };
  } catch {
    return { status: "failed" as const };
  }
}
