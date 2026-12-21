import type { AudioPreferences } from "./significant-audio";
import "./audio-settings.css";

export function AudioSettings({
  preferences,
  setMuted,
  setVoice,
  setEffects,
  setVolume,
}: {
  preferences: AudioPreferences;
  setMuted: (muted: boolean) => void;
  setVoice: (voice: boolean) => void;
  setEffects: (effects: boolean) => void;
  setVolume: (volume: number) => void;
}) {
  return (
    <section
      className="preference-section audio-settings"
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
          <small>Hear cards slide and tokens tap the table.</small>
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
          <small>
            Hear key moments, from quest advances to victory or defeat.
          </small>
        </span>
        <input
          type="checkbox"
          checked={preferences.voice}
          onChange={(e) => setVoice(e.target.checked)}
        />
      </label>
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
