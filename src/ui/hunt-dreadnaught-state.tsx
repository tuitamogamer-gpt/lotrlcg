import type { GameState } from "../game/types";
import { card } from "../game/cards";
import {
  HD,
  HD_MODES,
  hdBack,
  huntDreadnaughtPublicState,
} from "../game/hunt-dreadnaught-support";
import { seatName } from "../game/table";
import type { InspectedCard } from "./quest-inspection";
import "./shadow-east.css";
import "./fortress-nurn.css";
import "./annuminas-epic.css";
type Props = {
  s: GameState;
  inspect: (c: InspectedCard) => void;
};
const MODE_NAME = {
  easy: "Easy Mode",
  standard: "Standard Mode",
  hard: "Hard Mode",
} as const;
const DREADNAUGHT: Record<string, string> = {
  aside: "set aside until Destroy the Dreadnaught",
  elite: "Elite side, in the staging area",
  damaged: "Damaged side, in the staging area",
  gone: "destroyed",
};
export function HuntDreadnaughtState({ s, inspect }: Props) {
  const q = huntDreadnaughtPublicState(s);
  if (!q) return null;
  const link = (code: string, label = card(code).name) => (
    <button
      className="fortress-nurn-link"
      aria-label={`Inspect ${label}`}
      onClick={() => inspect(card(code))}
    >
      {label}
    </button>
  );
  const owner = (p: number) => (s.table ? seatName(s, p) : "You");
  const epic = q.epic;
  return (
    <section
      className="shadow-east-state fortress-nurn-state"
      data-scenario-panel="the-hunt-for-the-dreadnaught"
      aria-label="The Hunt for the Dreadnaught"
    >
      <div className="shadow-east-summary">
        <strong data-stage={q.stage} data-mode={q.mode ?? ""}>
          {q.stage === 1
            ? epic
              ? `1B Searching the High Seas: ${q.questPoints} global quest points (8 for each player of every group), ${epic.progress} placed by the groups; each group advances at the end of its own quest phase.`
              : `1B Searching the High Seas: ${q.questPoints} quest points (8 per player); the players advance only at the end of the quest phase.`
            : "2B Destroy the Dreadnaught: destroy the Dreadnaught to win."}{" "}
          No more than {q.progressCap} progress each round (
          {q.progressThisRound} placed this round).
        </strong>
        <span data-fleet={q.fleet.map((f) => f.code).join(",")}>
          {q.mode
            ? link(hdBack(HD_MODES[q.mode]), MODE_NAME[q.mode])
            : "The fleet is being prepared"}
          {q.mode && q.mode !== "hard"
            ? ` · Quest Action ${q.questActionUsed ? "used" : "available once per game"}`
            : ""}
          . Fleet:{" "}
          {q.ships.length
            ? q.ships.map((ship, i) => (
                <span key={ship.id} data-ship={ship.code}>
                  {i ? ", " : ""}
                  {owner(ship.owner)}: {link(ship.code)}
                  {ship.upgraded ? " (Upgraded)" : ""}
                </span>
              ))
            : "no ship yet"}
          .
        </span>
        <span
          data-dreadnaught={q.dreadnaught}
          data-dread-damage={q.dreadnaughtDamage}
          data-dread-health={q.dreadnaughtHealth}
        >
          {link(HD.dreadnaught)}: {DREADNAUGHT[q.dreadnaught]}
          {q.dreadnaught === "elite" || q.dreadnaught === "damaged"
            ? ` · ${q.dreadnaughtDamage} of ${q.dreadnaughtHealth} damage (${q.dreadnaughtDamageThisRound} of ${q.progressCap} this round). Massive: considered engaged with each player.`
            : "."}
          {epic
            ? ` Its ${epic.health} hit points are shared by every group: ${epic.damage} damage on any copy so far.`
            : ""}
        </span>
        <span
          data-corsair-deck={q.corsairDeck}
          data-corsair-discard={q.corsairDiscard.length}
          data-uniques={q.uniquesAside}
          data-warships={q.warshipsAside}
        >
          Corsair deck: {q.corsairDeck} card{q.corsairDeck === 1 ? "" : "s"}
          {q.corsairDiscard.length
            ? ` · discard: ${q.corsairDiscard.map((c) => card(c).name).join(", ")}`
            : ""}
          . Set aside: {q.uniquesAside} unique Corsair
          {q.uniquesAside === 1 ? "" : "s"}, {q.warshipsAside}{" "}
          {link(HD.warship, "Gondorian Warship")}
          {q.warshipsAside === 1 ? "" : "s"}.
        </span>
        {epic && (
          <ul
            className="epic-teams"
            aria-label="Epic multiplayer groups"
            data-epic-progress={epic.progress}
            data-epic-damage={epic.damage}
          >
            {epic.groups.map((group) => (
              <li
                key={group.group}
                data-epic-group={group.group}
                data-epic-stage={group.stage}
                aria-current={group.active ? "true" : undefined}
              >
                <strong>
                  {group.name}
                  {group.active ? " · this group" : ""}
                </strong>{" "}
                · stage {group.stage}
                {group.mode ? ` · ${MODE_NAME[group.mode]}` : ""} ·{" "}
                {group.players} {group.players === 1 ? "player" : "players"} ·{" "}
                {group.placed} progress on 1B
                {group.dreadnaught ? " · the Dreadnaught" : ""}
                {group.status !== "playing"
                  ? ` · ${group.status === "lost" ? "out of the hunt" : group.status}`
                  : ""}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
