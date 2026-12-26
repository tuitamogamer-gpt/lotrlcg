import { useMemo, useState } from "react";
import {
  BookOpen,
  Cards,
  ChartBar,
  CheckCircle,
  Medal,
  Mountains,
  Trophy,
} from "@phosphor-icons/react";
import { achievementSymbols } from "./achievement-symbols";
import { scenario } from "../game/scenarios";
import {
  achievements,
  journeyStats,
  winRate,
  type Standing,
} from "./journey-stats";
import type { GameRecord } from "./records";
import "./journey-insights.css";

const views = [
  { id: "history", label: "History", Icon: BookOpen },
  { id: "statistics", label: "Statistics", Icon: ChartBar },
  { id: "achievements", label: "Achievements", Icon: Medal },
] as const;
export type RecordView = (typeof views)[number]["id"];

export function RecordViews({
  view,
  change,
}: {
  view: RecordView;
  change: (next: RecordView) => void;
}) {
  return (
    <div
      className="record-views"
      role="group"
      aria-label="Journey record views"
    >
      {views.map(({ id, label, Icon }) => (
        <button
          key={id}
          type="button"
          aria-pressed={view === id}
          onClick={() => change(id)}
        >
          <Icon
            aria-hidden="true"
            size={21}
            weight={view === id ? "duotone" : "regular"}
          />
          {label}
        </button>
      ))}
    </div>
  );
}

function Rankings({
  title,
  rows,
  hardest = false,
}: {
  title: string;
  rows: Standing[];
  hardest?: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const Icon = hardest ? Mountains : Cards;
  return (
    <section className="journey-ranking">
      <h3>
        <Icon size={23} aria-hidden="true" /> {title}
      </h3>
      <p className="journey-record-note">
        {hardest ? "Lowest" : "Highest"} win rates first
      </p>
      <ol aria-label={title}>
        {(expanded ? rows : rows.slice(0, 5)).map((row) => (
          <li key={row.name}>
            <span>{row.name}</span>
            <strong>{winRate(row.won, row.played)}</strong>
            <span className="journey-track" aria-hidden="true">
              <i style={{ width: winRate(row.won, row.played) }} />
            </span>
            <small>
              {row.won} won · {row.played - row.won} lost
              {row.bestScore !== null && " · Best " + row.bestScore}
            </small>
          </li>
        ))}
      </ol>
      {rows.length > 5 && (
        <button
          className="record-link"
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? "Show first five" : "Show all " + rows.length}{" "}
          {hardest ? "quests" : "decks"}
        </button>
      )}
    </section>
  );
}

export function JourneyStatistics({ records }: { records: GameRecord[] }) {
  const [difficulty, setDifficulty] = useState("all");
  const [table, setTable] = useState("all");
  const [mode, setMode] = useState("all");
  const stats = useMemo(
    () => journeyStats(records, difficulty, table, mode),
    [records, difficulty, table, mode],
  );
  return (
    <>
      {!!records.length && (
        <div className="record-filters journey-stat-filters">
          <select
            aria-label="Statistics by difficulty"
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
          >
            <option value="all">All difficulties</option>
            <option value="standard">Standard</option>
            <option value="easy">Easy</option>
            <option value="nightmare">Nightmare</option>
          </select>
          <select
            aria-label="Statistics by table size"
            value={table}
            onChange={(e) => setTable(e.target.value)}
          >
            <option value="all">All players</option>
            <option value="solo">Solo</option>
            <option value="multi">2–4 players</option>
          </select>
          <select
            aria-label="Statistics by mode"
            value={mode}
            onChange={(e) => setMode(e.target.value)}
          >
            <option value="all">All modes</option>
            <option value="normal">Standalone</option>
            <option value="campaign">Campaign</option>
          </select>
        </div>
      )}
      <section className="journey-landscape" role="status" aria-atomic="true">
        <h3>
          {stats.completed} of {stats.totalQuests} quests won
        </h3>
        <span className="journey-track" aria-hidden="true">
          <i
            style={{ width: winRate(stats.quests.length, stats.totalQuests) }}
          />
          <i style={{ width: winRate(stats.completed, stats.totalQuests) }} />
        </span>
        <p>
          {stats.quests.length} tried ·{" "}
          {stats.totalQuests - stats.quests.length} unplayed
        </p>
        {stats.played > 0 && (
          <p>
            {stats.won} {stats.won === 1 ? "win" : "wins"} in {stats.played}{" "}
            {stats.played === 1 ? "game" : "games"} ·{" "}
            {winRate(stats.won, stats.played)} win rate
          </p>
        )}
      </section>
      {!stats.played ? (
        <p role="status">
          {records.length
            ? "No games match these filters."
            : "Finish an adventure to see your results here."}
        </p>
      ) : (
        <>
          {stats.best && (
            <p className="journey-personal-best">
              <Trophy size={26} weight="duotone" aria-hidden="true" />
              <span>
                <strong>Best score · {stats.bestScore}</strong>{" "}
                {scenario(stats.best.scenarioId).name} · {stats.best.deck}
              </span>
            </p>
          )}
          <div className="journey-rankings">
            <Rankings title="Deck performance" rows={stats.decks} />
            <Rankings title="Toughest quests" rows={stats.quests} hardest />
          </div>
          <p className="journey-record-note">
            Lower scores are better. Tied win rates favor more games.
            {stats.decks.some((d) => d.name.includes(" + ")) &&
              " Multiplayer results belong to the whole team."}
            {stats.decks.some((d) => d.name.includes("Custom")) &&
              " Custom lists are numbered by first appearance. Older games without a list are grouped by heroes."}
          </p>
        </>
      )}
    </>
  );
}

export function JourneyAchievements({ records }: { records: GameRecord[] }) {
  const awards = useMemo(() => achievements(records), [records]);
  const [filter, setFilter] = useState("all");
  const earned = awards.filter((item) => item.earned).length;
  const shown = awards.filter(
    (item) => filter === "all" || item.earned === (filter === "earned"),
  );
  return (
    <>
      <section className="journey-landscape journey-awards">
        <h3>
          {earned} of {awards.length} achievements earned
        </h3>
        <span className="journey-track" aria-hidden="true">
          <i style={{ width: winRate(earned, awards.length) }} />
        </span>
        <p>
          Based on your latest 200 games. Clearing your record resets these
          achievements.
        </p>
      </section>
      <div
        className="record-views"
        role="group"
        aria-label="Filter achievements"
      >
        {[
          ["all", "All"],
          ["open", "To earn"],
          ["earned", "Earned"],
        ].map(([value, label]) => (
          <button
            key={value}
            type="button"
            aria-pressed={filter === value}
            onClick={() => setFilter(value)}
          >
            {label}
          </button>
        ))}
      </div>
      {!shown.length && (
        <p role="status">
          {filter === "earned"
            ? "Win your first adventure to earn an achievement."
            : "Every challenge is complete."}
        </p>
      )}
      <ul className="journey-badges" aria-label="Achievement progress">
        {shown.map(({ id, title, goal, earned, value, target }) => {
          const Icon = achievementSymbols[id];
          return (
            <li key={id} className={earned ? "earned" : ""}>
              <span className="journey-seal">
                <Icon size={28} weight="duotone" aria-hidden="true" />
              </span>
              <div>
                <h4>{title}</h4>
                <p>{goal}</p>
                <small>
                  {earned && (
                    <>
                      <CheckCircle weight="fill" aria-hidden="true" size={16} />{" "}
                      Earned
                    </>
                  )}
                  {!earned && (
                    <span className="journey-track" aria-hidden="true">
                      <i style={{ width: winRate(value, target) }} />
                    </span>
                  )}
                  <span>
                    {value} / {target}
                  </span>
                </small>
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
