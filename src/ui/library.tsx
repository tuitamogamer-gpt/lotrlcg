import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowCounterClockwise,
  Check,
  MagnifyingGlass,
  Plus,
  Scales,
  X,
} from "@phosphor-icons/react";
import { cards, playerCards } from "../game/cards";
import { isScriptedCard, loadCatalog } from "../game/catalog";
import { PRODUCTS, cardProductInfo } from "../game/products";
import type { Card, ScenarioId } from "../game/types";
import { Art, Sphere } from "./card-art";
import "./catalog.css";
import { CardComparison, indexCards, findCards } from "./library-compare";
import { SupportSummary } from "./support-summary";
const ScenarioArchive = lazy(() => import("./scenario-archive"));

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

export default function Library({
  inspect,
  notify,
  initialProduct = "all",
  chooseAdventure,
}: {
  inspect: (c: Card) => void;
  notify: (s: string) => void;
  initialProduct?: string;
  chooseAdventure?: (id: ScenarioId, mode: string, campaign?: boolean) => void;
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
  const [picks, setPicks] = useState<string[]>([]);
  const [comparing, setComparing] = useState(false);
  const search = useRef<HTMLInputElement>(null);
  const pairAction = useRef<HTMLButtonElement>(null);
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
  const found = matches.filter(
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
  return (
    <main id="main-content" tabIndex={-1} className="content-page library">
      <div className="page-heading">
        <div>
          <h1>The archives of Middle-earth</h1>
          <p>
            Official player cards, encounters, quests, campaigns and Nightmare
            editions.
          </p>
        </div>
        <button
          className="secondary"
          disabled={loading}
          onClick={() => void refresh()}
        >
          <ArrowCounterClockwise />
          {loading ? "Loading cards…" : "Reload library"}
        </button>
      </div>
      <SupportSummary compact />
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
        {[
          ["all", "All cards"],
          ["players", "Player cards"],
          ["heroes", "Heroes"],
          ["encounters", "Encounters & quests"],
          ["scenarios", "Scenario lists"],
        ].map(([id, title]) => (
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
      <div className="library-toolbar">
        <label className="search-field">
          <MagnifyingGlass size={19} />
          <input
            ref={search}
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
          <span>Set or product</span>
          <select
            aria-label="Filter set or product"
            value={product}
            onChange={(e) => {
              setProduct(e.target.value);
              setLimit(32);
            }}
          >
            <option value="all">All sets & products</option>
            {PRODUCTS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span>Edition</span>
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
      {(query ||
        sphere !== "all" ||
        type !== "all" ||
        product !== "all" ||
        edition !== "all" ||
        scripted) && (
        <div className="catalog-active-filters">
          <span>
            Filters are active in{" "}
            {section === "scenarios" ? "scenario lists" : "this collection"}.
          </span>
          <button className="secondary" onClick={clear}>
            Clear filters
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
          <div className="library-summary" aria-live="polite">
            <span>
              {found.length.toLocaleString()} cards{" "}
              {query && `matching “${query}”`} ·{" "}
              {catalog.length.toLocaleString()} imported records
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
          </div>
          <div className="catalog-grid">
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
                      {isScriptedCard(c) && <Check size={12} />}
                    </small>
                  </button>
                  <button
                    type="button"
                    className="library-pick"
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
                    {picked ? <Check size={17} /> : <Scales size={17} />}
                    {picked ? "Selected" : "Compare"}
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
          {found.length > limit && (
            <button
              className="secondary load-more"
              onClick={() => setLimit((v) => v + 32)}
            >
              Show more cards <Plus size={16} />
            </button>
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
                  onClick={() => {
                    search.current?.focus();
                    search.current?.select();
                  }}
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
