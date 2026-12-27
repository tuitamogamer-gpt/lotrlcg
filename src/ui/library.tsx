import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import {
  ArrowCounterClockwise,
  ArrowUp,
  Check,
  Coins,
  Eye,
  Feather,
  Flag,
  Heart,
  ListBullets,
  MagnifyingGlass,
  Plus,
  Scales,
  Shield,
  SquaresFour,
  Sword,
  X,
} from "@phosphor-icons/react";
import { cards, playerCards } from "../game/cards";
import { isScriptedCard, loadCatalog } from "../game/catalog";
import { PRODUCTS, cardProductInfo } from "../game/products";
import type { Card } from "../game/types";
import type { ChooseAdventure } from "./scenario-archive";
import { Art, Sphere } from "./card-art";
import "./catalog.css";
import { CardComparison, indexCards, findCards } from "./library-compare";
import { SupportSummary } from "./support-summary";
const ScenarioArchive = lazy(() => import("./scenario-archive"));
const AlepLibrary = lazy(() => import("./alep-library"));

const sections = [
  ["all", "All cards"],
  ["players", "Player cards"],
  ["heroes", "Heroes"],
  ["encounters", "Encounters & quests"],
  ["scenarios", "Scenario lists"],
  ["alep", "ALeP"],
] as const;
const alphabetical = new Intl.Collator("en", {
  sensitivity: "base",
  numeric: true,
});

const playerTypes = new Set([
  "hero",
  "ally",
  "attachment",
  "event",
  "contract",
  "player-side-quest",
  "player_side_quest",
  "treasure",
]);

const readings = [
  ["cost", "Cost", Coins],
  ["threat", "Threat", Eye],
  ["willpower", "Willpower", Feather],
  ["attack", "Attack", Sword],
  ["defense", "Defense", Shield],
  ["health", "Hit points", Heart],
  ["quest", "Quest points", Flag],
] as const;
type Reading = (typeof readings)[number][0];

function printed(card: Card, key: Reading) {
  // A quest's "cost" field is its stage, not a resource payment.
  if (key === "cost" && card.type_code === "quest") return;
  return card.printed_stats?.[key] ?? card[key];
}

function PrintedStats({ card }: { card: Card }) {
  const visible = readings.flatMap(([key, label, Icon]) => {
    const value = printed(card, key);
    if (value == null || value === "") return [];
    const name =
      key === "threat" && card.type_code === "hero" ? "Threat cost" : label;
    const description = `${name} ${value}`;
    return [
      <span
        key={key}
        data-stat={key}
        role="img"
        aria-label={description}
        title={description}
      >
        <Icon weight="duotone" size={16} aria-hidden="true" />
        {value}
      </span>,
    ];
  });
  return visible.length ? (
    <span className="library-stats">{visible}</span>
  ) : null;
}

function rank(card: Card, key: Reading) {
  const value = printed(card, key);
  // Keep missing, variable and nonnumeric values after all numeric entries.
  if (value == null || value === "" || !Number.isFinite(Number(value)))
    return Infinity;
  return (key === "cost" || key === "threat" ? 1 : -1) * Number(value);
}

export default function Library({
  inspect,
  notify,
  initialProduct = "all",
  chooseAdventure,
}: {
  inspect: (c: Card) => void;
  notify: (s: string) => void;
  initialProduct?: string;
  chooseAdventure?: ChooseAdventure;
}) {
  const [catalog, setCatalog] = useState<Card[]>(playerCards);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState("");
  const [sphere, setSphere] = useState("all");
  const [type, setType] = useState("all");
  const [product, setProduct] = useState(initialProduct);
  const [edition, setEdition] = useState("all");
  const [section, setSection] = useState("all");
  const [scripted, setScripted] = useState(false);
  const [scenarioReset, setScenarioReset] = useState(0);
  const [limit, setLimit] = useState(32);
  const [list, setList] = useState(false);
  const [order, setOrder] = useState("default");
  const [picks, setPicks] = useState<string[]>([]);
  const [comparing, setComparing] = useState(false);
  const search = useRef<HTMLInputElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const pairAction = useRef<HTMLButtonElement>(null);
  function findAgain() {
    search.current?.focus();
    search.current?.select();
    search.current?.scrollIntoView({ block: "center" });
  }
  function browse(event: KeyboardEvent<HTMLElement>) {
    if (
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      event.nativeEvent.isComposing
    )
      return;
    const target = event.target;
    if (
      !(target instanceof HTMLElement) ||
      target.closest("dialog, select, textarea, [contenteditable]")
    )
      return;
    if (target === search.current) {
      if (event.key === "Escape" && query) {
        event.preventDefault();
        setQuery("");
        setLimit(32);
      } else if (
        (event.key === "ArrowDown" || event.key === "Enter") &&
        found.length &&
        grid.current
      ) {
        event.preventDefault();
        grid.current.querySelector<HTMLButtonElement>(".catalog-card")?.focus();
      }
      return;
    }
    if (target instanceof HTMLInputElement) return;
    if (
      event.key === "/" ||
      (event.key === "Escape" && grid.current?.contains(target))
    ) {
      event.preventDefault();
      findAgain();
      return;
    }
    if (
      !grid.current ||
      !target.matches(".catalog-card") ||
      !event.key.startsWith("Arrow")
    )
      return;
    const buttons = Array.from(
      grid.current.querySelectorAll<HTMLButtonElement>(".catalog-card"),
    );
    const index = buttons.findIndex((button) => button === target);
    const columns = getComputedStyle(grid.current).gridTemplateColumns.split(
      " ",
    ).length;
    const offset =
      event.key === "ArrowUp"
        ? -columns
        : event.key === "ArrowDown"
          ? columns
          : event.key === "ArrowLeft"
            ? -1
            : 1;
    event.preventDefault();
    if (index + offset < 0) findAgain();
    else buttons[index + offset]?.focus();
  }
  const byCode = useMemo(
    () => new Map(catalog.map((c) => [c.code, c])),
    [catalog],
  );
  const selected = picks.flatMap((code) => byCode.get(code) ?? []);
  const togglePick = (card: Card) => {
    setPicks((current) => {
      const active = current.filter((code) => byCode.has(code));
      if (active.includes(card.code))
        return active.filter((code) => code !== card.code);
      return active.length < 2 ? [...active, card.code] : active;
    });
  };
  const inspectCard = (c: Card) =>
    // Rulesheets have a placeholder in the snapshot and full text in the registry.
    inspect(c.type_code === "rules" ? (cards[c.code] ?? c) : c);
  useEffect(() => {
    let ignore = false;
    loadCatalog()
      .then((data) => {
        if (!ignore) {
          setCatalog(data);
          setFailed(false);
        }
      })
      .catch(() => {
        if (!ignore) setFailed(true);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, []);
  const refresh = async () => {
    setLoading(true);
    try {
      const data = await loadCatalog(true);
      setCatalog(data);
      setFailed(false);
      notify(
        `Library reloaded: ${data.length.toLocaleString()} official card records.`,
      );
    } catch {
      setFailed(true);
      notify(
        "The full snapshot could not load. The cards already on screen remain available.",
      );
    } finally {
      setLoading(false);
    }
  };
  const origins = useMemo(
    () => new Map(catalog.map((c) => [c.code, cardProductInfo(c)])),
    [catalog],
  );
  const types = useMemo(
    () => [...new Set(catalog.map((c) => c.type_code))].sort(),
    [catalog],
  );
  const spheres = useMemo(
    () => [...new Set(catalog.map((c) => c.sphere_code))].sort(),
    [catalog],
  );
  const searchIndex = useMemo(() => indexCards(catalog), [catalog]);
  const matches = useMemo(
    () => findCards(searchIndex, query),
    [searchIndex, query],
  );
  const found = useMemo(() => {
    const result = matches.filter(
      (c) =>
        (sphere === "all" || c.sphere_code === sphere) &&
        (type === "all" || c.type_code === type) &&
        (section === "all" ||
          (section === "heroes"
            ? c.type_code === "hero"
            : section === "players"
              ? playerTypes.has(c.type_code)
              : !playerTypes.has(c.type_code))) &&
        (edition === "all" ||
          (edition === "nightmare" ? c.nightmare : !c.nightmare)) &&
        (product === "all" ||
          origins.get(c.code)?.availableIn.some((p) => p.id === product)) &&
        (!scripted || isScriptedCard(c)),
    );
    if (order === "name")
      result.sort((a, b) => alphabetical.compare(a.name, b.name));
    if (order === "pack")
      result.sort((a, b) =>
        alphabetical.compare(a.pack_name ?? "", b.pack_name ?? ""),
      );
    const stat = readings.find(([key]) => key === order)?.[0];
    if (stat) result.sort((a, b) => rank(a, stat) - rank(b, stat));
    return result;
  }, [
    matches,
    sphere,
    type,
    section,
    edition,
    product,
    origins,
    scripted,
    order,
  ]);
  const clear = () => {
    setScenarioReset((value) => value + 1);
    setQuery("");
    setSphere("all");
    setType("all");
    setProduct("all");
    setEdition("all");
    setScripted(false);
    setLimit(32);
  };
  if (section === "alep")
    return (
      <main id="main-content" tabIndex={-1} className="content-page library">
        <button className="text-link" onClick={() => setSection("all")}>
          Back to card library
        </button>
        <Suspense fallback={<p role="status">Loading community library…</p>}>
          <AlepLibrary
            catalog={catalog}
            inspect={inspect}
            ready={!loading && !failed}
          />
        </Suspense>
      </main>
    );
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="content-page library"
      onKeyDown={browse}
    >
      <div className="page-heading">
        <div>
          <h1>Card library</h1>
        </div>
        <button
          className="secondary"
          aria-label={loading ? "Loading cards…" : "Reload library"}
          title={loading ? "Loading cards…" : "Reload library"}
          disabled={loading}
          onClick={() => void refresh()}
        >
          <ArrowCounterClockwise size={24} />
        </button>
      </div>
      {failed && (
        <p className="catalog-load-error" role="status">
          The complete snapshot could not load. Showing the available cached
          cards.{" "}
          <button className="text-link" onClick={() => void refresh()}>
            Try again
          </button>
        </p>
      )}
      <div
        className="catalog-sections"
        role="group"
        aria-label="Content category"
      >
        {sections.map(([id, title]) => (
          <button
            key={id}
            className="secondary"
            aria-pressed={section === id}
            onClick={() => {
              setSection(id);
              setType("all");
              if (id === "scenarios") {
                setSphere("all");
                setScripted(false);
              }
              setLimit(32);
            }}
          >
            {title}
          </button>
        ))}
      </div>
      <div
        className="catalog-controls"
        role="search"
        aria-label="Archive filters"
      >
        <div className="library-toolbar">
          <label className="search-field">
            <MagnifyingGlass size={19} />
            <input
              ref={search}
              aria-keyshortcuts="/"
              aria-label={
                section === "scenarios" ? "Search scenarios" : "Search cards"
              }
              placeholder={
                section === "scenarios"
                  ? "Search scenario or campaign titles…"
                  : "Name, code, trait or rules text…"
              }
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setLimit(32);
              }}
            />
            <kbd aria-hidden="true">/</kbd>
          </label>
          {section !== "scenarios" && (
            <>
              <select
                aria-label="Filter sphere"
                value={sphere}
                onChange={(e) => {
                  setSphere(e.target.value);
                  setLimit(32);
                }}
              >
                <option value="all">All spheres</option>
                {spheres.map((v) => (
                  <option key={v} value={v}>
                    {v[0]?.toUpperCase() + v.slice(1)}
                  </option>
                ))}
              </select>
              <select
                aria-label="Filter card type"
                value={type}
                onChange={(e) => {
                  setType(e.target.value);
                  setLimit(32);
                }}
              >
                <option value="all">All card types</option>
                {types.map((v) => (
                  <option key={v} value={v}>
                    {v.replace(/[-_]/g, " ")}
                  </option>
                ))}
              </select>
            </>
          )}
        </div>
        <div className="catalog-product-filters">
          <label>
            <select
              aria-label="Filter set or product"
              value={product}
              onChange={(e) => {
                setProduct(e.target.value);
                setLimit(32);
              }}
            >
              <option value="all">All products</option>
              {PRODUCTS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            <select
              aria-label="Filter edition"
              value={edition}
              onChange={(e) => {
                setEdition(e.target.value);
                setLimit(32);
              }}
            >
              <option value="all">All editions</option>
              <option value="standard">Standard editions</option>
              <option value="nightmare">Nightmare editions</option>
            </select>
          </label>
        </div>
      </div>
      {(query ||
        sphere !== "all" ||
        type !== "all" ||
        product !== "all" ||
        edition !== "all" ||
        scripted) && (
        <div className="catalog-active-filters">
          <button
            className="text-link"
            onClick={() => {
              clear();
              search.current?.focus();
            }}
          >
            <X size={18} /> Clear filters
          </button>
        </div>
      )}
      {section === "scenarios" ? (
        <Suspense fallback={<p>Loading scenario lists…</p>}>
          <ScenarioArchive
            catalog={catalog}
            query={query}
            edition={edition}
            productCodes={
              product === "all"
                ? undefined
                : new Set(
                    catalog
                      .filter((c) =>
                        origins
                          .get(c.code)
                          ?.availableIn.some((p) => p.id === product),
                      )
                      .map((c) => c.code),
                  )
            }
            inspect={inspect}
            clearFilters={clear}
            resetVersion={scenarioReset}
            chooseAdventure={chooseAdventure}
          />
        </Suspense>
      ) : (
        <>
          <div className="library-summary">
            <span aria-live="polite">
              {found.length === catalog.length && !query ? (
                <strong>
                  {catalog.length.toLocaleString()} imported records
                </strong>
              ) : (
                <strong>{found.length.toLocaleString()} cards</strong>
              )}
            </span>
            <label>
              <input
                type="checkbox"
                checked={scripted}
                onChange={(e) => {
                  setScripted(e.target.checked);
                  setLimit(32);
                }}
              />{" "}
              Scripted cards only
            </label>
            <select
              aria-label="Sort cards"
              value={order}
              onChange={(event) => setOrder(event.target.value)}
            >
              <option value="default">
                {query ? "Best match" : "Library order"}
              </option>
              <option value="name">Name A–Z</option>
              <option value="pack">Release A–Z</option>
              <optgroup label="Printed values">
                {readings.map(([key, label]) => (
                  <option key={key} value={key}>
                    {label} {key === "cost" || key === "threat" ? "↑" : "↓"}
                  </option>
                ))}
              </optgroup>
            </select>
            <div className="catalog-view" role="group" aria-label="Card layout">
              <button
                aria-label="Grid view"
                title="Grid view"
                aria-pressed={!list}
                onClick={() => setList(false)}
              >
                <SquaresFour size={24} />
              </button>
              <button
                aria-label="List view"
                title="List view"
                aria-pressed={list}
                onClick={() => setList(true)}
              >
                <ListBullets size={24} />
              </button>
            </div>
          </div>
          <div ref={grid} className={`catalog-grid ${list ? "is-list" : ""}`}>
            {found.slice(0, limit).map((c) => {
              const picked = picks.includes(c.code);
              return (
                <div className="library-choice" key={c.code}>
                  <button
                    className="catalog-card"
                    onClick={() => inspectCard(c)}
                  >
                    <Art c={c} />
                    <div>
                      <span>{c.name}</span>
                      <Sphere sphere={c.sphere_code} />
                    </div>
                    <small>
                      {c.pack_name} · {c.type_code.replace(/[-_]/g, " ")}
                      {c.nightmare && " · Nightmare"}
                      {isScriptedCard(c) && (
                        <Check size={14} weight="bold" aria-label="Scripted" />
                      )}
                    </small>
                    <PrintedStats card={c} />
                    {list && <span className="catalog-code">{c.code}</span>}
                  </button>
                  <button
                    type="button"
                    className="library-pick"
                    title={picked ? "Remove from comparison" : "Compare cards"}
                    aria-label={`Compare ${c.name} · ${c.pack_name ?? c.code}`}
                    aria-pressed={picked}
                    disabled={!picked && selected.length === 2}
                    onClick={(event) => {
                      togglePick(c);
                      if (!picked && event.detail === 0)
                        requestAnimationFrame(() =>
                          pairAction.current?.focus(),
                        );
                    }}
                  >
                    {picked ? <Check size={23} /> : <Scales size={23} />}
                    {list && (picked ? "Selected" : "Compare")}
                  </button>
                </div>
              );
            })}
          </div>
          {found.length === 0 && (
            <div className="library-empty">
              <MagnifyingGlass size={40} weight="thin" />
              <h2>No cards on this path.</h2>
              <p>Try another name, trait, or filter.</p>
            </div>
          )}
          {found.length > 8 && (
            <div className="library-more">
              {found.length > limit && (
                <button
                  className="secondary load-more"
                  onClick={() => setLimit((v) => v + 32)}
                >
                  Show more cards <Plus size={16} />
                </button>
              )}
              <button className="text-link" onClick={findAgain}>
                <ArrowUp size={16} /> Back to search
              </button>
            </div>
          )}
          {selected.length > 0 && (
            <aside
              className="library-pair"
              aria-label="Selected for comparison"
            >
              <div className="library-pair-cards" aria-live="polite">
                {selected.map((c) => (
                  <button
                    type="button"
                    key={c.code}
                    aria-label={`Remove ${c.name} from comparison`}
                    title={`${c.name} · ${c.pack_name ?? c.code}`}
                    onClick={() => {
                      togglePick(c);
                      search.current?.focus();
                    }}
                  >
                    <span>{c.name}</span>
                    <X size={16} />
                  </button>
                ))}
              </div>
              {selected.length === 1 ? (
                <button
                  ref={pairAction}
                  className="library-pair-go"
                  onClick={findAgain}
                >
                  <MagnifyingGlass size={18} /> Find a second card
                </button>
              ) : (
                <>
                  <button
                    className="library-pair-clear"
                    onClick={() => {
                      setPicks([]);
                      search.current?.focus();
                    }}
                  >
                    Clear both
                  </button>
                  <button
                    ref={pairAction}
                    className="library-pair-go"
                    onClick={() => setComparing(true)}
                  >
                    <Scales size={18} /> Compare cards
                  </button>
                </>
              )}
            </aside>
          )}
          {comparing && selected.length === 2 && (
            <CardComparison
              pair={selected}
              inspect={inspectCard}
              onClose={() => setComparing(false)}
            />
          )}
        </>
      )}
      <SupportSummary compact />
      <p className="library-source">
        Player-card data from{" "}
        <a href="https://ringsdb.com/api/" target="_blank" rel="noreferrer">
          RingsDB
        </a>
        ; encounter and quest definitions from{" "}
        <a href="https://dragncards.com/" target="_blank" rel="noreferrer">
          DragnCards
        </a>{" "}
        and{" "}
        <a
          href="https://github.com/GeckoTH/Lord-of-the-Rings"
          target="_blank"
          rel="noreferrer"
        >
          OCTGN
        </a>
        . The bundled snapshot includes original releases and product
        provenance. Cards without the scripted marker are available for
        reference; their abilities are not automated.
      </p>
    </main>
  );
}
