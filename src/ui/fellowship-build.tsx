import type { ReactNode } from "react";
/** The quick or advanced build of a Fellowship event scenario's encounter deck, for its panel. */
type Build = {
  sets: number[];
  building: boolean;
  builder: string | null;
  advanced: {
    size: number;
    cost: number;
    enemy: number;
    location: number;
    treachery: number;
    /** The companion box's cards among them (a mixed advanced build). */
    companion: number;
    target: number;
    maxCost: number;
  } | null;
};
/** The panel's summary of the build in progress. */
export const buildText = (q: Build) =>
  `The ${q.advanced ? "advanced" : "quick"} build: ${q.builder ? `${q.builder} chooses this team's` : "the players choose a"} stage 2 and ${q.builder ? "" : "a "}stage 3 quest card${q.builder ? "s" : ""} and ${q.advanced ? "35 encounter cards" : "7 encounter sets"}.`;
export function FellowshipBuild({ q }: { q: Build }) {
  const a = q.advanced;
  if (a)
    return (
      <span
        data-advanced={a.size}
        data-advanced-cost={a.cost}
        data-advanced-companion={a.companion}
      >
        Encounter deck (advanced build): {a.size} of {a.target} cards
        {q.building ? " chosen" : ""}, total cost {a.cost} of {a.maxCost} (
        {a.enemy} {a.enemy === 1 ? "enemy" : "enemies"}, {a.location}{" "}
        {a.location === 1 ? "location" : "locations"}, {a.treachery}{" "}
        {a.treachery === 1 ? "treachery" : "treacheries"}
        {a.companion ? `; ${a.companion} from the companion box` : ""}
        ).
      </span>
    );
  return (
    <span data-sets={q.sets.join(",")}>
      Encounter sets: {q.sets.length ? q.sets.join(", ") : "not chosen yet"}.
    </span>
  );
}
/**
 * A mixed advanced build: the companion box's cards in another scenario's
 * game, with their own state (the lines the scenario's panel gives).
 */
export function FellowshipCompanion({
  scenario,
  title,
  cards,
  children,
}: {
  scenario: string;
  title: string;
  cards: number;
  children?: ReactNode;
}) {
  return (
    <section
      className="shadow-east-state fortress-nurn-state"
      data-companion-panel={scenario}
      data-companion={cards}
      aria-label={`${title}'s encounter cards`}
    >
      <div className="shadow-east-summary">
        <strong>
          {title}'s encounter cards: {cards} in the advanced build's encounter
          deck.
        </strong>
        {children}
      </div>
    </section>
  );
}
