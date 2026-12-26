import { cityPlayerAbilityAnyPlayer } from "../game/city-player";
import { isHero } from "../game/card-types";
import { gramQuestUnit } from "../game/mount-gram-support";
import { selectedSideQuest } from "../game/side-quest-support";
import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import {
  Cards,
  Check,
  Coins,
  Hourglass,
  Compass,
  Crown,
  Eye,
  Feather,
  Heart,
  Leaf,
  Stack,
  SunHorizon,
  Sword,
  Tree,
  UsersThree,
  X,
} from "@phosphor-icons/react";
import type { Action, Card, GameState, Unit } from "../game/types";
import { questStat } from "../game/core";
import { card, imageUrl, name } from "../game/cards";
import { gandalfFaceupCard } from "../game/road-darkens-player-cards";
import { foundationsArea } from "../game/foundations-stone-support";
import {
  availableAbilities,
  locationQuest,
  stageInfo,
  threatOf,
} from "../game/engine";
import { depthsState } from "../game/depths-support";
import { DepthsGrappleSummary } from "./depths-state";
import {
  activeSeat,
  allActiveLocations,
  seatIndices,
  seatName,
  seatView,
} from "../game/table";
import { QuestForecast, QuestGoals } from "./experience";
import { motion, useReducedMotion } from "motion/react";
import { AnimatedNumber, CountChange, tableSpring } from "./motion";
import { scenarioStageCount } from "../game/scenarios";
import { nightmareStageCount } from "../game/nightmare";
import {
  currentQuestUnit,
  currentQuestProgress,
  mainQuestCode,
} from "../game/quest-state";
import { collectorAbilityAnyPlayer } from "../game/collector-player-cards";
import { depthsPlayerAbilityAnyPlayer } from "../game/depths-player";
import { templePlayerAbilityAnyPlayer } from "../game/temple-player";
import { WATCHER_WATER } from "../game/watcher-water-support";
import { currentQuestInspection } from "./quest-inspection";
import { questFace, questStageLabel } from "./quest-display";
import "./phase-guide.css";

export { questFace, questStageLabel };

const phases = [
  { key: "resource", label: "Resource", Icon: Coins },
  { key: "planning", label: "Planning", Icon: Cards },
  { key: "quest", label: "Quest", Icon: Feather },
  { key: "travel", label: "Travel", Icon: Compass },
  { key: "encounter", label: "Encounter", Icon: Eye },
  { key: "attack", label: "Combat", Icon: Sword },
  { key: "refresh", label: "Refresh", Icon: SunHorizon },
] as const;

function phaseAdvice(s: GameState, key: (typeof phases)[number]["key"]) {
  switch (key) {
    case "resource":
      return "Heroes collect resources and you draw a card. Check for events you can use before planning.";
    case "planning":
      return "Pay for allies and attachments with matching hero resources. Save some for events.";
    case "quest": {
      const stat = questStat(s);
      const strength = stat === "will" ? "willpower" : stat;
      return s.phase === "staging"
        ? `Check the new staging threat. Use available events or abilities before comparing it with your ${strength}.`
        : `Commit enough ${strength} to beat the threat in staging. Keep a defender ready for combat.`;
    }
    case "travel":
      return "Check the travel cost. An active location leaves staging and takes progress before the quest.";
    case "encounter":
      return s.scenarioId === "anduin" && s.stage === 2
        ? "On the river, automatic engagement checks are skipped. Consider engaging one enemy to clear its threat from staging."
        : "Check which enemies have an engagement cost at or below your threat. Can you defend against them?";
    case "attack":
      return s.earlyAttackPlayers?.length
        ? "Oath of Eorl allows early attacks. Keep defenders ready for enemies that survive."
        : s.phase === "attack"
          ? "Choose an eligible enemy. Combine ready characters so their total attack exceeds its defense."
          : "Choose a defender before revealing the shadow card. Save a ready attacker to strike back.";
    case "refresh":
      return "Cards ready and threat normally rises by one. Check your dial and any end-of-round effects.";
  }
}

export function RoundTrack({ s }: { s: GameState }) {
  const reduced = useReducedMotion();
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const [guide, setGuide] = useState<number | null>(null);
  useEffect(() => setGuide(null), [s.phase, s.round]);
  const phase =
    s.phase === "staging"
      ? "quest"
      : s.phase === "defense"
        ? "attack"
        : s.phase;
  const current = phases.findIndex(({ key }) => key === phase);
  const status = (i: number) =>
    i === current ? "Current" : i < current ? "Completed" : "Upcoming";
  function closeGuide() {
    if (guide !== null) buttons.current[guide]?.focus({ preventScroll: true });
    setGuide(null);
  }
  function browse(event: KeyboardEvent<HTMLButtonElement>, i: number) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === "Escape") return closeGuide();
    const count = phases.length;
    const index = {
      ArrowLeft: (i + count - 1) % count,
      ArrowRight: (i + 1) % count,
      Home: 0,
      End: count - 1,
    }[event.key];
    if (index === undefined) return;
    event.preventDefault();
    buttons.current[index]?.focus();
    setGuide(index);
  }
  const selected = guide === null ? null : phases[guide];
  return (
    <>
      <div className="round-strip">
        <div className="round-number">
          {s.phase === "setup" ? (
            <span aria-current="step">Setup</span>
          ) : (
            <>
              <span>Round</span>
              <strong>
                <AnimatedNumber value={s.round} />
              </strong>
            </>
          )}
        </div>
        <div className="phase-track" role="list" aria-label="Round phases">
          {phases.map(({ key, label, Icon }, i) => (
            <div
              key={key}
              role="listitem"
              className={
                i === current ? "active" : i < current ? "complete" : ""
              }
              aria-current={i === current ? "step" : undefined}
            >
              <span aria-hidden="true">
                {i < current ? (
                  <Check size={15} weight="bold" />
                ) : (
                  <Icon size={17} weight="duotone" />
                )}
              </span>
              <b aria-hidden="true">{label}</b>
              <button
                type="button"
                className="phase-hint"
                title={`Phase guide · ${i + 1}. ${label}`}
                aria-label={`Phase guide · ${i + 1}. ${label}, ${status(i)}`}
                tabIndex={i === (guide ?? Math.max(0, current)) ? 0 : -1}
                aria-description="Use the arrow keys to browse phases without advancing play."
                aria-describedby={guide === i ? "phase-advice" : undefined}
                aria-expanded={guide === i}
                aria-controls={guide === i ? "phase-guide" : undefined}
                ref={(node) => {
                  buttons.current[i] = node;
                }}
                onClick={() => setGuide(guide === i ? null : i)}
                onKeyDown={(event) => browse(event, i)}
              />
              {i === current && (
                <motion.i
                  className="phase-cursor"
                  layoutId="phase-cursor"
                  transition={reduced ? { duration: 0 } : tableSpring}
                  aria-hidden="true"
                />
              )}
            </div>
          ))}
        </div>
      </div>
      {guide !== null && selected && (
        <section
          id="phase-guide"
          aria-label="Phase guide"
          onKeyDown={(event) => {
            if (event.key === "Escape") closeGuide();
          }}
        >
          <div aria-live="polite" aria-atomic="true">
            <small>
              {status(guide)} · {guide + 1} of {phases.length}
            </small>
            <strong>
              <selected.Icon size={19} weight="duotone" aria-hidden="true" />
              {selected.label}
            </strong>
            <p id="phase-advice">{phaseAdvice(s, selected.key)}</p>
          </div>
          <button
            type="button"
            aria-label="Close phase guide"
            onClick={closeGuide}
          >
            <X size={18} aria-hidden="true" />
          </button>
        </section>
      )}
    </>
  );
}

export function FellowshipResources({ s }: { s: GameState }) {
  const resources = s.heroes.reduce((total, hero) => total + hero.resources, 0);
  return (
    <span className="company-resources" title="Resources on your heroes">
      <Coins size={16} weight="duotone" aria-hidden="true" />
      <AnimatedNumber value={resources} />{" "}
      {resources === 1 ? "resource" : "resources"}
    </span>
  );
}

// The mobile table is a continuous page. Jump without changing the URL, the
// selected player, or an open decision. Each destination remains keyboard usable.
const zones = [
  { id: "main-content", text: "Table", Icon: Compass },
  { id: "encounter-field", text: "Staging", Icon: Eye },
  { id: "fellowship-zone", text: "Fellowship", Icon: UsersThree },
  { id: "your-hand", text: "Hand", Icon: Cards },
];
const bottomUp = [...zones].reverse();

export function TableNavigation({ s }: { s: GameState }) {
  const reduced = useReducedMotion();
  const [current, setCurrent] = useState(zones[0].id);
  useEffect(() => {
    const mobile = matchMedia("(max-width: 1099px)");
    const update = () => {
      if (!mobile.matches) return;
      // Read live elements: a seat switch remounts the hand.
      const atEnd =
        scrollY + innerHeight >= document.documentElement.scrollHeight - 1;
      const line = atEnd
        ? innerHeight
        : Math.max(84, Math.min(190, innerHeight * 0.28));
      const visible = bottomUp.find(({ id }) => {
        const element = document.getElementById(id);
        return element && element.getBoundingClientRect().top <= line;
      });
      setCurrent(visible?.id ?? zones[0].id);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);
  return (
    <>
      {current !== "main-content" &&
        !s.choice &&
        !s.flow?.pending &&
        (s.phase === "quest" || s.phase === "staging") && (
          <QuestForecast s={s} compact />
        )}
      <nav className="table-jumps" aria-label="Table sections">
        {zones.map(({ id, text, Icon }) => (
          <button
            key={id}
            aria-controls={id}
            aria-current={current === id ? "location" : undefined}
            onClick={() => {
              const target = document.getElementById(id);
              target?.focus({ preventScroll: true });
              target?.scrollIntoView({
                block: "start",
                behavior: reduced ? "instant" : "smooth",
              });
            }}
          >
            <Icon size={17} weight="duotone" aria-hidden="true" />
            {text}
          </button>
        ))}
      </nav>
    </>
  );
}

export function TableToken({
  kind,
  value,
}: {
  kind: "resource" | "damage" | "progress" | "time";
  value: number;
}) {
  const Icon =
    kind === "time"
      ? Hourglass
      : kind === "resource"
        ? Coins
        : kind === "damage"
          ? Heart
          : Leaf;
  const label =
    kind === "time"
      ? "time counters"
      : kind === "resource"
        ? "resources"
        : kind;
  return (
    <span
      className={`table-token token-${kind === "time" ? "resource token-time" : kind}`}
      title={`${value} ${label}`}
      aria-label={`${value} ${label}`}
    >
      <Icon weight="fill" size={11} aria-hidden="true" />
      <b>
        <AnimatedNumber value={value} />
      </b>
      <CountChange value={value} />
    </span>
  );
}

export function JourneyArea({
  s,
  inspect,
  inspectQuest,
  dispatch,
}: {
  s: GameState;
  inspect: (c: Card) => void;
  inspectQuest: () => void;
  dispatch?: (a: Action) => unknown;
}) {
  const q = stageInfo(s);
  const reduced = useReducedMotion();
  const active = allActiveLocations(s);
  const quest = currentQuestUnit(s);
  const sideQuest = selectedSideQuest(s);
  const captiveQuest = !sideQuest && !!s.mountGram && s.stage === 2;
  const dungeon = captiveQuest ? gramQuestUnit(s) : undefined;
  const captives = dungeon
    ? (s.mountGram!.captured[dungeon.id]?.length ?? 0)
    : 0;
  const resourceQuest =
    !sideQuest && s.scenarioId === "the-stewards-fear" && s.stage < 3;
  const villagerQuest =
    !sideQuest && s.scenarioId === "encounter-at-amon-din" && s.stage === 1;
  const questValue = villagerQuest
    ? (s.amonDin?.questVillagers ?? 0)
    : resourceQuest
      ? (s.stewardFear?.questResources ?? 0)
      : currentQuestProgress(s);
  const questGoal = villagerQuest ? 5 : resourceQuest ? 4 : q.quest;
  const area = s.foundationsStone?.split ? foundationsArea(s) : undefined;
  const locationCard = (u: Unit) => (
    <>
      <motion.button
        layoutId={reduced ? undefined : `card-${u.id}`}
        transition={reduced ? { duration: 0 } : tableSpring}
        className="location-card"
        data-table-unit={u.id}
        onClick={() => inspect(card(u.code))}
        aria-label={`Inspect active location: ${name(u)}`}
      >
        <img
          src={imageUrl(card(u.code))}
          alt={name(u)}
          data-card-code={u.code}
        />
        <TableToken kind="progress" value={u.progress} />
        {u.timeCounters !== undefined && (
          <TableToken kind="time" value={u.timeCounters} />
        )}
        {(s.amonDin || u.resources > 0) && (
          <TableToken kind="resource" value={u.resources} />
        )}
        {u.damage > 0 && <TableToken kind="damage" value={u.damage} />}
      </motion.button>
      <AttachmentStack u={u} inspect={inspect} />
      <DepthsGrappleSummary s={s} location={u} inspect={inspect} />
      {depthsState(s) && (
        <span className="depths-active-threat">
          {threatOf(s, u)} threat · printed {card(u.code).threat ?? 0}
        </span>
      )}
      {s.amonDin && (
        <span
          className="journey-underworld"
          aria-label={`${u.resources} villagers to rescue`}
        >
          {u.resources} villagers to rescue
        </span>
      )}
      {!!s.stewardFear?.underneath[u.id]?.length && (
        <span
          className="journey-underworld"
          aria-label={`${s.stewardFear.underneath[u.id].length} facedown Underworld cards`}
        >
          <Stack size={13} aria-hidden="true" />{" "}
          {s.stewardFear.underneath[u.id].length} facedown Underworld
        </span>
      )}
      {dispatch && (
        <div className="journey-location-actions">
          {availableAbilities(s, u).map((a) => (
            <button
              key={a.id ?? a.label}
              disabled={
                a.disabled ||
                !!s.choice ||
                !!s.flow?.pending ||
                s.phase === "setup"
              }
              onClick={() =>
                dispatch({ type: "ABILITY", id: u.id, attachmentId: a.id })
              }
            >
              {a.label}
            </button>
          ))}
        </div>
      )}
    </>
  );
  return (
    <aside className="journey-area" aria-label="Quest and active location">
      <div className="tabletop-label">
        Stage{" "}
        <span>
          {s.stage} /{" "}
          {nightmareStageCount(s) ?? scenarioStageCount(s.scenarioId)}
        </span>
      </div>
      {area && (
        <div className="journey-area-players">
          Staging area · {area.players.map((p) => seatName(s, p)).join(" · ")}
        </div>
      )}
      <button
        key={questFace(s)}
        className="quest-card-stack"
        onClick={inspectQuest}
        aria-label={`Inspect quest: ${q.name}`}
      >
        <img
          src={questFace(s)}
          alt={`${q.name} · side ${questStageLabel(s)}`}
        />
        <span
          className={`quest-stage-seal${sideQuest ? " side-quest-seal" : ""}`}
        >
          {questStageLabel(s)}
        </span>
      </button>
      {sideQuest && mainQuestCode(s) && (
        <button
          className="journey-main-quest"
          onClick={() =>
            inspect(currentQuestInspection(s, card(mainQuestCode(s)!)))
          }
        >
          Inspect main quest
        </button>
      )}
      <div
        className="tabletop-progress"
        aria-label={
          captiveQuest
            ? `Dungeon captives: ${captives} remaining`
            : `Quest ${villagerQuest ? "villagers" : resourceQuest ? "resources" : "progress"}: ${questValue} of ${questGoal || "special objective"}`
        }
      >
        <strong className="journey-title">{q.name}</strong>
        <TableToken
          kind={
            resourceQuest || villagerQuest || captiveQuest
              ? "resource"
              : "progress"
          }
          value={captiveQuest ? captives : questValue}
        />
        <div>
          <b>
            {captiveQuest
              ? `${captives} captives remaining`
              : questGoal
                ? `${questValue} / ${questGoal}`
                : "Special objective"}
          </b>
          <span>
            {captiveQuest
              ? "Progress rescues prisoners"
              : villagerQuest
                ? "Villagers to rescue"
                : resourceQuest
                  ? "Quest resources"
                  : "Progress"}
          </span>
        </div>
        {questGoal > 0 && (
          <div
            className="quest-progress-track"
            role="progressbar"
            aria-label={resourceQuest ? "Quest resources" : "Quest progress"}
            aria-valuenow={questValue}
            aria-valuemin={0}
            aria-valuemax={questGoal}
          >
            <motion.span
              initial={false}
              animate={{ scaleX: Math.min(1, questValue / questGoal) }}
              transition={
                reduced ? { duration: 0 } : { duration: 0.65, ease: "easeOut" }
              }
            />
          </div>
        )}
      </div>
      {!!quest?.attachments.length && (
        <div
          className="journey-attachments"
          aria-label="Attached to the current quest"
        >
          <span>Attached to this quest</span>
          <AttachmentStack u={quest} inspect={inspect} />
        </div>
      )}
      <QuestGoals s={s} />
      <div
        className={`tabletop-location ${active.length > 1 ? "multiple-active-locations" : ""}`}
      >
        <div className="tabletop-label">
          <Compass size={12} />{" "}
          {active.length > 1 ? "Active locations" : "Active location"}
        </div>
        {s.temple ? (
          <div className="location-slot">
            <Compass size={25} weight="thin" />
            <span>Island Map</span>
            <small>Follow the active marker on the map.</small>
          </div>
        ) : active.length === 1 ? (
          <>
            {locationCard(active[0])}
            <strong className="journey-title">{name(active[0])}</strong>
            <span>
              {active[0].progress} / {locationQuest(s, active[0])} progress
            </span>
          </>
        ) : active.length > 1 ? (
          <div className="active-locations-list">
            {active.map((u) => (
              <div className="active-location-entry" key={u.id}>
                {locationCard(u)}
                <strong>{name(u)}</strong>
                <span>
                  {u.progress} / {locationQuest(s, u)} progress
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="location-slot empty-location">
            <Tree size={25} weight="thin" />
            <span>No active location</span>
            <small>Travel here from staging</small>
          </div>
        )}
      </div>
    </aside>
  );
}

export function CardBack({ encounter = false }: { encounter?: boolean }) {
  return (
    <span
      className={`table-card-back ${encounter ? "encounter-back" : "player-back"}`}
      aria-hidden="true"
    >
      <img
        className="card-back-art"
        src={`/art/premium/${encounter ? "shadow" : "fellowship"}-back.webp`}
        alt=""
        width={280}
        height={420}
        draggable={false}
      />
    </span>
  );
}

export function TableDecks({
  s,
  kind,
  openDiscard,
}: {
  s: GameState;
  kind: "player" | "encounter";
  openDiscard: () => void;
}) {
  const encounter = kind === "encounter";
  const count = encounter ? s.encounterDeck.length : s.deck.length;
  const discard = encounter ? s.encounterDiscard : s.discard;
  const top = discard.at(-1);
  return (
    <aside
      className={`table-decks ${kind}-decks`}
      aria-label={`${encounter ? "Encounter" : "Player"} deck and discard`}
    >
      <div
        className="deck-on-table"
        title={`${count} cards in ${encounter ? "the encounter deck" : "your deck"}`}
      >
        <div
          className={`physical-deck ${count ? "" : "deck-empty"}`}
          aria-label={`${count} cards in ${kind} deck`}
        >
          {count ? <CardBack encounter={encounter} /> : <Stack size={24} />}
          <b className="deck-count">
            <AnimatedNumber value={count} />
          </b>
        </div>
        <span>{encounter ? "Encounter deck" : "Your deck"}</span>
      </div>
      <button
        className={`discard-on-table ${top ? "has-cards" : ""}`}
        onClick={openDiscard}
        title={`Browse ${kind} discard · ${discard.length} cards`}
        aria-label={`Browse ${kind} discard: ${discard.length} cards`}
      >
        <span className="discard-card">
          {top ? (
            <img
              key={`${top}-${discard.length}`}
              src={imageUrl(card(top))}
              alt={card(top).name}
            />
          ) : (
            <Stack size={21} weight="thin" />
          )}
          <b className="deck-count">
            <AnimatedNumber value={discard.length} />
          </b>
        </span>
        <span>Discard pile</span>
      </button>
    </aside>
  );
}

export function AttachmentStack({
  u,
  inspect,
}: {
  u: Unit;
  inspect: (c: Card) => void;
}) {
  const reduced = useReducedMotion();
  if (!u.attachments.length) return null;
  return (
    <div className="table-attachments" aria-label={`Attachments on ${name(u)}`}>
      {u.attachments.map((a) =>
        a.facedown ? (
          <span
            key={a.id}
            className="facedown-attachment"
            aria-label={a.poison ? "Poison" : "Facedown attachment"}
            title={
              a.poison
                ? "Poison (a facedown player card)"
                : "Facedown attachment"
            }
            data-poison={a.poison ? "true" : undefined}
          >
            <CardBack encounter={card(a.code).sphere_code === "encounter"} />
            <span>{a.poison ? "Poison" : "Facedown attachment"}</span>
          </span>
        ) : (
          <motion.button
            data-attachment-id={a.id}
            layoutId={reduced ? undefined : `card-${a.id}`}
            transition={reduced ? { duration: 0 } : tableSpring}
            key={a.id}
            className={a.exhausted ? "attachment-exhausted" : ""}
            onClick={() =>
              inspect({
                ...card(a.code),
                attachmentResourceTokens: a.resourceTokens,
              } as Card & { attachmentResourceTokens?: number })
            }
            aria-label={`Inspect attachment: ${card(a.code).name}`}
            title={`${card(a.code).name}${a.resourceTokens !== undefined ? ` · ${a.resourceTokens} resource tokens` : ""}${a.exhausted ? " · exhausted" : ""}`}
          >
            <img
              src={imageUrl(card(a.code))}
              data-card-code={a.code}
              alt={card(a.code).name}
            />
            <span>{card(a.code).name}</span>
            {a.resourceTokens !== undefined && (
              <TableToken kind="resource" value={a.resourceTokens} />
            )}
          </motion.button>
        ),
      )}
      {/* Thorongil: the hero card attached to it, whose game text and
          resource icon the hero gains. */}
      {u.attachments
        .filter((a) => a.heroCard && !a.facedown)
        .map((a) => (
          <button
            key={`${a.id}-hero-card`}
            className="attachment-hero-card"
            data-hero-card={a.heroCard}
            onClick={() => inspect(card(a.heroCard!))}
            aria-label={`Inspect the hero card on ${card(a.code).name}: ${heroCardLabel(a.heroCard!)}`}
            title={`On ${card(a.code).name}: ${heroCardLabel(a.heroCard!)} (its game text and resource icon)`}
          >
            <img
              src={imageUrl(card(a.heroCard!))}
              data-card-code={a.heroCard}
              alt={card(a.heroCard!).name}
            />
            <span>{heroCardLabel(a.heroCard!)}</span>
          </button>
        ))}
    </div>
  );
}
/** A hero card's title and sphere (Thorongil's attached version). */
const heroCardLabel = (code: string) => {
  const sphere = card(code).sphere_code ?? "";
  return `${card(code).name} (${sphere.charAt(0).toUpperCase()}${sphere.slice(1)})`;
};

export function ShadowCards({ count }: { count: number }) {
  if (!count) return null;
  return (
    <div
      className="table-shadows"
      aria-label={`${count} facedown shadow ${count === 1 ? "card" : "cards"}`}
    >
      {Array.from({ length: Math.min(count, 3) }, (_, i) => (
        <CardBack encounter key={i} />
      ))}
      {count > 1 && <span className="shadow-count">{count}</span>}
    </div>
  );
}

export function OtherFellowships({
  s,
  select,
  dispatch,
}: {
  s: GameState;
  select: (seat: number) => void;
  dispatch?: (a: Action) => unknown;
}) {
  if (!s.table || s.table.seats.length < 2) return null;
  return (
    <div
      className="other-fellowships"
      aria-label="Other fellowships at the table"
    >
      {seatIndices(s)
        .filter((i) => i !== activeSeat(s))
        .map((i) => {
          const p = seatView(s, i);
          return (
            <div
              className={`companion-company ${s.table!.seats[i].eliminated ? "eliminated" : ""}`}
              key={i}
            >
              <button
                className="companion-label"
                disabled={!!s.choice}
                onClick={() => select(i)}
                aria-label={`View ${seatName(s, i)}’s fellowship`}
              >
                {s.table!.first === i && <Crown size={11} weight="fill" />}
                {seatName(s, i)}
                <span>{p.hand.length} in hand</span>
              </button>
              <div className="companion-cards">
                {[...p.heroes, ...p.allies].map((u) => (
                  <button
                    key={u.id}
                    className={`companion-art ${u.exhausted ? "exhausted" : ""}`}
                    disabled={!!s.choice}
                    onClick={() => select(i)}
                    aria-label={`Control ${seatName(s, i)} to use ${name(u)}`}
                  >
                    <img
                      src={imageUrl(card(u.code))}
                      data-card-code={u.code}
                      alt={name(u)}
                    />
                    <span className="companion-tokens">
                      {(isHero(u) || ["02059", "08146"].includes(u.code)) && (
                        <TableToken kind="resource" value={u.resources} />
                      )}
                      {u.damage > 0 && (
                        <TableToken kind="damage" value={u.damage} />
                      )}
                    </span>
                  </button>
                ))}
                {gandalfFaceupCard(s, i) && (
                  <span
                    className="companion-art companion-deck-top"
                    role="img"
                    aria-label={`${seatName(s, i)}’s faceup top card of the deck: ${card(gandalfFaceupCard(s, i)!).name}`}
                    title={`Top of ${seatName(s, i)}’s deck, faceup (Gandalf)`}
                  >
                    <img
                      src={imageUrl(card(gandalfFaceupCard(s, i)!))}
                      data-card-code={gandalfFaceupCard(s, i)!}
                      alt=""
                    />
                  </span>
                )}
              </div>
              {dispatch &&
                [...p.heroes, ...p.allies]
                  .filter(
                    (u) =>
                      cityPlayerAbilityAnyPlayer(u.code) ||
                      collectorAbilityAnyPlayer(u.code) ||
                      depthsPlayerAbilityAnyPlayer(u.code) ||
                      templePlayerAbilityAnyPlayer(u.code) ||
                      u.attachments.some(
                        (a) => a.code === WATCHER_WATER.wrapped,
                      ),
                  )
                  .map((u) => (
                    <div className="companion-abilities" key={u.id}>
                      {availableAbilities(s, u)
                        .filter((a) =>
                          !a.id
                            ? cityPlayerAbilityAnyPlayer(u.code) ||
                              collectorAbilityAnyPlayer(u.code) ||
                              depthsPlayerAbilityAnyPlayer(u.code) ||
                              templePlayerAbilityAnyPlayer(u.code)
                            : u.attachments.some(
                                (att) =>
                                  att.id === a.id &&
                                  att.code === WATCHER_WATER.wrapped,
                              ),
                        )
                        .map((a) => (
                          <button
                            key={a.id ?? a.label}
                            disabled={
                              a.disabled ||
                              !!s.choice ||
                              !!s.flow?.pending ||
                              s.phase === "setup"
                            }
                            onClick={() =>
                              dispatch({
                                type: "ABILITY",
                                id: u.id,
                                attachmentId: a.id,
                              })
                            }
                            aria-label={`${name(u)} · ${a.label}`}
                          >
                            {name(u)} · {a.label}
                          </button>
                        ))}
                    </div>
                  ))}
              {!p.heroes.length && (
                <small>
                  {s.table!.seats[i].eliminated
                    ? "Fellowship eliminated"
                    : "Hero imprisoned"}
                </small>
              )}
            </div>
          );
        })}
    </div>
  );
}
