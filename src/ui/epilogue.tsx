import { lazy, Suspense, useState, type ReactNode } from "react";
import {
  BookOpen,
  CaretDown,
  DownloadSimple,
  FlagBanner,
  SunHorizon,
} from "@phosphor-icons/react";
import { scoreBreakdown } from "../game/engine";
import { scenario } from "../game/scenarios";
import { sagaChapterComplete } from "../game/saga-campaign";
import type { GameState } from "../game/types";
import type { GameRecord } from "./records";
import { Modal } from "./modal";
import { SceneryVideo } from "./scenery-video";
import {
  SignificantMoment,
  type ActiveSignificantMoment,
} from "./SignificantMoment";
import "./epilogue.css";

const EpilogueProgress = lazy(() => import("./epilogue-progress"));

export function Epilogue({
  game,
  campaignComplete,
  records,
  moving,
  moment,
  dismiss,
  openLog,
  openRecord,
  children,
}: {
  game: GameState;
  campaignComplete: boolean;
  records: GameRecord[];
  moving: boolean;
  moment: ActiveSignificantMoment | null;
  dismiss: (serial: number) => void;
  openLog: () => void;
  openRecord: () => void;
  children: ReactNode;
}) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(false);
  const won = game.status === "won";
  const chapter = !won && sagaChapterComplete(game);
  const title = won ? "Beyond the shadow" : "The fellowship has fallen";
  const result = won ? "Victory" : chapter ? "Chapter complete" : "Defeat";
  const art = won ? "daybreak" : "last-stand";
  const { name: quest, shortName } = scenario(game.scenarioId);
  const headline =
    won && game.campaign && !campaignComplete
      ? `${shortName} lies behind you.`
      : quest;
  const players = game.table?.seats.length ?? 1;
  const nightmare = !!(game.nightmareMode || game.campaign?.nightmare);
  const difficulty = nightmare
    ? "Nightmare"
    : game.easyMode
      ? "Easy"
      : "Standard";
  const mode = [
    game.campaign ? "Campaign" : "Standalone",
    difficulty,
    players === 1 ? "Solo" : `${players} players`,
  ].join(" · ");
  const points = scoreBreakdown(game);
  const metrics: [string, number][] = [
    ["Round", game.round],
    [players > 1 ? "Total threat" : "Threat", points.threat],
    ["Victory points", points.victory],
    won ? ["Final score", points.total] : ["Hero damage", points.damage],
  ];
  const save = async () => {
    setSaving(true);
    setError(false);
    try {
      const { saveScorecard } = await import("./scorecard");
      await saveScorecard({
        art,
        quest,
        result,
        mode,
        metrics,
        filename: game.scenarioId,
      });
    } catch {
      setError(true);
    } finally {
      setSaving(false);
    }
  };
  return (
    <Modal title={title} wide className="epilogue-dialog">
      <header className="epilogue-art" data-result={game.status}>
        <img src={`/art/${art}.webp`} alt="" />
        <SceneryVideo art={art} playing={moving} />
        <div className="epilogue-heading">
          <span>
            {won ? <SunHorizon /> : <FlagBanner />}
            {result}
          </span>
          <h2>{title}</h2>
        </div>
        {moment && (moment.kind === "victory" || moment.kind === "defeat") && (
          <SignificantMoment
            key={moment.serial}
            moment={moment}
            inline
            dismiss={dismiss}
          />
        )}
      </header>
      <section aria-label="Adventure summary" className="epilogue-recap">
        <h3>{headline}</h3>
        <small>
          {won && campaignComplete && "Your tale is complete. "}
          {mode}
        </small>
        {game.reason && <p>{game.reason}</p>}
        <dl className="epilogue-metrics">
          {metrics.map(([label, n]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{n}</dd>
            </div>
          ))}
        </dl>
        {won && (
          <details className="epilogue-score">
            <summary>
              Score breakdown <CaretDown />
            </summary>
            <dl>
              <div>
                <dt>Completed rounds ({game.round - 1} × 10)</dt>
                <dd>{points.rounds}</dd>
              </div>
              <div>
                <dt>Final threat</dt>
                <dd>+ {points.threat}</dd>
              </div>
              <div>
                <dt>Threat of fallen heroes</dt>
                <dd>+ {points.fallen}</dd>
              </div>
              <div>
                <dt>Damage on surviving heroes</dt>
                <dd>+ {points.damage}</dd>
              </div>
              <div>
                <dt>Victory points</dt>
                <dd>− {points.victory}</dd>
              </div>
              <div>
                <dt>Final score</dt>
                <dd>{points.total}</dd>
              </div>
            </dl>
            <small>Lower scores are better.</small>
          </details>
        )}
        <div className="epilogue-tools">
          <button onClick={openLog}>
            <BookOpen />
            Chronicle
          </button>
          <button
            onClick={save}
            disabled={saving}
            title="Download the illustrated result as a PNG"
          >
            <DownloadSimple />
            {saving ? "Saving…" : "Save scorecard"}
          </button>
        </div>
        {error && (
          <p role="alert">
            The scorecard could not be saved. Try again when the illustration
            has loaded.
          </p>
        )}
      </section>
      {children}
      <Suspense fallback={null}>
        <EpilogueProgress
          game={game}
          records={records}
          openRecord={openRecord}
        />
      </Suspense>
    </Modal>
  );
}
