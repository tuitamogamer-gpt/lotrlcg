import type { GameState } from "../game/types";
import { card } from "../game/cards";
import { COMPETITIVE_TEAM_NAMES, epicTeams } from "../game/epic";
import { fellowshipEventOf } from "../game/fellowship-event-support";
import { PHASE_GROUP_NAMES, phaseGroup } from "../game/competitive";
import "./annuminas-epic.css";

const cap = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
/**
 * The competitive mode's teams for a Fellowship event scenario's panel: each
 * team's round and phase group, stage, progress and players, and the result.
 */
export function CompetitiveTeams({ s }: { s: GameState }) {
  const e = s.epic;
  if (e?.kind !== "competitive") return null;
  return (
    <ul
      className="epic-teams"
      aria-label="Competitive teams"
      data-competitive-result={
        e.result ? String(e.result.winner ?? "none") : undefined
      }
    >
      {epicTeams(s).map((t, i) => {
        const q = fellowshipEventOf(t);
        const quest = q
          ? (card(q.currentQuest).back_name ?? card(q.currentQuest).name)
          : "";
        const players = t.table?.seats.filter((x) => !x.eliminated).length ?? 1;
        const state = e.result
          ? e.result.winner === i
            ? " · wins"
            : e.result.winner === null && t.status === "won"
              ? " · tie"
              : " · loses"
          : t.status === "won"
            ? " · scenario completed"
            : t.status === "lost"
              ? " · eliminated"
              : "";
        return (
          <li
            key={i}
            data-competitive-team={i}
            data-team-status={t.status}
            aria-current={i === e.active ? "true" : undefined}
          >
            <strong>
              {cap(COMPETITIVE_TEAM_NAMES[i])}
              {i === e.active ? " · this team" : ""}
            </strong>{" "}
            · round {t.round}, {PHASE_GROUP_NAMES[phaseGroup(t)]} · stage{" "}
            {t.stage}
            {quest ? ` (${quest})` : ""}, {t.progress} progress · {players}{" "}
            {players === 1 ? "player" : "players"}
            {state}
          </li>
        );
      })}
      {e.result && <li data-competitive-outcome>{e.result.text}</li>}
    </ul>
  );
}
