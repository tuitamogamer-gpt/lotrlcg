import type { GameState, Unit } from "./types";
import { card } from "./cards";
import { requireRule } from "./core";
import { activeSeat, allCharacters, ownerOf } from "./table";
import { THORONGIL } from "./text-alias";
import { discardableHand } from "./hand-rules";
import { heirsCanSpendResources } from "./heirs-numenor";
import { rhosgobelHealingAllowed } from "./rhosgobel";
import { coreHeroAction } from "./player-cards";
import {
  useWatcherPlayerAbility,
  watcherPlayerAbilityLabel,
  watcherPlayerAbilityProblem,
} from "./watcher-player-cards";
import {
  fortressNurnPlayerAbilityLabel,
  fortressNurnPlayerAbilityProblem,
  useFortressNurnPlayerAbility,
} from "./fortress-nurn-player";
import {
  flameWestPlayerAbilityLabel,
  flameWestPlayerAbilityProblem,
  useFlameWestPlayerAbility,
} from "./flame-west-player-cards";
import {
  stormcallerAbilityLabel,
  stormcallerAbilityProblem,
  useStormcallerAbility,
} from "./stormcaller-player";
import {
  cityPlayerAbilityLabel,
  cityPlayerAbilityProblem,
  useCityPlayerAbility,
} from "./city-player";
import {
  marshPlayerAbilityLabel,
  marshPlayerAbilityProblem,
  useMarshPlayerAbility,
} from "./marsh-player-cards";
import {
  eredMithrinPlayerAbilityLabel,
  eredMithrinPlayerAbilityProblem,
  useEredMithrinPlayerAbility,
} from "./ered-mithrin-player";

/**
 * Thorongil's gained Actions: a hero holding another version's card on its
 * Thorongil gains that version's game text, Actions included. They are listed
 * and triggered through Thorongil (the activation names it), by the hero's
 * controller (Éowyn's Strength of Spirit, by any player), and resolve as the
 * printed ability on the hero itself. The other gained text (keywords,
 * constant effects, Responses and Forced effects) reads the gained card where
 * the engine checks each hero ability (src/game/text-alias.ts).
 */
type GainedAction = {
  label: string | undefined;
  problem: (s: GameState, u: Unit, attachmentId: string) => unknown;
  use: (s: GameState, u: Unit, attachmentId: string) => boolean;
  anyPlayer?: boolean;
};
/** The Core Set heroes' Actions' conditions, as the hero's own buttons show them. */
const coreProblem = (s: GameState, u: Unit, code: string) => {
  if (u.blanked) return "This hero's text box is blank.";
  if (code === "01007")
    return s.eowynUsed || !discardableHand(s).length
      ? "Éowyn requires a card to discard and can act once per round."
      : null;
  if (code === "01011")
    return s.used.includes(u.id) ||
      u.resources < 1 ||
      !heirsCanSpendResources(s, u) ||
      !allCharacters(s).some((h) => rhosgobelHealingAllowed(s, h))
      ? "Glorfindel can heal once per round for 1 of his resources."
      : null;
  return s.used.includes(u.id) || u.exhausted
    ? "This character is exhausted."
    : null;
};
const core = (code: string, label: string): GainedAction => ({
  label,
  problem: (s, u) => coreProblem(s, u, code),
  use: (s, u) => coreHeroAction(s, u, code),
  anyPlayer: code === "01007",
});
const GAINED: Record<string, GainedAction> = {
  "01007": core("01007", "Strength of spirit"),
  "01010": core("01010", "Look ahead"),
  "01011": core("01011", "Healing touch"),
  "04053": {
    label: watcherPlayerAbilityLabel("04053"),
    problem: watcherPlayerAbilityProblem,
    use: useWatcherPlayerAbility,
  },
  "22137": {
    label: fortressNurnPlayerAbilityLabel("22137"),
    problem: fortressNurnPlayerAbilityProblem,
    use: useFortressNurnPlayerAbility,
  },
  "145002": {
    label: flameWestPlayerAbilityLabel("145002"),
    problem: flameWestPlayerAbilityProblem,
    use: useFlameWestPlayerAbility,
  },
  "12001": {
    label: stormcallerAbilityLabel("12001"),
    problem: stormcallerAbilityProblem,
    use: useStormcallerAbility,
  },
  "12138": {
    label: cityPlayerAbilityLabel("12138"),
    problem: cityPlayerAbilityProblem,
    use: useCityPlayerAbility,
  },
  "02095": {
    label: marshPlayerAbilityLabel("02095"),
    problem: marshPlayerAbilityProblem,
    use: useMarshPlayerAbility,
  },
  "19084": {
    label: eredMithrinPlayerAbilityLabel("19084") ?? undefined,
    problem: eredMithrinPlayerAbilityProblem,
    use: useEredMithrinPlayerAbility,
  },
};
/** The hero cards with an Action Thorongil can grant (for the tests). */
export const THORONGIL_ACTIONS = Object.keys(GAINED);
const holders = (u: Unit) =>
  u.attachments.filter(
    (a) =>
      a.code === THORONGIL &&
      !!a.heroCard &&
      !a.blanked &&
      !a.facedown &&
      !!GAINED[a.heroCard],
  );
/** The gained Actions' buttons on a hero, each naming its Thorongil. */
export function thorongilAbilityEntries(s: GameState, u: Unit) {
  return holders(u)
    .filter(
      (a) => GAINED[a.heroCard!].anyPlayer || ownerOf(s, u) === activeSeat(s),
    )
    .map((a) => {
      const gained = GAINED[a.heroCard!];
      const title = card(a.heroCard!).name;
      // The printed label without its own "Title · " prefix: the button
      // already names the hero card.
      const label = gained.label ?? "Action";
      return {
        id: a.id,
        label: `Thorongil (${title}) · ${label.startsWith(`${title} · `) ? label.slice(title.length + 3) : label}`,
        disabled: !!gained.problem(s, u, a.id),
      };
    });
}
/** Trigger a gained Action through Thorongil: true when the activation names one. */
export function useThorongilAbility(
  s: GameState,
  u: Unit,
  attachmentId: string,
): boolean {
  const a = u.attachments.find(
    (x) => x.id === attachmentId && x.code === THORONGIL,
  );
  if (!a) return false;
  const gained = a.heroCard ? GAINED[a.heroCard] : undefined;
  requireRule(
    gained && !a.blanked && !a.facedown,
    "The hero card on Thorongil has no Action.",
  );
  requireRule(
    gained.anyPlayer || ownerOf(s, u) === activeSeat(s),
    "Only the hero's controller can trigger its gained Action.",
  );
  const problem = gained.problem(s, u, a.id);
  requireRule(!problem, typeof problem === "string" ? problem : "");
  requireRule(
    gained.use(s, u, a.id),
    "The hero card on Thorongil has no Action.",
  );
  return true;
}
