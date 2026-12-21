import type { Action, GameState } from "../game/types";

export type TableSound = "draw" | "play" | "shuffle" | "token";

/** One cue per accepted action. Compare seats by index, never the changing
 * active-hand projection on a hot-seat table. */
export function tableSound(
  before: GameState,
  after: GameState,
  action: Action,
): TableSound | undefined {
  if (after.status !== "playing") return;
  switch (action.type) {
    case "SET_REVIEW_MODE":
    case "SELECT_SEAT":
      return;
    case "MULLIGAN":
      return "shuffle";
    case "PLAY":
    case "PLAY_DISCARD":
    case "PLAY_DECK":
      return "play";
    case "TOGGLE_QUEST":
      return "token";
    case "COMMIT":
      if (before.committedIds.length) return "token";
  }
  const seats = before.table?.seats ?? [before];
  const next = after.table?.seats ?? [after];
  let resources = false;
  for (const [index, seat] of seats.entries()) {
    const updated = next[index];
    if (!updated) continue;
    if (updated.hand.length > seat.hand.length) return "draw";
    if (
      updated.heroes.some((hero) =>
        seat.heroes.some(
          (prior) => prior.id === hero.id && prior.resources !== hero.resources,
        ),
      )
    )
      resources = true;
  }
  return resources ? "token" : undefined;
}

const durations = { draw: 0.14, play: 0.16, shuffle: 0.27, token: 0.09 };

/** Render a short mono sample once per sound. The noise stream is local and
 * deterministic, entirely independent of the game's random draws. */
export function renderTableSound(context: AudioContext, kind: TableSound) {
  const rate = context.sampleRate;
  const length = Math.ceil(rate * durations[kind]);
  const buffer = context.createBuffer(1, length, rate);
  const samples = buffer.getChannelData(0);
  let seed = length;
  let low = 0;
  let high = 0;
  const filter = (hz: number) => 1 - Math.exp((-2 * Math.PI * hz) / rate);
  const slow = filter(680);
  const fast = filter(4400);
  // A tapered burst of paper friction, or three quicker passes for a mulligan.
  const sweep = (t: number, duration: number) =>
    t > 0 && t < duration ? Math.sin((Math.PI * t) / duration) ** 2 : 0;
  for (let i = 0; i < length; i++) {
    const time = i / rate;
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const noise = seed / 0x80000000 - 1;
    low += slow * (noise - low);
    high += fast * (noise - high);
    const friction = high - low;
    if (kind === "token") {
      // A small wooden click with a quieter, rapidly damped upper partial.
      const phase = 2 * Math.PI * time;
      samples[i] =
        Math.min(1, time / 0.0015) *
        (0.1 * Math.sin(phase * 810) * Math.exp(-time * 85) +
          0.055 * Math.sin(phase * 1480) * Math.exp(-time * 145) +
          0.14 * friction * Math.exp(-time * 260));
    } else if (kind === "shuffle") {
      samples[i] =
        0.15 *
        friction *
        (sweep(time, 0.105) +
          0.8 * sweep(time - 0.071, 0.105) +
          0.9 * sweep(time - 0.15, 0.12));
    } else {
      samples[i] = 0.16 * friction * sweep(time, kind === "draw" ? 0.14 : 0.1);
      // A played card comes to rest with a light slap against the mat.
      if (kind === "play" && time >= 0.085) {
        const t = time - 0.085;
        samples[i] +=
          0.095 * Math.sin(2 * Math.PI * 205 * t) * Math.exp(-t * 90) +
          0.18 * friction * sweep(t, 0.022);
      }
    }
  }
  return buffer;
}
