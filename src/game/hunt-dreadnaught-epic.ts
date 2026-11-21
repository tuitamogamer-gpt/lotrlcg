import type { Effect, GameState } from "./types";
import { prepend } from "./core";
import { EPIC_BARRIERS, HD_GROUP_NAMES, epicTeams } from "./epic";
import { dreadnaughtOf } from "./hunt-dreadnaught-lib";

/**
 * The Hunt for the Dreadnaught's epic multiplayer mode: two to four groups,
 * each with its own game (src/game/epic.ts). The progress on every group's
 * stage 1B and the damage on every copy of the Dreadnaught are shared, and
 * the "any group" effects reach the other groups' games; otherwise each group
 * plays separately.
 */
export const hdEpic = (s: GameState) =>
  s.epicTeam !== undefined && !!s.huntDreadnaught;
/** Every group still in the hunt, the active group's game being the state itself. */
export const hdGroups = (s: GameState): GameState[] =>
  hdEpic(s)
    ? epicTeams(s).filter((t) => t === s || t.status === "playing")
    : [s];
export const hdGroupName = (t: GameState) =>
  HD_GROUP_NAMES[t.epicTeam ?? 0] ?? "";
/**
 * Effects for a group: at once for the active group; otherwise when that
 * group next plays, after the effects queued for it earlier (just before the
 * barrier where it waits).
 */
export function hdQueueFor(s: GameState, team: GameState, effects: Effect[]) {
  if (!effects.length) return;
  if (team === s) {
    prepend(s, ...effects);
    return;
  }
  const barrier = team.queue.findIndex((e) => EPIC_BARRIERS.includes(e.kind));
  if (barrier < 0) team.queue = [...effects, ...team.queue];
  else team.queue.splice(barrier, 0, ...effects);
}
/** The progress on Searching the High Seas: on every group's stage 1B in epic multiplayer mode. */
export const hdStageOneProgress = (s: GameState) =>
  hdEpic(s)
    ? epicTeams(s).reduce((n, t) => n + (t.huntDreadnaught?.placed ?? 0), 0)
    : s.progress;
/** The damage placed on every copy of the Dreadnaught (each copy shows it). */
export const hdSharedDreadDamage = (s: GameState) =>
  Math.max(0, ...epicTeams(s).map((t) => dreadnaughtOf(t)?.damage ?? 0));
/** Damage placed on this group's copy shows on every other group's copy. */
export function hdMirrorDread(s: GameState, damage: number) {
  for (const t of epicTeams(s))
    if (t !== s) {
      const copy = dreadnaughtOf(t);
      if (copy) copy.damage = damage;
    }
}
