import {
  memo,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import {
  ArrowCounterClockwise,
  ArrowRight,
  Check,
  CaretDown,
  CaretLeft,
  CaretRight,
  Compass,
  Eye,
  Leaf,
  MagnifyingGlass,
  Moon,
  Pause,
  Scroll,
  Shield,
  Sparkle,
  Sword,
  X,
} from "@phosphor-icons/react";
import { card, imageUrl } from "../game/cards";
import { SCENARIOS } from "../game/scenarios";
import { nextResolutionLabel, phaseLabel } from "../game/presentation";
import { seatName } from "../game/table";
import type { Card, GameState, ResolutionStep } from "../game/types";
import { CardBack } from "./tabletop";
import {
  eventFilters,
  indexEvent,
  logFilters,
  matches,
  matchPreview,
  plain,
  roundName,
  searchTerms,
} from "./chronicle";
import "./chronicle.css";
import { clashForStep } from "./battle-impact";
import { useReducedMotion } from "./use-reduced-motion";

const eventIdentity = {
  phase: { label: "The journey continues", icon: Compass },
  reveal: { label: "Encounter revealed", icon: Eye },
  shadow: { label: "From the shadows", icon: Moon },
  combat: { label: "The clash of steel", icon: Sword },
  quest: { label: "The fate of the quest", icon: Compass },
  round: { label: "A new round", icon: Leaf },
  setup: { label: "An adventure begins", icon: Compass },
  action: { label: "A moment in your journey", icon: Sparkle },
  effect: { label: "The story unfolds", icon: Scroll },
} satisfies Record<ResolutionStep["kind"], { label: string; icon: typeof Eye }>;

const journeyPhases = [
  "Resource",
  "Planning",
  "Quest",
  "Travel",
  "Engagement",
  "Combat",
  "Refresh",
];
const journeyIndex: Record<GameState["phase"], number> = {
  setup: -1,
  resource: 0,
  planning: 1,
  quest: 2,
  staging: 2,
  travel: 3,
  encounter: 4,
  defense: 5,
  attack: 5,
  refresh: 6,
};

function PhaseJourney({ step }: { step: ResolutionStep }) {
  const current = journeyIndex[step.phase];
  if (current < 0) return null;
  return (
    <ol className="event-phase-journey" aria-label="Round phases">
      {journeyPhases.map((label, i) => (
        <li
          key={label}
          className={i < current ? "is-complete" : ""}
          aria-current={i === current ? "step" : undefined}
        >
          <span aria-hidden="true">
            {i < current ? <Check size={11} /> : <i />}
          </span>
          <small>{label}</small>
        </li>
      ))}
    </ol>
  );
}
export function ResolutionContent({
  s,
  step,
  inspect,
  animate = false,
  live = false,
}: {
  s: GameState;
  step: ResolutionStep;
  inspect: (c: Card) => void;
  animate?: boolean;
  live?: boolean;
}) {
  const [replay, setReplay] = useState(0);
  const reduced = useReducedMotion();
  const moving = !reduced && (live || replay > 0);
  const featured = step.cards[0];
  const isReveal = step.kind === "reveal" || step.kind === "shadow";
  const combat = clashForStep(step);
  const attackers = combat?.attackers ?? [];
  const targets = combat?.targets ?? [];
  const played = step.cards.find((c) => c.label === "Played");
  const combatCodes = combat
    ? [...attackers, ...targets].map((c) => c.code)
    : [];
  const otherCards = (isReveal ? step.cards.slice(1) : step.cards).filter(
    (c) =>
      !combatCodes.includes(c.code) &&
      (!played || c === played || c.code !== played.code),
  );
  const hasCardSummary =
    !isReveal && !combat && otherCards.length > 0 && step.changes.length > 0;
  const phaseChange =
    step.kind === "phase"
      ? step.changes.find((change) => change.label === "Phase")
      : undefined;
  const changes = step.changes.filter((change) => change !== phaseChange);
  // The latest rules line is often also the event description. Show it once.
  const lines = step.lines.filter(
    (line) => plain(line.text) !== plain(step.detail),
  );
  return (
    <div
      className={`resolution-content ${isReveal && featured ? "with-featured-card" : ""}`}
    >
      {isReveal && featured && (
        <button
          className="resolution-card"
          onClick={() => inspect(card(featured.code))}
          aria-label={`Inspect ${card(featured.code).name}`}
        >
          <span className={`reveal-card-face ${animate ? "is-revealing" : ""}`}>
            <span className="reveal-card-back" aria-hidden="true">
              <CardBack encounter />
            </span>
            <EventCard code={featured.code} />
          </span>
          <span>
            <Eye size={14} /> Open full card
          </span>
        </button>
      )}
      <div
        className={`resolution-explanation${hasCardSummary ? " with-card-summary" : ""}${played ? " played-summary" : ""}`}
      >
        {combat && (
          <div
            key={replay}
            data-impact={combat.kind}
            className={`combat-scene ${moving ? "combat-animated" : ""}`}
            aria-label="Resolved attack"
          >
            <div className="combat-side combat-strikers">
              <h3>
                <Sword size={16} /> Attacking
              </h3>
              <div>
                {attackers.map((c, i) => (
                  <button
                    key={`${c.code}-${i}`}
                    onClick={() => inspect(card(c.code))}
                  >
                    <EventCard code={c.code} />
                    <strong>{card(c.code).name}</strong>
                  </button>
                ))}
              </div>
            </div>
            <div className="combat-impact">
              <span className="impact-medal">
                {combat.kind === "hit" ? (
                  combat.damage
                ) : combat.kind === "blocked" ? (
                  <Shield size={26} />
                ) : (
                  <Sword size={26} />
                )}
              </span>
              {combat.label}
            </div>
            <div className="combat-side combat-receivers">
              <h3>
                <Shield size={16} />{" "}
                {targets[0].label === "Defender" &&
                step.title !== "Combat damage"
                  ? "Defending"
                  : "Target"}
              </h3>
              <div>
                {targets.map((c, i) => (
                  <button
                    key={`${c.code}-${i}`}
                    onClick={() => inspect(card(c.code))}
                  >
                    <EventCard code={c.code} />
                    <strong>{card(c.code).name}</strong>
                  </button>
                ))}
              </div>
              {moving && (
                <i
                  aria-hidden="true"
                  className={`action-burst burst-${combat.kind === "blocked" ? "block" : "strike"}`}
                />
              )}
            </div>
          </div>
        )}
        <p className="resolution-detail">
          {plain(step.detail)}
          {(combat || played) && !reduced && (
            <button
              type="button"
              className="motion-replay"
              aria-label="Replay animation"
              title="Replay animation"
              onClick={(e) => {
                e.currentTarget
                  .closest(".resolution-explanation")
                  ?.querySelector(".combat-scene, .played-focus")
                  ?.scrollIntoView({ block: "nearest", behavior: "instant" });
                setReplay((n) => n + 1);
              }}
            >
              <ArrowCounterClockwise size={17} />
              <span>Replay</span>
            </button>
          )}
        </p>
        {phaseChange && (
          <div className="event-phase-transition" aria-label="Phase change">
            <div>
              <small>Completed</small>
              <span>{phaseChange.before}</span>
            </div>
            <span className="event-transition-arrow" aria-hidden="true">
              <ArrowRight size={22} weight="light" />
            </span>
            <div>
              <small>Up next</small>
              <strong>{phaseChange.after}</strong>
            </div>
          </div>
        )}
        {isReveal && featured && (
          <section className="resolution-rules">
            <h3>
              {step.kind === "shadow" ? (
                <Shield size={16} />
              ) : (
                <Sparkle size={16} />
              )}
              {step.kind === "shadow" ? "Shadow text" : "Encounter text"}
            </h3>
            <p>
              {plain(
                step.kind === "shadow"
                  ? card(featured.code).shadow
                  : card(featured.code).text,
              ) ||
                (step.kind === "shadow"
                  ? "No shadow effect."
                  : "No additional card effects.")}
            </p>
          </section>
        )}
        {otherCards.length > 0 && (
          <div
            className="resolution-cards"
            style={
              played
                ? ({
                    "--rows": Math.max(1, otherCards.length - 1),
                  } as CSSProperties)
                : undefined
            }
          >
            {otherCards.map((c, i) => (
              <button
                key={`${c.code}-${i}-${played === c ? replay : 0}`}
                className={
                  played === c
                    ? `played-focus ${moving ? "played-animated" : ""}`
                    : undefined
                }
                onClick={() => inspect(card(c.code))}
              >
                <EventCard code={c.code} />
                {played === c && moving && (
                  <i className="action-burst burst-play" aria-hidden="true" />
                )}
                <span>
                  <strong>{card(c.code).name}</strong>
                  <small>
                    {played &&
                    step.changes.some(
                      (x) =>
                        x.code === c.code &&
                        x.label.endsWith("· Resources") &&
                        Number(x.before) > Number(x.after),
                    )
                      ? "Paid resources"
                      : c.label}
                  </small>
                </span>
                <Eye size={14} />
              </button>
            ))}
          </div>
        )}
        {changes.length > 0 && (
          <section className="resolution-changes" aria-label="What changed">
            <h3>
              <Sparkle size={15} weight="light" /> What changed{" "}
              <span>{changes.length}</span>
            </h3>
            <dl>
              {changes.map((c, i) => (
                <div key={`${c.label}-${i}`}>
                  <dt>
                    {c.code ? (
                      <button onClick={() => inspect(card(c.code!))}>
                        {c.label}
                      </button>
                    ) : (
                      c.label
                    )}
                  </dt>
                  <dd>
                    <span>{c.before}</span>
                    <ArrowRight size={13} />
                    <strong>{c.after}</strong>
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        )}
        {lines.length > 0 && (
          <div className="resolution-lines" aria-label="Event details">
            {lines.map((l) => (
              <p className={l.kind} key={l.id}>
                {s.table && l.player !== undefined && s.table.seats[l.player]
                  ? `${seatName(s, l.player)} · `
                  : ""}
                {plain(l.text)}
              </p>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
export function ResolutionDialog({
  s,
  live,
  inspect,
  continueGame,
  viewTable,
  openLog,
}: {
  s: GameState;
  live: boolean;
  inspect: (c: Card) => void;
  continueGame: (id: number) => void;
  viewTable: () => void;
  openLog: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null),
    titleRef = useRef<HTMLHeadingElement>(null),
    step = s.flow!.pending!;
  const identity = eventIdentity[step.kind];
  const EventIcon = identity.icon;
  const scenic = step.kind === "phase";
  const scenario =
    SCENARIOS.find((item) => item.id === s.scenarioId) ?? SCENARIOS[0];
  useEffect(() => {
    const d = ref.current!;
    d.showModal();
    return () => d.close();
  }, []);
  useEffect(() => {
    titleRef.current?.focus({ preventScroll: true });
    ref.current?.querySelector(".resolution-body")?.scrollTo(0, 0);
  }, [step.id]);
  return (
    <dialog
      ref={ref}
      className={`resolution-dialog ${
        (step.kind === "reveal" || step.kind === "shadow") && step.cards.length
          ? "resolution-with-card"
          : step.cards.length > 1 || step.changes.length > 7
            ? "resolution-summary"
            : "resolution-brief"
      } ${scenic ? "resolution-scenic" : ""}`}
      aria-labelledby="resolution-title"
      data-resolution-kind={step.kind}
      aria-describedby="resolution-pause-note"
      onCancel={(e) => e.preventDefault()}
      onKeyDown={(e) => {
        if (!["Enter", " "].includes(e.key)) return;
        // A held key never advances; one deliberate press confirms once.
        if (e.repeat) {
          e.preventDefault();
          return;
        }
        if (
          e.target instanceof Element &&
          e.target.closest("button, a, input, select, textarea")
        )
          return;
        e.preventDefault();
        continueGame(step.id);
      }}
    >
      <header className="resolution-header">
        <span className="resolution-kicker">
          <Pause size={12} weight="fill" /> Game paused
        </span>
        <span className="event-reference">
          Event {String(step.id).padStart(2, "0")}
        </span>
        <button
          onClick={viewTable}
          aria-label="Inspect table while paused"
          title="Inspect table while paused"
        >
          <Eye size={17} weight="light" /> Inspect table
        </button>
      </header>
      <div className="resolution-body" key={step.id}>
        {scenic && (
          <aside
            className={`event-landscape event-landscape-${scenario.id}`}
            aria-label={scenario.name}
          >
            <span className="event-landscape-round">
              {step.round
                ? `Round ${String(step.round).padStart(2, "0")}`
                : "Prologue"}
            </span>
            <div className="event-seal" aria-hidden="true">
              <Compass size={52} weight="light" />
            </div>
            <div className="event-landscape-caption">
              <span>Your adventure</span>
              <strong>{scenario.name}</strong>
              <i>{scenario.tagline}</i>
            </div>
          </aside>
        )}
        <section className="event-reading">
          <div className="event-heading">
            <span className="event-heading-symbol" aria-hidden="true">
              <EventIcon size={25} weight="light" />
            </span>
            <div>
              <p className="event-eyebrow">{identity.label}</p>
              <h2 id="resolution-title" tabIndex={-1} ref={titleRef}>
                {step.title.replace(/^Next phase · /, "")}
              </h2>
            </div>
          </div>
          <p className="event-context">
            {step.round ? `Round ${step.round}` : "Setup"}
            {!scenic && (
              <>
                {" "}
                <span>·</span> {phaseLabel[step.phase]}
              </>
            )}
            {s.table && (
              <>
                {" "}
                <span>·</span> {seatName(s, step.player)}
              </>
            )}
          </p>
          <ResolutionContent
            s={s}
            step={step}
            inspect={inspect}
            animate
            live={live}
          />
          {scenic && <PhaseJourney step={step} />}
        </section>
      </div>
      <footer className="resolution-footer">
        <div>
          <button className="text-link" onClick={openLog}>
            <Scroll size={18} weight="light" /> Review earlier events
          </button>
          <p id="resolution-pause-note">
            Nothing advances until you continue. Enter also continues.
          </p>
        </div>
        <button
          className="primary resolution-continue"
          onClick={(e) => {
            if (e.detail < 2) continueGame(step.id);
          }}
        >
          <span>
            Continue<small>{nextResolutionLabel(s)}</small>
          </span>
          <span className="event-continue-arrow" aria-hidden="true">
            <ArrowRight size={21} weight="light" />
          </span>
        </button>
      </footer>
    </dialog>
  );
}
// Filtering should not rebuild full combat scenes for every keystroke.
const ChronicleReview = memo(ResolutionContent);

export function ResolutionChronicle({
  s,
  inspect,
}: {
  s: GameState;
  inspect: (c: Card) => void;
}) {
  const { events, log, rounds } = useMemo(() => {
    const players = s.table?.seats.map((_, i) => seatName(s, i)) ?? [];
    const events = [...(s.flow?.history ?? [])]
      .reverse()
      .map((step) => indexEvent(step, players[step.player] ?? ""));
    const log = [...s.log].reverse().map((line) => ({
      ...line,
      playerName: players[line.player ?? -1] ?? "",
    }));
    const rounds = [
      ...new Set([
        ...events.map(({ step }) => step.round),
        ...log.map((line) => line.round),
      ]),
    ].sort((a, b) => a - b);
    return { events, log, rounds };
  }, [s]);
  const [rules, setRules] = useState(!events.length);
  const [round, setRound] = useState<number | "">("");
  const [query, setQuery] = useState("");
  const [eventFilter, setEventFilter] = useState("All events");
  const [logFilter, setLogFilter] = useState("");
  const search = useRef<HTMLInputElement>(null);
  const results = useRef<HTMLDivElement>(null);
  const terms = searchTerms(query);
  const selected = round === "" ? rounds.length : rounds.indexOf(round);
  const filteredEvents = events.filter(
    ({ step, text }) =>
      (round === "" || step.round === round) &&
      eventFilters[eventFilter](step) &&
      (!terms.length || matches(text, terms)),
  );
  const filteredLog = log.filter(
    (line) =>
      (round === "" || line.round === round) &&
      (!logFilter || line.kind === logFilter) &&
      (!terms.length ||
        matches(
          `${roundName(line.round)} ${line.playerName} ${line.text}`,
          terms,
        )),
  );
  const count = rules ? filteredLog.length : filteredEvents.length;
  const hasFilters =
    query || round !== "" || eventFilter !== "All events" || logFilter;

  useLayoutEffect(() => {
    if (results.current) results.current.scrollTop = 0;
  }, [query, round, rules, eventFilter, logFilter]);
  function reset() {
    setRound("");
    setQuery("");
    setEventFilter("All events");
    setLogFilter("");
  }

  return (
    <div className="resolution-chronicle">
      <div className="chronicle-views" role="group" aria-label="Chronicle view">
        <button
          aria-pressed={!rules}
          onClick={() => setRules(false)}
          disabled={!events.length}
        >
          <Compass size={18} /> Timeline <span>{filteredEvents.length}</span>
        </button>
        <button aria-pressed={rules} onClick={() => setRules(true)}>
          <Scroll size={18} /> Rules log <span>{filteredLog.length}</span>
        </button>
        <button
          className="chronicle-reset"
          onClick={reset}
          disabled={!hasFilters}
        >
          Reset
        </button>
      </div>
      <div className="chronicle-controls">
        <div className="chronicle-search">
          <MagnifyingGlass size={19} aria-hidden="true" />
          <input
            ref={search}
            aria-label="Search the chronicle"
            placeholder="Search cards, names or keywords"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          {query && (
            <button
              aria-label="Clear search"
              onClick={() => {
                setQuery("");
                search.current?.focus();
              }}
            >
              <X size={16} />
            </button>
          )}
        </div>
        <div className="chronicle-round">
          <button
            aria-label="Previous round"
            disabled={selected <= 0}
            onClick={() => setRound(rounds[selected - 1])}
          >
            <CaretLeft size={16} />
          </button>
          <select
            aria-label="Round"
            value={round}
            onChange={(event) =>
              setRound(
                event.target.value === "" ? "" : Number(event.target.value),
              )
            }
          >
            <option value="">All rounds</option>
            {rounds.map((n) => (
              <option key={n} value={n}>
                {roundName(n)}
              </option>
            ))}
          </select>
          <button
            aria-label="Next round"
            disabled={selected >= rounds.length - 1}
            onClick={() => setRound(rounds[selected + 1])}
          >
            <CaretRight size={16} />
          </button>
        </div>
        {rules ? (
          <select
            aria-label="Rule entry type"
            value={logFilter}
            onChange={(event) => setLogFilter(event.target.value)}
          >
            {Object.entries(logFilters).map(([label, value]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        ) : (
          <select
            aria-label="Event type"
            value={eventFilter}
            onChange={(event) => setEventFilter(event.target.value)}
          >
            {Object.keys(eventFilters).map((label) => (
              <option key={label}>{label}</option>
            ))}
          </select>
        )}
      </div>
      <div className="chronicle-status" role="status">
        <span>
          {rules ? "Detailed rules log" : "Timeline"} · {count} of{" "}
          {rules ? log.length : events.length}
        </span>
        <span>
          {!rules && events.length === 80 ? "Last 80 events" : "Newest first"}
        </span>
      </div>
      <div
        className="chronicle-results"
        ref={results}
        role="region"
        tabIndex={0}
        aria-label={rules ? "Detailed rules log" : "Event timeline"}
      >
        {!count ? (
          <div className="chronicle-empty">
            <MagnifyingGlass size={30} weight="light" />
            <strong>
              {hasFilters ? "No matches in this view" : "No entries yet"}
            </strong>
            {hasFilters && (
              <button onClick={reset} className="text-link">
                Clear all filters
              </button>
            )}
          </div>
        ) : rules ? (
          <div className="full-log">
            {filteredLog.map((line) => (
              <div className={line.kind} key={line.id}>
                <span>{line.round ? `R${line.round}` : "Setup"}</span>
                <p>
                  {line.playerName && <strong>{line.playerName} · </strong>}
                  {line.text}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <div className="chronicle-timeline">
            {filteredEvents.map((event) => {
              const { step, context } = event;
              const EventIcon = eventIdentity[step.kind].icon;
              const preview = matchPreview(event, terms);
              return (
                <details
                  key={step.id}
                  className={`chronicle-event event-${step.kind}`}
                >
                  <summary>
                    <span className="event-number">
                      <EventIcon size={20} weight="light" />
                    </span>
                    <span>
                      <strong>{step.title}</strong>
                      <small>{context}</small>
                      {preview && (
                        <span className="chronicle-preview">{preview}</span>
                      )}
                    </span>
                    {s.flow?.pending?.id === step.id && (
                      <span className="chronicle-current">Current</span>
                    )}
                    {event.faces.length > 0 && (
                      <span aria-hidden="true" className="chronicle-faces">
                        {event.faces.map((face) => (
                          <img
                            key={face.code}
                            src={imageUrl(face)}
                            alt=""
                            loading="lazy"
                            onError={(e) => (e.currentTarget.hidden = true)}
                          />
                        ))}
                      </span>
                    )}
                    <CaretDown className="chronicle-chevron" size={16} />
                  </summary>
                  <ChronicleReview s={s} step={step} inspect={inspect} />
                </details>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function EventCard({ code }: { code: string }) {
  const source = imageUrl(card(code));
  const [failed, setFailed] = useState<string>();
  if (failed === source)
    return (
      <span className="event-card-outline">
        <Leaf size={22} aria-hidden="true" />
        {card(code).name}
      </span>
    );
  return (
    <img
      src={source}
      alt={card(code).name}
      width={424}
      height={600}
      onError={() => setFailed(source)}
    />
  );
}
