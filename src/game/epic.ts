import type { GameState, ScenarioId } from "./types";
import { fx, prepend } from "./core";

/**
 * Epic multiplayer mode: several teams, each with its own game (staging area,
 * encounter deck, quest deck and players): three teams at three stages of The
 * Siege of Annúminas, two teams at The Black Gate Opens and Mount Doom, or
 * three teams at three stage 3 cards of Attack on Dol Guldur, or two to four
 * groups hunting The Hunt for the Dreadnaught's one Dreadnaught. The active
 * team's game is the state itself; the other teams' games wait in
 * `epic.teams`. Within a round the teams take turns: every team resolves the
 * beginning of the round, then every team plays the round, then the end of
 * the round resolves team by team in team order (2B before 2D, 2D before 2F;
 * The Black Gate Opens before Mount Doom; the first, second and third teams
 * at Dol Guldur). Each turn ends at a barrier: the team waits there until the
 * last team arrives, and then the teams pass it in order. A Dreadnaught group
 * whose last player is eliminated is out: the other groups play on.
 */
export type EpicKind =
  "annuminas" | "mountain-of-fire" | "dol-guldur" | "dreadnaught";
/** Each kind's teams: their scenarios, in team order. */
export const EPIC_SCENARIOS: Record<EpicKind, readonly ScenarioId[]> = {
  annuminas: [
    "the-siege-of-annuminas",
    "the-siege-of-annuminas",
    "the-siege-of-annuminas",
  ],
  "mountain-of-fire": ["the-black-gate-opens", "mount-doom"],
  "dol-guldur": [
    "attack-on-dol-guldur",
    "attack-on-dol-guldur",
    "attack-on-dol-guldur",
  ],
  // Two to four groups (see epicTeamRange).
  dreadnaught: [
    "the-hunt-for-the-dreadnaught",
    "the-hunt-for-the-dreadnaught",
    "the-hunt-for-the-dreadnaught",
    "the-hunt-for-the-dreadnaught",
  ],
};
/** The epic multiplayer mode a scenario can be played in. */
export const epicKindOf = (scenarioId: string): EpicKind | undefined =>
  (Object.keys(EPIC_SCENARIOS) as EpicKind[]).find((kind) =>
    EPIC_SCENARIOS[kind].includes(scenarioId as ScenarioId),
  );
export interface EpicState {
  kind: EpicKind;
  /** The active team (its game is the top-level state). */
  active: number;
  /** Each team's game while another team plays; the active team's is null. */
  teams: (GameState | null)[];
  /** The teams waiting at the barrier. */
  held: number[];
  /** The teams released past the barrier that have not yet passed it. */
  pass: number[];
  /**
   * The city strength of Annúminas (at stage A) or of Dol Guldur (in the
   * third team's staging area); 0 at The Mountain of Fire.
   */
  cityStrength: number;
  /** Lieutenant of Angmar: the last round he moved (he moves once a round). */
  lieutenantRound?: number;
  /** The Eye of Sauron: the last round its Forced effect resolved (once a round). */
  eyeRound?: number;
}
/** The Siege of Annúminas' teams. */
export const EPIC_TEAMS = 3;
/** The number of teams of an epic multiplayer mode (its most). */
export const epicTeamCount = (kind: EpicKind) => EPIC_SCENARIOS[kind].length;
/** The fewest and most teams of an epic multiplayer mode. */
export const epicTeamRange = (kind: EpicKind): [number, number] =>
  kind === "dreadnaught" ? [2, 4] : [epicTeamCount(kind), epicTeamCount(kind)];
/** Each team's stage letter (the A, C and E quest decks). */
export const EPIC_LETTERS = ["A", "C", "E"] as const;
/** Attack on Dol Guldur's teams, in team order. */
export const ADG_TEAM_NAMES = [
  "the first team",
  "the second team",
  "the third team",
];
/** The Hunt for the Dreadnaught's groups, in group order. */
export const HD_GROUP_NAMES = [
  "the first group",
  "the second group",
  "the third group",
  "the fourth group",
];
/**
 * The game ends for the last player of a team: every team loses (a
 * Dreadnaught group is out, and the other groups play on).
 */
export function epicEliminationReason(s: GameState) {
  if (epicKindOf(s.scenarioId) === "dreadnaught")
    return `Every player of ${HD_GROUP_NAMES[s.epicTeam ?? 0]} is eliminated: the group is out of the hunt.`;
  if (epicKindOf(s.scenarioId) === "mountain-of-fire")
    return `The last player at ${s.epicTeam === 0 ? "The Black Gate Opens" : "Mount Doom"} is eliminated: both teams lose the game.`;
  if (epicKindOf(s.scenarioId) === "dol-guldur")
    return `The last player of ${ADG_TEAM_NAMES[s.epicTeam ?? 0]} is eliminated: the siege fails and the entire group loses the game.`;
  return `The last player at stage ${s.stage}${"BDF"[s.epicTeam ?? 0]} is eliminated: the enemy has broken through the city's defenses and all teams lose the game.`;
}
/** The barriers between the teams' turns. */
export const EPIC_BARRIERS = ["nextRound", "epicRoundBegun", "endRound"];
export const isEpic = (s: GameState) => !!s.epic;
/** Each team's game, the active team's being the state itself. */
export function epicTeams(s: GameState): GameState[] {
  const e = s.epic;
  if (!e) return [s];
  return e.teams.map((t, i) => (i === e.active ? s : t!));
}
/** The other teams' games (the active team excluded). */
export const otherTeams = (s: GameState) =>
  epicTeams(s).filter((_, i) => i !== s.epic?.active);
/** A team's stage label at its current stage, such as "2D". */
export function teamStage(team: GameState, back = true) {
  const letter = EPIC_LETTERS[team.epicTeam ?? 0];
  const side = back ? String.fromCharCode(letter.charCodeAt(0) + 1) : letter;
  return `${team.stage}${side}`;
}
/** Make another team's game the state itself. */
export function selectTeam(s: GameState, team: number) {
  const e = s.epic;
  if (!e || team === e.active) return;
  const { epic: _held, ...current } = s;
  void _held;
  const next = e.teams[team]!;
  e.teams[e.active] = current as GameState;
  for (const key of Object.keys(s))
    if (key !== "epic") delete (s as unknown as Record<string, unknown>)[key];
  Object.assign(s, next);
  e.teams[team] = null;
  e.active = team;
}
/**
 * The game ends for every team at once: a win or a loss at any stage is every
 * team's (the waiting teams' games end with the active team's).
 */
export function epicSettle(s: GameState): boolean {
  const e = s.epic;
  if (!e || s.status === "playing") return false;
  if (e.kind === "dreadnaught") {
    // A group whose last player is eliminated is out of the hunt: the other
    // groups play on, the next of them takes its turn (true).
    const rest = playingTeams(s);
    if (s.status === "lost" && rest.length) {
      const out = e.active;
      s.choice = null;
      s.queue = [];
      e.held = e.held.filter((t) => t !== out);
      e.pass = e.pass.filter((t) => t !== out);
      const waiting = rest.filter((t) => !e.held.includes(t));
      if (!waiting.length) {
        e.held = [];
        e.pass = [...rest];
      }
      selectTeam(s, waiting[0] ?? rest[0]);
      return true;
    }
    // The Dreadnaught is destroyed: every group wins, the groups that are
    // out too; with every group out, the players lose.
    if (s.status === "lost")
      s.reason =
        "Every group is eliminated: the Dreadnaught escapes, and the players lose the game.";
    for (const t of e.teams)
      if (t) {
        t.status = s.status;
        t.reason = s.reason;
        t.choice = null;
        t.queue = [];
      }
    e.held = [];
    e.pass = [];
    return false;
  }
  for (const t of e.teams)
    if (t && t.status === "playing") {
      t.status = s.status;
      t.reason = s.reason;
      t.choice = null;
      t.queue = [];
    }
  e.held = [];
  e.pass = [];
  return false;
}
/** The teams still playing (a Dreadnaught group can be out), in team order. */
export function playingTeams(s: GameState): number[] {
  const e = s.epic;
  if (!e) return [];
  return e.teams
    .map((t, i) => (i === e.active ? s : t))
    .flatMap((t, i) => (t?.status === "playing" ? [i] : []));
}
/**
 * A team reaches a barrier. Released teams pass it (false); otherwise the
 * team waits with the barrier at the front of its queue, and the next team
 * that has not arrived takes its turn, or, when every team still playing
 * waits, all are released and the first of them goes first (true: the effect
 * is held).
 */
export function epicBarrier(s: GameState, kind: string): boolean {
  const e = s.epic;
  if (!e || s.status !== "playing") return false;
  const team = e.active;
  if (e.pass.includes(team)) {
    e.pass = e.pass.filter((t) => t !== team);
    return false;
  }
  prepend(s, fx(kind));
  if (!e.held.includes(team)) e.held.push(team);
  // The teams still playing (a Dreadnaught group can be out).
  const playing = playingTeams(s);
  const next = playing.find((t) => !e.held.includes(t));
  if (next !== undefined) selectTeam(s, next);
  else {
    e.held = [];
    e.pass = [...playing];
    selectTeam(s, playing[0]);
  }
  return true;
}
