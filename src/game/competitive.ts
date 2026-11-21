import type { Effect, GameState } from "./types";
import { log } from "./core";
import { score } from "./actions";
import {
  COMPETITIVE_TEAM_NAMES,
  epicTeams,
  selectTeam,
  teamBarrier,
} from "./epic";

/**
 * The Fellowship event scenarios' competitive mode (the rulebooks'
 * "Competitive Rules", for 1v1 or 2v2): two teams, each with its own game of
 * the scenario, which the opposing team builds and whose 'opposing team'
 * effects the opposing team resolves. Cards in one game have no effect on the
 * other, and "the number of players" counts the active team's players.
 *
 * Each round is broken into three phase groups (resource and planning; quest
 * and travel; encounter, combat and refresh), which the teams play in turn on
 * the epic framework: the first team plays a phase group, then the second
 * team the same one. The team that finishes the scenario first wins, unless
 * the other team also finishes in the same phase group: then the lower score
 * wins, and the same score is a tie. When the first team completes its
 * scenario or is eliminated during a phase group, the other team plays
 * through that same phase group. A single eliminated team loses to the
 * surviving one; both teams eliminated in the same phase group both lose.
 */
/** The barriers between the teams' phase groups. */
export const COMPETITIVE_BARRIERS = [
  "nextRound",
  "startQuest",
  "startEncounter",
];
const NAMES = COMPETITIVE_TEAM_NAMES;
const TITLES: Record<string, string> = {
  "the-wizards-quest": "The Wizard's Quest",
  "the-woodland-realm": "The Woodland Realm",
  "the-mines-of-moria": "The Mines of Moria",
  "escape-from-khazad-dum": "Escape from Khazad-dûm",
};
const title = (t: GameState) => TITLES[t.scenarioId] ?? t.scenarioId;
export const isCompetitive = (s: GameState) => s.epic?.kind === "competitive";
/** A team's phase group: 1 resource and planning, 2 quest and travel, 3 encounter, combat and refresh. */
export function phaseGroup(t: GameState): 1 | 2 | 3 {
  switch (t.phase) {
    case "setup":
    case "resource":
    case "planning":
      return 1;
    case "quest":
    case "staging":
    case "travel":
      return 2;
    default:
      return 3;
  }
}
export const PHASE_GROUP_NAMES = [
  "",
  "resource and planning",
  "quest and travel",
  "encounter, combat and refresh",
] as const;
/** The team's score (lower is better): the score the game shows at its end. */
export const teamScore = (t: GameState) => score(t);

/**
 * A team reaches the end of its phase group. When the other team's game has
 * ended, this phase group decides the game (true); otherwise the team waits
 * for the other team as in the epic framework (true while it waits).
 */
export function competitiveBarrier(s: GameState, e: Effect): boolean {
  const ep = s.epic;
  if (!ep || ep.kind !== "competitive" || s.status !== "playing") return false;
  if (!COMPETITIVE_BARRIERS.includes(e.kind)) return false;
  if (ep.result) return true;
  // A released team passes the barrier: it begins its next phase group.
  if (ep.pass.includes(ep.active)) return teamBarrier(s, e);
  if (epicTeams(s).some((t) => t !== s && t.status !== "playing")) {
    // The team played through the phase group in which the other team's game
    // ended, without finishing its own: the result is decided.
    competitiveDecide(s);
    return true;
  }
  return teamBarrier(s, e);
}
/**
 * A team's game ends (its scenario completed, or every player eliminated).
 * When the other team has yet to play this phase group, it plays through it
 * (true: its turn goes on); otherwise the result is decided now.
 */
export function competitiveSettle(s: GameState): boolean {
  const ep = s.epic;
  if (!ep || ep.kind !== "competitive" || s.status === "playing" || ep.result)
    return false;
  const me = ep.active;
  const other = 1 - me;
  const them = epicTeams(s)[other];
  const group = phaseGroup(s);
  if (them.status === "playing" && !ep.held.includes(other)) {
    log(
      s,
      `Competitive mode: ${NAMES[me]} ${s.status === "won" ? `completes ${title(s)}` : "is eliminated"} in round ${s.round}'s ${PHASE_GROUP_NAMES[group]} phase group; ${NAMES[other]} plays through the same phase group.`,
      "chapter",
    );
    s.choice = null;
    s.queue = [];
    ep.held = ep.held.filter((t) => t !== me);
    ep.pass = ep.pass.filter((t) => t !== me);
    selectTeam(s, other);
    return true;
  }
  competitiveDecide(s);
  return false;
}
/** The result: both teams' games end with it. */
function competitiveDecide(s: GameState) {
  const ep = s.epic!;
  const games = epicTeams(s);
  const done = games.map((t) => t.status === "won");
  const out = games.map((t) => t.status === "lost");
  const scores = games.map(teamScore);
  let winner: number | null = null;
  let text: string;
  if (done[0] && done[1]) {
    if (scores[0] === scores[1])
      text = `Both teams complete their scenarios in the same phase group with the same score (${scores[0]}): the competitive game is a tie.`;
    else {
      winner = scores[0] < scores[1] ? 0 : 1;
      text = `Both teams complete their scenarios in the same phase group: ${NAMES[winner]} wins with the lower score (${scores[winner]} against ${scores[1 - winner]}).`;
    }
  } else if (done[0] || done[1]) {
    winner = done[0] ? 0 : 1;
    text = `${cap(NAMES[winner])} wins the competitive game: it completes ${title(games[winner])} first, in round ${games[winner].round} (score ${scores[winner]}).`;
  } else if (out[0] && out[1]) {
    text =
      "Both teams are eliminated in the same phase group: both teams lose the competitive game.";
  } else {
    winner = out[0] ? 1 : 0;
    text = `${cap(NAMES[1 - winner])} is eliminated: ${NAMES[winner]}, the surviving team, wins the competitive game.`;
  }
  ep.result = { winner, text };
  ep.held = [];
  ep.pass = [];
  games.forEach((t, i) => {
    t.status =
      winner === null
        ? done[i]
          ? "won"
          : "lost"
        : i === winner
          ? "won"
          : "lost";
    t.reason = text;
    t.choice = null;
    t.queue = [];
    log(t, `Competitive mode: ${text}`, "chapter");
  });
}
const cap = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
