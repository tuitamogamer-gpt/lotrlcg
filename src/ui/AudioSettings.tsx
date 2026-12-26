import { useEffect } from "react";
import { Play, Stop } from "@phosphor-icons/react";
import type { AudioPreferences } from "./significant-audio";
import { previews, type VoiceRole } from "./voice-library";
import "./audio-settings.css";

export function AudioSettings({
  preferences,
  setMuted,
  setVoice,
  setDialogue,
  preview,
  previewing,
  stopPreview,
  setEffects,
  setVolume,
}: {
  preferences: AudioPreferences;
  setMuted: (muted: boolean) => void;
  setVoice: (voice: boolean) => void;
  setDialogue: (dialogue: AudioPreferences["dialogue"]) => void;
  preview: (role: VoiceRole) => void;
  previewing: VoiceRole | null;
  stopPreview: () => void;
  setEffects: (effects: boolean) => void;
  setVolume: (volume: number) => void;
}) {
  useEffect(() => () => stopPreview(), [stopPreview]);
  return (
    <section
      className="preference-section audio-settings"
      tabIndex={-1}
      aria-label="Game audio"
    >
      <h3>
        <label className="preference-check">
          Game audio
          <input
            type="checkbox"
            checked={!preferences.muted}
            onChange={(e) => setMuted(!e.target.checked)}
          />
        </label>
      </h3>
      <label className="preference-check">
        <span>
          <strong>Card and token sounds</strong>
          <small>Hear cards land, tokens tap and weapons strike shields.</small>
        </span>
        <input
          type="checkbox"
          checked={preferences.effects}
          onChange={(e) => setEffects(e.target.checked)}
        />
      </label>
      <label className="preference-check">
        <span>
          <strong>Voice announcements</strong>
          <small>English narration and reactions from the company.</small>
        </span>
        <input
          type="checkbox"
          checked={preferences.voice}
          onChange={(e) => setVoice(e.target.checked)}
        />
      </label>
      {preferences.voice && (
        <div className="dialogue-options">
          <label>
            Dialogue frequency
            <select
              aria-label="Dialogue frequency"
              value={preferences.dialogue}
              onChange={(e) =>
                setDialogue(e.target.value as AudioPreferences["dialogue"])
              }
            >
              <option value="story">Story only</option>
              <option value="balanced">Balanced</option>
              <option value="frequent">Frequent</option>
            </select>
          </label>
          <div
            role="group"
            aria-label="Preview English voices"
            className="cast-preview"
          >
            {(Object.keys(previews) as VoiceRole[]).map((role) => {
              const playing = previewing === role;
              const Icon = playing ? Stop : Play;
              return (
                <button
                  key={role}
                  type="button"
                  aria-label={playing ? `Stop ${role}` : `Preview ${role}`}
                  aria-pressed={playing}
                  disabled={preferences.muted || !preferences.volume}
                  onClick={() => preview(role)}
                >
                  <Icon size={14} weight="fill" aria-hidden="true" />
                  {role}
                </button>
              );
            })}
          </div>
        </div>
      )}
      <label className="audio-volume">
        <span>
          Game volume <output>{Math.round(preferences.volume * 100)}%</output>
        </span>
        <input
          aria-label="Game volume"
          type="range"
          min="0"
          max="100"
          step="5"
          value={Math.round(preferences.volume * 100)}
          onChange={(e) => setVolume(Number(e.target.value) / 100)}
        />
      </label>
    </section>
  );
}
