import { useCallback, useEffect, useRef, useState } from "react";
import type { Action, GameState } from "../game/types";
import { tableSound } from "./table-sounds";
import { voiceEvent } from "./voice-events";
import { reactionId, type VoiceRole } from "./voice-library";
import type { SignificantMoment } from "./significant-moments";
import {
  AUDIO_KEY,
  parseAudioPreferences,
  significantAudioId,
  SignificantAudioPlayer,
} from "./significant-audio";
import type { AudioPreferences } from "./significant-audio";

export function useSignificantAudio(active: boolean, journey?: number) {
  const [preferences, setPreferences] = useState(() => {
    try {
      return parseAudioPreferences(localStorage.getItem(AUDIO_KEY));
    } catch {
      return parseAudioPreferences(null);
    }
  });
  const current = useRef(preferences);
  const player = useRef<SignificantAudioPlayer | null>(null);
  const opening = useRef<{
    scenario: GameState["scenarioId"];
    seed: number;
    retry: boolean;
  } | null>(null);
  const [previewing, setPreviewing] = useState<VoiceRole | null>(null);
  useEffect(() => {
    const audio = new SignificantAudioPlayer(current.current);
    player.current = audio;
    const unlock = (event: Event) => {
      if (event.isTrusted) audio.unlock();
    };
    const visibility = () => {
      if (document.hidden) audio.hide();
    };
    const pagehide = () => audio.hide();
    document.addEventListener("pointerdown", unlock, true);
    document.addEventListener("keydown", unlock, true);
    document.addEventListener("touchend", unlock, true);
    // The native click bubbles after React applies the new mute settings.
    document.addEventListener("click", unlock);
    document.addEventListener("visibilitychange", visibility);
    window.addEventListener("pagehide", pagehide);
    return () => {
      document.removeEventListener("pointerdown", unlock, true);
      document.removeEventListener("keydown", unlock, true);
      document.removeEventListener("touchend", unlock, true);
      document.removeEventListener("click", unlock);
      document.removeEventListener("visibilitychange", visibility);
      window.removeEventListener("pagehide", pagehide);
      audio.dispose();
      player.current = null;
    };
  }, []);
  useEffect(() => {
    player.current?.stop();
    player.current?.setActive(active);
  }, [active, journey]);
  // The new game's page and seed must be committed before starting its line.
  // A retry can reuse the previous seed, so check the explicit request on each render.
  useEffect(() => {
    const request = opening.current;
    if (!request) return;
    opening.current = null;
    if (active && request.seed === journey)
      player.current?.openJourney(
        request.scenario,
        request.seed,
        request.retry,
      );
  });
  const update = useCallback((next: AudioPreferences, persist = true) => {
    current.current = next;
    setPreferences(next);
    player.current?.setPreferences(next);
    if (persist)
      try {
        localStorage.setItem(AUDIO_KEY, JSON.stringify(next));
      } catch {
        /* Device storage may be full. */
      }
  }, []);
  useEffect(() => {
    const storage = (event: StorageEvent) => {
      if (event.key === AUDIO_KEY)
        update(parseAudioPreferences(event.newValue), false);
    };
    window.addEventListener("storage", storage);
    return () => window.removeEventListener("storage", storage);
  }, [update]);
  return {
    preferences,
    setMuted: useCallback(
      (muted: boolean) => update({ ...current.current, muted }),
      [update],
    ),
    setVoice: useCallback(
      (voice: boolean) => update({ ...current.current, voice }),
      [update],
    ),
    setDialogue: useCallback(
      (dialogue: AudioPreferences["dialogue"]) =>
        update({ ...current.current, dialogue }),
      [update],
    ),
    previewing,
    preview: useCallback(
      (role: VoiceRole) => {
        const sound = player.current;
        if (!sound) return;
        sound.stopPreview();
        if (role === previewing) return;
        setPreviewing(role);
        sound.preview(role, () => setPreviewing(null));
      },
      [previewing],
    ),
    stopPreview: useCallback(() => player.current?.stopPreview(), []),
    begin: useCallback((state: GameState, retry = false) => {
      if (state.status === "playing")
        opening.current = {
          scenario: state.scenarioId,
          seed: state.originalSeed,
          retry,
        };
    }, []),
    setEffects: useCallback(
      (effects: boolean) => update({ ...current.current, effects }),
      [update],
    ),
    setVolume: useCallback(
      (volume: number) =>
        update({
          ...current.current,
          volume: Math.max(0, Math.min(1, volume)),
        }),
      [update],
    ),
    stop: useCallback(() => player.current?.stop(), []),
    feedback: useCallback(
      (before: GameState, after: GameState, action: Action) => {
        const sound = tableSound(before, after, action);
        if (sound) player.current?.feedback(sound);
        const event = voiceEvent(before, after, action);
        if (event)
          player.current?.react(
            reactionId(before, after, event),
            event,
            before.originalSeed,
          );
      },
      [],
    ),
    announce: useCallback(
      (before: GameState, after: GameState, moment: SignificantMoment) => {
        player.current?.announce(
          significantAudioId(before, after, moment),
          moment.kind,
        );
      },
      [],
    ),
  };
}
