# Fish Audio voice cast

## English dialogue and vocal effects

The December 2026 update adds 54 recordings to the five original announcements. Fish Audio generated them with `s2.1-pro` using four stock voices from Fish Official. No cloning or runtime generation is involved.

| Role | Fish voice | Example |
| --- | --- | --- |
| Narrator | Adrian | So begins the long road home. |
| Scout | Sarah | Even the birds have gone quiet. |
| Guard | Jordan | To arms! |
| Shadow | Ethan | I can hear your heart. |

Select **Table preferences → Game audio → Voice announcements** to hear each voice, stop a sample or change how often the company speaks. The master switch and volume apply to previews too. The separate card and token switch controls the sounds of pieces on the table.

* **Story only** plays a short opening on a new journey, campaign chapter or retry, plus major events. Forests, rivers, caves, sieges and other settings have tailored introductions. Other adventures use a general opening.
* **Balanced** adds reactions to allies, attachments, progress, setbacks, travel, engagement, blocks, wounds, kills, high threat and healing. At least 8.5 seconds separate speech starts for routine reactions, with a 24-second pause for the same event type.
* **Frequent** uses 3 and 6 seconds respectively. The next eligible line rotates within its group.

The table waits for confirmed changes. A card lands before its reaction plays. Major announcements take precedence over chatter. A hidden tab, a muted game or a restored save never triggers catch-up speech. Combat and travel detection also use the public result messages from the rules engine. Run `node --import tsx --test tests/voice-events.test.ts tests/significant-audio.test.ts` after editing those messages.

The [recording log](voice-lines.json) contains the cast IDs, exact prompts, Fish task IDs and measurements for each [finished MP3](../public/audio/voices). The 54 selected takes cost 1,821 Fish credits. One discarded take cost 23 more. The mix uses pitch adjustment, short reflections, a longer stone echo and a layered Shadow voice. The finished pack is mono 44.1 kHz, 128 kb/s, 1,870,631 bytes. Integrated loudness ranges from −22.54 to −21.61 LUFS, with true peaks at or below −4.99 dBTP. The offline download caches the recordings, and the game loads each file on demand.

## Original major events

Five short English announcements accompany the existing significant-moment events.
They were generated on 22 October 2026 with Fish Audio `s2.1-pro` and the official
stock voice **Adrian** (`bf322df2096a46f18c579d0baa36f41d`, author **Fish Official**).
No voice was cloned or impersonated for these assets.

| Moment kind  | Public asset               | Spoken line          | Duration   |
| ------------ | -------------------------- | -------------------- | ---------- |
| `stage`      | `/audio/quest-advance.mp3` | A new path opens.    | 1.593375 s |
| `side-quest` | `/audio/side-quest.mp3`    | The way is clear.    | 1.227688 s |
| `hero-fall`  | `/audio/hero-fall.mp3`     | A hero has fallen.   | 1.515 s    |
| `victory`    | `/audio/victory.mp3`       | Victory is ours.     | 1.593375 s |
| `defeat`     | `/audio/defeat.mp3`        | Our quest has ended. | 1.593375 s |

[`public/audio/manifest.json`](../public/audio/manifest.json) records the exact
generation prompts, Fish task IDs, permanent source URLs, SHA-256 hashes, charged
credits, durations and measured audio levels. Its `cues` object uses the existing
moment-kind names; each entry provides `src`, `text` and `durationSeconds` for the
playback integration.

The five successful TTS calls charged **118 package credits** in total, including
delivery tags. The original Fish-generated MP3 bytes are retained: mono, 44.1 kHz,
128 kb/s, **120,710 bytes** in total. The application serves these files locally and
does not need Fish credentials or runtime generation requests.

Full-file FFmpeg decoding succeeded for every asset. Measured true peaks range
from −9.56 to −5.59 dBFS, with integrated loudness from −24.97 to −22.45 LUFS. No
clipping was detected. These technical checks and the source provenance are
recorded in the manifest; they do not alter or re-encode the generated audio.

Playback belongs to the significant-moment audio controller, which controls the
user's sound preference, volume, gesture unlock, deduplication and event priority.
Routine phase changes, seat switches, reloads and Undo stay silent.
