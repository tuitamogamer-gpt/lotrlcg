import { card, STARTERS } from "../game/cards";
import { SCENARIOS } from "../game/scenarios";
import { summarize, type GameRecord } from "./records";

export const winRate = (won: number, played: number) =>
  played ? Math.round((won / played) * 1000) / 10 + "%" : "—";

const questNames = new Map(SCENARIOS.map(({ id, name }) => [id, name]));
export type Standing = {
  name: string;
  played: number;
  won: number;
  bestScore: number | null;
};

export function compareResults(a: Standing, b: Standing, hardest = false) {
  // Rank by the exact fraction. Prefer a larger sample when the rates tie.
  return (
    (a.won * b.played - b.won * a.played) * (hardest ? 1 : -1) ||
    b.played - a.played ||
    a.name.localeCompare(b.name, "en")
  );
}

// Modern record keys contain the actual setup. Separate custom lists with
// the same heroes without changing the stored record or reading live decks.
// Older keys have no list, so those records can only be grouped by heroes.
function customList(r: GameRecord) {
  const start = r.key.indexOf(":[");
  if (start < 0) return "";
  try {
    const [, seats] = JSON.parse(r.key.slice(start + 1));
    if (!Array.isArray(seats) || seats.length !== r.players) return "";
    const lists = seats.flatMap(({ deck }) =>
      Array.isArray(deck) ? [JSON.stringify(deck)] : [],
    );
    return lists.sort().join("|");
  } catch {
    return "";
  }
}

function deckLabels(records: GameRecord[]) {
  const versions = new Map<string, Map<string, number>>();
  const names = new Map<GameRecord, string>();
  for (const r of records) {
    const decks = r.deck.split(" + ").sort();
    const label = decks.join(" + ");
    if (!decks.includes("Custom")) {
      names.set(r, label);
      continue;
    }
    const heroes = [...r.heroes]
      .sort()
      .map((h) => card(h).name)
      .join(", ");
    const group = label + " · " + heroes;
    const lists = versions.get(group) ?? new Map<string, number>();
    const list = customList(r);
    if (!lists.has(list)) lists.set(list, lists.size + 1);
    versions.set(group, lists);
    names.set(r, group + (list ? " · list " + lists.get(list) : ""));
  }
  return names;
}

export function journeyStats(
  records: GameRecord[],
  difficulty = "all",
  table = "all",
  mode = "all",
) {
  const names = deckLabels(records);
  const games = records
    .filter(
      (r) =>
        (difficulty === "all" ||
          difficulty ===
            (r.nightmare ? "nightmare" : r.easy ? "easy" : "standard")) &&
        (table === "all" || table === (r.players === 1 ? "solo" : "multi")) &&
        (mode === "all" || mode === r.playMode),
    )
    .map((r) => ({ ...r, deck: names.get(r)! }));
  const totals = summarize(games);
  const decks = Object.entries(totals.byDeck)
    .map(([name, values]) => ({ name, ...values }))
    .sort((a, b) => compareResults(a, b));
  const quests = Object.entries(totals.byScenario)
    .map(([id, values]) => ({
      name: questNames.get(id as GameRecord["scenarioId"]) ?? id,
      ...values,
    }))
    .sort((a, b) => compareResults(a, b, true));
  const best = games.find(
    (r) => r.result === "won" && r.score === totals.bestScore,
  );
  return {
    ...totals,
    decks,
    quests,
    best,
    completed: quests.filter((q) => q.won > 0).length,
    totalQuests: SCENARIOS.length,
  };
}

const core = ["mirkwood", "anduin", "dol-guldur"] as const;
export function achievements(records: GameRecord[]) {
  const wins = records.filter((r) => r.result === "won");
  const cleared = new Set(wins.map((r) => r.scenarioId));
  const heroes = new Set(wins.flatMap((r) => r.heroes));
  const decks = new Set(wins.flatMap((r) => r.deck.split(" + ")));
  const chapters = new Set(
    wins.filter((r) => r.playMode === "campaign").map((r) => r.scenarioId),
  );
  let streak = 0,
    longest = 0;
  for (const r of [...records].sort((a, b) => a.at - b.at)) {
    streak = r.result === "won" ? streak + 1 : 0;
    longest = Math.max(longest, streak);
  }
  return (
    [
      {
        id: "victory",
        title: "First victory",
        goal: "Win an adventure.",
        value: wins.length,
        target: 1,
      },
      {
        id: "company",
        title: "Side by side",
        goal: "Win with two or more players.",
        value: wins.filter((r) => r.players > 1).length,
        target: 1,
      },
      {
        id: "core",
        title: "Through the forest",
        goal: "Win all three Core Set quests.",
        value: core.filter((id) => cleared.has(id)).length,
        target: core.length,
      },
      {
        id: "streak",
        title: "Unbroken",
        goal: "Win three games in a row.",
        value: longest,
        target: 3,
      },
      {
        id: "spheres",
        title: "Four spheres",
        goal: "Win with each Core learning deck.",
        value: STARTERS.filter((d) => decks.has(d.subtitle)).length,
        target: STARTERS.length,
      },
      {
        id: "heroes",
        title: "Gather the company",
        goal: "Win with 12 different starting hero cards.",
        value: heroes.size,
        target: 12,
      },
      {
        id: "custom",
        title: "Deck builder",
        goal: "Win with a custom deck.",
        value: Number(decks.has("Custom")),
        target: 1,
      },
      {
        id: "campaign",
        title: "The long road",
        goal: "Win five different campaign chapters.",
        value: chapters.size,
        target: 5,
      },
      {
        id: "nightmare",
        title: "Before dawn",
        goal: "Win on Nightmare difficulty.",
        value: wins.filter((r) => r.nightmare).length,
        target: 1,
      },
      {
        id: "atlas",
        title: "Cartographer",
        goal: "Win ten different quests.",
        value: cleared.size,
        target: 10,
      },
      {
        id: "veteran",
        title: "Veteran",
        goal: "Record 25 victories.",
        value: wins.length,
        target: 25,
      },
      {
        id: "journey",
        title: "Every road",
        goal: "Win every quest in the adventure atlas.",
        value: cleared.size,
        target: SCENARIOS.length,
      },
    ] as const
  ).map((award) => ({
    ...award,
    earned: award.value >= award.target,
    value: Math.min(award.value, award.target),
  }));
}
