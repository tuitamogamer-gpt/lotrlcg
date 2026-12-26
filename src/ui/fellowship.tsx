import { engagedEnemies } from "../game/considered-engagement";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import {
  Crown,
  Eye,
  Stack,
  Cards,
  Coins,
  Check,
  UsersThree,
  GlobeHemisphereWest,
  Sword,
  ArrowLeft,
  ArrowRight,
  SquaresFour,
  Rows,
} from "@phosphor-icons/react";
import { card, imageUrl } from "../game/cards";
import { BUILT_IN_DECKS } from "../game/built-in-decks";
import type { Action, GameState, SeatConfig } from "../game/types";
import {
  activeSeat,
  allCharacters,
  playerOrder,
  ownerOf,
  seatIndices,
  seatName,
  seatView,
} from "../game/table";

import { DeckPicker } from "./deck-picker";
import { describeDeck } from "../game/decks";
import type { CustomDeck } from "../game/decks";
import { expandSeats, setupSeats } from "./setup-decks";

import { availableAbilities } from "../game/engine";

// New games always use complete starters. Existing saves keep their original heroes.
export function starterSeats(saved?: { deckId: string }[]): SeatConfig[] {
  return setupSeats(saved, []);
}
export const DEFAULT_SEATS = starterSeats();
export function FellowshipSetup({
  mode,
  changeMode,
  seats,
  setSeats,
  selectedDeck,
  selectDeck,
  inspect,
  decks = [],
  onBuild,
  onOnline,
}: {
  onOnline?: () => void;
  mode: "classic" | "hotseat";
  changeMode: (mode: "classic" | "hotseat") => void;
  seats: SeatConfig[];
  setSeats: (seats: SeatConfig[]) => void;
  selectedDeck: string;
  selectDeck: (id: string) => void;
  inspect: (deckId: string) => void;
  decks?: CustomDeck[];
  onBuild?: () => void;
}) {
  const [editingSeat, setEditingSeat] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const active = Math.min(editingSeat, seats.length - 1);
  const gallery = useRef<HTMLDivElement>(null);
  const [galleryEdges, setGalleryEdges] = useState({ start: true, end: false });
  const activeDeck = mode === "hotseat" ? seats[active].deckId : selectedDeck;
  const current = describeDeck(activeDeck, decks);
  useEffect(() => {
    const list = gallery.current?.querySelector<HTMLElement>(".deck-picker");
    if (!list || expanded) return;
    const revealSelection = () => {
      const selected = list.querySelector<HTMLElement>(
        ".deck-choice.is-selected",
      );
      if (!selected) return;
      const bounds = list.getBoundingClientRect();
      const cardBounds = selected.getBoundingClientRect();
      if (
        cardBounds.left < bounds.left + 4 ||
        cardBounds.right > bounds.right - 4
      )
        list.scrollTo({
          left: list.scrollLeft + cardBounds.left - bounds.left - 6,
          behavior: "instant",
        });
    };
    const updateEdges = () => {
      const { clientWidth, scrollWidth, scrollLeft } = list;
      if (!scrollWidth) return;
      const start = scrollLeft <= 2;
      const end = scrollLeft + clientWidth >= scrollWidth - 2;
      // Let the position marker follow swipes without rerendering the decks.
      const visible = clientWidth / scrollWidth;
      const offset = Math.max(
        0,
        Math.min(1 - visible, scrollLeft / scrollWidth),
      );
      gallery.current?.style.setProperty(
        "--gallery-visible",
        `${visible * 100}%`,
      );
      gallery.current?.style.setProperty(
        "--gallery-offset",
        `${offset * 100}%`,
      );
      setGalleryEdges((current) =>
        current.start === start && current.end === end
          ? current
          : { start, end },
      );
    };
    revealSelection();
    updateEdges();
    list.addEventListener("scroll", updateEdges, { passive: true });
    let width = list.clientWidth;
    const observer = new ResizeObserver(() => {
      if (width !== list.clientWidth) {
        width = list.clientWidth;
        revealSelection();
      }
      updateEdges();
    });
    observer.observe(list);
    return () => {
      list.removeEventListener("scroll", updateEdges);
      observer.disconnect();
    };
  }, [activeDeck, active, mode, decks.length, expanded]);
  function moveGallery(direction: -1 | 1) {
    const list = gallery.current?.querySelector<HTMLElement>(".deck-picker");
    if (!list) return;
    const first = list.querySelector<HTMLElement>(".deck-choice");
    const gap = Number.parseFloat(getComputedStyle(list).columnGap) || 0;
    const cardWidth = (first?.getBoundingClientRect().width ?? 300) + gap;
    const visibleCards = Math.max(1, Math.round(list.clientWidth / cardWidth));
    list.scrollBy({
      left: direction * cardWidth * visibleCards,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }
  function browseDecks(event: KeyboardEvent<HTMLDivElement>) {
    if (expanded || event.altKey || event.ctrlKey || event.metaKey) return;
    if (!["Home", "End", "ArrowLeft", "ArrowRight"].includes(event.key)) return;
    if (!(event.target instanceof HTMLButtonElement)) return;
    // Keep inspection separate from selection and skip unavailable decks.
    const selector = event.target.matches(".deck-view")
      ? ".deck-view"
      : ".deck-choice-select:enabled";
    const choices = Array.from(
      event.currentTarget.querySelectorAll<HTMLButtonElement>(selector),
    );
    const current = choices.indexOf(event.target);
    if (current < 0) return;
    event.preventDefault();
    const destination: Record<string, number> = {
      Home: 0,
      End: choices.length - 1,
      ArrowLeft: current - 1,
      ArrowRight: current + 1,
    };
    choices[destination[event.key]]?.focus();
  }
  const unavailable =
    mode === "hotseat"
      ? Object.fromEntries(
          [
            ...BUILT_IN_DECKS.map((d) => d.id),
            ...decks.map((d) => `custom:${d.id}`),
          ].flatMap((id) => {
            const d = describeDeck(id, decks)!;
            const other = seats.findIndex(
              (p, i) =>
                i !== active &&
                p.heroes.some((h) =>
                  d.heroes.some((other) => card(h).name === card(other).name),
                ),
            );
            return other < 0
              ? []
              : [[id, `Shares a hero with Player ${other + 1}`]];
          }),
        )
      : {};
  return (
    <section
      id="fellowship-setup"
      className="fellowship-builder"
      aria-label="Fellowship setup"
      tabIndex={-1}
    >
      <div className="builder-heading">
        <h2>Choose a fellowship</h2>
        <div className="play-style" role="group" aria-label="Deck arrangement">
          <button
            aria-pressed={mode === "hotseat"}
            title="Control one to four players, with a separate deck for each"
            onClick={() => changeMode("hotseat")}
          >
            <UsersThree size={18} />
            <span>Solo hot-seat</span>
          </button>
          <button
            aria-pressed={mode === "classic"}
            title="Play with one fellowship"
            onClick={() => changeMode("classic")}
          >
            <Cards size={18} />
            <span>Classic solo</span>
          </button>
          {onOnline && (
            <button onClick={onOnline} aria-label="Online multiplayer">
              <GlobeHemisphereWest size={18} />
              <span>Online</span>
            </button>
          )}
        </div>
      </div>
      <div className="company-options">
        {mode === "hotseat" && (
          <div
            className="hero-count"
            role="group"
            aria-label="Number of players"
          >
            <span>Players</span>
            {[1, 2, 3, 4].map((n) => (
              <button
                key={n}
                aria-pressed={seats.length === n}
                aria-label={`${n} ${n === 1 ? "player" : "players"}`}
                disabled={!expandSeats(seats, n, decks)}
                onClick={() => {
                  const next = expandSeats(seats, n, decks);
                  if (next) {
                    setEditingSeat(Math.min(active, next.length - 1));
                    setSeats(next);
                  }
                }}
              >
                {n}
              </button>
            ))}
          </div>
        )}
      </div>
      {mode === "hotseat" && (
        <div
          className="setup-seats"
          role="group"
          aria-label="Choose player to edit"
        >
          {seats.map((p, i) => {
            const d = describeDeck(p.deckId, decks) ?? {
              subtitle: "Missing deck",
            };
            return (
              <button
                key={i}
                aria-pressed={active === i}
                aria-label={`Edit Player ${i + 1} fellowship`}
                onClick={() => setEditingSeat(i)}
              >
                <span>
                  <strong>
                    Player {i + 1} · {d.subtitle}
                  </strong>
                  <span>{p.heroes.map((h) => card(h).name).join(" · ")}</span>
                </span>
                {active === i && <Check size={17} />}
              </button>
            );
          })}
        </div>
      )}
      <div className="deck-picker-heading">
        <div
          className="fellowship-gallery-controls"
          role="group"
          aria-label="Browse fellowships"
        >
          <button
            className="gallery-layout"
            aria-controls="fellowship-gallery"
            aria-expanded={expanded}
            aria-label={
              expanded ? "Collapse fellowship gallery" : "Show all fellowships"
            }
            onClick={() => setExpanded(!expanded)}
          >
            {expanded ? <Rows size={18} /> : <SquaresFour size={18} />}
            <span>
              {expanded
                ? "Collapse"
                : `View all (${BUILT_IN_DECKS.length + decks.length})`}
            </span>
          </button>
          {!expanded && (
            <>
              <button
                aria-label="Previous fellowships"
                aria-controls="fellowship-gallery"
                disabled={galleryEdges.start}
                onClick={() => moveGallery(-1)}
              >
                <ArrowLeft size={19} />
              </button>
              <button
                aria-label="Next fellowships"
                aria-controls="fellowship-gallery"
                disabled={galleryEdges.end}
                onClick={() => moveGallery(1)}
              >
                <ArrowRight size={19} />
              </button>
            </>
          )}
        </div>
      </div>
      <div
        id="fellowship-gallery"
        className={`fellowship-gallery${expanded ? " expanded" : ""}`}
        ref={gallery}
        onKeyDown={browseDecks}
      >
        <DeckPicker
          value={activeDeck}
          onChange={(id) => {
            if (mode === "classic") selectDeck(id);
            else
              setSeats(
                seats.map((p, i) =>
                  i === active
                    ? {
                        deckId: id,
                        heroes: [...(describeDeck(id, decks)?.heroes ?? [])],
                      }
                    : p,
                ),
              );
          }}
          unavailable={unavailable}
          inspect={inspect}
          custom={decks}
          onBuild={onBuild}
        />
      </div>
      <div className="company-ready">
        <p className="company-note" aria-live="polite">
          <strong>
            {mode === "hotseat" && seats.length > 1
              ? `Player ${active + 1} · `
              : ""}
            {current?.name}
          </strong>
          <span>
            {current?.heroes.map((code) => card(code).name).join(" · ")}
          </span>
        </p>
        <a href="#quest-selection">
          Choose a quest <ArrowRight size={17} />
        </a>
      </div>
    </section>
  );
}
export function FellowshipSeats({
  s,
  dispatch,
  guestSeat,
  connectedSeats,
  reconnecting,
  online,
}: {
  guestSeat?: number;
  connectedSeats?: number[];
  reconnecting?: boolean;
  online?: React.ReactNode;
  s: GameState;
  dispatch: (action: Action) => unknown;
}) {
  const tabs = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = tabs.current?.querySelector<HTMLElement>(".seat-tab.selected");
    if (tabs.current && el)
      tabs.current.scrollTo({
        left: el.offsetLeft - tabs.current.offsetLeft,
        behavior: "instant",
      });
  }, [s.table?.active]);
  if (!s.table) return null;
  return (
    <section
      className={online ? "fellowship-seats with-online" : "fellowship-seats"}
      aria-label="Player seats"
    >
      {online}
      <div className="seat-section-heading">
        <span>
          <UsersThree size={17} /> THE COMPANY
        </span>
        <small>
          {guestSeat !== undefined
            ? "Your seat · Player " + (guestSeat + 1)
            : "Switch players to manage their fellowships"}
        </small>
      </div>
      <div
        ref={tabs}
        className="seat-tabs"
        role="group"
        aria-label="Switch active player"
      >
        {seatIndices(s).map((i) => {
          const p = seatView(s, i),
            code = p.startingHeroes[0],
            gone = s.table!.seats[i].eliminated,
            mine =
              guestSeat === undefined
                ? !connectedSeats?.includes(i)
                : guestSeat === i;
          return (
            <button
              key={i}
              className={`seat-tab ${activeSeat(s) === i ? "selected" : ""} ${gone ? "eliminated" : ""}`}
              aria-pressed={activeSeat(s) === i}
              aria-label={`Control ${seatName(s, i)}`}
              aria-keyshortcuts={String(i + 1)}
              title={`Control ${seatName(s, i)} · ${i + 1}`}
              disabled={
                reconnecting ||
                (!!s.choice && activeSeat(s) !== i) ||
                (guestSeat !== undefined && guestSeat !== i)
              }
              onClick={() => dispatch({ type: "SELECT_SEAT", seat: i })}
            >
              <div className="seat-portrait">
                <img src={imageUrl(card(code))} alt="" />
                {s.table!.first === i && (
                  <Crown
                    className="first-player-crown"
                    weight="fill"
                    size={16}
                    aria-label="First player"
                  />
                )}
              </div>
              <div className="seat-information">
                <span className="seat-eyebrow">
                  {gone
                    ? "ELIMINATED"
                    : reconnecting
                      ? "RECONNECTING"
                      : activeSeat(s) === i
                        ? mine
                          ? "IN YOUR HANDS"
                          : "PLAYING NOW"
                        : guestSeat === i
                          ? "YOUR SEAT"
                          : connectedSeats && !mine
                            ? i === 0
                              ? "HOST"
                              : connectedSeats.includes(i)
                                ? "CONNECTED"
                                : "HOST CONTROLS"
                            : s.table!.passed.includes(i)
                              ? "TURN COMPLETE"
                              : s.table!.turn === i
                                ? "AWAITING YOUR TURN"
                                : `FELLOWSHIP ${i + 1}`}
                </span>
                <strong>
                  Player {i + 1} · {seatName(s, i)}
                </strong>
                <div className="seat-counts">
                  <span title="Cards in hand">
                    <Cards size={13} /> {p.hand.length}
                  </span>
                  <span title="Cards in deck">
                    <Stack size={13} /> {p.deck.length}
                  </span>
                  <span title="Resources">
                    <Coins size={13} />{" "}
                    {p.heroes.reduce((n, h) => n + h.resources, 0)}
                  </span>
                  {engagedEnemies(s, i).length > 0 && (
                    <span title="Engaged enemies">
                      <Sword size={13} /> {engagedEnemies(s, i).length}
                    </span>
                  )}
                </div>
              </div>
              <div className="seat-threat">
                <Eye size={15} />
                <strong>{p.threat}</strong>
                <small>THREAT</small>
              </div>
            </button>
          );
        })}
      </div>
      <div className="company-status">
        <span>
          {s.choice
            ? `${seatName(s, activeSeat(s))} · Resolve the decision below`
            : `${seatName(s, s.table.turn)} · ${s.phase === "setup" ? "Choose an opening hand" : "Next in the turn order"}`}
        </span>
        <span>
          {allCharacters(s).filter((u) => u.committed).length} questing ·{" "}
          {playerOrder(s).length} active{" "}
          {playerOrder(s).length === 1 ? "deck" : "decks"}
        </span>
      </div>
    </section>
  );
}

export function CooperativeActions({
  s,
  dispatch,
}: {
  s: GameState;
  dispatch: (action: Action) => unknown;
}) {
  if (!s.table || s.phase === "setup") return null;
  const eowyn = allCharacters(s).find(
    (u) => u.code === "01007" && ownerOf(s, u) !== activeSeat(s),
  );
  const borrowed = allCharacters(s)
    .filter((u) => ownerOf(s, u) !== activeSeat(s))
    .flatMap((u) =>
      availableAbilities(s, u)
        .filter((a) => a.id)
        .map((a) => ({ u, a })),
    );
  if (!eowyn && !borrowed.length) return null;
  return (
    <div className="cooperative-section">
      <h3>Help the company</h3>
      <div className="cooperative-actions">
        {eowyn && (
          <button
            disabled={
              !!s.choice ||
              !!s.flow?.pending ||
              s.eowynUsed ||
              !s.hand.length ||
              s.status !== "playing" ||
              s.table.seats[activeSeat(s)].eliminated
            }
            onClick={() => dispatch({ type: "ABILITY", id: eowyn.id })}
          >
            Support Éowyn · Discard 1 for +1 willpower
          </button>
        )}
        {borrowed.map(({ u, a }) => (
          <button
            key={a.id}
            disabled={
              a.disabled ||
              !!s.choice ||
              !!s.flow?.pending ||
              s.status !== "playing" ||
              s.table!.seats[activeSeat(s)].eliminated
            }
            onClick={() =>
              dispatch({ type: "ABILITY", id: u.id, attachmentId: a.id })
            }
          >
            {a.label} · {card(u.code).name}
          </button>
        ))}
      </div>
    </div>
  );
}
