import test from "node:test";
import assert from "node:assert/strict";
import {
  SignificantAudioPlayer,
  DEFAULT_AUDIO,
  parseAudioPreferences,
  significantAudioId,
} from "../src/ui/significant-audio.ts";
import type { GameState, ResolutionStep } from "../src/game/types.ts";
import { tableSound, renderTableSound } from "../src/ui/table-sounds.ts";
import {
  openings,
  previews,
  reactions,
  voicePath,
} from "../src/ui/voice-library.ts";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";

function environment() {
  const previous = new Map(
    ["window", "document", "sessionStorage", "fetch"].map((key) => [
      key,
      Object.getOwnPropertyDescriptor(globalThis, key),
    ]),
  );
  const stored = new Map<string, string>();
  const starts: string[] = [];
  const sources: Source[] = [];
  const requests: string[] = [];
  const pending = new Map<string, () => void>();
  let delayed = false;
  let hidden = false;
  let closed = false;
  let volume = -1;
  class Source {
    buffer: { cue: string } | null = null;
    onended: (() => void) | null = null;
    stopped = false;
    connect() {}
    disconnect() {}
    start() {
      starts.push(this.buffer!.cue);
    }
    stop() {
      this.stopped = true;
    }
    end() {
      this.onended?.();
    }
  }
  class Context {
    state = "suspended";
    sampleRate = 44100;
    currentTime = 0;
    destination = {};
    createGain() {
      return {
        gain: {
          set value(v: number) {
            volume = v;
          },
          setValueAtTime(v: number) {
            volume = v;
          },
        },
        connect() {},
        disconnect() {},
      };
    }
    createBufferSource() {
      const source = new Source();
      sources.push(source);
      return source;
    }
    createBuffer(_channels: number, length: number) {
      const samples = new Float32Array(length);
      return { cue: "effect", getChannelData: () => samples };
    }
    async resume() {
      this.state = "running";
    }
    async suspend() {
      this.state = "suspended";
    }
    async close() {
      this.state = "closed";
      closed = true;
    }
    async decodeAudioData(bytes: ArrayBuffer) {
      return { cue: new TextDecoder().decode(bytes) };
    }
  }
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: { AudioContext: Context },
  });
  Object.defineProperty(globalThis, "document", {
    configurable: true,
    value: {
      get hidden() {
        return hidden;
      },
    },
  });
  Object.defineProperty(globalThis, "sessionStorage", {
    configurable: true,
    value: {
      getItem: (k: string) => stored.get(k) ?? null,
      setItem: (k: string, v: string) => stored.set(k, v),
    },
  });
  Object.defineProperty(globalThis, "fetch", {
    configurable: true,
    value: async (url: string) => {
      requests.push(url);
      if (delayed)
        await new Promise<void>((resolve) => pending.set(url, resolve));
      return {
        ok: true,
        arrayBuffer: async () => new TextEncoder().encode(url).buffer,
      };
    },
  });
  return {
    starts,
    sources,
    requests,
    pending,
    get volume() {
      return volume;
    },
    get closed() {
      return closed;
    },
    hide() {
      hidden = true;
    },
    show() {
      hidden = false;
    },
    delay() {
      delayed = true;
    },
    restore() {
      for (const [key, descriptor] of previous) {
        if (descriptor) Object.defineProperty(globalThis, key, descriptor);
        else Reflect.deleteProperty(globalThis, key);
      }
    },
  };
}
const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

test("distinct multi-hero falls get distinct IDs while undo/JSON replay retains its ID", () => {
  const before = {
    originalSeed: 7,
    scenarioId: "anduin",
    log: [{ id: 1 }],
  } as GameState;
  const after = {
    round: 2,
    stage: 2,
    victoryCards: [],
    log: [{ id: 1 }, { id: 10 }, { id: 11 }],
  } as unknown as GameState;
  const moment = {
    kind: "hero-fall" as const,
    title: "2 heroes have fallen",
    subtitle: "Aragorn · Glóin",
  };
  const id = significantAudioId(before, after, moment);
  assert.equal(
    significantAudioId(
      JSON.parse(JSON.stringify(before)),
      JSON.parse(JSON.stringify(after)),
      { ...moment },
    ),
    id,
  );
  assert.notEqual(
    significantAudioId(before, after, {
      ...moment,
      subtitle: "Gimli · Legolas",
    }),
    id,
  );
  assert.notEqual(
    significantAudioId(
      before,
      { ...after, log: [{ id: 20 }, { id: 21 }] as GameState["log"] },
      moment,
    ),
    id,
  );
  assert.notEqual(
    significantAudioId({ ...before, originalSeed: 8 }, after, moment),
    id,
    "a fresh retry seed starts its own journey",
  );
});

test("spoken preferences use a low default and reject corrupt/non-finite values", () => {
  assert.deepEqual(parseAudioPreferences(null), {
    muted: false,
    volume: 0.3,
    voice: true,
    effects: true,
    dialogue: "balanced",
  });
  assert.deepEqual(parseAudioPreferences("oops"), DEFAULT_AUDIO);
  assert.deepEqual(parseAudioPreferences('{"muted":true,"volume":8}'), {
    ...DEFAULT_AUDIO,
    muted: true,
    volume: 1,
  });
  assert.deepEqual(parseAudioPreferences('{"volume":-2}'), {
    ...DEFAULT_AUDIO,
    muted: false,
    volume: 0,
  });
  assert.deepEqual(parseAudioPreferences('{"voice":false,"effects":"no"}'), {
    ...DEFAULT_AUDIO,
    voice: false,
  });
  assert.equal(parseAudioPreferences('{"effects":false}').effects, false);
});
test("no gesture, hidden and muted events never catch up on later unlock/unmute", async () => {
  const e = environment();
  const p = new SignificantAudioPlayer(DEFAULT_AUDIO);
  try {
    p.announce("locked", "stage");
    p.unlock();
    p.announce("locked", "stage");
    p.setPreferences({ ...DEFAULT_AUDIO, muted: true });
    p.announce("muted", "victory");
    p.setPreferences(DEFAULT_AUDIO);
    p.announce("muted", "victory");
    e.hide();
    p.announce("hidden", "defeat");
    e.show();
    p.announce("hidden", "defeat");
    await settle();
    assert.deepEqual(e.requests, []);
    p.announce("fresh", "stage");
    await settle();
    assert.deepEqual(e.starts, ["/audio/quest-advance.mp3"]);
    assert.equal(e.volume, 0.3);
  } finally {
    p.dispose();
    e.restore();
  }
});
test("rerenders/repeated events and a recreated player cannot replay a remembered milestone", async () => {
  const e = environment();
  const p = new SignificantAudioPlayer(DEFAULT_AUDIO);
  let reloaded: SignificantAudioPlayer | undefined;
  try {
    p.unlock();
    p.announce("logical-stage", "stage");
    await settle();
    p.announce("logical-stage", "stage");
    p.stop();
    p.announce("logical-stage", "stage");
    p.dispose();
    reloaded = new SignificantAudioPlayer(DEFAULT_AUDIO);
    reloaded.unlock();
    reloaded.announce("logical-stage", "stage");
    await settle();
    assert.equal(e.starts.length, 1);
  } finally {
    p.dispose();
    reloaded?.dispose();
    e.restore();
  }
});
test("rapid milestones keep one pending cue and endgame immediately supersedes both", async () => {
  const e = environment();
  const p = new SignificantAudioPlayer(DEFAULT_AUDIO);
  try {
    p.unlock();
    p.announce("stage", "stage");
    await settle();
    p.announce("side-a", "side-quest");
    p.announce("hero-a", "hero-fall");
    assert.equal(e.starts.length, 1);
    p.announce("won", "victory");
    await settle();
    assert.equal(e.sources[0].stopped, true);
    assert.deepEqual(e.starts, [
      "/audio/quest-advance.mp3",
      "/audio/victory.mp3",
    ]);
    p.announce("late-side", "side-quest");
    e.sources.at(-1)!.end();
    await settle();
    assert.equal(e.starts.length, 2);
  } finally {
    p.dispose();
    e.restore();
  }
});
test("the latest pending cue starts after current audio ends, without overlap", async () => {
  const e = environment();
  const p = new SignificantAudioPlayer(DEFAULT_AUDIO);
  try {
    p.unlock();
    p.announce("a", "stage");
    await settle();
    p.announce("b", "side-quest");
    p.announce("c", "hero-fall");
    e.sources[0].end();
    await settle();
    assert.deepEqual(e.starts, [
      "/audio/quest-advance.mp3",
      "/audio/hero-fall.mp3",
    ]);
  } finally {
    p.dispose();
    e.restore();
  }
});
test("mute, hidden tab, and disposal cancel both playback and delayed decodes", async () => {
  const e = environment();
  const p = new SignificantAudioPlayer(DEFAULT_AUDIO);
  try {
    p.unlock();
    p.announce("playing", "stage");
    await settle();
    p.setPreferences({ ...DEFAULT_AUDIO, muted: true });
    assert.equal(e.sources[0].stopped, true);
    p.setPreferences(DEFAULT_AUDIO);
    e.delay();
    p.announce("loading", "hero-fall");
    await settle();
    p.hide();
    e.pending.get("/audio/hero-fall.mp3")!();
    await settle();
    assert.equal(e.starts.length, 1);
    p.unlock();
    p.announce("disposing", "defeat");
    await settle();
    p.dispose();
    e.pending.get("/audio/defeat.mp3")!();
    await settle();
    assert.equal(e.starts.length, 1);
    assert.equal(e.closed, true);
  } finally {
    p.dispose();
    e.restore();
  }
});
test("a slow stage load cannot start over a later endgame cue", async () => {
  const e = environment();
  const p = new SignificantAudioPlayer(DEFAULT_AUDIO);
  try {
    p.unlock();
    e.delay();
    p.announce("slow-stage", "stage");
    await settle();
    p.announce("lost", "defeat");
    await settle();
    e.pending.get("/audio/defeat.mp3")!();
    await settle();
    e.pending.get("/audio/quest-advance.mp3")!();
    await settle();
    assert.deepEqual(e.starts, ["/audio/defeat.mp3"]);
  } finally {
    p.dispose();
    e.restore();
  }
});

test("one sound per accepted action, without hot-seat hand or resource confusion", () => {
  const before = {
    status: "playing",
    heroes: [
      { id: "a", resources: 2 },
      { id: "b", resources: 1 },
    ],
    hand: [{ id: "x" }],
    committedIds: ["a"],
  } as GameState;
  const draw = { ...before, hand: [...before.hand, ...before.hand] };
  const transfer = structuredClone(before);
  transfer.heroes[0].resources--;
  transfer.heroes[1].resources++;
  assert.equal(tableSound(before, draw, { type: "NEXT" }), "draw");
  assert.equal(
    tableSound(before, transfer, { type: "ABILITY", id: "a" }),
    "token",
  );
  const play = { type: "PLAY", id: "x" } as const;
  assert.equal(tableSound(before, { ...transfer, hand: [] }, play), "play");
  assert.equal(tableSound(before, before, play), undefined);
  assert.equal(tableSound(before, draw, { type: "MULLIGAN" }), "shuffle");
  assert.equal(
    tableSound(before, before, { type: "TOGGLE_QUEST", id: "a" }),
    "token",
  );
  assert.equal(tableSound(before, before, { type: "COMMIT" }), "token");
  assert.equal(tableSound(before, before, { type: "NEXT" }), undefined);
  const table = { seats: [before, draw] } as unknown as GameState["table"];
  assert.equal(
    tableSound({ ...before, table }, { ...draw, table }, { type: "NEXT" }),
    undefined,
  );
  assert.equal(
    tableSound(before, draw, { type: "SELECT_SEAT", seat: 1 }),
    undefined,
  );
  assert.equal(
    tableSound(before, { ...draw, status: "won" }, { type: "NEXT" }),
    undefined,
  );
});

test("combat audio follows a new resolved result, never a declaration or earlier review", () => {
  const strike: ResolutionStep = {
    id: 2,
    round: 1,
    phase: "defense",
    player: 0,
    kind: "combat",
    title: "Enemy attack result",
    detail: "",
    cards: [
      { code: "01089", label: "Attacker", instanceId: "e" },
      { code: "01001", label: "Defender", instanceId: "h" },
    ],
    changes: [
      {
        label: "Aragorn · Damage",
        code: "01001",
        before: "0 / 5",
        after: "1 / 5",
      },
    ],
    lines: [],
  };
  const declared: ResolutionStep = {
    ...strike,
    id: 1,
    kind: "action",
    title: "Defense declared",
    changes: [],
  };
  const blocked: ResolutionStep = {
    ...strike,
    changes: [],
    lines: [
      {
        id: 11,
        round: 1,
        kind: "normal",
        text: "Dol Guldur Orcs attacks for 2 − 2 defense = 0 damage.",
      },
    ],
  };
  const state = (...history: ResolutionStep[]) =>
    ({
      status: "playing",
      hand: [],
      heroes: [],
      flow: { nextId: (history.at(-1)?.id ?? 0) + 1, pending: null, history },
    }) as unknown as GameState;
  const defend = { type: "DEFEND", enemyId: "e", defenderId: "h" } as const;
  const next = { type: "CONTINUE", stepId: 1 } as const;
  assert.equal(tableSound(state(), state(declared), defend), undefined);
  assert.equal(tableSound(state(), state(declared, blocked), defend), "shield");
  assert.equal(
    tableSound(state(declared), state(declared, strike), next),
    "impact",
  );
  assert.equal(
    tableSound(state(declared), state({ ...strike, changes: [] }), next),
    "clash",
  );
  assert.equal(
    tableSound(state(declared), state({ ...strike, cards: [] }), next),
    undefined,
  );
  assert.equal(
    tableSound(state(strike), state(strike), { type: "CONTINUE", stepId: 2 }),
    undefined,
  );
  assert.equal(tableSound(state(strike), state(declared), next), undefined);
  assert.equal(
    tableSound(state(declared), state(strike), {
      type: "SET_REVIEW_MODE",
      mode: "hidden",
    }),
    undefined,
  );
  const damage = { ...strike, id: 3 };
  assert.equal(
    tableSound(state(declared, blocked), state(damage), {
      type: "CHOOSE",
      id: "h",
    }),
    "impact",
  );
});

test("local effects are short and quiet at different device sample rates", () => {
  for (const sampleRate of [44100, 48000, 96000]) {
    const context = {
      sampleRate,
      createBuffer(channels: number, length: number) {
        assert.equal(channels, 1);
        const samples = new Float32Array(length);
        return { getChannelData: () => samples };
      },
    } as unknown as AudioContext;
    for (const kind of [
      "token",
      "play",
      "draw",
      "shuffle",
      "shield",
      "impact",
      "clash",
    ] as const) {
      const samples = renderTableSound(context, kind).getChannelData(0);
      const contact =
        kind === "play"
          ? 0.48
          : kind === "shield" || kind === "impact" || kind === "clash"
            ? 0.4
            : null;
      if (contact !== null) {
        const peak =
          samples.reduce(
            (best, value, i) =>
              Math.abs(value) > Math.abs(samples[best]) ? i : best,
            0,
          ) / sampleRate;
        assert.ok(
          peak >= contact && peak < contact + 0.035,
          `${kind} peaks at ${peak}`,
        );
        assert.ok(samples.length / sampleRate <= contact + 0.25);
        assert.deepEqual(
          samples,
          renderTableSound(context, kind).getChannelData(0),
        );
      } else assert.ok(samples.length / sampleRate <= 0.28);
      const rms = Math.sqrt(
        samples.reduce((sum, x) => sum + x * x, 0) / samples.length,
      );
      assert.ok(rms > 0.005 && rms < 0.04, `${kind} RMS ${rms}`);
      assert.ok(samples.every((x) => Math.abs(x) < 0.25));
      assert.ok(
        Math.abs(samples[0]) < 0.001 && Math.abs(samples.at(-1)!) < 0.001,
      );
    }
  }
});

test("effects share the gesture, visibility, mute and volume gates without network requests or replay", () => {
  const e = environment();
  const p = new SignificantAudioPlayer(DEFAULT_AUDIO);
  try {
    p.feedback("play");
    p.unlock();
    p.setActive(false);
    p.feedback("draw");
    p.setActive(true);
    e.hide();
    p.feedback("token");
    e.show();
    for (const disabled of [
      { volume: 0 },
      { muted: true },
      { effects: false },
    ]) {
      p.setPreferences({ ...DEFAULT_AUDIO, ...disabled });
      p.feedback("shuffle");
    }
    p.setPreferences({ ...DEFAULT_AUDIO, voice: false, volume: 0.15 });
    p.announce("silent", "stage");
    assert.deepEqual(e.starts, []);
    p.feedback("token");
    p.feedback("draw");
    assert.equal(e.volume, 0.15);
    assert.deepEqual(e.starts, ["effect"]);
    e.sources[0].end();
    p.feedback("token");
    assert.equal(
      e.sources[0].buffer,
      e.sources[1].buffer,
      "reuses the same sample",
    );
    p.setPreferences({ ...DEFAULT_AUDIO, effects: false });
    assert.equal(e.sources[1].stopped, true);
    p.setPreferences(DEFAULT_AUDIO);
    p.feedback("play");
    p.hide();
    assert.equal(e.sources[2].stopped, true);
    p.feedback("draw");
    assert.equal(e.starts.length, 3);
    assert.deepEqual(e.requests, []);
  } finally {
    p.dispose();
    e.restore();
  }
});

test("voice preempts a playing effect, and actions underneath speech stay silent", async () => {
  const e = environment();
  const p = new SignificantAudioPlayer(DEFAULT_AUDIO);
  try {
    p.unlock();
    p.feedback("draw");
    p.announce("stage", "stage");
    assert.equal(e.sources[0].stopped, true);
    p.feedback("shuffle");
    await settle();
    p.feedback("token");
    p.setPreferences({ ...DEFAULT_AUDIO, effects: false });
    assert.equal(e.sources[1].stopped, false);
    p.setPreferences({ ...DEFAULT_AUDIO, voice: false });
    assert.equal(e.sources[1].stopped, true);
    p.feedback("play");
    assert.deepEqual(e.starts, [
      "effect",
      "/audio/quest-advance.mp3",
      "effect",
    ]);
  } finally {
    p.dispose();
    e.restore();
  }
});

test("every dialogue choice and preview has a local, documented recording", () => {
  const catalogue = JSON.parse(
    readFileSync(new URL("../docs/voice-lines.json", import.meta.url), "utf8"),
  );
  const lines = [
    ...Object.values(openings).flat(),
    ...Object.values(reactions).flat(),
  ];
  assert.deepEqual(
    [...new Set(lines)].sort(),
    Object.keys(catalogue.lines).sort(),
  );
  for (const line of [...lines, ...Object.values(previews)]) {
    const file = readFileSync(
      new URL("../public" + voicePath(line), import.meta.url),
    );
    assert.equal(
      createHash("sha256").update(file).digest("hex"),
      catalogue.lines[line].sha256,
      line,
    );
  }
});

test("a rapid action or Undo cannot replay a line, and the cast rotates after a pause", async (t) => {
  const e = environment();
  const p = new SignificantAudioPlayer(DEFAULT_AUDIO);
  let now = 1;
  t.mock.method(performance, "now", () => now);
  try {
    p.unlock();
    p.feedback("play");
    p.react("first", "ally", 0);
    assert.deepEqual(e.starts, ["effect"]);
    e.sources[0].end();
    await settle();
    e.sources[1].end();
    now += 4000;
    p.react("quick", "block", 0);
    now += 6000;
    p.react("similar", "ally", 0);
    now += 15000;
    p.react("quick", "block", 0);
    p.react("first", "ally", 0);
    p.react("next", "ally", 0);
    await settle();
    assert.deepEqual(e.starts, [
      "effect",
      voicePath("with-you"),
      voicePath("bow"),
    ]);
    e.sources[2].end();
    p.setPreferences({ ...DEFAULT_AUDIO, dialogue: "frequent" });
    now += 3800;
    p.react("new", "block", 0);
    await settle();
    assert.equal(e.starts.at(-1), voicePath("deflect"));
  } finally {
    p.dispose();
    e.restore();
  }
});

test("story keeps fresh openings, suppresses reactions and lets results take priority", async () => {
  const e = environment();
  const p = new SignificantAudioPlayer({ ...DEFAULT_AUDIO, dialogue: "story" });
  try {
    p.unlock();
    p.react("quiet", "kill", 0);
    p.openJourney("mirkwood", 0, false);
    await settle();
    p.announce("win", "victory");
    await settle();
    assert.equal(e.sources[0].stopped, true);
    p.openJourney("anduin", 0, true);
    await settle();
    assert.deepEqual(e.starts, [
      voicePath("mirkwood"),
      "/audio/victory.mp3",
      voicePath("again"),
    ]);
    assert.equal(
      parseAudioPreferences('{"dialogue":"unknown"}').dialogue,
      "balanced",
    );
  } finally {
    p.dispose();
    e.restore();
  }
});

test("only an explicit preview can speak off-table and a delayed preview cannot outlive its panel", async () => {
  const e = environment();
  const p = new SignificantAudioPlayer(DEFAULT_AUDIO);
  try {
    p.setActive(false);
    p.unlock();
    p.openJourney("anduin", 0, false);
    p.react("hidden", "travel", 0);
    e.delay();
    let done = 0;
    p.preview("Scout", () => done++);
    p.stopPreview();
    e.pending.get(voicePath("mirkwood"))!();
    await settle();
    assert.equal(done, 1);
    assert.deepEqual(e.starts, []);
    p.preview("Scout", () => done++);
    await settle();
    p.hide();
    assert.deepEqual(e.starts, [voicePath("mirkwood")]);
    assert.equal(done, 2);
    assert.equal(e.sources[0].stopped, true);
  } finally {
    p.dispose();
    e.restore();
  }
});
