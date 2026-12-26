import { WrathRuinQuestGoals } from "./wrath-ruin-state";
import { WitheredHeathQuestGoals } from "./withered-heath-state";
import { ShadowEastQuestGoals } from "./shadow-east-state";
import { RoamRhovanionQuestGoals } from "./roam-rhovanion-state";
import { FireNightQuestGoals } from "./fire-night-state";
import { GhostFramsburgQuestGoals } from "./ghost-framsburg-state";
import {
  MountGundabadQuestGoals,
  FateWilderlandQuestGoals,
} from "./ered-finale-state";
import { BlackSerpentQuestGoals } from "./black-serpent-state";
import { CirithGuratQuestGoals } from "./cirith-gurat-state";
import { CrossingsPorosQuestGoals } from "./crossings-poros-state";
import { WildsRhovanionQuestGoals } from "./wilds-rhovanion-state";
import { selectedSideQuest } from "../game/side-quest-support";
import { AngmarQuestGoals } from "./angmar-goals";
import { GreyHavensQuestGoals } from "./grey-havens-state";
import { DepthsQuestGoals } from "./depths-state";
import { DrownedQuestGoals } from "./drowned-state";
import { CobasQuestGoals } from "./cobas-state";
import { CityQuestGoals } from "./city-state";
import { RaceHaradQuestGoals } from "./race-harad-state";
import { BeneathSandsQuestGoals } from "./beneath-sands-state";
import { depthsState } from "../game/depths-support";
import { DIKE } from "../game/deadmens-dike-support";
import { currentQuestProgress, mainQuestCode } from "../game/quest-state";
import { TRIALS } from "../game/three-trials-support";
import { fangornCarrier } from "../game/fangorn";
import { fordsMandatoryTravel } from "../game/fords-isen";
import { voyageMandatoryTravel } from "../game/voyage-belegaer";
import { hideTestPublic, isFortitude, sauronEyes } from "../game/hide-test";
import { druadanPlayerQuestStat } from "../game/druadan-player-cards";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { AnimatedNumber, CardPresence, MovingCard } from "./motion";
import { HandCardButton } from "./hand-card";
import { RowNavigation } from "./row-navigation";
import "./hand-layout.css";
import type { CSSProperties, ReactNode } from "react";
import {
  ArrowRight,
  ArrowCounterClockwise,
  Books,
  Check,
  Eye,
  Feather,
  Funnel,
  ListBullets,
  Pause,
  Shield,
  SquaresFour,
  Stack,
  Sword,
  X,
} from "@phosphor-icons/react";
import { card, name } from "../game/cards";
import {
  canPlay,
  availableAbilities,
  canCommit,
  stats,
  stageInfo,
  needsTarget,
  playTargets,
  questWill,
  responseCards,
  stagingThreat,
  threatOf,
  hasClue,
} from "../game/engine";
import {
  activeSeat,
  allActiveLocations,
  allHeroes,
  allCharacters,
  allEngaged,
  livingSeats,
  ownerOf,
  seatName,
} from "../game/table";
import type { Action, GameState, Unit } from "../game/types";
import {
  GANDALF_DECK_PREVIEW,
  gandalfFaceupCard,
} from "../game/road-darkens-player-cards";
import { gandalfDeckPlayReason } from "../game/actions";
import { emynMuilMustCommit } from "../game/emyn-muil";
import { RHOS } from "../game/rhosgobel";
import { ROAD } from "../game/road-rivendell";
import { WATCHER_WATER } from "../game/watcher-water";
import {
  DEAD,
  deadMarshesEscapeStrength,
  escapeStat,
  escapeStatLabel,
} from "../game/dead-marshes";
import { KHAZAD } from "../game/khazad-dum";
import { NIGHTMARE_DD, NIGHTMARE_KD, nightmareLive } from "../game/nightmare";
import { nightmarePelargirGoal } from "../game/nightmare-pelargir";
import { nightmareIthilienGoal } from "../game/nightmare-ithilien";
import { nightmareCairAndrosGoal } from "../game/nightmare-cairandros";
import { returnMirkwoodGuard } from "../game/return-mirkwood";

const requiredQuestSelections = (s: GameState) =>
  s.phase === "quest" && emynMuilMustCommit(s)
    ? allCharacters(s).filter(
        (u) => canCommit(s, u) && !s.committedIds.includes(u.id),
      ).length
    : 0;

export function playReason(s: GameState, u: Unit): string | null {
  return (
    canPlay(s, u) ??
    (needsTarget(u) && !playTargets(s, u).length
      ? "No eligible target is available."
      : null)
  );
}

export function usePreference<T extends string>(
  key: string,
  initial: T,
  values: readonly T[],
) {
  const [value, setValue] = useState<T>(() => {
    try {
      const stored = localStorage.getItem(`there-and-back-again.${key}`) as T;
      return values.includes(stored) ? stored : initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(`there-and-back-again.${key}`, value);
    } catch {
      /* Preferences remain usable in memory. */
    }
  }, [key, value]);
  return [value, setValue] as const;
}
const offTurn = (s: GameState) =>
  s.table &&
  s.table.active !== s.table.turn &&
  [
    "setup",
    "resource",
    "planning",
    "quest",
    "encounter",
    "defense",
    "attack",
  ].includes(s.phase);
export const nextAction = (s: GameState): Action | null =>
  s.flow?.pending ||
  (s.phase === "travel" &&
    (fordsMandatoryTravel(s) || voyageMandatoryTravel(s)))
    ? null
    : s.sailing?.test
      ? s.choice || s.status !== "playing" || s.sailing.test.phase !== "actions"
        ? null
        : { type: "RESOLVE_SAILING" }
      : s.escapeTest
        ? s.choice ||
          s.status !== "playing" ||
          s.escapeTest.phase === "committing"
          ? null
          : { type: "RESOLVE_ESCAPE" }
        : s.hideTest
          ? s.choice || s.status !== "playing" || s.hideTest.phase !== "actions"
            ? null
            : { type: "RESOLVE_HIDE" }
          : offTurn(s)
            ? { type: "SELECT_SEAT", seat: s.table!.turn }
            : s.choice || s.status !== "playing"
              ? null
              : s.phase === "setup"
                ? { type: "KEEP" }
                : s.phase === "quest"
                  ? requiredQuestSelections(s)
                    ? null
                    : { type: "COMMIT" }
                  : s.phase === "defense"
                    ? null
                    : s.phase === "attack"
                      ? { type: "END_ATTACKS" }
                      : { type: "NEXT" };
export const nextLabel = (s: GameState) =>
  s.phase === "travel" && voyageMandatoryTravel(s)
    ? "Travel to Waterspout"
    : s.phase === "travel" && fordsMandatoryTravel(s)
      ? "Travel to The King’s Road"
      : s.sailing?.test
        ? s.sailing.test.phase === "actions"
          ? "Resolve Sailing test"
          : "Choose Sailing characters and heading"
        : s.escapeTest
          ? s.escapeTest.phase === "preparing"
            ? "Begin escape test"
            : s.escapeTest.phase === "actions"
              ? "Resolve escape test"
              : "Choose escape characters"
          : s.hideTest
            ? s.hideTest.phase === "actions"
              ? `Resolve ${isFortitude(s.hideTest) ? "Fortitude" : "Hide"} test`
              : isFortitude(s.hideTest)
                ? "Choose Fortitude test heroes"
                : "Choose Hide test characters"
            : offTurn(s)
              ? `Continue as Player ${s.table!.turn + 1}`
              : s.phase === "attack" && s.earlyAttackPlayers?.length
                ? "Continue to enemy attacks"
                : requiredQuestSelections(s) > 0
                  ? `Select ${requiredQuestSelections(s)} more characters`
                  : s.table &&
                      [
                        "resource",
                        "planning",
                        "quest",
                        "encounter",
                        "attack",
                      ].includes(s.phase)
                    ? {
                        resource: "Finish resource actions",
                        planning: "Finish planning",
                        quest: "Commit this fellowship",
                        encounter: "Finish engagement choices",
                        attack: "Finish attacks",
                      }[
                        s.phase as
                          | "resource"
                          | "planning"
                          | "quest"
                          | "encounter"
                          | "attack"
                      ]
                    : {
                        setup: "Keep hand",
                        resource: "Begin planning",
                        planning:
                          s.templeDoom && s.stage === 1
                            ? "Finish planning"
                            : "Begin quest",
                        quest: "Commit & reveal",
                        staging: "Resolve quest",
                        travel: allActiveLocations(s).length
                          ? "Continue to encounter"
                          : "Continue without travel",
                        encounter: "Engagement checks",
                        defense: "Choose an enemy",
                        attack: "Finish combat",
                        refresh: "Begin next round",
                      }[s.phase];
export function TurnActions({
  s,
  dispatch,
  review,
  decision,
}: {
  s: GameState;
  dispatch: (a: Action) => unknown;
  review?: () => void;
  /** The pending choice is minimized: this returns to it. */
  decision?: () => void;
}) {
  const action = nextAction(s);
  if (s.flow?.pending)
    return (
      <div className="turn-actions resolution-paused">
        <span>
          <Pause size={13} weight="fill" /> WAITING FOR YOU
        </span>
        <strong>{s.flow.pending.title}</strong>
        <p>The table is paused. Read the event before continuing.</p>
        <button className="primary" onClick={review}>
          Review current event <ArrowRight size={17} />
        </button>
      </div>
    );
  // A minimized choice: the table can be inspected, and the game waits for it.
  if (s.choice && decision)
    return (
      <div className="turn-actions resolution-paused decision-paused">
        <span>
          <Pause size={13} weight="fill" /> A CHOICE IS WAITING
        </span>
        <strong>{s.choice.title}</strong>
        <p>The decision is minimized while you look over the table.</p>
        <button className="primary" onClick={decision} data-restore-decision>
          Return to the decision <ArrowRight size={17} />
        </button>
      </div>
    );
  if (s.sailing?.test)
    return (
      <div className="turn-actions escape-turn-actions">
        <p>
          {s.sailing.test.phase === "actions"
            ? "Look at the Sailing cards, then choose how far to turn on-course."
            : "Finish the current Sailing choice to continue."}
        </p>
        <button
          className="primary"
          disabled={!action}
          onClick={() => action && dispatch(action)}
        >
          {nextLabel(s)} <ArrowRight size={18} />
        </button>
      </div>
    );
  if (s.hideTest)
    return (
      <div className="turn-actions escape-turn-actions">
        <p>
          {s.hideTest.phase === "actions"
            ? `An action window is open. Play events or use abilities, then resolve the ${isFortitude(s.hideTest) ? "Fortitude" : "Hide"} test.`
            : isFortitude(s.hideTest)
              ? "Finish choosing ready heroes in the Fortitude test dialog."
              : "Finish choosing ready characters in the Hide test dialog."}
        </p>
        <button
          className="primary"
          disabled={!action}
          onClick={() => action && dispatch(action)}
        >
          {nextLabel(s)} <ArrowRight size={18} />
        </button>
      </div>
    );
  if (s.escapeTest)
    return (
      <div className="turn-actions escape-turn-actions">
        <p>
          {s.escapeTest.phase === "preparing"
            ? "You may use actions before choosing characters for this escape test."
            : s.escapeTest.phase === "actions"
              ? "You may play events and use abilities before dealing escape cards."
              : "Finish choosing ready characters in the escape dialog."}
        </p>
        <button
          className="primary"
          disabled={!action}
          onClick={() => action && dispatch(action)}
        >
          {nextLabel(s)} <ArrowRight size={18} />
        </button>
      </div>
    );
  if (s.table?.seats[activeSeat(s)].eliminated || offTurn(s))
    return (
      <div className="turn-actions">
        <p>
          {s.table?.seats[activeSeat(s)].eliminated
            ? "This fellowship has been eliminated."
            : "You are viewing another player’s fellowship."}
        </p>
        <button
          className="primary"
          disabled={!!s.choice}
          onClick={() => dispatch({ type: "SELECT_SEAT", seat: s.table!.turn })}
        >
          Continue as Player {s.table!.turn + 1} <ArrowRight size={18} />
        </button>
      </div>
    );
  const mandatoryTravel =
    s.phase === "travel" &&
    !allActiveLocations(s).length &&
    s.staging.some((u) => u.code === "01088");
  return (
    <div className="turn-actions">
      {s.phase === "quest" && emynMuilMustCommit(s) && (
        <p className="mandatory-quest-note" role="status">
          The Falls of Rauros: select every eligible ready character.
          {requiredQuestSelections(s) > 0
            ? ` ${requiredQuestSelections(s)} still to select.`
            : " All required characters are selected."}
        </p>
      )}
      {s.phase === "setup" && (
        <button
          className="secondary mulligan-button"
          disabled={s.mulled || !!s.choice}
          onClick={() => dispatch({ type: "MULLIGAN" })}
        >
          <ArrowCounterClockwise size={16} />
          Mulligan {s.mulled ? "used" : "once"}
        </button>
      )}
      {s.phase === "defense" || mandatoryTravel ? (
        <button
          className="primary"
          onClick={() =>
            document
              .querySelector(
                s.phase === "defense" ? ".engaged-zone" : ".encounter-zone",
              )
              ?.scrollIntoView({
                behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
                  ? "instant"
                  : "smooth",
                block: "center",
              })
          }
        >
          {s.phase === "defense" ? (
            <>
              <Shield size={17} />
              Choose an enemy
            </>
          ) : (
            <>
              Travel to The East Bight
              <ArrowRight size={17} />
            </>
          )}
        </button>
      ) : (
        <button
          className="primary"
          disabled={!action}
          onClick={() => action && dispatch(action)}
        >
          {nextLabel(s)}
          <ArrowRight size={18} />
        </button>
      )}
    </div>
  );
}
export function HideTestSummary({ s }: { s: GameState }) {
  const test = hideTestPublic(s);
  if (!test) return null;
  const committed = allCharacters(s).filter((u) =>
    test.committedIds.includes(u.id),
  );
  const fortitude = test.kind === "fortitude";
  return (
    <section
      className="escape-test-summary"
      aria-label={fortitude ? "Fortitude test" : "Hide test"}
      aria-live="polite"
      data-hide-test={test.phase}
      data-test-kind={test.kind}
      data-hide-threat={test.threat}
      data-hide-willpower={test.willpower}
    >
      <div>
        <strong>
          {card(test.source).name} · {test.name}
        </strong>
        <span>
          {test.willpower} committed willpower ·{" "}
          {test.phase === "actions"
            ? fortitude
              ? `${test.threat} Sauron's Eye icon${test.threat === 1 ? "" : "s"}`
              : `${test.threat} threat discarded`
            : `${test.count} encounter ${test.count === 1 ? "card" : "cards"} to discard`}
        </span>
      </div>
      <div className="escape-participants">
        <span>
          <strong>
            {s.table ? `Player ${test.player + 1}` : "Your fellowship"}
          </strong>
          {committed.length
            ? committed.map((u) => card(u.code).name).join(", ")
            : fortitude
              ? "No heroes committed"
              : "No characters committed"}
        </span>
        {test.phase === "actions" && (
          <span>
            <strong>Discarded</strong>
            {test.discarded.length
              ? test.discarded
                  .map((c, i) =>
                    fortitude
                      ? `${card(c).name} (${i === test.ignored ? "icons ignored" : `${sauronEyes(c)} icon${sauronEyes(c) === 1 ? "" : "s"}`})`
                      : `${card(c).name} (${card(c).threat ?? 0})`,
                  )
                  .join(", ")
              : "No cards"}
          </span>
        )}
      </div>
      <p>
        {fortitude
          ? test.phase === "actions"
            ? test.willpower > test.threat
              ? "The test succeeds while the committed willpower stays greater than the Sauron's Eye icons. Use actions, then resolve."
              : "The test fails unless the committed willpower is greater than the Sauron's Eye icons. Use actions to raise willpower, then resolve."
            : "Exhaust ready heroes to commit their willpower, then discard the encounter cards: X is the tens digit of your threat dial."
          : test.phase === "actions"
            ? test.willpower >= test.threat
              ? "The test succeeds if willpower stays equal to or above the threat. Use actions, then resolve."
              : "The test fails if the threat stays above the committed willpower. Use actions to raise willpower, then resolve."
            : "Exhaust ready characters to commit their willpower, then discard the encounter cards."}
      </p>
    </section>
  );
}
export function EscapeTestSummary({ s }: { s: GameState }) {
  const test = s.escapeTest;
  if (!test) return null;
  const committed = allCharacters(s).filter((u) =>
    test.committedIds.includes(u.id),
  );
  return (
    <section
      className="escape-test-summary"
      aria-label="Escape test"
      aria-live="polite"
    >
      <div>
        <strong>{card(test.source).name} · Escape test</strong>
        <span>
          {deadMarshesEscapeStrength(s)} committed {escapeStatLabel(test)} ·{" "}
          {test.count} escape {test.count === 1 ? "card" : "cards"}
        </span>
      </div>
      <div className="escape-participants">
        {test.participants.map((player) => {
          const characters = committed.filter((u) => ownerOf(s, u) === player);
          const strength = characters.reduce(
            (sum, u) => sum + stats(s, u)[escapeStat(test)],
            0,
          );
          return (
            <span key={player}>
              <strong>
                {s.table ? `Player ${player + 1}` : "Your fellowship"}
              </strong>
              {characters.length} committed · {strength} {escapeStatLabel(test)}
            </span>
          );
        })}
      </div>
      <p>
        {test.phase === "preparing"
          ? "Choose ready heroes or allies to resist the escape. They exhaust when committed."
          : test.phase === "actions"
            ? "Use actions or events, then resolve to deal escape cards."
            : "Select escape characters in the current choice, then confirm when finished."}
      </p>
    </section>
  );
}
export function QuestForecast({
  s,
  compact = false,
}: {
  s: GameState;
  compact?: boolean;
}) {
  const will = questWill(s),
    threat = stagingThreat(s),
    net = will - threat;
  const stat = druadanPlayerQuestStat(s);
  const statLabel =
    stat === "attack" ? "Attack" : stat === "defense" ? "Defense" : "Willpower";
  const StatIcon =
    stat === "attack" ? Sword : stat === "defense" ? Shield : Feather;
  const outcome =
    net > 0 ? "forecast-positive" : net < 0 ? "forecast-negative" : "";
  if (compact) {
    return (
      <div
        className="quest-comparison"
        role="group"
        aria-label="Projected quest result"
      >
        <span>
          <StatIcon size={16} aria-hidden="true" /> {will} {statLabel}
        </span>
        <span>vs</span>
        <span>
          <Eye size={16} aria-hidden="true" /> {threat} threat
        </span>
        <b className={outcome}>
          {net > 0 ? `+${net} progress` : net < 0 ? `+${-net} threat` : "Even"}
        </b>
      </div>
    );
  }
  const committed = allCharacters(s).filter(
    (u) =>
      u.committed ||
      (s.table
        ? s.table.seats.some((p) => p.committedIds.includes(u.id))
        : s.committedIds.includes(u.id)),
  ).length;
  const strength = Math.max(0, will);
  const opposition = Math.max(0, threat);
  const share =
    strength + opposition ? strength / (strength + opposition) : 0.5;
  return (
    <div className="forecast" aria-label="Quest forecast">
      <div className="forecast-numbers">
        <span>
          <StatIcon size={17} />
          <strong>
            <AnimatedNumber value={will} />
          </strong>
          <small>{statLabel}</small>
        </span>
        <span className="forecast-vs">vs</span>
        <span>
          <Eye size={17} />
          <strong>
            <AnimatedNumber value={threat} />
          </strong>
          <small>Staging threat</small>
        </span>
      </div>
      <div className="quest-balance" aria-hidden="true">
        <i style={{ width: `${share * 100}%` }} />
      </div>
      <p className={outcome} role="status">
        {net > 0
          ? `+${net} potential progress`
          : net < 0
            ? `+${-net} potential threat`
            : `${statLabel} matches threat`}
      </p>
      <small>
        {s.phase === "quest"
          ? `${committed} selected · Encounters can change this.`
          : "After available actions, resolve the quest."}
      </small>
    </div>
  );
}
function HandCaption({ code }: { code: string }) {
  const c = card(code);
  return (
    <>
      {c.cost != null && (
        <span className="printed-cost" aria-hidden="true">
          {c.cost}
        </span>
      )}
      <span className="hand-caption" aria-hidden="true">
        <strong>{c.name}</strong>
        <small>
          {c.cost != null && <span>Cost {c.cost}</span>}
          <span>{c.type_code.replace(/[-_]/g, " ")}</span>
        </small>
      </span>
    </>
  );
}

export function Hand({
  s,
  inspect,
  play,
  playDeck,
  dispatch,
  art,
  onPiles,
  readOnly = false,
}: {
  readOnly?: boolean;
  s: GameState;
  inspect: (u: Unit) => void;
  play: (u: Unit, targetId?: string) => void;
  /** Gandalf (The Road Darkens): play the faceup top card of the deck. */
  playDeck?: () => void;
  dispatch: (a: Action) => unknown;
  art: (u: Unit) => ReactNode;
  onPiles: () => void;
}) {
  const [sort, setSort] = usePreference("hand-sort", "draw", [
    "draw",
    "cost",
    "name",
    "type",
  ] as const);
  const [onlyPlayable, setOnlyPlayable] = useState(false);
  const [layout, setLayout] = usePreference("hand-layout", "list", [
    "list",
    "grid",
  ] as const);
  const deckTop = readOnly ? null : gandalfFaceupCard(s);
  const deckReason = deckTop ? gandalfDeckPlayReason(s) : null;
  const entries = s.hand.map((u) => {
    if (readOnly)
      return {
        u,
        reason: "Inspect while you wait",
        abilities: [],
        playable: false,
      };
    const reason = playReason(s, u);
    const abilities = availableAbilities(s, u);
    const playable = !reason || abilities.some((a) => !a.disabled);
    return { u, reason, abilities, playable };
  });
  const playable =
    entries.filter((entry) => entry.playable).length +
    (deckTop && !deckReason ? 1 : 0);
  const cards = entries
    .filter((entry) => !onlyPlayable || entry.playable)
    .sort(({ u: a }, { u: b }) =>
      sort === "cost"
        ? (Number(card(a.code).cost) || 0) - (Number(card(b.code).cost) || 0)
        : sort === "name"
          ? name(a).localeCompare(name(b))
          : sort === "type"
            ? card(a.code).type_code.localeCompare(card(b.code).type_code)
            : 0,
    );
  const visibleTop = !!deckTop && (!onlyPlayable || !deckReason);
  const shown = cards.length + Number(visibleTop);
  return (
    <div
      className="hand-zone"
      id="your-hand"
      data-hand-layout={layout}
      data-readonly={readOnly || undefined}
      tabIndex={-1}
      aria-label="Your hand"
    >
      <div className="zone-label">
        <span>
          <Books size={17} />
          {s.table && s.table.seats.length > 1
            ? `${seatName(s, activeSeat(s)).toUpperCase()}’S HAND`
            : "Your hand"}{" "}
          <b>{s.hand.length}</b>
        </span>
        <button className="pile-link" onClick={onPiles}>
          <Stack size={15} />
          {s.deck.length} in deck · {s.discard.length} discarded
        </button>
        <div className="hand-layout" role="group" aria-label="Hand layout">
          <button
            aria-label="Hand list"
            title="Hand list"
            aria-pressed={layout === "list"}
            onClick={() => setLayout("list")}
          >
            <ListBullets size={21} />
          </button>
          <button
            aria-label="Hand grid"
            title="Hand grid"
            aria-pressed={layout === "grid"}
            onClick={() => setLayout("grid")}
          >
            <SquaresFour size={21} />
          </button>
        </div>
        <RowNavigation label="Hand" />
      </div>
      <div className="hand-toolbar">
        {readOnly ? (
          <span className="waiting-hand-label">Inspect your cards</span>
        ) : (
          <button
            className="filter-toggle"
            aria-label={`${playable} playable now`}
            aria-pressed={onlyPlayable}
            onClick={() => setOnlyPlayable(!onlyPlayable)}
          >
            <Funnel size={14} />
            <span>
              {playable} playable<span className="hand-now"> now</span>
            </span>
            {onlyPlayable && <X size={12} />}
          </button>
        )}
        <label>
          <span>Sort</span>
          <select
            aria-label="Sort hand"
            value={sort}
            onChange={(e) => setSort(e.target.value as typeof sort)}
          >
            <option value="draw">Draw order</option>
            <option value="cost">Resource cost</option>
            <option value="name">Name</option>
            <option value="type">Card type</option>
          </select>
        </label>
      </div>
      <motion.div
        layoutScroll
        className="hand-cards"
        style={{ "--fan-slots": Math.max(1, shown - 1) } as CSSProperties}
      >
        {deckTop &&
          visibleTop &&
          (() => {
            const top = deckTopPreview(s, deckTop);
            const label = deckReason ?? "Playable now with Gandalf";
            return (
              <div
                className={`hand-card deck-top ${deckReason ? "" : "playable"}`}
                role="group"
                aria-label="Top of your deck, faceup"
              >
                <HandCardButton
                  order={0}
                  count={shown}
                  inspect={() => inspect(top)}
                  prepare={deckReason ? undefined : playDeck}
                  label={`Inspect the top card of your deck: ${card(deckTop).name}`}
                  description={label}
                >
                  {art(top)}
                  <HandCaption code={deckTop} />
                </HandCardButton>
                <span className="deck-top-label">Deck top</span>
                {playDeck && !deckReason && (
                  <button
                    className="hand-play deck-play"
                    title="Play the top card of your deck with Gandalf"
                    onClick={playDeck}
                  >
                    Play with Gandalf
                    <ArrowRight size={13} />
                  </button>
                )}
              </div>
            );
          })()}
        <CardPresence>
          {cards.map(({ u, reason, abilities, playable }, i) => {
            return (
              <MovingCard
                key={u.id}
                id={u.id}
                order={i}
                className={`hand-card ${playable ? "playable" : ""}`}
              >
                <HandCardButton
                  order={i + Number(visibleTop)}
                  count={shown}
                  inspect={() => inspect(u)}
                  prepare={reason ? undefined : (id) => play(u, id)}
                  recipients={
                    !readOnly && needsTarget(u)
                      ? () =>
                          playTargets(s, u).map((host) => ({
                            id: host.id,
                            name: name(host),
                          }))
                      : undefined
                  }
                  label={`Inspect ${name(u)}`}
                  description={reason ?? "Playable now"}
                >
                  {art(u)}
                  <HandCaption code={u.code} />
                </HandCardButton>
                {!reason && (
                  <button
                    className="hand-play"
                    title="Play this card"
                    onClick={() => play(u)}
                  >
                    {responseCards.includes(u.code) ? (
                      <>
                        <Shield size={13} />
                        Response
                      </>
                    ) : (
                      "Play card"
                    )}
                  </button>
                )}
                {abilities.map((a) => (
                  <button
                    key={a.id ?? a.label}
                    className="hand-play hand-ability"
                    disabled={a.disabled || !!s.choice || !!s.flow?.pending}
                    onClick={() =>
                      dispatch({
                        type: "ABILITY",
                        id: u.id,
                        attachmentId: a.id,
                      })
                    }
                  >
                    {a.label}
                  </button>
                ))}
              </MovingCard>
            );
          })}
        </CardPresence>
        {!shown && (
          <div className="empty-zone hand-empty">
            <Books size={26} />
            <span>
              {onlyPlayable && s.hand.length
                ? "No cards are playable in this action window."
                : "Your hand is empty. Draw a card next round."}
            </span>
            {onlyPlayable && s.hand.length > 0 && (
              <button
                className="text-link"
                onClick={() => setOnlyPlayable(false)}
              >
                Show all cards
              </button>
            )}
          </div>
        )}
      </motion.div>
    </div>
  );
}
/** A display unit for the faceup top card of the deck. */
export const deckTopPreview = (s: GameState, code: string): Unit => ({
  id: `${GANDALF_DECK_PREVIEW}${activeSeat(s)}`,
  code,
  owner: activeSeat(s),
  exhausted: false,
  damage: 0,
  progress: 0,
  resources: 0,
  committed: false,
  attachments: [],
  boost: 0,
  attacked: false,
  shadows: [],
});
export function CardHoverPreview({ enabled }: { enabled: boolean }) {
  const [preview, setPreview] = useState<{
    src: string;
    width: number;
    left: number;
    top: number;
  } | null>(null);
  useEffect(() => {
    if (!enabled) {
      setPreview(null);
      return;
    }
    let timer: ReturnType<typeof setTimeout> | undefined;
    const clear = () => {
      clearTimeout(timer);
      setPreview(null);
    };
    const queue = (image: HTMLImageElement | null) => {
      clear();
      if (!image || innerWidth < 1050 || image.closest(".hero-fan, dialog"))
        return;
      timer = setTimeout(() => {
        if (
          !image.isConnected ||
          document.querySelector("dialog[open], .lifted-hand-card")
        )
          return;
        // Read the settled bounds after a hand card finishes lifting.
        const rect = image.getBoundingClientRect();
        const gap = 16;
        const ratio = image.naturalWidth / image.naturalHeight || 424 / 600;
        const width = Math.min(
          Math.max(306, Math.min(440, innerHeight * 0.38)),
          (innerHeight - gap * 2) * ratio,
          Math.max(rect.left, innerWidth - rect.right) - gap * 2,
        );
        if (width <= 0) return;
        const height = width / ratio;
        const center = rect.top + rect.height / 2;
        setPreview({
          src: image.currentSrc || image.src,
          width,
          left:
            rect.right + width + gap * 2 <= innerWidth
              ? rect.right + gap
              : rect.left - width - gap,
          top: Math.max(
            gap,
            Math.min(innerHeight - height - gap, center - height / 2),
          ),
        });
      }, 320);
    };
    const over = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.buttons) return;
      queue(
        (e.target as Element).closest<HTMLImageElement>("img[data-card-code]"),
      );
    };
    const focus = (e: FocusEvent) => {
      const target = e.target;
      if (target instanceof Element && target.matches(":focus-visible"))
        queue(target.querySelector<HTMLImageElement>("img[data-card-code]"));
    };
    document.addEventListener("pointerover", over);
    document.addEventListener("pointerout", clear);
    document.addEventListener("pointerdown", clear);
    document.addEventListener("focusin", focus);
    document.addEventListener("focusout", clear);
    document.addEventListener("keydown", clear);
    document.addEventListener("scroll", clear, true);
    window.addEventListener("resize", clear);
    document.addEventListener("click", clear);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("pointerover", over);
      document.removeEventListener("pointerout", clear);
      document.removeEventListener("pointerdown", clear);
      document.removeEventListener("focusin", focus);
      document.removeEventListener("focusout", clear);
      document.removeEventListener("keydown", clear);
      document.removeEventListener("scroll", clear, true);
      window.removeEventListener("resize", clear);
      document.removeEventListener("click", clear);
    };
  }, [enabled]);
  return preview ? (
    <div
      className="hover-preview"
      aria-hidden="true"
      style={{ left: preview.left, top: preview.top, width: preview.width }}
    >
      <img src={preview.src} alt="" />
    </div>
  ) : null;
}
export function QuestGoals({ s }: { s: GameState }) {
  const sideQuest = selectedSideQuest(s);
  if (sideQuest)
    return (
      <div className="quest-goals">
        <span>
          {sideQuest.defeated
            ? "Side quest defeated · Return to the main quest after this quest phase"
            : `Place ${Math.max(0, stageInfo(s).quest - currentQuestProgress(s))} more progress on ${stageInfo(s).name}`}
        </span>
        <span>Main quest rules remain in effect</span>
      </div>
    );
  if (depthsState(s)) return <DepthsQuestGoals s={s} />;
  if (s.drowned) return <DrownedQuestGoals s={s} />;
  if (s.cobas) return <CobasQuestGoals s={s} />;
  if (s.city) return <CityQuestGoals s={s} />;
  if (s.raceHarad) return <RaceHaradQuestGoals s={s} />;
  if (s.beneathSands) return <BeneathSandsQuestGoals s={s} />;
  if (s.witheredHeath) return <WitheredHeathQuestGoals s={s} />;
  if (s.roamRhovanion) return <RoamRhovanionQuestGoals s={s} />;
  if (s.fireNight) return <FireNightQuestGoals s={s} />;
  if (s.ghostFramsburg) return <GhostFramsburgQuestGoals s={s} />;
  if (s.mountGundabad) return <MountGundabadQuestGoals s={s} />;
  if (s.fateWilderland) return <FateWilderlandQuestGoals s={s} />;
  if (s.wrathRuin) return <WrathRuinQuestGoals s={s} />;
  if (s.riverRunning || s.dangerDorwinion || s.templeDoom)
    return <ShadowEastQuestGoals s={s} />;
  if (s.blackSerpent) return <BlackSerpentQuestGoals s={s} />;
  if (s.cirithGurat) return <CirithGuratQuestGoals s={s} />;
  if (s.crossingsPoros) return <CrossingsPorosQuestGoals s={s} />;
  if (s.wildsRhovanion) return <WildsRhovanionQuestGoals s={s} />;
  if (s.voyageBelegaer || s.fateNumenor || s.raidGreyHavens || s.stormcaller)
    return <GreyHavensQuestGoals s={s} />;
  if (
    s.wastesEriador ||
    s.mountGram ||
    s.ettenmoors ||
    s.rhudaur ||
    s.carnDum ||
    s.dreadRealm
  )
    return <AngmarQuestGoals s={s} />;
  if (s.deadmensDike) {
    const thaurdir = [...s.staging, ...allEngaged(s)].find(
      (u) => u.code === DIKE.thaurdir,
    );
    const thaurdirWounded = thaurdir
      ? thaurdir.damage >= stats(s, thaurdir).health
      : s.deadmensDike.setAside.length === 0;
    const goal = s.stage === 1 ? 11 : 13;
    return (
      <div className="quest-goals">
        <span className={s.progress >= goal ? "done" : ""}>
          {s.progress >= goal ? <Check size={12} /> : <Shield size={12} />}
          Place {goal} quest progress
        </span>
        {s.stage === 2 && (
          <span className={thaurdirWounded ? "done" : ""}>
            {thaurdirWounded ? <Check size={12} /> : <Shield size={12} />}
            Reduce Thaurdir to 0 hit points
          </span>
        )}
        <span>Protect Iârion · Keep at least 1 card in your deck</span>
      </div>
    );
  }
  if (s.weatherHills)
    return (
      <div className="quest-goals">
        <span>
          <Shield size={12} />
          {s.stage === 1
            ? `Hunt enemies · Reach ${3 + (s.table?.seats.length ?? 1)} Mission resources`
            : "Place 20 quest progress and explore Amon Forn"}
        </span>
        <span>
          {s.stage === 1
            ? "Explore active locations to find Orcs"
            : "Keep at least 1 Mission resource"}
        </span>
      </div>
    );
  if (s.antlered)
    return (
      <div className="quest-goals">
        <span>
          <Shield size={12} />
          {s.stage === 3
            ? "Defeat Raven Chief and survive to round end"
            : `Place ${s.stage === 1 ? 10 : 15} quest progress`}
        </span>
        <span>Keep Chief Turch in play</span>
      </div>
    );
  if (s.celebrimbor)
    return (
      <div className="quest-goals">
        <span>
          <Shield size={12} />
          {s.stage === 1
            ? "Explore the Secret Chamber and claim the Mould"
            : "Place 12 progress, defeat Bellach and reclaim the Mould"}
        </span>
        <span>
          {s.stage === 1
            ? "Protect the Secret Chamber"
            : "Protect the Mould’s bearer"}
        </span>
      </div>
    );
  if (s.ninEilph)
    return (
      <div className="quest-goals">
        <span>
          <Shield size={12} />
          {s.stage === 4
            ? "Defeat the Ancient Marsh-dweller"
            : "Escape before the marsh shifts again"}
        </span>
        <span>Keep Nalir in play</span>
      </div>
    );
  if (s.tharbad)
    return (
      <div className="quest-goals">
        <span>
          <Shield size={12} />
          {s.stage === 1
            ? "Reduce all players to zero threat"
            : "Explore the Crossing at Tharbad"}
        </span>
        <span>Keep Nalir in play · threat limit {s.tharbad.elimination}</span>
      </div>
    );
  if (s.threeTrials)
    return (
      <div className="quest-goals">
        <span>
          <Shield size={12} />
          {s.stage === 3
            ? "Explore Hallowed Circle and reach 1 quest progress"
            : s.stage === 1
              ? "Choose your first trial"
              : s.threeTrials.activeQuest === TRIALS.strength
                ? "Defeat the Guardian and claim its Key"
                : s.threeTrials.activeQuest === TRIALS.perseverance
                  ? "Explore the Barrow and claim its Key"
                  : "Find the hidden Key in the encounter deck"}
        </span>
      </div>
    );
  if (s.dunlandTrap)
    return (
      <div className="quest-goals">
        <span>
          <Shield size={12} />
          {s.stage === 1
            ? "Reach 18 quest progress to spring the trap"
            : s.stage === 2
              ? "Advance at the end of combat"
              : "Keep every hero alive through the final assault"}
        </span>
      </div>
    );
  if (s.fangorn) {
    const captured = !!fangornCarrier(s),
      target = s.stage === 1 ? 9 : s.stage === 2 ? 12 : 6;
    return (
      <div className="quest-goals">
        <span className={captured ? "done" : ""}>
          {captured ? <Check size={12} /> : <Shield size={12} />} Capture Mugash
          on a hero
        </span>
        <span className={s.progress >= target ? "done" : ""}>
          <Shield size={12} />
          {s.stage === 3
            ? "Place quest progress while holding Mugash, reaching at least 6"
            : `Reach ${target} quest progress before time runs out`}
        </span>
      </div>
    );
  }
  if (s.catchOrc) {
    const captured = allHeroes(s).some((h) =>
      h.attachments.some((a) => card(a.code).name === "Mugash"),
    );
    const found =
      captured ||
      [...s.staging, ...allEngaged(s)].some(
        (u) => card(u.code).name === "Mugash",
      );
    const goals =
      s.stage < 3
        ? [
            { label: "Find Mugash in an out-of-play deck", done: found },
            {
              label: "Quest beyond the active location, then choose to advance",
              done: false,
            },
          ]
        : [
            { label: "Capture Mugash on a hero", done: captured },
            {
              label: "Place 15 quest progress while guarding him",
              done: s.progress >= 15,
            },
          ];
    return (
      <div className="quest-goals">
        {goals.map((g) => (
          <span key={g.label} className={g.done ? "done" : ""}>
            {g.done ? <Check size={12} /> : <Shield size={12} />} {g.label}
          </span>
        ))}
      </div>
    );
  }
  const objectives = allHeroes(s)
    .flatMap((h) => h.attachments)
    .filter((a) => ["01108", "01109", "01110"].includes(a.code)).length;
  const fear = [...s.staging, ...allEngaged(s)].find(
    (u) => u.code === KHAZAD.nameless,
  );
  const eagle = allCharacters(s).find((u) => u.code === RHOS.wilyador);
  const athelas = allHeroes(s)
    .flatMap((h) => h.attachments)
    .filter((a) => a.code === RHOS.athelas).length;
  const gollum = s.staging.find((u) => u.code === DEAD.gollum);
  const goals =
    s.scenarioId === "anduin"
      ? s.stage === 1
        ? [
            {
              label: "Defeat every Hill Troll",
              done: ![...s.staging, ...allEngaged(s)].some(
                (u) => u.code === "01082",
              ),
            },
          ]
        : s.stage === 2
          ? [
              {
                label: `${livingSeats(s).length + 1} encounter reveals each quest phase`,
                done: false,
              },
            ]
          : [
              {
                label: "Defeat every remaining enemy",
                done: ![...s.staging, ...allEngaged(s)].some(
                  (u) => card(u.code).type_code === "enemy",
                ),
              },
            ]
      : s.scenarioId === "dol-guldur"
        ? [
            {
              label: `Objectives claimed · ${objectives}/3`,
              done: objectives === 3,
            },
            { label: "Rescue the prisoner", done: !s.prisoner },
            { label: "Defeat the Nazgûl", done: s.nazgulDefeated },
          ]
        : s.scenarioId === "hunt-for-gollum"
          ? [
              {
                label: `Heroes holding a Clue · ${allHeroes(s).filter(hasClue).length}`,
                done: allHeroes(s).some(hasClue),
              },
              ...(s.stage === 3
                ? [{ label: "Place 8 progress on the trail", done: false }]
                : []),
            ]
          : s.scenarioId === "conflict-at-the-carrock"
            ? s.stage === 1
              ? [
                  {
                    label: "Place 7 quest progress to activate The Carrock",
                    done: s.progress >= 7,
                  },
                ]
              : s.stage === 3
                ? [
                    {
                      label: "Defeat Rob & Bob to rescue Grimbeorn the Old",
                      done: !!s.nightmare?.robDefeated,
                    },
                  ]
                : [
                    { label: "Place 1 quest progress", done: s.progress >= 1 },
                    {
                      label: `Trolls remaining · ${[...s.staging, ...allEngaged(s)].filter((u) => card(u.code).type_code === "enemy" && card(u.code).traits?.includes("Troll")).length}`,
                      done: ![...s.staging, ...allEngaged(s)].some(
                        (u) =>
                          card(u.code).type_code === "enemy" &&
                          card(u.code).traits?.includes("Troll"),
                      ),
                    },
                  ]
            : s.scenarioId === "journey-to-rhosgobel"
              ? [
                  {
                    label: `Wilyador · ${eagle ? Math.max(0, stats(s, eagle).health - eagle.damage) : 0}/${eagle ? stats(s, eagle).health : 20} HP`,
                    done: !!eagle && eagle.damage < stats(s, eagle).health,
                  },
                  {
                    label: `Athelas held · ${athelas} (${athelas * 5} healing)`,
                    done: !!eagle && athelas * 5 >= eagle.damage,
                  },
                  ...(s.stage === 3
                    ? [
                        {
                          label: "Heal every Wilyador wound",
                          done: !!eagle && eagle.damage === 0,
                        },
                      ]
                    : [
                        {
                          label: `Place ${stageInfo(s).quest} quest progress`,
                          done: s.progress >= stageInfo(s).quest,
                        },
                      ]),
                  ...(s.staging.some((u) => u.code === RHOS.rhosgobel)
                    ? [
                        {
                          label:
                            "Rhosgobel in staging prevents Wilyador healing",
                          done: false,
                        },
                      ]
                    : []),
                  ...(s.stage === 2
                    ? [
                        {
                          label:
                            "Healing Wilyador removes its source card from the game",
                          done: false,
                        },
                      ]
                    : []),
                ]
              : s.scenarioId === "dead-marshes"
                ? [
                    {
                      label: gollum
                        ? `Gollum escape tokens · ${gollum.resources}/8`
                        : "Gollum has escaped into the encounter deck",
                      done: !!gollum && gollum.resources < 8,
                    },
                    {
                      label:
                        s.stage === 1
                          ? `Place ${stageInfo(s).quest} progress with Gollum in staging`
                          : "Pass the final capture escape test",
                      done:
                        s.stage === 1 &&
                        !!gollum &&
                        s.progress >= stageInfo(s).quest,
                    },
                  ]
                : s.scenarioId === "hills-of-emyn-muil"
                  ? [
                      {
                        label: `Victory points · ${s.victory}/20`,
                        done: s.victory >= 20,
                      },
                      {
                        label: "Explore every Emyn Muil location",
                        done: ![...s.staging, ...allActiveLocations(s)].some(
                          (u) =>
                            card(u.code).type_code === "location" &&
                            card(u.code).traits?.includes("Emyn Muil"),
                        ),
                      },
                      {
                        label: "Place 1 quest progress",
                        done: s.progress >= 1,
                      },
                    ]
                  : s.scenarioId === "return-to-mirkwood"
                    ? [
                        {
                          label: `Gollum's guard · ${returnMirkwoodGuard(s) === undefined ? "No guard" : seatName(s, returnMirkwoodGuard(s)!)}`,
                          done: returnMirkwoodGuard(s) !== undefined,
                        },
                        {
                          label: `Place ${stageInfo(s).quest} quest progress`,
                          done: s.progress >= stageInfo(s).quest,
                        },
                        ...(s.stage === 2 && livingSeats(s).length > 1
                          ? [
                              {
                                label: "Gollum's guard cannot quest",
                                done: false,
                              },
                            ]
                          : []),
                        ...(s.stage === 3
                          ? [
                              {
                                label: "Gollum's guard cannot play cards",
                                done: false,
                              },
                            ]
                          : []),
                        ...(s.stage === 4
                          ? [
                              {
                                label: "Defeat every enemy in play",
                                done: ![...s.staging, ...allEngaged(s)].some(
                                  (u) => card(u.code).type_code === "enemy",
                                ),
                              },
                            ]
                          : []),
                      ]
                    : s.scenarioId === "into-the-pit"
                      ? [
                          {
                            // Goblin Patrol, or a Nightmare Deck's Goblin
                            // Ambush, whose progress comes from defeated
                            // enemies only.
                            label:
                              s.stage === 2 &&
                              mainQuestCode(s) !== KHAZAD.patrolQuest
                                ? `Defeat ${stageInfo(s).quest} enemies (1 quest progress each)`
                                : `Place ${stageInfo(s).quest} quest progress${s.stage === 2 ? " or defeat every enemy" : ""}`,
                            done:
                              s.progress >= stageInfo(s).quest ||
                              (s.stage === 2 &&
                                mainQuestCode(s) === KHAZAD.patrolQuest &&
                                ![...s.staging, ...allEngaged(s)].some(
                                  (u) => card(u.code).type_code === "enemy",
                                )),
                          },
                          ...(s.stage === 1
                            ? [
                                {
                                  label: "Explore the Bridge of Khazad-dûm",
                                  done: !!s.khazad?.victoryCards.includes(
                                    KHAZAD.bridge,
                                  ),
                                },
                              ]
                            : []),
                          ...(s.stage === 3
                            ? [
                                {
                                  label:
                                    "Heroes collect no resources during the resource phase",
                                  done: false,
                                },
                              ]
                            : []),
                        ]
                      : s.scenarioId === "the-seventh-level"
                        ? [
                            {
                              label: `Place ${stageInfo(s).quest} quest progress`,
                              done: s.progress >= stageInfo(s).quest,
                            },
                            ...(s.stage === 1
                              ? [
                                  {
                                    label: `Book of Mazarbul · ${allHeroes(s).find((h) => h.attachments.some((a) => a.code === KHAZAD.book))?.code ? name(allHeroes(s).find((h) => h.attachments.some((a) => a.code === KHAZAD.book))!) : "Unclaimed"}`,
                                    done: allHeroes(s).some((h) =>
                                      h.attachments.some(
                                        (a) => a.code === KHAZAD.book,
                                      ),
                                    ),
                                  },
                                ]
                              : []),
                            // Nightmare mode, Overseer Maurûl: "The players
                            // cannot win the game unless Overseer Maurûl is in
                            // the victory display."
                            ...(s.stage === 2 && nightmareLive(s)
                              ? [
                                  {
                                    label:
                                      "Overseer Maurûl in the victory display",
                                    done: !!s.victoryCards?.includes(
                                      NIGHTMARE_KD.maurul,
                                    ),
                                  },
                                ]
                              : []),
                          ]
                        : s.scenarioId === "flight-from-moria"
                          ? [
                              {
                                label: fear
                                  ? `The Nameless Fear · ${stats(s, fear).attack} attack / ${stats(s, fear).defense} defense / ${threatOf(s, fear)} threat`
                                  : "The Nameless Fear is not in staging",
                                done: false,
                              },
                              {
                                label: `Quest routes remaining · ${s.khazad?.questDeck.length ?? 0}`,
                                done: false,
                              },
                              ...(s.khazad?.questSide === "A" && s.stage === 2
                                ? [
                                    {
                                      label:
                                        "Turn this route over at the beginning of staging",
                                      done: false,
                                    },
                                  ]
                                : []),
                              ...(s.khazad?.activeQuest === KHAZAD.darkness &&
                              s.khazad.questSide === "B"
                                ? [
                                    {
                                      label: `Abandoned Tools · ${s.progress}/${stageInfo(s).quest} progress during refresh`,
                                      done: s.progress >= stageInfo(s).quest,
                                    },
                                  ]
                                : []),
                              ...(s.khazad?.activeQuest === KHAZAD.blocked &&
                              s.khazad.questSide === "B"
                                ? [
                                    {
                                      label: `Escape at ${stageInfo(s).quest} progress`,
                                      done: s.progress >= stageInfo(s).quest,
                                    },
                                  ]
                                : []),
                              // Nightmare mode's routes: Blocked by Flame is
                              // defeated by 10 damage on The Nameless Fear,
                              // Pursued by Shadow takes 1 progress each round.
                              ...(s.khazad?.activeQuest ===
                                NIGHTMARE_KD.flame && s.khazad.questSide === "B"
                                ? [
                                    {
                                      label: `Blocked by Flame · The Nameless Fear has ${Math.min(10, fear?.damage ?? 0)}/10 damage`,
                                      done:
                                        !!s.nightmare?.flameDefeated ||
                                        (fear?.damage ?? 0) >= 10,
                                    },
                                  ]
                                : []),
                              ...(s.khazad?.activeQuest ===
                                NIGHTMARE_KD.pursued &&
                              s.khazad.questSide === "B"
                                ? [
                                    {
                                      label: `Escape at ${stageInfo(s).quest} progress · no more than 1 each round`,
                                      done: s.progress >= stageInfo(s).quest,
                                    },
                                  ]
                                : []),
                            ]
                          : s.scenarioId === "redhorn-gate"
                            ? [
                                {
                                  label: `Place ${stageInfo(s).quest} quest progress`,
                                  done: s.progress >= stageInfo(s).quest,
                                },
                                {
                                  label: "Keep Arwen Undómiel in play",
                                  done: allCharacters(s).some(
                                    (u) =>
                                      card(u.code)
                                        .name.normalize("NFD")
                                        .replace(/[\u0300-\u036f]/g, "") ===
                                        "Arwen Undomiel" &&
                                      card(u.code).type_code ===
                                        "objective-ally",
                                  ),
                                },
                                // Nightmare mode, Blinding Blizzard: it takes
                                // the progress for the current quest and Snow
                                // locations until its 5th.
                                ...s.staging
                                  .filter(
                                    (u) =>
                                      u.code === NIGHTMARE_DD.blizzard &&
                                      nightmareLive(s),
                                  )
                                  .map((u) => ({
                                    label: `Blinding Blizzard · ${Math.min(5, u.progress)}/5 progress (it takes the progress for the quest and Snow locations)`,
                                    done: false,
                                  })),
                                ...(s.stage === 3
                                  ? [
                                      {
                                        label: `Victory points · ${s.victory}/5${nightmareLive(s) ? " (player cards count none)" : ""}`,
                                        done: s.victory >= 5,
                                      },
                                      {
                                        label:
                                          "Characters with 0 willpower are discarded",
                                        done: false,
                                      },
                                    ]
                                  : []),
                              ]
                            : s.scenarioId === "road-to-rivendell"
                              ? [
                                  {
                                    label: `Place ${stageInfo(s).quest} quest progress`,
                                    done: s.progress >= stageInfo(s).quest,
                                  },
                                  {
                                    label: "Keep Arwen Undómiel in play",
                                    done:
                                      allCharacters(s).some(
                                        (u) => u.code === ROAD.arwen,
                                      ) ||
                                      // Nightmare mode: Goblin Gate guards her.
                                      [
                                        ...s.staging,
                                        ...allActiveLocations(s),
                                      ].some((l) =>
                                        l.attachments.some(
                                          (a) => a.code === ROAD.arwen,
                                        ),
                                      ),
                                  },
                                  // Nightmare mode, Ambush in the Night: no
                                  // progress on the stage until Goblin Gate,
                                  // which guards Arwen Undómiel, leaves play.
                                  ...(nightmareLive(s) &&
                                  s.stage === 2 &&
                                  [...s.staging, ...allActiveLocations(s)].some(
                                    (l) =>
                                      l.attachments.some(
                                        (a) => a.code === ROAD.arwen,
                                      ),
                                  )
                                    ? [
                                        {
                                          label:
                                            "Explore Goblin Gate to free Arwen Undómiel (no progress on this stage until then)",
                                          done: false,
                                        },
                                      ]
                                    : []),
                                  ...(allActiveLocations(s).some(
                                    (u) => u.code === ROAD.gate,
                                  )
                                    ? [
                                        {
                                          label:
                                            "Goblin Gate: the first revealed enemy each round ambushes the fellowship",
                                          done: false,
                                        },
                                      ]
                                    : []),
                                  ...(s.stage === 3
                                    ? [
                                        {
                                          label:
                                            "Characters cannot be healed during this stage",
                                          done: false,
                                        },
                                      ]
                                    : []),
                                ]
                              : s.scenarioId === "shadow-and-flame"
                                ? [
                                    ...(stageInfo(s).quest > 0
                                      ? [
                                          {
                                            label: `Place ${stageInfo(s).quest} quest progress`,
                                            done:
                                              s.progress >= stageInfo(s).quest,
                                          },
                                        ]
                                      : []),
                                    {
                                      label:
                                        "Durin’s Bane is considered engaged with each player at threat 1 or higher",
                                      done: false,
                                    },
                                    // Nightmare mode: the Balrog deck.
                                    ...(nightmareLive(s) &&
                                    s.nightmare?.balrogDeck
                                      ? [
                                          {
                                            label: `Balrog deck · ${s.nightmare.balrogDeck.length} shadow ${s.nightmare.balrogDeck.length === 1 ? "card" : "cards"} for Durin’s Bane, ${s.nightmare.balrogDiscard?.length ?? 0} in its discard pile`,
                                            done: false,
                                          },
                                        ]
                                      : []),
                                    ...(s.stage === 3
                                      ? [
                                          {
                                            label:
                                              "Dark Pit: during refresh, exhaust 1–3 ready characters and discard that many deck cards",
                                            done: false,
                                          },
                                          {
                                            label:
                                              "Their total printed cost must exceed Durin’s Bane’s remaining hit points",
                                            done: false,
                                          },
                                        ]
                                      : []),
                                  ]
                                : s.scenarioId === "the-long-dark"
                                  ? [
                                      {
                                        label: `Place ${stageInfo(s).quest} quest progress`,
                                        done: s.progress >= stageInfo(s).quest,
                                      },
                                      ...(s.stage === 1
                                        ? [
                                            {
                                              label:
                                                "Each location has +1 threat during this stage",
                                              done: false,
                                            },
                                          ]
                                        : []),
                                      {
                                        label: s.longDark?.locate
                                          ? `${s.longDark.locate.source} · Locate test in progress`
                                          : "Locate: discard one own hand card per attempt; an encounter card marked PASS passes",
                                        done: false,
                                      },
                                      // Nightmare mode: the setup card's Lost
                                      // and Lost and Helpless' heroes.
                                      ...(nightmareLive(s)
                                        ? [
                                            {
                                              label:
                                                "Lost: the first player discards an ally in play (the Nightmare setup card)",
                                              done: false,
                                            },
                                            ...allCharacters(s)
                                              .filter((u) =>
                                                u.attachments.some(
                                                  (a) =>
                                                    a.code ===
                                                    NIGHTMARE_DD.helpless,
                                                ),
                                              )
                                              .map((u) => ({
                                                label: `Lost and Helpless: Lost discards ${card(u.code).name}`,
                                                done: false,
                                              })),
                                          ]
                                        : []),
                                    ]
                                  : s.scenarioId === "watcher-in-the-water"
                                    ? [
                                        {
                                          label: `Place ${stageInfo(s).quest} quest progress`,
                                          done:
                                            s.progress >= stageInfo(s).quest,
                                        },
                                        ...(s.stage === 2
                                          ? [
                                              {
                                                label: `Victory points · ${s.victory}/3`,
                                                done: s.victory >= 3,
                                              },
                                              // Nightmare mode: both Doors of
                                              // Durin and The Watcher in the
                                              // victory display, and The
                                              // Watcher cannot be engaged
                                              // while Doors is in play.
                                              nightmareLive(s)
                                                ? {
                                                    label:
                                                      "Open Doors of Durin, then defeat The Watcher (both in the victory display)",
                                                    done: [
                                                      WATCHER_WATER.doors,
                                                      NIGHTMARE_DD.watcher,
                                                    ].every((code) =>
                                                      (
                                                        s.victoryCards ?? []
                                                      ).includes(code),
                                                    ),
                                                  }
                                                : {
                                                    label:
                                                      "Defeat The Watcher or open Doors of Durin",
                                                    done: (
                                                      s.victoryCards ?? []
                                                    ).some((code) =>
                                                      [
                                                        WATCHER_WATER.watcher,
                                                        WATCHER_WATER.doors,
                                                      ].includes(code),
                                                    ),
                                                  },
                                              {
                                                label:
                                                  "Doors: discard cards matching the encounter card's first letter",
                                                done: false,
                                              },
                                            ]
                                          : []),
                                        ...(allCharacters(s).some((u) =>
                                          u.attachments.some(
                                            (a) =>
                                              a.code === WATCHER_WATER.wrapped,
                                          ),
                                        )
                                          ? [
                                              {
                                                label:
                                                  "Rescue Wrapped heroes during combat before the round ends",
                                                done: false,
                                              },
                                            ]
                                          : []),
                                        // Nightmare mode: Writhing and
                                        // Choking Tentacle attachments.
                                        ...[
                                          [
                                            NIGHTMARE_DD.writhing,
                                            "Writhing Tentacle: its character cannot commit to the quest",
                                          ],
                                          [
                                            NIGHTMARE_DD.choking,
                                            "Choking Tentacle: its character takes 1 damage after it readies",
                                          ],
                                        ]
                                          .filter(([code]) =>
                                            allCharacters(s).some((u) =>
                                              u.attachments.some(
                                                (a) => a.code === code,
                                              ),
                                            ),
                                          )
                                          .map(([, label]) => ({
                                            label,
                                            done: false,
                                          })),
                                      ]
                                    : s.scenarioId === "mirkwood" &&
                                        s.stage === 3
                                      ? [
                                          {
                                            label:
                                              s.branch === "spider"
                                                ? "Defeat Ungoliant’s Spawn"
                                                : "Keep Ungoliant’s Spawn out of play",
                                            done:
                                              s.branch === "spider"
                                                ? s.status === "won"
                                                : !s.staging
                                                    .concat(allEngaged(s))
                                                    .some(
                                                      (u) => u.code === "01076",
                                                    ),
                                          },
                                        ]
                                      : s.scenarioId === "peril-in-pelargir" &&
                                          nightmarePelargirGoal(s)
                                        ? [
                                            // Nightmare mode: the Scroll's escape.
                                            {
                                              label: nightmarePelargirGoal(s)!,
                                              done: false,
                                            },
                                          ]
                                        : s.scenarioId === "into-ithilien" &&
                                            nightmareIthilienGoal(s)
                                          ? [
                                              // Nightmare mode: the set-aside Mûmak Elites.
                                              {
                                                label:
                                                  nightmareIthilienGoal(s)!,
                                                done: false,
                                              },
                                            ]
                                          : s.scenarioId ===
                                                "siege-of-cair-andros" &&
                                              nightmareCairAndrosGoal(s)
                                            ? [
                                                // Nightmare mode: the Battlegrounds' damage.
                                                {
                                                  label:
                                                    nightmareCairAndrosGoal(s)!,
                                                  done: false,
                                                },
                                              ]
                                            : [];
  return goals.length ? (
    <div className="quest-goals">
      {goals.map((g) => (
        <span key={g.label} className={g.done ? "done" : ""}>
          {g.done ? <Check size={12} /> : <Shield size={12} />} {g.label}
        </span>
      ))}
    </div>
  ) : null;
}
