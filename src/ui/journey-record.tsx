import { useMemo, useRef, useState } from "react";
import { MagnifyingGlass } from "@phosphor-icons/react";
import { card } from "../game/cards";
import { SCENARIOS, scenario } from "../game/scenarios";
import { normalizeSearchText } from "../search-text";
import { clearRecords, summarize } from "./records";
import type { GameRecord } from "./records";
import "./journey-record.css";
import {
  JourneyAchievements,
  JourneyStatistics,
  RecordViews,
  type RecordView,
} from "./journey-insights";
import { winRate } from "./journey-stats";

const normalize = (value: string) =>
  normalizeSearchText(value)
    .replace(/'/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();

function RecordedDate({ at }: { at: number }) {
  const date = new Date(at);
  return Number.isNaN(date.getTime()) ? null : (
    <time dateTime={date.toISOString()}>
      {date.toLocaleDateString(undefined, {
        day: "numeric",
        month: "short",
        year: "numeric",
      })}
    </time>
  );
}

export function JourneyRecord({
  records,
  onClear,
}: {
  records: GameRecord[];
  onClear: () => void;
}) {
  const [view, setView] = useState<RecordView>("history");
  return (
    <div className="journey-record">
      <RecordViews view={view} change={setView} />
      {view === "statistics" ? (
        <JourneyStatistics records={records} />
      ) : view === "achievements" ? (
        <JourneyAchievements records={records} />
      ) : (
        <RecordHistory records={records} onClear={onClear} />
      )}
    </div>
  );
}

function RecordHistory({
  records,
  onClear,
}: {
  records: GameRecord[];
  onClear: () => void;
}) {
  const [allQuests, setAllQuests] = useState(false);
  const [query, setQuery] = useState("");
  const [mode, setMode] = useState("all");
  const [result, setResult] = useState("all");
  const [quest, setQuest] = useState<GameRecord["scenarioId"]>();
  const [error, setError] = useState("");
  const search = useRef<HTMLInputElement>(null);
  const recent = useRef<HTMLDivElement>(null);
  const totals = useRef<HTMLDivElement>(null);
  const index = useMemo(
    () =>
      [...records].reverse().map((record) => {
        const quest = scenario(record.scenarioId);
        const heroes = record.heroes.map((code) => card(code).name).join(", ");
        return {
          record,
          heroes,
          terms: normalize(
            [quest.name, quest.shortName, record.deck, heroes].join(" "),
          ),
        };
      }),
    [records],
  );
  const words = normalize(query).split(" ");
  const filtering = !!query || mode !== "all" || result !== "all";
  const matches = index.filter(
    ({ record, terms }) =>
      (!quest || quest === record.scenarioId) &&
      (result === "all" || result === record.result) &&
      words.every((word) => terms.includes(word)) &&
      (mode === "all" ||
        mode === record.playMode ||
        (mode === "solo" && record.players === 1) ||
        (mode === "multi" && record.players > 1) ||
        (mode === "easy" && record.easy) ||
        (mode === "nightmare" && record.nightmare)),
  );
  const sum = summarize(matches.map(({ record }) => record));
  const playedQuests = SCENARIOS.filter((q) => sum.byScenario[q.id]?.played);
  const quests = allQuests && !filtering ? SCENARIOS : playedQuests;

  function filter(
    text: string,
    nextMode: string,
    id?: GameRecord["scenarioId"],
    nextResult = result,
  ) {
    setQuery(text);
    setQuest(id);
    setMode(nextMode);
    setResult(nextResult);
    recent.current?.scrollTo(0, 0);
    totals.current?.scrollTo(0, 0);
  }
  function clear() {
    if (
      filtering ||
      !confirm(
        `Clear all ${records.length} recorded games and reset achievements on this device? This cannot be undone. Your saved adventures and decks will stay on this device.`,
      )
    )
      return;
    const status = clearRecords(records);
    if (status === "cleared") onClear();
    else
      setError(
        status === "changed"
          ? "This record has changed or contains unreadable entries. Nothing was cleared. Reload to review the latest games."
          : "This browser could not clear your record. Your results are still shown.",
      );
  }
  return (
    <>
      <div className="records-summary">
        <div>
          <strong>{sum.played}</strong>
          <small>games</small>
        </div>
        <div>
          <strong>{sum.won}</strong>
          <small>victories</small>
        </div>
        <div>
          <strong>{winRate(sum.won, sum.played)}</strong>
          <small>win rate</small>
        </div>
        <div>
          <strong>{sum.bestScore ?? "—"}</strong>
          <small>best score · lower is better</small>
        </div>
      </div>
      {records.length === 0 ? (
        <p>Finish an adventure and it will be recorded here.</p>
      ) : (
        <>
          <h3>Recent adventures</h3>
          <div
            className="record-filters"
            role="search"
            aria-label="Filter recorded games"
          >
            <label>
              <MagnifyingGlass size={18} aria-hidden="true" />
              <input
                type="search"
                ref={search}
                value={query}
                placeholder="Quest, deck or hero"
                aria-label="Search recorded games"
                onChange={(e) => filter(e.target.value, mode)}
              />
            </label>
            <select
              aria-label="Filter games by format"
              value={mode}
              onChange={(e) => filter(query, e.target.value, quest)}
            >
              <option value="all">All games</option>
              <option value="solo">Solo</option>
              <option value="multi">2–4 players</option>
              <option value="normal">Standalone</option>
              <option value="campaign">Campaign</option>
              <option value="easy">Easy</option>
              <option value="nightmare">Nightmare</option>
            </select>
            <select
              aria-label="Filter games by result"
              value={result}
              onChange={(event) =>
                filter(query, mode, quest, event.target.value)
              }
            >
              <option value="all">All results</option>
              <option value="won">Victories</option>
              <option value="lost">Defeats</option>
            </select>
          </div>
          <p className="journey-record-note" role="status">
            {filtering ? (
              <>
                {matches.length
                  ? `${matches.length} of ${records.length} games match.`
                  : "No games match."}{" "}
                <button
                  className="record-link"
                  onClick={() => {
                    filter("", "all", undefined, "all");
                    search.current?.focus();
                  }}
                >
                  Clear filters
                </button>
              </>
            ) : (
              "Up to 200 games on this device, newest first. Open a deck to see its heroes."
            )}
            {!!matches.length && (
              <span className="record-swipe">
                Scroll sideways to see decks and scores.
              </span>
            )}
          </p>
          {!!matches.length && (
            <>
              <div
                ref={recent}
                className="journey-record-scroll"
                role="region"
                tabIndex={0}
                aria-label="Recent adventure results"
              >
                <table
                  className="records-table recent-adventures-table"
                  aria-label="Recent adventures"
                >
                  <thead>
                    <tr>
                      <th scope="col">Result</th>
                      <th scope="col">Quest</th>
                      <th scope="col">Deck</th>
                      <th scope="col">Rounds</th>
                      <th scope="col">Score</th>
                    </tr>
                  </thead>
                  <tbody>
                    {matches.map(({ record: r, heroes }) => (
                      <tr key={r.key}>
                        <td>
                          <span
                            className={
                              r.result === "won" ? "is-won" : "is-lost"
                            }
                          >
                            {r.result === "won" ? "Won" : "Lost"}
                          </span>
                          <RecordedDate at={r.at} />
                        </td>
                        <td>
                          {scenario(r.scenarioId).name}
                          {r.playMode === "campaign" ? " · campaign" : ""}
                          {r.nightmare
                            ? " · Nightmare"
                            : r.easy
                              ? " · easy"
                              : ""}
                        </td>
                        <td>
                          <details>
                            <summary>
                              {r.deck}
                              {r.players > 1 ? ` · ${r.players} players` : ""}
                            </summary>
                            <div>{heroes}</div>
                            <small>
                              {r.players > 1
                                ? "Combined threat"
                                : "Final threat"}{" "}
                              · {r.threat}
                            </small>
                          </details>
                        </td>
                        <td>{r.rounds}</td>
                        <td>{r.result === "won" ? r.score : "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="journey-record-heading">
                <h3>Results by quest</h3>
                {!filtering && (
                  <button
                    className="secondary"
                    aria-pressed={allQuests}
                    onClick={() => setAllQuests((value) => !value)}
                  >
                    {allQuests ? "Show played quests" : "Show all quests"}
                  </button>
                )}
              </div>
              <p className="journey-record-note" role="status">
                {quests.length} {quests.length === 1 ? "quest" : "quests"} shown
                · {playedQuests.length} played
              </p>
              <div
                ref={totals}
                className="journey-record-scroll"
                role="region"
                tabIndex={0}
                aria-label="Quest result totals"
              >
                <table
                  className="records-table quest-results-table"
                  aria-label="Results by quest"
                >
                  <thead>
                    <tr>
                      <th scope="col">Quest</th>
                      <th scope="col">Played</th>
                      <th scope="col">Won</th>
                      <th scope="col">Win rate</th>
                      <th scope="col">Best score</th>
                    </tr>
                  </thead>
                  <tbody>
                    {quests.map((q) => {
                      const entry = sum.byScenario[q.id];
                      return (
                        <tr key={q.id}>
                          <td>
                            {entry && !filtering ? (
                              <button
                                className="record-link"
                                aria-label={`Find games for ${q.name}`}
                                onClick={() => {
                                  filter(q.name, "all", q.id);
                                  search.current?.focus();
                                }}
                              >
                                {q.name}
                              </button>
                            ) : (
                              q.name
                            )}
                          </td>
                          <td>{entry?.played ?? 0}</td>
                          <td>{entry?.won ?? 0}</td>
                          <td>
                            {entry ? winRate(entry.won, entry.played) : "—"}
                          </td>
                          <td>{entry?.bestScore ?? "—"}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
          {error && <p role="alert">{error}</p>}
          {!filtering && (
            <div className="modal-actions">
              <button className="secondary" onClick={clear}>
                Clear record
              </button>
            </div>
          )}
        </>
      )}
    </>
  );
}
