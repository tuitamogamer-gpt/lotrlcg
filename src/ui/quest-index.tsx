import { useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent } from "react";
import {
  ArrowRight,
  Shuffle,
  Check,
  MagnifyingGlass,
  Star,
  Trophy,
  X,
} from "@phosphor-icons/react";
import { encounterCards } from "../game/cards";
import { cardProductInfo } from "../game/products";
import { SCENARIOS, scenario } from "../game/scenarios";
import type { ScenarioId } from "../game/types";
import { normalizeSearchText as normalize } from "../search-text";
import { RandomAdventure, type SoloSetup } from "./random-adventure";
import { summarize, type GameRecord } from "./records";
import { FAVORITES_KEY, readFavorites } from "./quest-favorites";
import "./quest-index.css";

type Scenario = (typeof SCENARIOS)[number];

/** The product that first printed a quest: "Core Set", a cycle name, or the pack. */
export const scenarioRelease = (id: ScenarioId) => {
  const q = scenario(id);
  const c = encounterCards.find((c) => c.encounter_set === q.sets[0]);
  const origin = c ? cardProductInfo(c).original : null;
  return origin?.cycle ?? origin?.name ?? c?.pack_name ?? q.name;
};

/** Two-line adventure titles: a lead line, then an emphasised destination. */
const HEADLINES: Partial<
  Record<ScenarioId, { lead: string; tail?: string; em: string }>
> = {
  "the-river-running": {
    lead: "Escape the pursuit",
    em: "along the River Running.",
  },
  "danger-in-dorwinion": { lead: "Expose the cult", em: "in Dorwinion." },
  "temple-of-doom": { lead: "Enter", em: "the Temple of Doom." },
  "wrath-and-ruin": { lead: "Reclaim the streets", em: "of Dorwinion." },
  "under-the-ash-mountains": {
    lead: "Escape the tunnels",
    em: "before supplies run out.",
  },
  "the-land-of-sorrow": {
    lead: "Free the captives",
    em: "and lead the revolt.",
  },
  "the-fortress-of-nurn": {
    lead: "Storm the castle",
    em: "and face the Thane.",
  },
  "the-massing-at-osgiliath": {
    lead: "Outrun the horde",
    em: "across the Anduin.",
  },
  "we-must-away-ere-break-of-day": {
    lead: "Outwit the Trolls",
    em: "before the dawn.",
  },
  "over-the-misty-mountains-grim": {
    lead: "Cross the mountains",
    em: "and escape Goblin Town.",
  },
  "dungeons-deep-and-caverns-dim": {
    lead: "Win the riddle game",
    em: "and flee the wargs.",
  },
  "flies-and-spiders": {
    lead: "Escape the webs",
    em: "of Mirkwood's spiders.",
  },
  "the-lonely-mountain": {
    lead: "Burgle Smaug's hoard",
    em: "and survive his wrath.",
  },
  "the-battle-of-five-armies": {
    lead: "Hold three fronts",
    em: "and bring down Bolg.",
  },
  "the-battle-of-lake-town": {
    lead: "Save the burning town",
    em: "and slay the dragon.",
  },
  "a-shadow-of-the-past": {
    lead: "Hide from the Black Riders",
    em: "and cross the Brandywine.",
  },
  "a-knife-in-the-dark": {
    lead: "Survive Weathertop",
    em: "and drive off the Nazgûl.",
  },
  "flight-to-the-ford": {
    lead: "Race the Riders",
    em: "to the Ford of Bruinen.",
  },
  "the-stone-of-erech": {
    lead: "Rescue Derufin",
    em: "before midnight falls.",
  },
  "the-old-forest": {
    lead: "Find a way through",
    em: "the Old Forest.",
  },
  "the-ring-goes-south": {
    lead: "Take the Ring south",
    em: "to the Doors of Durin.",
  },
  "journey-in-the-dark": {
    lead: "Cross the Mines of Moria",
    em: "before the Balrog wakes.",
  },
  "breaking-of-the-fellowship": {
    lead: "Find the Ring-bearer",
    em: "on the slopes of Amon Hen.",
  },
  "fog-on-the-barrow-downs": {
    lead: "Find the way north",
    em: "through the fog and the barrows.",
  },
  "the-uruk-hai": {
    lead: "Run down the Uruk-hai",
    em: "before they reach Isengard.",
  },
  "helms-deep": {
    lead: "Hold the Deeping Wall",
    em: "until the King rides out.",
  },
  "the-road-to-isengard": {
    lead: "Rouse the Ents",
    em: "and break the power of Saruman.",
  },
  "the-passage-of-the-marshes": {
    lead: "Tame Sméagol",
    em: "and cross the Dead Marshes.",
  },
  "journey-to-the-cross-roads": {
    lead: "Ambush the Men of Harad",
    em: "on the road to the Cross-roads.",
  },
  "shelobs-lair": {
    lead: "Climb the stairs of Cirith Ungol",
    em: "and escape Shelob's Lair.",
  },
  "the-passing-of-the-grey-company": {
    lead: "Take the Paths of the Dead",
    em: "to the Stone of Erech.",
  },
  "the-siege-of-gondor": {
    lead: "Fall upon the Corsairs",
    em: "at Pelargir.",
  },
  "the-battle-of-the-pelennor-fields": {
    lead: "Defend the White City",
    em: "on the Pelennor Fields.",
  },
  "the-tower-of-cirith-ungol": {
    lead: "Bring the Ring-bearer out",
    em: "of Cirith Ungol.",
  },
  "the-black-gate-opens": {
    lead: "Hold the Black Gate",
    em: "for the Ring-bearer.",
  },
  "mount-doom": {
    lead: "Carry the Ring",
    em: "to the Crack of Doom.",
  },
  "the-oath-2018": {
    lead: "Keep your oath",
    em: "to the woodmen.",
  },
  "the-oath": {
    lead: "Keep your oath",
    em: "to the woodmen.",
  },
  "the-caves-of-nibin-dum-2018": {
    lead: "Rescue the captives",
    em: "from Nibin-Dûm.",
  },
  "the-caves-of-nibin-dum": {
    lead: "Rescue the captives",
    em: "from Nibin-Dûm.",
  },
  "the-ruins-of-belegost": {
    lead: "Plunder the ruins",
    em: "of Belegost.",
  },
  "murder-at-the-prancing-pony": {
    lead: "Find the killer",
    em: "in Bree.",
  },
  "the-siege-of-annuminas": {
    lead: "Hold the walls",
    em: "of Annúminas.",
  },
  "attack-on-dol-guldur": {
    lead: "Storm the fortress",
    em: "of Dol Guldur.",
  },
  "the-wizards-quest": {
    lead: "Answer Radagast's",
    em: "summons.",
  },
  "the-woodland-realm": {
    lead: "Follow Mendor to",
    em: "the Elvenking's halls.",
  },
  "the-mines-of-moria": {
    lead: "Seek the Chamber",
    em: "of Mazarbul.",
  },
  "escape-from-khazad-dum": {
    lead: "Fly from",
    em: "the Balrog.",
  },
  "the-hunt-for-the-dreadnaught": {
    lead: "Sink the",
    em: "Dreadnaught.",
  },
  "challenge-of-the-wainriders": {
    lead: "Race the champion",
    em: "for freedom.",
  },
  "the-city-of-ulfast": { lead: "Elude the guard", em: "in Ulfast." },
  "the-withered-heath": {
    lead: "Track the dragon",
    em: "across the Withered Heath.",
  },
  "roam-across-rhovanion": { lead: "Follow Urdug", em: "across Rhovanion." },
  "fire-in-the-night": { lead: "Defend the town", em: "from Dagnir’s fire." },
  "the-ghost-of-framsburg": {
    lead: "Discover the treasures",
    em: "of Framsburg.",
  },
  "the-black-serpent": { lead: "Raid the camp", em: "of the Black Serpent." },
  "the-dungeons-of-cirith-gurat": {
    lead: "Rescue the prisoners",
    em: "of Cirith Gurat.",
  },
  "the-crossings-of-poros": { lead: "Make a stand", em: "at the Poros." },
  "journey-up-the-anduin": { lead: "Journey north", em: "up the Anduin." },
  "lost-in-mirkwood": { lead: "Find the path", em: "out of Mirkwood." },
  "the-kings-quest": {
    lead: "Face the Fire Worm",
    em: "beneath the Iron Hills.",
  },
  "beneath-the-sands": { lead: "Find a path", em: "beneath the sands." },
  "race-across-harad": { lead: "Race north", em: "across Harad." },
  "the-mumakil": { lead: "Capture", em: "the wild Mûmakil." },
  "escape-from-umbar": { lead: "Escape from", em: "Umbar." },
  "desert-crossing": { lead: "Cross", em: "the desert of Harad." },
  "the-long-arm-of-mordor": {
    lead: "Rescue the heroes",
    em: "from Mordor's grasp.",
  },
  "the-drowned-ruins": { lead: "Dive into", em: "the drowned ruins." },
  "a-storm-on-cobas-haven": { lead: "Break through", em: "the Corsair fleet." },
  "the-city-of-corsairs": {
    lead: "End the plot",
    em: "in the streets of Umbar.",
  },
  "temple-of-the-deceived": {
    lead: "Explore",
    em: "the temple of the deceived.",
  },
  "voyage-across-belegaer": { lead: "Voyage across", em: "Belegaer." },
  "the-fate-of-numenor": { lead: "Discover", em: "the fate of Númenor." },
  "raid-on-the-grey-havens": { lead: "Defend", em: "the Grey Havens." },
  "flight-of-the-stormcaller": { lead: "Pursue", em: "the Stormcaller." },
  "the-thing-in-the-depths": {
    lead: "Confront",
    em: "the thing in the depths.",
  },
  "wastes-of-eriador": { lead: "Survive", em: "the Wastes of Eriador." },
  "escape-from-mount-gram": { lead: "Escape from", em: "Mount Gram." },
  "across-the-ettenmoors": { lead: "Cross", em: "the Ettenmoors." },
  "the-treachery-of-rhudaur": {
    lead: "Uncover",
    em: "the treachery of Rhudaur.",
  },
  "the-battle-of-carn-dum": { lead: "Battle at", em: "Carn Dûm." },
  "the-dread-realm": { lead: "Descend into", em: "the Dread Realm." },

  "the-weather-hills": { lead: "Hunt through", em: "the Weather Hills." },
  "intruders-in-chetwood": { lead: "Guard", em: "the borders of Bree-land." },
  "the-antlered-crown": { lead: "Unite", em: "the clans of Dunland." },
  "celebrimbors-secret": { lead: "Uncover", em: "Celebrimbor’s Secret." },
  "the-nin-in-eilph": { lead: "Cross", em: "the Nîn-in-Eilph." },
  "trouble-in-tharbad": { lead: "Escape from", em: "Tharbad." },
  "the-three-trials": { lead: "Undertake", em: "the Three Trials." },
  "the-dunland-trap": { lead: "Survive the", em: "Dunland Trap." },
  "into-fangorn": { lead: "Escape from", em: "Fangorn." },
  "fords-of-isen": { lead: "Stand at", tail: "the ", em: "Fords of Isen." },
  "to-catch-an-orc": {
    lead: "Hunt through",
    tail: "the heights of ",
    em: "Methedras.",
  },
  mirkwood: { lead: "Into the heart", tail: "of ", em: "Mirkwood." },
  anduin: { lead: "Along the", em: "great river." },
  "dol-guldur": { lead: "Escape from", em: "Dol Guldur." },
  "hunt-for-gollum": { lead: "On the trail", tail: "of ", em: "Gollum." },
  "conflict-at-the-carrock": { lead: "Trolls at", em: "the Carrock." },
  "journey-to-rhosgobel": { lead: "A journey", tail: "to ", em: "Rhosgobel." },
  "hills-of-emyn-muil": { lead: "The hills of", em: "Emyn Muil." },
  "dead-marshes": { lead: "Through the", em: "Dead Marshes." },
  "return-to-mirkwood": { lead: "Return to", em: "Mirkwood." },
  "into-the-pit": { lead: "Descend into", em: "the pit." },
  "the-seventh-level": { lead: "Down to the", em: "seventh level." },
  "flight-from-moria": { lead: "Flight from", em: "Moria." },
  "redhorn-gate": { lead: "Over the", em: "Redhorn Gate." },
  "road-to-rivendell": { lead: "The road", tail: "to ", em: "Rivendell." },
  "watcher-in-the-water": { lead: "The Watcher", em: "in the Water." },
  "the-long-dark": { lead: "Through the", em: "long dark." },
  "foundations-of-stone": { lead: "Foundations", em: "of stone." },
  "shadow-and-flame": { lead: "Against shadow", em: "and flame." },
  "peril-in-pelargir": { lead: "Peril in", em: "Pelargir." },
  "into-ithilien": { lead: "The road into", em: "Ithilien." },
  "siege-of-cair-andros": { lead: "The siege of", em: "Cair Andros." },
  "the-stewards-fear": { lead: "The Steward’s", em: "fear." },
  "the-druadan-forest": { lead: "Through the", em: "Drúadan Forest." },
  "encounter-at-amon-din": { lead: "Rescue at", em: "Amon Dîn." },
  "assault-on-osgiliath": { lead: "The assault on", em: "Osgiliath." },
};

/** The adventure panel title for any quest; unknown quests split their name. */
export function QuestHeadline({ id }: { id: ScenarioId }) {
  const words = scenario(id).name.split(" ");
  const headline = HEADLINES[id] ?? {
    lead: words.slice(0, -1).join(" "),
    em: `${words.at(-1)}.`,
  };
  return (
    <>
      {headline.lead}
      <br />
      {headline.tail}
      <em>{headline.em}</em>
    </>
  );
}

/** Quests grouped by release, in the order the chapters are numbered. */
const RELEASE_GROUPS = SCENARIOS.reduce<{ name: string; quests: Scenario[] }[]>(
  (groups, q) => {
    const name = scenarioRelease(q.id);
    const group = groups.find((g) => g.name === name);
    if (group) group.quests.push(q);
    else groups.push({ name, quests: [q] });
    return groups;
  },
  [],
);

const searchText = (text: string) =>
  normalize(text)
    .replace(/'/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();

// Normalize the catalogue once. A search can combine words from a quest and
// its collection, even when they appear in a different order.
const titles = new Map(
  RELEASE_GROUPS.flatMap(({ name, quests }) =>
    quests.map(
      (q) => [q.id, searchText(`${q.name} ${q.tagline} ${name}`)] as const,
    ),
  ),
);

/**
 * A table of contents for every automated quest. The list scrolls inside its
 * own frame so the adventure panel beside it keeps a readable height, and the
 * chosen chapter is brought into view without moving the page.
 */
export function QuestIndex({
  selected,
  soloSetup,
  campaign,
  completed,
  records,
  onSelect,
}: {
  selected: ScenarioId;
  soloSetup?: SoloSetup;
  /** Keep the current chapter playable and show the rest of its campaign in order. */
  campaign?: {
    title: string;
    chapters: readonly ScenarioId[];
    chapterNumber?: (id: ScenarioId) => string;
  };
  completed: readonly ScenarioId[];
  records?: GameRecord[];
  onSelect: (id: ScenarioId) => void;
}) {
  const index = useRef<HTMLDivElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const favoritesFilter = useRef<HTMLButtonElement>(null);
  const [query, setQuery] = useState("");
  const [release, setRelease] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [history, setHistory] = useState("");
  const [favorites, setFavorites] = useState(readFavorites);
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const [focused, setFocused] = useState<ScenarioId>();
  const locked = !!campaign;
  // Use the same finished games and scoring as the player's journey record.
  // Campaign chapters keep their own progression and ignore archive filters.
  const results = useMemo(() => summarize(records ?? []).byScenario, [records]);
  const resultFilter = records?.length ? history : "";
  function matchesRecord(id: ScenarioId) {
    const result = results[id];
    switch (resultFilter) {
      case "unplayed":
        return !result;
      case "lost":
        return result?.won === 0;
      case "won":
        return !!result?.won;
      default:
        return true;
    }
  }
  const terms = searchText(query).split(" ");
  const [low, high] = difficulty.split("-").map(Number);
  const filtered =
    !locked &&
    !!(query || release || difficulty || resultFilter || favoritesOnly);
  const groups = campaign
    ? [
        {
          name: campaign.title,
          quests: campaign.chapters.flatMap((id) => {
            const quest = SCENARIOS.find((q) => q.id === id);
            return quest ? [quest] : [];
          }),
        },
      ]
    : !filtered
      ? RELEASE_GROUPS
      : RELEASE_GROUPS.map((group) => ({
          ...group,
          quests: group.quests.filter(
            (q) =>
              (!release || group.name === release) &&
              (!difficulty || (q.difficulty >= low && q.difficulty <= high)) &&
              matchesRecord(q.id) &&
              (!favoritesOnly || favorites.has(q.id)) &&
              terms.every((word) => titles.get(q.id)!.includes(word)),
          ),
        })).filter((group) => group.quests.length > 0);
  const visible = groups.flatMap((group) => group.quests.map((q) => q.id));
  const count = visible.length;
  // One tab stop per column. Up and down move focus without changing the
  // selected adventure, and Tab can reach the preview even with a long list.
  const tabRow = locked
    ? selected
    : [focused, selected, visible[0]].find((id) => id && visible.includes(id));

  function navigate(event: KeyboardEvent<HTMLDivElement>) {
    if (locked || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === "Escape") {
      search.current?.focus();
      return;
    }
    if (!["Home", "End", "ArrowUp", "ArrowDown"].includes(event.key)) return;
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    const column = target.matches("input") ? "input" : ".mission-card";
    const items = Array.from(
      event.currentTarget.querySelectorAll<HTMLElement>(column),
    );
    const row = items.indexOf(target);
    if (row < 0) return;
    event.preventDefault();
    const destinations: Record<string, number> = {
      Home: 0,
      End: items.length - 1,
      ArrowUp: row - 1,
      ArrowDown: row + 1,
    };
    items[destinations[event.key]]?.focus();
  }

  useEffect(() => {
    function refreshFavorites() {
      setFavorites(readFavorites());
      setSaveFailed(false);
    }
    function sync(event: StorageEvent) {
      if (event.key === FAVORITES_KEY || event.key === null) refreshFavorites();
    }
    window.addEventListener("storage", sync);
    // Recovery in this tab does not fire a browser storage event.
    window.addEventListener(FAVORITES_KEY, refreshFavorites);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener(FAVORITES_KEY, refreshFavorites);
    };
  }, []);

  function toggleFavorite(id: ScenarioId) {
    const next = new Set(favorites);
    if (next.has(id)) {
      next.delete(id);
      if (favoritesOnly) favoritesFilter.current?.focus();
    } else next.add(id);
    setFavorites(next);
    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify([...next]));
      setSaveFailed(false);
    } catch {
      setSaveFailed(true);
    }
  }
  function clearFilters() {
    setQuery("");
    setRelease("");
    setDifficulty("");
    setHistory("");
    setFavoritesOnly(false);
    setFocused(undefined);
    search.current?.focus();
  }
  function viewAdventure() {
    const preview = document.getElementById("adventure-preview");
    preview?.focus({ preventScroll: true });
    preview?.scrollIntoView({
      block: "start",
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }
  function surpriseMe() {
    const options = visible.filter((id) => id !== selected);
    const next = options[Math.floor(Math.random() * options.length)];
    if (!next) return;
    onSelect(next);
    setFocused(next);
  }
  useEffect(() => {
    const list = index.current;
    const current = list?.querySelector<HTMLElement>(".mission-card.selected");
    if (!list) return;
    if (!current) {
      list.scrollTop = 0;
      return;
    }
    const headerRoom =
      current.closest(".mission-group")?.querySelector("h3")?.offsetHeight ?? 0;
    const top = current.offsetTop - headerRoom;
    const bottom = current.offsetTop + current.offsetHeight;
    if (top < list.scrollTop || bottom > list.scrollTop + list.clientHeight)
      list.scrollTop = Math.max(
        0,
        current.offsetTop - list.clientHeight / 2 + current.offsetHeight / 2,
      );
  }, [
    selected,
    query,
    release,
    difficulty,
    resultFilter,
    favoritesOnly,
    locked,
  ]);
  return (
    <>
      {!locked && (
        <div
          className="adventure-filters quest-filters"
          role="search"
          aria-label="Find an adventure"
        >
          <label className="adventure-search">
            <MagnifyingGlass size={21} aria-hidden="true" />
            <input
              ref={search}
              type="search"
              aria-label="Search adventures"
              aria-describedby="quest-keys"
              placeholder="Find a quest…"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.nativeEvent.isComposing || !count) return;
                if (event.key === "ArrowDown" || event.key === "Enter") {
                  event.preventDefault();
                  index.current
                    ?.querySelector<HTMLButtonElement>(".mission-card")
                    ?.focus();
                  if (event.key === "Enter") onSelect(visible[0]);
                }
              }}
            />
          </label>
          <span hidden id="quest-keys">
            Enter selects the first result. Use the up and down arrows to
            browse, Tab to reach the star and Escape to return to search.
          </span>
          <label className="adventure-release">
            <select
              aria-label="Filter adventures by collection"
              value={release}
              onChange={(event) => setRelease(event.target.value)}
            >
              <option value="">All collections</option>
              {RELEASE_GROUPS.map((group) => (
                <option key={group.name} value={group.name}>
                  {group.name}
                </option>
              ))}
            </select>
          </label>
          <label className="adventure-release quest-difficulty">
            <select
              aria-label="Filter adventures by difficulty"
              value={difficulty}
              onChange={(event) => setDifficulty(event.target.value)}
            >
              <option value="">Any difficulty</option>
              <option value="1-3">Difficulty 1–3</option>
              <option value="4-6">Difficulty 4–6</option>
              <option value="7-10">Difficulty 7–10</option>
            </select>
          </label>
          {!!records?.length && (
            <label className="adventure-release quest-history">
              <select
                aria-label="Filter adventures by journey record"
                title="Results from the last 200 games on this device"
                value={resultFilter}
                onChange={(event) => setHistory(event.target.value)}
              >
                <option value="">Any result</option>
                <option value="unplayed">Unplayed</option>
                <option value="lost">Defeats only</option>
                <option value="won">Won</option>
              </select>
            </label>
          )}
          <button
            ref={favoritesFilter}
            className="quest-favorites"
            aria-pressed={favoritesOnly}
            onClick={() => setFavoritesOnly(!favoritesOnly)}
          >
            <Star
              size={18}
              weight={favoritesOnly ? "fill" : "regular"}
              aria-hidden
            />
            Favorites
          </button>
          {saveFailed && (
            <span className="quest-save-warning" role="alert">
              Could not save favorites on this device. Changes will be lost when
              you leave this page.
            </span>
          )}
        </div>
      )}
      <section className="mission-selection" aria-label="Missions">
        <div className="mission-index-heading quest-heading">
          <span role="status">
            {count} {locked ? "chapters" : count === 1 ? "quest" : "quests"}
          </span>
          {!locked && count > 0 && (count > 1 || soloSetup) && (
            <div className="quest-draw">
              {count > 1 && (
                <button
                  className="adventure-shuffle"
                  onClick={surpriseMe}
                  title="Pick another quest and keep your fellowship"
                >
                  <Shuffle size={17} aria-hidden />
                  Surprise me
                </button>
              )}
              {soloSetup && (
                <RandomAdventure
                  setup={soloSetup}
                  quests={visible}
                  selected={selected}
                  onChoose={(id) => {
                    onSelect(id);
                    setFocused(id);
                    // Allow the closing dialog to restore focus before moving
                    // to the newly updated review screen.
                    requestAnimationFrame(viewAdventure);
                  }}
                />
              )}
            </div>
          )}
          {filtered && (
            <button className="adventure-clear" onClick={clearFilters}>
              <X size={16} aria-hidden /> Clear filters
            </button>
          )}
        </div>
        <div className="mission-index" ref={index} onKeyDown={navigate}>
          {groups.length === 0 && (
            <div className="adventure-empty">
              <MagnifyingGlass size={30} aria-hidden="true" />
              <h3>No adventures found</h3>
              <p>
                {favoritesOnly && !favorites.size
                  ? "Select the star beside an adventure to keep it here."
                  : "Try another title or change your filters."}
              </p>
              <button onClick={clearFilters}>
                Show all adventures <ArrowRight size={16} />
              </button>
            </div>
          )}
          {groups.map((group) => (
            <div
              className="mission-group"
              key={group.name}
              role="group"
              aria-label={group.name}
            >
              <h3>{group.name}</h3>
              {group.quests.map((q) => {
                const done = completed.includes(q.id);
                const favorite = favorites.has(q.id);
                const record = !locked && results[q.id];
                return (
                  <div
                    key={q.id}
                    className={locked ? undefined : "quest-row"}
                    onFocus={() => setFocused(q.id)}
                  >
                    <button
                      tabIndex={tabRow === q.id ? 0 : -1}
                      className={`mission-card mission-${q.id}${selected === q.id ? " selected" : ""}`}
                      aria-pressed={selected === q.id}
                      disabled={locked && q.id !== selected}
                      onClick={() => onSelect(q.id)}
                    >
                      <span className="mission-number" aria-hidden="true">
                        {done ? (
                          <Check size={16} weight="bold" />
                        ) : campaign ? (
                          (campaign.chapterNumber?.(q.id) ??
                          campaign.chapters.indexOf(q.id) + 1)
                        ) : (
                          q.chapter
                        )}
                      </span>
                      <span className="mission-text">
                        <strong>{q.name}</strong>
                        <em>{q.tagline}</em>
                        {record && (
                          <span className="archive-result">
                            {record.won ? (
                              <>
                                <Trophy size={15} aria-hidden />
                                {record.won} of {record.played} won · Best{" "}
                                {record.bestScore}
                              </>
                            ) : (
                              <>
                                {record.played}{" "}
                                {record.played === 1 ? "defeat" : "defeats"}
                              </>
                            )}
                          </span>
                        )}
                      </span>
                      <small
                        className="mission-difficulty"
                        aria-label={
                          done
                            ? "Chapter complete"
                            : `Difficulty ${q.difficulty} of 10`
                        }
                      >
                        {done ? (
                          "Done"
                        ) : (
                          <>
                            {q.difficulty} / 10
                            <span
                              className="difficulty-scale"
                              aria-hidden
                              style={
                                {
                                  "--rating": `${q.difficulty * 10}%`,
                                } as CSSProperties
                              }
                              data-level={
                                q.difficulty < 4
                                  ? "low"
                                  : q.difficulty < 7
                                    ? "medium"
                                    : "high"
                              }
                            />
                          </>
                        )}
                      </small>
                    </button>
                    {!locked && (
                      <label
                        className="quest-star"
                        title={
                          favorite
                            ? "Remove from favorites"
                            : "Add to favorites"
                        }
                      >
                        <input
                          type="checkbox"
                          tabIndex={tabRow === q.id ? 0 : -1}
                          aria-label={`Favorite ${q.name}`}
                          checked={favorite}
                          onChange={() => toggleFavorite(q.id)}
                        />
                        <Star
                          size={20}
                          weight={favorite ? "fill" : "regular"}
                          aria-hidden
                        />
                      </label>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
        <button
          className="mission-current"
          aria-controls="adventure-preview"
          onClick={viewAdventure}
        >
          <span>
            <small>
              {filtered && !visible.includes(selected)
                ? "Selected outside these results"
                : "Review selected quest"}
            </small>
            <strong aria-live="polite">{scenario(selected).name}</strong>
          </span>
          <ArrowRight size={20} aria-hidden="true" />
        </button>
      </section>
    </>
  );
}
