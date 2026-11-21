/** The quick or advanced build of a Fellowship event scenario's encounter deck, for its panel. */
type Build = {
  sets: number[];
  building: boolean;
  advanced: {
    size: number;
    cost: number;
    enemy: number;
    location: number;
    treachery: number;
    target: number;
    maxCost: number;
  } | null;
};
/** The panel's summary of the build in progress. */
export const buildText = (q: Build) =>
  q.advanced
    ? "The advanced build: the players choose a stage 2 and a stage 3 quest card and 35 encounter cards."
    : "The quick build: the players choose a stage 2 and a stage 3 quest card and 7 encounter sets.";
export function FellowshipBuild({ q }: { q: Build }) {
  const a = q.advanced;
  if (a)
    return (
      <span data-advanced={a.size} data-advanced-cost={a.cost}>
        Encounter deck (advanced build): {a.size} of {a.target} cards
        {q.building ? " chosen" : ""}, total cost {a.cost} of {a.maxCost} (
        {a.enemy} {a.enemy === 1 ? "enemy" : "enemies"}, {a.location}{" "}
        {a.location === 1 ? "location" : "locations"}, {a.treachery}{" "}
        {a.treachery === 1 ? "treachery" : "treacheries"}).
      </span>
    );
  return (
    <span data-sets={q.sets.join(",")}>
      Encounter sets: {q.sets.length ? q.sets.join(", ") : "not chosen yet"}.
    </span>
  );
}
