import type { GameState, ScenarioId } from "../game/types";
import type { VoiceEvent } from "./voice-events";
import {
  openings,
  openingFor,
  previews,
  reactions,
  voicePath,
  type VoiceLine,
  type VoiceRole,
} from "./voice-library";
import { renderTableSound, type TableSound } from "./table-sounds";
import type {
  SignificantMoment,
  SignificantMomentKind,
} from "./significant-moments";

export const AUDIO_KEY = "there-and-back-again.audio.v1";
const SEEN_KEY = "there-and-back-again.audio-events.v1";
const SEEN_LIMIT = 512;
export const AUDIO_CUES: Record<SignificantMomentKind, string> = {
  stage: "/audio/quest-advance.mp3",
  "side-quest": "/audio/side-quest.mp3",
  "hero-fall": "/audio/hero-fall.mp3",
  victory: "/audio/victory.mp3",
  defeat: "/audio/defeat.mp3",
};
export interface AudioPreferences {
  muted: boolean;
  volume: number;
  voice: boolean;
  effects: boolean;
  dialogue: "story" | "balanced" | "frequent";
}
export const DEFAULT_AUDIO: AudioPreferences = {
  muted: false,
  volume: 0.3,
  voice: true,
  effects: true,
  dialogue: "balanced",
};
export function parseAudioPreferences(raw: string | null): AudioPreferences {
  try {
    const value = JSON.parse(raw ?? "null");
    return {
      muted:
        typeof value?.muted === "boolean" ? value.muted : DEFAULT_AUDIO.muted,
      volume:
        typeof value?.volume === "number" && Number.isFinite(value.volume)
          ? Math.max(0, Math.min(1, value.volume))
          : DEFAULT_AUDIO.volume,
      voice:
        typeof value?.voice === "boolean" ? value.voice : DEFAULT_AUDIO.voice,
      dialogue:
        value?.dialogue === "story" || value?.dialogue === "frequent"
          ? value.dialogue
          : DEFAULT_AUDIO.dialogue,
      effects:
        typeof value?.effects === "boolean"
          ? value.effects
          : DEFAULT_AUDIO.effects,
    };
  } catch {
    return { ...DEFAULT_AUDIO };
  }
}

/** Logical state survives undo/reload; transient ribbon serials do not. */
export function significantAudioId(
  before: GameState,
  after: GameState,
  moment: SignificantMoment,
) {
  const priorLog = new Set(before.log.map((line) => line.id));
  return JSON.stringify([
    before.originalSeed,
    before.scenarioId,
    moment.kind,
    moment.title,
    moment.subtitle,
    after.round,
    after.stage,
    [...(after.victoryCards ?? [])].sort(),
    after.log.filter((line) => !priorLog.has(line.id)).map((line) => line.id),
  ]);
}
type Cue =
  | { kind: SignificantMomentKind }
  | { kind: "reaction" | "opening"; line: VoiceLine }
  | { kind: "preview"; line: VoiceLine; done: () => void };
const endgame = (cue: Cue) => cue.kind === "victory" || cue.kind === "defeat";

/** One source and at most one pending cue. Stopped/hidden/muted events never catch up. */
export class SignificantAudioPlayer {
  private context: AudioContext | null = null;
  private gain: GainNode | null = null;
  private source: AudioBufferSourceNode | null = null;
  private buffers = new Map<string, Promise<AudioBuffer>>();
  private effects = new Map<TableSound, AudioBuffer>();
  private seen = new Set<string>();
  private active: Cue | null = null;
  private pending: Cue | null = null;
  private lastVoice = -Infinity;
  private lastEvent = new Map<VoiceEvent, number>();
  private variants = new Map<string, number>();
  private epoch = 0;
  private disposed = false;
  private gesture = false;
  private resuming: Promise<void> | undefined;
  private enabled = true;
  private abort = new AbortController();
  constructor(private preferences: AudioPreferences) {
    try {
      const ids: unknown = JSON.parse(sessionStorage.getItem(SEEN_KEY) ?? "[]");
      if (Array.isArray(ids))
        this.seen = new Set(
          ids
            .filter((v): v is string => typeof v === "string")
            .slice(-SEEN_LIMIT),
        );
    } catch {
      /* Private browsing may disable storage. */
    }
  }
  setActive(enabled: boolean) {
    this.enabled = enabled;
    if (!enabled) this.stop();
  }
  setPreferences(preferences: AudioPreferences) {
    this.preferences = preferences;
    if (this.gain && this.context)
      this.gain.gain.setValueAtTime(
        preferences.volume,
        this.context.currentTime,
      );
    if (preferences.dialogue === "story" && this.pending?.kind === "reaction")
      this.pending = null;
    if (!preferences.voice) this.pending = null;
    if (
      preferences.muted ||
      preferences.volume === 0 ||
      (this.active?.kind === "reaction" && preferences.dialogue === "story") ||
      (this.active ? !preferences.voice : !preferences.effects)
    )
      this.stop();
  }
  /** Called only by native pointer/key/touch gestures, including enabling sound. */
  unlock() {
    if (
      this.disposed ||
      this.preferences.muted ||
      (!this.preferences.voice && !this.preferences.effects) ||
      this.preferences.volume === 0 ||
      document.hidden
    )
      return;
    try {
      const Context =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!Context) return;
      if (!this.context) {
        this.context = new Context();
        this.gain = this.context.createGain();
        this.gain.gain.value = this.preferences.volume;
        this.gain.connect(this.context.destination);
      }
      this.gesture = true;
      if (this.context.state !== "running" && this.context.state !== "closed")
        this.resuming = this.context.resume().catch(() => {});
    } catch {
      /* Optional audio cannot interrupt a game action. */
    }
  }
  /** Effects are immediate and disposable. Never queue behind a spoken cue
   * or play a burst of old sounds when a suspended context resumes. */
  feedback(kind: TableSound) {
    const context = this.context;
    if (
      !this.enabled ||
      this.disposed ||
      !this.gesture ||
      this.preferences.muted ||
      !this.preferences.effects ||
      this.preferences.volume === 0 ||
      document.hidden ||
      context?.state !== "running" ||
      !this.gain ||
      this.active ||
      this.source
    )
      return;
    try {
      let buffer = this.effects.get(kind);
      if (!buffer) {
        buffer = renderTableSound(context, kind);
        this.effects.set(kind, buffer);
      }
      const source = context.createBufferSource();
      source.buffer = buffer;
      source.connect(this.gain);
      source.onended = () => {
        source.disconnect();
        if (source === this.source) this.finish();
      };
      this.source = source;
      source.start();
    } catch {
      // Optional Web Audio support must never prevent a game action.
      this.stop();
    }
  }
  private remember(id: string) {
    if (this.disposed || this.seen.has(id)) return false;
    this.seen.add(id);
    if (this.seen.size > SEEN_LIMIT)
      this.seen.delete(this.seen.values().next().value!);
    try {
      sessionStorage.setItem(SEEN_KEY, JSON.stringify([...this.seen]));
    } catch {
      /* Best effort. */
    }
    return true;
  }
  private audible(preview = false) {
    return (
      !this.disposed &&
      (this.enabled || preview) &&
      !this.preferences.muted &&
      this.preferences.voice &&
      this.preferences.volume > 0 &&
      !document.hidden &&
      this.gesture &&
      !!this.context
    );
  }
  private variant(key: string, lines: readonly VoiceLine[], seed: number) {
    const index = this.variants.get(key) ?? (seed >>> 0) % lines.length;
    this.variants.set(key, (index + 1) % lines.length);
    return lines[index];
  }
  /** Called only for a newly created adventure, never on resume. */
  openJourney(scenario: ScenarioId, seed: number, retry: boolean) {
    this.stop();
    this.lastEvent.clear();
    this.lastVoice = -Infinity;
    if (!this.audible()) return;
    const key = openingFor(scenario, retry);
    void this.play({
      kind: "opening",
      line: this.variant(key, openings[key], seed),
    });
  }
  react(id: string, event: VoiceEvent, seed: number) {
    if (
      !this.remember(id) ||
      !this.audible() ||
      this.preferences.dialogue === "story" ||
      this.active ||
      this.pending
    )
      return;
    const now = performance.now();
    const frequent = this.preferences.dialogue === "frequent";
    // Skip rapid commentary instead of reciting old actions after the fact.
    if (
      now - this.lastVoice < (frequent ? 3000 : 8500) ||
      now - (this.lastEvent.get(event) ?? -Infinity) < (frequent ? 6000 : 24000)
    )
      return;
    this.lastEvent.set(event, now);
    const cue: Cue = {
      kind: "reaction",
      line: this.variant(event, reactions[event], seed),
    };
    // Let the card land before the ally speaks.
    if (this.source) this.pending = cue;
    else void this.play(cue);
  }
  preview(role: VoiceRole, done: () => void) {
    if (!this.audible(true)) return done();
    this.stop();
    void this.play({ kind: "preview", line: previews[role], done });
  }
  stopPreview() {
    if (this.active?.kind === "preview") this.stop();
  }
  announce(id: string, kind: SignificantMomentKind) {
    if (!this.remember(id) || !this.audible()) return;
    const cue = { kind };
    if (
      (!this.active && this.source) ||
      this.active?.kind === "reaction" ||
      this.active?.kind === "preview" ||
      this.active?.kind === "opening"
    )
      this.stop();
    if (this.active) {
      if (endgame(cue)) this.stop();
      else if (endgame(this.active)) return;
      else {
        this.pending = cue;
        return;
      }
    }
    void this.play(cue);
  }
  private finish() {
    const cue = this.active;
    this.source = null;
    this.active = null;
    const next = this.pending;
    this.pending = null;
    if (cue?.kind === "preview") cue.done();
    if (next && this.audible()) void this.play(next);
  }
  private async play(cue: Cue) {
    const context = this.context;
    if (!context || !this.gain || this.disposed) return;
    this.active = cue;
    const epoch = ++this.epoch;
    try {
      const src = "line" in cue ? voicePath(cue.line) : AUDIO_CUES[cue.kind];
      let buffer = this.buffers.get(src);
      if (!buffer) {
        buffer = fetch(src, { signal: this.abort.signal })
          .then((response) => {
            if (!response.ok) throw new Error("Audio unavailable");
            return response.arrayBuffer();
          })
          .then((bytes) => context.decodeAudioData(bytes));
        this.buffers.set(src, buffer);
        void buffer.catch(() => this.buffers.delete(src));
      }
      const decoded = await buffer;
      await this.resuming;
      if (
        epoch !== this.epoch ||
        !this.audible(cue.kind === "preview") ||
        context.state !== "running"
      ) {
        if (epoch === this.epoch) this.stop();
        return;
      }
      const source = context.createBufferSource();
      source.buffer = decoded;
      source.connect(this.gain);
      source.onended = () => {
        source.disconnect();
        if (epoch !== this.epoch) return;
        this.finish();
      };
      this.source = source;
      if (cue.kind !== "preview") this.lastVoice = performance.now();
      source.start();
    } catch {
      if (epoch === this.epoch) this.stop();
    }
  }
  stop() {
    this.epoch++;
    this.pending = null;
    const cue = this.active;
    this.active = null;
    if (cue?.kind === "preview") cue.done();
    const source = this.source;
    this.source = null;
    if (source) {
      source.onended = null;
      try {
        source.stop();
      } catch {
        /* Already ended. */
      }
      source.disconnect();
    }
  }
  hide() {
    this.stop();
    if (this.context?.state === "running")
      void this.context.suspend().catch(() => {});
  }
  dispose() {
    this.disposed = true;
    this.stop();
    this.abort.abort();
    this.gain?.disconnect();
    if (this.context && this.context.state !== "closed")
      void this.context.close().catch(() => {});
    this.buffers.clear();
    this.effects.clear();
  }
}
