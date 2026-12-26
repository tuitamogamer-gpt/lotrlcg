import { useMemo } from "react";
import { ArrowRight } from "@phosphor-icons/react";
import type { GameState } from "../game/types";
import { achievementSymbols } from "./achievement-symbols";
import { comparison, epilogueHistory } from "./epilogue-history";
import type { GameRecord } from "./records";

export default function EpilogueProgress({
  game,
  records,
  openRecord,
}: {
  game: GameState;
  records: GameRecord[];
  openRecord: () => void;
}) {
  const history = useMemo(
    () => epilogueHistory(game, records),
    [game, records],
  );
  const result =
    history && (history.won || history.previous) ? comparison(history) : null;
  const next = history?.next;
  return (
    <section className="epilogue-progress" aria-label="Journey progress">
      <div className="epilogue-benchmark">
        <div>
          <h3>{result?.title ?? "Journey progress"}</h3>
          {result && (
            <p>
              {result.detail && <strong>{result.detail} </strong>}
              Same quest, mode, difficulty and player count.
            </p>
          )}
        </div>
        <button type="button" onClick={openRecord}>
          Your record <ArrowRight size={17} aria-hidden="true" />
        </button>
      </div>
      {history && (
        <div className="epilogue-prizes">
          {history.earned.length > 0 && (
            <div>
              <h4>Earned this game</h4>
              <ul>
                {history.earned.map((a) => {
                  const Icon = achievementSymbols[a.id];
                  return (
                    <li key={a.id} title={a.goal}>
                      <span>
                        <Icon weight="duotone" size={21} aria-hidden="true" />
                      </span>
                      {a.title}
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
          {next ? (
            <div>
              <h4>Next achievement</h4>
              <div className="epilogue-next">
                <strong>{next.title}</strong>
                <span>
                  {next.id === "streak" && "Best "}
                  {next.value} / {next.target}
                </span>
              </div>
              <progress
                max={next.target}
                value={next.value}
                aria-label={next.title}
              />
              <p>{next.goal}</p>
            </div>
          ) : (
            <p>All achievements earned.</p>
          )}
        </div>
      )}
    </section>
  );
}
