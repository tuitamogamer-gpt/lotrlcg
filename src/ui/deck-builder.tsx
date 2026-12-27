import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Check,
  Copy,
  DownloadSimple,
  Eye,
  MagnifyingGlass,
  Minus,
  PencilSimple,
  Plus,
  Trash,
  WarningCircle,
} from "@phosphor-icons/react";
import { card, imageUrl, plain } from "../game/cards";
import { normalizeSearchText } from "../search-text";
import "./deck-builder-browse.css";
import {
  DECK_CARDS,
  HERO_CARDS,
  costCurve,
  createDeckId,
  customId,
  deckProblems,
  deckSize,
  deckWarnings,
  legalSphere,
  parseRingsDbDeck,
  ringsDbId,
  sphereCounts,
  startingHeroLimit,
  startingThreat,
} from "../game/decks";
import type { CustomDeck } from "../game/decks";
import type { Card } from "../game/types";
import { BURGLAR_CONTRACT } from "../game/burglar-contract-support";
import { BurglarLootSelector } from "./burglar-contract";
import { Art, Sphere } from "./card-art";
import { CardProductNote, DeckProductNote } from "./product-note";
import { SupportSummary, playableProductNames } from "./support-summary";
import { cardProductInfo } from "../game/products";
import {
  messengerAlly,
  messengerThreat,
  SORROW_PLAYER,
} from "../game/land-sorrow-player";
import {
  clearDeckEditorDraft,
  readDeckEditorDraft,
  writeDeckEditorDraft,
} from "./deck-editor-draft";

const newDeck = (): CustomDeck => ({
  id: createDeckId(),
  name: "New deck",
  heroes: [],
  cards: {},
  updatedAt: Date.now(),
});

const deckCardTypes = [
  ...new Set(DECK_CARDS.map((c) => c.type_code.replaceAll("_", "-"))),
].sort();
const cardTypeLabels: Record<string, string> = {
  ally: "Allies",
  attachment: "Attachments",
  event: "Events",
  "player-side-quest": "Side quests",
  contract: "Contracts",
  treasure: "Treasures",
};

// Search the printed name, trait, release and code in any order. Cache the
// normalized text once, so changing the working deck does not rebuild it.
const searchText = new Map(
  [...HERO_CARDS, ...DECK_CARDS].map((c) => [
    c.code,
    normalizeSearchText(
      [c.name, c.traits, cardProductInfo(c).originLabel, c.code].join(" "),
    ),
  ]),
);
function matchesTerms(c: Card, terms: string[]) {
  const text = searchText.get(c.code)!;
  return terms.every((term) => text.includes(term));
}

const costOptions = ["0", "1", "2", "3", "4", "5+", "X"];
function costBand(c: Card) {
  const cost = c.printed_stats?.cost ?? c.cost;
  if (cost == null || cost === "") return "none";
  return Number(cost) >= 5 ? "5+" : String(cost);
}

function jumpTo(field: HTMLInputElement | null) {
  field?.focus({ preventScroll: true });
  field?.scrollIntoView({ block: "start" });
}

export default function DeckBuilder({
  decks,
  setDecks,
  inspect,
  notify,
  play,
}: {
  decks: CustomDeck[];
  setDecks: (decks: CustomDeck[]) => boolean;
  inspect: (c: Card) => void;
  notify: (message: string) => void;
  play: (id: string) => void;
}) {
  const [initialDraft] = useState(readDeckEditorDraft);
  const [editing, setEditing] = useState<CustomDeck | null>(
    initialDraft?.deck ?? null,
  );
  const [query, setQuery] = useState("");
  const [heroQuery, setHeroQuery] = useState("");
  const [cardLimit, setCardLimit] = useState(48);
  const [cardView, setCardView] = useState<"all" | "deck">("all");
  const [cardType, setCardType] = useState("all");
  const [cost, setCost] = useState("all");
  const heroSearch = useRef<HTMLInputElement>(null);
  const nameField = useRef<HTMLInputElement>(null);
  const cardSearch = useRef<HTMLInputElement>(null);
  const heroGallery = useRef<HTMLDivElement>(null);
  const cardList = useRef<HTMLDivElement>(null);
  const cardHeading = useRef<HTMLHeadingElement>(null);
  const pendingCardFocus = useRef<{ code?: string } | null>(null);
  useLayoutEffect(() => {
    const pending = pendingCardFocus.current;
    if (!pending) return;
    pendingCardFocus.current = null;
    const row = [
      ...(cardList.current?.querySelectorAll<HTMLElement>(
        "[data-deck-card-code]",
      ) ?? []),
    ].find((node) => node.dataset.deckCardCode === pending.code);
    const remove = row?.querySelector<HTMLButtonElement>(
      '[aria-label^="Remove one "]',
    );
    (remove ?? cardHeading.current)?.focus({ preventScroll: true });
  }, [editing, cardView]);
  useEffect(() => {
    if (heroGallery.current) heroGallery.current.scrollTop = 0;
  }, [heroQuery]);
  const [sphere, setSphere] = useState("all");
  const [product, setProduct] = useState("all");
  const [importText, setImportText] = useState("");
  const [importing, setImporting] = useState(false);
  const [report, setReport] = useState<string[]>(initialDraft?.report ?? []);
  const [restored, setRestored] = useState(!!initialDraft);
  const [draftStored, setDraftStored] = useState(true);
  const hasStoredDraft = useRef(!!initialDraft);
  useEffect(() => {
    if (!editing) return;
    const stored = writeDeckEditorDraft({
      version: 1,
      deck: editing,
      report,
      savedAt: Date.now(),
    });
    if (stored) hasStoredDraft.current = true;
    setDraftStored(stored);
  }, [editing, report]);
  const problems = useMemo(
    () => (editing ? deckProblems(editing) : []),
    [editing],
  );
  const size = editing ? deckSize(editing.cards) : 0;
  const contracts = editing
    ? Object.entries(editing.cards).filter(
        ([code, count]) => count > 0 && card(code).type_code === "contract",
      )
    : [];
  const warnings = useMemo(
    () => (editing ? deckWarnings(editing) : []),
    [editing],
  );
  const edit = (deck: CustomDeck) => {
    setRestored(false);
    setReport([]);
    setQuery("");
    setHeroQuery("");
    setCardLimit(48);
    setCardView("all");
    setCardType("all");
    setCost("all");
    setSphere("all");
    setProduct("all");
    setEditing({ ...deck, cards: { ...deck.cards }, heroes: [...deck.heroes] });
  };
  const save = () => {
    if (!editing) return;
    if (!decks.some((d) => d.id === editing.id) && decks.length >= 50) {
      notify(
        "Your deck shelf holds 50 decks. Delete a deck before saving another.",
      );
      return;
    }
    const deck = {
      ...editing,
      name: editing.name.trim() || "Untitled deck",
      updatedAt: Date.now(),
    };
    const others = decks.filter((d) => d.id !== deck.id);
    const persisted = setDecks([deck, ...others]);
    if (!persisted) {
      notify(
        "Could not save this deck on this device. Your unfinished changes remain open.",
      );
      return;
    }
    if (!clearDeckEditorDraft() && hasStoredDraft.current) {
      notify(
        "Your deck is saved, but its unfinished copy could not be cleared. Your changes remain open.",
      );
      return;
    }
    hasStoredDraft.current = false;
    setEditing(null);
    setReport([]);
    setRestored(false);
    notify(`${deck.name} ${problems.length ? "saved as a draft" : "saved"}.`);
  };
  const cancel = () => {
    if (!clearDeckEditorDraft() && hasStoredDraft.current) {
      notify(
        "Could not discard the unfinished changes on this device. They remain open.",
      );
      return;
    }
    hasStoredDraft.current = false;
    setEditing(null);
    setReport([]);
    setRestored(false);
  };
  const remove = (deck: CustomDeck) => {
    if (!confirm(`Delete ${deck.name}? This cannot be undone.`)) return;
    if (!setDecks(decks.filter((d) => d.id !== deck.id)))
      notify(
        "Could not save the deletion to this device. It may return after reload.",
      );
  };
  const copy = (deck: CustomDeck) => {
    const suffix = " (copy)";
    edit({
      ...deck,
      id: createDeckId(),
      name: `${(deck.name.trim() || "Untitled deck").slice(0, 60 - suffix.length)}${suffix}`,
      heroes: [...deck.heroes],
      cards: { ...deck.cards },
      ...(deck.loot ? { loot: [...deck.loot] } : {}),
      updatedAt: Date.now(),
    });
  };
  const setCount = (code: string, n: number) => {
    if (!editing) return;
    const cards = { ...editing.cards };
    if (n <= 0) delete cards[code];
    else cards[code] = Math.min(3, card(code).deck_limit ?? 3, n);
    setEditing({ ...editing, cards });
  };
  const toggleHero = (code: string) => {
    if (!editing) return;
    const heroes = editing.heroes.includes(code)
      ? editing.heroes.filter((h) => h !== code)
      : editing.heroes.length < startingHeroLimit(editing.cards)
        ? [...editing.heroes, code]
        : editing.heroes;
    setEditing({ ...editing, heroes });
  };
  const importDeck = async () => {
    if (importing) return;
    const id = ringsDbId(importText);
    if (!id) {
      notify(
        "Paste a RingsDB decklist link, for example ringsdb.com/decklist/view/12345.",
      );
      return;
    }
    setImporting(true);
    setReport([]);
    try {
      const res = await fetch(
        `https://ringsdb.com/api/public/decklist/${id}.json`,
        {
          signal: AbortSignal.timeout(12000),
        },
      );
      if (!res.ok) throw new Error(`RingsDB answered ${res.status}.`);
      const result = parseRingsDbDeck(
        await res.json(),
        `https://ringsdb.com/decklist/view/${id}`,
      );
      const lines = [
        `${result.deck.name}: ${deckSize(result.deck.cards)} supported cards and ${result.deck.heroes.length} supported heroes imported.`,
        ...result.heroesDropped.map(
          (h) => `Hero left out (unsupported or beyond the hero limit): ${h}.`,
        ),
        ...result.unsupported.map(
          (u) =>
            `${u.quantity} × ${u.name} skipped (automated play is not available yet).`,
        ),
        ...result.adjustments,
      ];
      setReport(lines);
      setRestored(false);
      setEditing(result.deck);
      setQuery("");
      setHeroQuery("");
      setCardLimit(48);
      setCardView("all");
      setCardType("all");
      setCost("all");
      setSphere("all");
      setProduct("all");
      setImportText("");
    } catch (e) {
      notify(
        e instanceof Error && e.message.startsWith("RingsDB")
          ? e.message
          : "RingsDB could not be reached. Public decklists only; private decks cannot be imported.",
      );
    } finally {
      setImporting(false);
    }
  };
  if (editing) {
    const cardTerms = normalizeSearchText(query).split(" ");
    const heroTerms = normalizeSearchText(heroQuery).split(" ");
    const visible = DECK_CARDS.filter(
      (c) =>
        (cardView === "all" || (editing.cards[c.code] ?? 0) > 0) &&
        (cardType === "all" || c.type_code.replaceAll("_", "-") === cardType) &&
        (sphere === "all" ||
          (sphere === "heroes"
            ? legalSphere(c.code, editing.heroes)
            : c.sphere_code === sphere)) &&
        (cost === "all" || costBand(c) === cost) &&
        (product === "all" || cardProductInfo(c).originLabel === product) &&
        matchesTerms(c, cardTerms),
    );
    const matchingHeroes = HERO_CARDS.filter((h) => matchesTerms(h, heroTerms));
    const visibleHeroes = [
      ...HERO_CARDS.filter((h) => editing.heroes.includes(h.code)),
      ...matchingHeroes.filter((h) => !editing.heroes.includes(h.code)),
    ];
    const clearCardFilters = () => {
      setQuery("");
      setSphere("all");
      setProduct("all");
      setCardType("all");
      setCost("all");
      setCardLimit(48);
      jumpTo(cardSearch.current);
    };
    const spheres = sphereCounts(editing.cards);
    // Keep variable costs and cards without a printed cost out of the zero bin.
    const entries = Object.entries(editing.cards);
    const messengers = editing.cards[SORROW_PLAYER.king]
      ? entries
          .filter(
            ([code, n]) =>
              n > 0 &&
              messengerAlly(card(code)) &&
              !editing.heroes.some((h) => card(h).name === card(code).name),
          )
          .map(([code]) => `${card(code).name} (+${messengerThreat(code)})`)
      : null;
    const curve = costCurve(
      Object.fromEntries(
        entries.filter(
          ([code]) => !["X", "none"].includes(costBand(card(code))),
        ),
      ),
    );
    const variable = entries.reduce(
      (total, [code, n]) => total + (costBand(card(code)) === "X" ? n : 0),
      0,
    );
    if (variable) curve.push(variable);
    const peak = Math.max(1, ...curve);
    return (
      <main
        id="main-content"
        tabIndex={-1}
        className="content-page deck-builder"
      >
        <div className="page-heading editor-heading">
          <div>
            <label className="deck-name-field">
              <span>Deck name</span>
              <input
                ref={nameField}
                value={editing.name}
                maxLength={60}
                onChange={(e) =>
                  setEditing({ ...editing, name: e.target.value })
                }
                aria-label="Deck name"
              />
            </label>
          </div>
          <div className="builder-actions">
            <button className="secondary" onClick={cancel}>
              Cancel
            </button>
            <button className="primary" onClick={save}>
              {problems.length ? "Save draft" : "Save deck"} <Check size={16} />
            </button>
          </div>
        </div>
        <div className="builder-help">
          <details>
            <summary>Deckbuilding rules</summary>
            <p>
              Choose one to three heroes and at least 50 player cards. Include
              up to three copies of each card unless its printed limit is lower.
              Match your heroes’ spheres or plan another way to pay for cards.
              You can include one contract. It starts in play and does not count
              toward the 50 cards. Save before closing this tab to keep your
              changes.
            </p>
          </details>
        </div>
        {restored && (
          <div className="import-report" role="status">
            <p>
              Your unfinished deck has been restored. Save it to add it to your
              decks, or cancel to discard these changes.
            </p>
          </div>
        )}
        {!draftStored && (
          <div className="import-report" role="status">
            <p>
              Your unfinished changes could not be kept in this tab. Save the
              deck before leaving.
            </p>
          </div>
        )}
        {report.length > 0 && (
          <div className="import-report" role="status">
            {report.map((line, i) => (
              <p key={i}>{line}</p>
            ))}
          </div>
        )}
        <section className="builder-heroes" aria-label="Heroes">
          <div className="builder-hero-status">
            <h2>
              Heroes · {editing.heroes.length}/
              {startingHeroLimit(editing.cards)}
              {editing.heroes.length > 0 &&
                ` · ${startingThreat(editing.heroes)} ${messengers ? "threat before setup" : "starting threat"}`}
            </h2>
            {editing.heroes.map((code) => {
              const hero = card(code);
              return (
                <button
                  key={code}
                  onClick={() => inspect(hero)}
                  aria-label={`Inspect selected hero ${hero.name}`}
                >
                  <Sphere sphere={hero.sphere_code} />
                  {hero.name}
                </button>
              );
            })}
            <button
              className="builder-skip"
              onClick={() => jumpTo(cardSearch.current)}
            >
              Find cards <ArrowDown size={16} />
            </button>
          </div>
          {messengers && (
            <div className="import-report">
              <p>
                <strong>Messenger of the King</strong> lets you choose a unique,
                non-neutral ally from your deck during setup.
              </p>
              <p>
                {messengers.length
                  ? `Possible allies and added threat include ${messengers.join(", ")}.`
                  : "Add an eligible ally with a different name from your heroes."}
              </p>
            </div>
          )}
          <div className="builder-hero-toolbar">
            <label className="search-field">
              <MagnifyingGlass size={19} aria-hidden="true" />
              <input
                ref={heroSearch}
                type="search"
                aria-label="Search heroes"
                placeholder="Hero name, trait, release or code…"
                value={heroQuery}
                onChange={(event) => setHeroQuery(event.target.value)}
              />
            </label>
            {heroQuery && (
              <span role="status">
                {matchingHeroes.length}{" "}
                {matchingHeroes.length === 1 ? "hero matches" : "heroes match"}
              </span>
            )}
            {heroQuery && (
              <button
                className="secondary"
                onClick={() => {
                  setHeroQuery("");
                  heroSearch.current?.focus();
                }}
              >
                Clear hero search
              </button>
            )}
          </div>
          {matchingHeroes.length === 0 && (
            <p className="builder-browse-empty" role="status">
              No heroes match this search.{" "}
              {editing.heroes.length > 0
                ? "Your selected heroes remain available below."
                : "Try another name, trait or release, or clear the search."}
            </p>
          )}
          <div className="builder-hero-grid" ref={heroGallery}>
            {visibleHeroes.map((h) => {
              const on = editing.heroes.includes(h.code);
              return (
                <div
                  key={h.code}
                  data-card-code={h.code}
                  className={`builder-hero ${on ? "is-selected" : ""}`}
                >
                  <button
                    aria-pressed={on}
                    aria-label={`${on ? "Remove" : "Add"} ${h.name}`}
                    aria-description={`${h.sphere_code} · ${h.pack_name}`}
                    onClick={() => toggleHero(h.code)}
                    disabled={
                      !on &&
                      (editing.heroes.length >=
                        startingHeroLimit(editing.cards) ||
                        editing.heroes.some(
                          (code) => card(code).name === h.name,
                        ))
                    }
                    title={
                      !on &&
                      editing.heroes.some((code) => card(code).name === h.name)
                        ? "A version of this unique hero is already selected."
                        : undefined
                    }
                  >
                    <Art c={h} />
                    <span>
                      <Sphere sphere={h.sphere_code} /> {h.name}
                      <small>{h.threat} threat</small>
                      <CardProductNote c={h} />
                    </span>
                    {on && <Check size={22} weight="bold" />}
                  </button>
                  <button
                    className="text-link"
                    aria-label="Read card"
                    title={`Read ${h.name}`}
                    onClick={() => inspect(h)}
                  >
                    <Eye size={24} />
                  </button>
                </div>
              );
            })}
          </div>
        </section>
        {!!editing.cards[BURGLAR_CONTRACT] && (
          <BurglarLootSelector
            loot={editing.loot ?? []}
            onChange={(loot) => setEditing({ ...editing, loot })}
            inspect={inspect}
          />
        )}
        <div className="builder-body">
          <section className="builder-cards" aria-label="Cards">
            <div
              className="builder-card-views"
              role="group"
              aria-label="Card collection view"
            >
              <button
                className="secondary"
                aria-label="All supported cards"
                aria-description={`${DECK_CARDS.length} supported card designs`}
                aria-pressed={cardView === "all"}
                onClick={() => {
                  setCardView("all");
                  setCardLimit(48);
                }}
              >
                Collection <small>{DECK_CARDS.length} designs</small>
              </button>
              <button
                className="secondary"
                aria-label="In your deck"
                aria-description={`${Object.keys(editing.cards).length} card designs, ${size} total cards`}
                aria-pressed={cardView === "deck"}
                onClick={() => {
                  setCardView("deck");
                  setCardLimit(48);
                }}
              >
                In your deck{" "}
                <small>
                  {Object.keys(editing.cards).length} designs · {size} cards
                </small>
              </button>
            </div>
            <h3
              className="builder-card-browser-heading"
              ref={cardHeading}
              tabIndex={-1}
            >
              {cardView === "deck"
                ? "Cards in your deck"
                : "Browse supported cards"}
            </h3>
            <div className="library-toolbar">
              <label className="search-field">
                <MagnifyingGlass size={19} />
                <input
                  ref={cardSearch}
                  aria-label="Search cards"
                  placeholder="Name, trait, release or code…"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setCardLimit(48);
                  }}
                />
              </label>
              <select
                aria-label="Filter sphere"
                value={sphere}
                onChange={(e) => {
                  setSphere(e.target.value);
                  setCardLimit(48);
                }}
              >
                <option value="all">All spheres</option>
                <option value="heroes">Hero match</option>
                {[
                  "leadership",
                  "tactics",
                  "spirit",
                  "lore",
                  "neutral",
                  "baggins",
                  "fellowship",
                ].map((v) => (
                  <option key={v} value={v}>
                    {v[0].toUpperCase() + v.slice(1)}
                  </option>
                ))}
              </select>
              <select
                aria-label="Filter resource cost"
                value={cost}
                onChange={(event) => {
                  setCost(event.target.value);
                  setCardLimit(48);
                }}
              >
                <option value="all">All costs</option>
                {costOptions.map((price) => (
                  <option key={price} value={price}>
                    Cost {price}
                  </option>
                ))}
                <option value="none">No cost printed</option>
              </select>
              <select
                aria-label="Filter deck card type"
                value={cardType}
                onChange={(event) => {
                  setCardType(event.target.value);
                  setCardLimit(48);
                }}
              >
                <option value="all">All card types</option>
                {deckCardTypes.map((type) => (
                  <option key={type} value={type}>
                    {cardTypeLabels[type] ?? type.replaceAll("-", " ")}
                  </option>
                ))}
              </select>
              <select
                aria-label="Filter playable card product"
                value={product}
                onChange={(e) => {
                  setProduct(e.target.value);
                  setCardLimit(48);
                }}
              >
                <option value="all">All releases</option>
                {playableProductNames.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </div>
            <div className="builder-results">
              <span role="status">
                {visible.length > cardLimit && `Showing ${cardLimit} of `}
                {visible.length} {visible.length === 1 ? "card" : "cards"}
                {sphere === "heroes" &&
                  (editing.heroes.length
                    ? " · Hero spheres and neutral"
                    : " · Neutral until you choose heroes")}
              </span>
              {(query ||
                sphere !== "all" ||
                cost !== "all" ||
                product !== "all" ||
                cardType !== "all") && (
                <button className="secondary" onClick={clearCardFilters}>
                  Clear card filters
                </button>
              )}
            </div>
            <div className="builder-card-list" ref={cardList}>
              {cardView === "deck" &&
              Object.keys(editing.cards).length === 0 ? (
                <div className="builder-browse-empty" role="status">
                  <h4>Your deck has no cards yet.</h4>
                  <p>Add cards from the supported collection to begin.</p>
                  <button
                    className="secondary"
                    onClick={() => {
                      setCardView("all");
                      clearCardFilters();
                    }}
                  >
                    Browse supported cards
                  </button>
                </div>
              ) : (
                visible.length === 0 && (
                  <p role="status">
                    {cardView === "deck"
                      ? "No cards in your deck match these filters."
                      : "No cards match these filters."}{" "}
                    Try a different name or clear the filters.
                  </p>
                )
              )}
              {visible.slice(0, cardLimit).map((c) => {
                const n = editing.cards[c.code] ?? 0;
                const legal = legalSphere(c.code, editing.heroes);
                return (
                  <div
                    key={c.code}
                    data-card-code={c.code}
                    data-deck-card-code={c.code}
                    className={`builder-card ${n ? "in-deck" : ""} ${legal ? "" : "not-legal"}`}
                  >
                    <button
                      className="builder-card-info"
                      onClick={() => inspect(c)}
                      title={plain(c.text)}
                    >
                      <Art c={c} />
                      <span>
                        <strong>{c.name}</strong>
                        <small>
                          <Sphere sphere={c.sphere_code} /> {c.type_code}
                          {c.type_code === "contract"
                            ? " · starts in play"
                            : c.cost === undefined
                              ? ""
                              : ` · cost ${c.cost}`}
                          {!legal && " · no matching hero"}
                        </small>
                        <CardProductNote c={c} />
                      </span>
                    </button>
                    <span
                      className="builder-counter"
                      role="group"
                      aria-label={`${c.name} copies`}
                    >
                      <button
                        aria-label={`Remove one ${c.name}`}
                        disabled={!n}
                        onClick={() => {
                          if (cardView === "deck" && n === 1) {
                            const index = visible.findIndex(
                              (entry) => entry.code === c.code,
                            );
                            const neighbor =
                              visible[index + 1] ?? visible[index - 1];
                            pendingCardFocus.current = { code: neighbor?.code };
                          }
                          setCount(c.code, n - 1);
                        }}
                      >
                        <Minus size={14} />
                      </button>
                      <strong key={n}>{n}</strong>
                      <button
                        aria-label={`Add one ${c.name}`}
                        disabled={n >= Math.min(3, c.deck_limit ?? 3)}
                        onClick={() => setCount(c.code, n + 1)}
                      >
                        <Plus size={14} />
                      </button>
                    </span>
                  </div>
                );
              })}
            </div>
            {visible.length > cardLimit && (
              <button
                className="secondary builder-show-more"
                onClick={() => setCardLimit((count) => count + 48)}
              >
                Show more deck cards <Plus size={16} />
              </button>
            )}
          </section>
          <aside
            id="deck-summary"
            tabIndex={-1}
            className="builder-summary"
            aria-label="Deck summary"
          >
            <button
              className="text-link builder-return"
              onClick={() => nameField.current?.focus()}
            >
              <PencilSimple size={16} /> Name &amp; save
            </button>
            <h2>
              {size} <span>/ 50 cards</span>
            </h2>
            <div className="builder-meter" aria-hidden="true">
              <i style={{ transform: `scaleX(${Math.min(size / 50, 1)})` }} />
            </div>
            {contracts.length > 0 && (
              <p className="builder-note" data-deck-contracts>
                Contract ·{" "}
                {contracts.map(([code]) => card(code).name).join(", ")}
                <br />
                Starts in play, separate from your draw deck.
                {!!editing.cards[BURGLAR_CONTRACT] && (
                  <>
                    <br />
                    Loot deck · {editing.loot?.length ?? 0} / 14 attachments
                  </>
                )}
              </p>
            )}
            <DeckProductNote deck={editing} />
            <div className="builder-spheres">
              {Object.entries(spheres).map(([s, n]) => (
                <span key={s}>
                  <Sphere sphere={s} /> {n}
                </span>
              ))}
            </div>
            <h3>Resource cost</h3>
            <div className="builder-curve" aria-label="Cost curve">
              {curve.map((n, cost) => (
                <span
                  key={cost}
                  title={`${n} cards costing ${costOptions[cost]}`}
                >
                  <i style={{ height: `${(n / peak) * 68}%` }}>
                    {n > 0 && <span>{n}</span>}
                  </i>
                  <small>{costOptions[cost]}</small>
                </span>
              ))}
            </div>
            <div className="builder-jumps">
              <button
                className="text-link"
                onClick={() => jumpTo(heroSearch.current)}
              >
                <ArrowUp size={16} /> Heroes
              </button>
              <button
                className="text-link"
                onClick={() => jumpTo(cardSearch.current)}
              >
                <ArrowUp size={16} /> Cards
              </button>
            </div>
            <ul className="builder-problems">
              {problems.length === 0 ? (
                <li className="is-ok">
                  <Check size={15} /> This deck follows the deckbuilding rules.
                </li>
              ) : (
                problems.map((p) => (
                  <li key={p}>
                    <WarningCircle size={15} /> {p}
                  </li>
                ))
              )}
              {warnings.map((p) => (
                <li key={p}>
                  <WarningCircle size={15} /> {p}
                </li>
              ))}
            </ul>
            <div className="builder-deck-list">
              {Object.entries(editing.cards)
                .sort((a, b) => card(a[0]).name.localeCompare(card(b[0]).name))
                .map(([code, n]) => (
                  <button key={code} onClick={() => inspect(card(code))}>
                    <span>{n} ×</span> {card(code).name}
                  </button>
                ))}
            </div>
          </aside>
        </div>
        <SupportSummary />
        <a className="builder-mobile-status" href="#deck-summary">
          <span>
            <strong>{size} / 50 cards</strong>
            <small>
              {editing.heroes.length} / {startingHeroLimit(editing.cards)}{" "}
              heroes ·{" "}
              {problems.length
                ? `${problems.length} ${problems.length === 1 ? "issue" : "issues"}`
                : "Ready to save"}
            </small>
          </span>
          <span>
            Review deck <ArrowRight size={17} />
          </span>
        </a>
      </main>
    );
  }
  return (
    <main id="main-content" tabIndex={-1} className="content-page deck-builder">
      <div className="page-heading">
        <div>
          <h1>Your decks</h1>
          <p>Decks saved on this device.</p>
        </div>
        <button
          className="primary"
          disabled={importing}
          onClick={() => edit(newDeck())}
        >
          <Plus size={16} /> New deck
        </button>
      </div>
      <div className="shelf-layout">
        <section className="import-panel" aria-label="Import from RingsDB">
          <h2>
            <DownloadSimple size={18} /> Import from RingsDB
          </h2>
          <p>
            Paste a public decklist. You can replace unsupported cards in the
            editor.
          </p>
          <form
            className="import-form"
            onSubmit={(e) => {
              e.preventDefault();
              void importDeck();
            }}
          >
            <input
              aria-label="RingsDB decklist link"
              placeholder="https://ringsdb.com/decklist/view/…"
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
            />
            <button
              className="secondary"
              disabled={importing || !importText.trim()}
            >
              {importing ? "Importing…" : "Import"}
            </button>
          </form>
        </section>
        {decks.length === 0 ? (
          <button
            className="shelf-empty"
            disabled={importing}
            onClick={() => edit(newDeck())}
          >
            <span className="blank-deck" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <span>
              <strong>Build your first deck</strong>
              Choose your heroes and assemble a deck of at least 50 cards.
              <span className="shelf-start">
                Choose heroes <ArrowRight size={18} />
              </span>
            </span>
          </button>
        ) : (
          <div className="deck-shelf">
            {decks.map((d) => {
              const issues = deckProblems(d);
              return (
                <article
                  key={d.id}
                  className={`deck-shelf-item ${issues.length ? "has-problems" : ""}`}
                >
                  <div className="deck-shelf-heroes">
                    {d.heroes.map((h) => (
                      <img
                        key={h}
                        src={imageUrl(card(h))}
                        alt=""
                        loading="lazy"
                      />
                    ))}
                  </div>
                  <div className="deck-shelf-body">
                    <h3>{d.name}</h3>
                    <p>
                      {d.heroes.map((h) => card(h).name).join(" · ") ||
                        "No heroes yet"}
                      <br />
                      {deckSize(d.cards)} cards
                      {d.source && " · imported list"}
                    </p>
                    <DeckProductNote deck={d} compact />
                    {issues.length > 0 && (
                      <small className="deck-shelf-warning">
                        <WarningCircle size={13} /> {issues[0]}
                      </small>
                    )}
                  </div>
                  <div className="deck-shelf-actions">
                    <button
                      className="primary"
                      disabled={issues.length > 0}
                      onClick={() => play(customId(d))}
                    >
                      Play <ArrowRight size={15} />
                    </button>
                    <button
                      className="secondary"
                      disabled={importing}
                      onClick={() => edit(d)}
                    >
                      Edit
                    </button>
                    <button
                      className="secondary"
                      aria-label={`Copy ${d.name}`}
                      disabled={importing || decks.length >= 50}
                      title={
                        decks.length >= 50
                          ? "Delete a deck before copying another; this shelf holds 50 decks."
                          : undefined
                      }
                      onClick={() => copy(d)}
                    >
                      <Copy size={15} /> Copy
                    </button>
                    <button
                      className="text-link"
                      onClick={() => remove(d)}
                      aria-label={`Delete ${d.name}`}
                    >
                      <Trash size={15} /> Delete
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
      <SupportSummary />
    </main>
  );
}
