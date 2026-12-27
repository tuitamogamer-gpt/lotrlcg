import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, MagnifyingGlass } from "@phosphor-icons/react";
import { normalizeSearchText } from "../search-text";
import type { Card, ScenarioId } from "../game/types";
import { automatedScenarioId } from "../game/support";
import { SCENARIOS } from "../game/scenarios";
import { Art } from "./card-art";
import { useArchiveNavigation } from "./use-archive-navigation";

interface Recipe {
  id: string;
  name: string;
  mode: string;
  /** A campaign mode list (its easy and Nightmare recipes among them). */
  campaign?: boolean;
  pack_codes: string[];
  card_codes: string[];
  cards: { code: string; quantity: number; section: string }[];
  source_url: string;
}
export type ChooseAdventure = (selection: {
  id: ScenarioId;
  mode: string;
  campaign: boolean;
  epic?: boolean;
}) => void;

async function loadLists(url: string): Promise<Recipe[]> {
  const response = await fetch(url, { signal: AbortSignal.timeout(20000) });
  if (!response.ok) throw new Error();
  const data: unknown = await response.json();
  if (
    !Array.isArray(data) ||
    !data.every(
      (r) =>
        typeof r?.id === "string" &&
        typeof r?.name === "string" &&
        typeof r?.mode === "string" &&
        Array.isArray(r?.cards) &&
        Array.isArray(r?.card_codes),
    )
  )
    throw new Error();
  return data;
}
/** A campaign mode list in easy or Nightmare mode shares its title and mode with the standalone one. */
const modeLabel = (r: Recipe) =>
  r.campaign && r.mode !== "campaign" ? `${r.mode} · campaign` : r.mode;
const sectionNames: Record<string, string> = {
  player1Play1: "Cards in play",
  sharedActiveLocation: "Active location",
  sharedEncounterDeck: "Encounter deck",
  sharedEncounterDeck2: "Second encounter deck",
  sharedEncounterDeck3: "Third encounter deck",
  sharedMap: "Map",
  sharedQuestDeck: "Quest deck",
  sharedQuestDeck2: "Second quest deck",
  sharedSetAside: "Set aside",
  sharedStagingArea: "Staging area",
  sharedBoons: "Campaign cards",
};
export default function ScenarioArchive({
  catalog,
  query,
  edition,
  productCodes,
  inspect,
  clearFilters,
  resetVersion,
  chooseAdventure,
}: {
  catalog: Card[];
  query: string;
  edition: string;
  productCodes?: Set<string>;
  inspect: (c: Card) => void;
  clearFilters: () => void;
  resetVersion: number;
  chooseAdventure?: ChooseAdventure;
}) {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [pools, setPools] = useState<Recipe[]>([]);
  const [status, setStatus] = useState("Loading scenario lists…");
  const [mode, setMode] = useState("all");
  useEffect(() => setMode("all"), [resetVersion]);
  const [selected, setSelected] = useState<string | null>(null);
  const [limit, setLimit] = useState(24);
  const archive = useArchiveNavigation();
  useEffect(() => {
    let ignore = false;
    // Both sources contain campaign entries. Only scenarios describe a setup.
    Promise.all([
      loadLists("/scenarios.json"),
      loadLists("/campaign-pools.json"),
    ])
      .then(([scenarios, campaignPools]) => {
        if (!ignore) {
          setRecipes(scenarios);
          setPools(campaignPools);
          setStatus("");
        }
      })
      .catch(() => {
        if (!ignore)
          setStatus(
            "Scenario lists could not load. Reopen the archives to try again.",
          );
      });
    return () => {
      ignore = true;
    };
  }, []);
  const byCode = useMemo(
    () => new Map(catalog.map((c) => [c.code, c])),
    [catalog],
  );
  const search = normalizeSearchText(query);
  const matches = (r: Recipe) =>
    normalizeSearchText(r.name).includes(search) &&
    (edition === "all" ||
      (edition === "nightmare"
        ? r.mode === "nightmare"
        : r.mode !== "nightmare")) &&
    (!productCodes || r.card_codes.some((code) => productCodes.has(code)));
  const found = recipes.filter(
    (r) => (mode === "all" || r.mode === mode) && matches(r),
  );
  const foundPools =
    mode === "all" || mode === "pool" ? pools.filter(matches) : [];
  const pool = foundPools.find((r) => r.id === selected);
  const recipe = pool ?? found.find((r) => r.id === selected);
  const supported = recipe && !pool ? automatedScenarioId(recipe) : null;
  const summary = [
    found.length > 0 &&
      `${found.length} scenario list${found.length === 1 ? "" : "s"}`,
    foundPools.length > 0 &&
      `${foundPools.length} campaign card pool${foundPools.length === 1 ? "" : "s"}`,
    found.length === recipes.length &&
      found.length > 0 &&
      `${SCENARIOS.length} automated adventures`,
  ]
    .filter(Boolean)
    .join(" · ");
  useEffect(() => setLimit(24), [query, edition, productCodes]);
  return (
    <section className="scenario-archive" aria-label="Published scenario lists">
      <div className="library-summary" aria-live="polite">
        <span>{summary}</span>
        <label>
          Mode{" "}
          <select
            aria-label="Filter scenario mode"
            value={mode}
            onChange={(e) => {
              setMode(e.target.value);
              setLimit(24);
            }}
          >
            <option value="all">All modes</option>
            {[...new Set(recipes.map((r) => r.mode))].sort().map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
            <option value="pool">Campaign card pools</option>
          </select>
        </label>
      </div>
      {status && <p role="status">{status}</p>}
      <div className="published-products">
        {found.slice(0, limit).map((r) => (
          <button
            key={r.id}
            className="published-product scenario-recipe"
            aria-pressed={r.id === selected}
            onClick={(event) => {
              setSelected(r.id);
              archive.showDetail(event.currentTarget);
            }}
          >
            <span className="published-product-kind">{modeLabel(r)}</span>
            <strong>{r.name}</strong>
            <span>
              {automatedScenarioId(r)
                ? "Automated play available"
                : "Imported · rules automation pending"}
            </span>
            <span>
              {r.cards.reduce((n, c) => n + c.quantity, 0)} cards across setup
              sections · Inspect list <ArrowRight size={14} />
            </span>
          </button>
        ))}
      </div>
      {found.length > limit && (
        <button
          className="secondary load-more"
          onClick={() => setLimit((n) => n + 24)}
        >
          Show more scenario lists
        </button>
      )}
      {foundPools.length > 0 && (
        <section aria-label="Campaign card pools">
          <h2>Campaign card pools</h2>
          <div className="published-products">
            {foundPools.map((r) => (
              <button
                key={r.id}
                className="published-product campaign-pool"
                aria-pressed={r.id === selected}
                onClick={(event) => {
                  setSelected(r.id);
                  archive.showDetail(event.currentTarget);
                }}
              >
                <strong>{r.name}</strong>
                <span>
                  {r.cards.reduce((n, c) => n + c.quantity, 0)} cards · Inspect
                  pool <ArrowRight size={14} />
                </span>
              </button>
            ))}
          </div>
        </section>
      )}
      {!status && !found.length && !foundPools.length && (
        <div className="library-empty">
          <MagnifyingGlass size={36} weight="thin" aria-hidden="true" />
          <h2>No scenario lists match these filters.</h2>
          <p>Try another title, product, edition or mode.</p>
          <button
            className="secondary"
            onClick={() => {
              setMode("all");
              clearFilters();
            }}
          >
            Show all scenario lists
          </button>
        </div>
      )}
      {recipe && (
        <div
          className="published-deck-detail"
          tabIndex={-1}
          ref={archive.detail}
        >
          <button className="text-link" onClick={archive.returnToList}>
            <ArrowLeft />{" "}
            {pool ? "Back to campaign card pools" : "Back to scenario lists"}
          </button>
          <h2>{recipe.name}</h2>
          <p className="published-support">
            {pool ? (
              "Campaign card pool · Select a card to inspect its rules."
            ) : (
              <>
                {modeLabel(recipe)} ·{" "}
                {supported
                  ? "Automated play is available for this adventure. Review its fellowship and difficulty before beginning."
                  : "Imported scenario list. Its rules are not automated yet."}
              </>
            )}
          </p>
          {!pool && chooseAdventure && (
            <button
              className="secondary"
              disabled={!supported}
              onClick={() =>
                supported &&
                chooseAdventure({
                  id: supported,
                  mode: recipe.mode,
                  campaign: recipe.mode === "campaign" || !!recipe.campaign,
                  // The standard and epic siege share a scenario and mode.
                  epic:
                    supported === "the-siege-of-annuminas"
                      ? recipe.id === "Q99.09"
                      : undefined,
                })
              }
            >
              Choose adventure <ArrowRight size={16} />
            </button>
          )}
          {[...new Set(recipe.cards.map((c) => c.section))].map((section) => (
            <div key={section}>
              <h3>{sectionNames[section] ?? "Additional cards"}</h3>
              <div className="deck-list">
                {recipe.cards
                  .filter((c) => c.section === section)
                  .map((entry, i) => {
                    const c = byCode.get(entry.code);
                    return (
                      <div className="deck-row" key={`${entry.code}-${i}`}>
                        <button
                          className="deck-card-link"
                          disabled={!c}
                          onClick={() => c && inspect(c)}
                        >
                          {c && <Art c={c} />}
                          <span>{c?.name ?? entry.code}</span>
                        </button>
                        <span className="deck-quantity">
                          × {entry.quantity}
                        </span>
                      </div>
                    );
                  })}
              </div>
            </div>
          ))}
          {/^https?:\/\//.test(recipe.source_url) && (
            <a
              className="text-link"
              href={recipe.source_url}
              target="_blank"
              rel="noreferrer"
            >
              {pool ? "View campaign data source" : "View scenario data source"}{" "}
              <ArrowRight size={16} />
            </a>
          )}
        </div>
      )}
    </section>
  );
}
