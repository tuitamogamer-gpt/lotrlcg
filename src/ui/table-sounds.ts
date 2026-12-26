import type { Action, GameState } from "../game/types";
import { clashForStep } from "./battle-impact";

export type TableSound =
  "draw" | "play" | "shuffle" | "token" | "shield" | "impact" | "clash";

/** One cue per accepted action. Compare seats by index, never the changing
 * active-hand projection on a hot-seat table. */
export function tableSound(
  before: GameState,
  after: GameState,
  action: Action,
): TableSound | undefined {
  if (
    after.status !== "playing" ||
    action.type === "SET_REVIEW_MODE" ||
    action.type === "SELECT_SEAT"
  )
    return;
  // Shadow reviews and damage assignment can separate a declaration from
  // the strike by several actions. Only the new, resolved event makes contact.
  if (before.flow && after.flow) {
    const events = after.flow.history;
    for (let i = events.length - 1; i >= 0; i--) {
      if (events[i].id < before.flow.nextId) break;
      const clash = clashForStep(events[i]);
      if (!clash) continue;
      if (clash.kind === "blocked") return "shield";
      if (clash.kind === "clash") return "clash";
      return "impact";
    }
  }
  switch (action.type) {
    case "MULLIGAN":
      return "shuffle";
    case "PLAY":
      // Some cards still need a choice before leaving the hand.
      return after.hand.some((u) => u.id === action.id) ? undefined : "play";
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

// Bake both gestures into the same buffer. Muting, Undo or hiding the table
// cancels even the delayed transient without timers or extra audio sources.
const durations = {
  draw: 0.14,
  play: 0.62,
  shuffle: 0.27,
  token: 0.09,
  shield: 0.64,
  impact: 0.58,
  clash: 0.54,
};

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
    } else if (kind === "draw") {
      samples[i] = 0.16 * friction * sweep(time, 0.14);
    } else if (kind === "play") {
      // Lift the paper edge, slide through air, then touch down on felt.
      samples[i] =
        friction *
        (0.12 * sweep(time, 0.12) + 0.066 * sweep(time - 0.22, 0.26));
      const t = time - 0.48;
      if (t >= 0) {
        const phase = 2 * Math.PI * t;
        samples[i] +=
          0.092 * Math.sin(phase * 158) * Math.exp(-t * 54) +
          0.034 * Math.sin(phase * 433) * Math.exp(-t * 107) +
          0.13 * friction * sweep(t, 0.024);
      }
    } else {
      // A short pass through air leads the visible collision. This is
      // intentionally quieter than the contact, even at maximum volume.
      samples[i] = (0.14 * low + 0.053 * friction) * sweep(time - 0.16, 0.26);
      const t = time - 0.4;
      if (t < 0) continue;
      const phase = 2 * Math.PI * t;
      const edge = Math.min(1, t / 0.001) * friction * Math.exp(-t * 86);
      if (kind === "shield") {
        // Inharmonic, rapidly damped modes of a metal boss on a wooden shield.
        samples[i] +=
          0.12 * edge +
          0.063 * Math.sin(phase * 352) * Math.exp(-t * 47) +
          0.052 * Math.sin(phase * 1181) * Math.exp(-t * 24) +
          0.036 * Math.sin(phase * 2173) * Math.exp(-t * 37) +
          0.024 * Math.sin(phase * 3379) * Math.exp(-t * 65);
      } else if (kind === "impact") {
        // A dull, falling thud with a short metallic scrape above it.
        samples[i] +=
          0.13 * edge +
          0.126 *
            Math.sin(phase * (126 + 76 * Math.exp(-t * 44))) *
            Math.exp(-t * 37) +
          0.05 * Math.sin(phase * 474) * Math.exp(-t * 68) +
          0.034 * Math.sin(phase * 1737) * Math.exp(-t * 104);
      } else {
        // A redirected or replaced strike has no confirmed damage or block.
        samples[i] +=
          0.14 * edge + 0.048 * Math.sin(phase * 791) * Math.exp(-t * 60);
      }
    }
  }
  return buffer;
}
