import { card } from "../game/cards";
import type { ResolutionStep } from "../game/types";

export type ClashKind = "blocked" | "hit" | "defeated" | "clash";

export type Clash = {
  attackers: ResolutionStep["cards"];
  targets: ResolutionStep["cards"];
  kind: ClashKind;
  label: string;
  damage: number | null;
};

// A declaration, a shadow or a pending choice is not a resolved strike.
// Use committed public observations only. Some scenarios redirect damage,
// so the attack strength minus defense is never used as damage taken.
export function clashForStep(step: ResolutionStep): Clash | null {
  if (step.kind !== "combat") return null;
  const attackers = step.cards.filter((c) => c.label === "Attacker");
  const targets = step.cards.filter(
    (c) => c.label === "Defender" || c.label === "Target",
  );
  if (!attackers.length || !targets.length) return null;
  const pair = { attackers, targets };
  const involved = (code?: string) => targets.some((c) => c.code === code);
  const fell = targets.find(
    (c) =>
      step.changes.some((x) => x.code === c.code && x.after === "Left play") &&
      step.lines.some(
        (l) =>
          l.text === `${card(c.code).name} is defeated.` ||
          l.text === `${card(c.code).name} has fallen.`,
      ),
  );
  // Departing units have no after-value in the damage ledger.
  if (fell)
    return {
      ...pair,
      kind: "defeated",
      label: card(fell.code).type_code === "hero" ? "Fallen" : "Defeated",
      damage: null,
    };
  const damage = step.changes.reduce((sum, c) => {
    if (!involved(c.code) || !c.label.endsWith("· Damage")) return sum;
    const d = parseInt(c.after, 10) - parseInt(c.before, 10);
    return d > 0 ? sum + d : sum;
  }, 0);
  if (damage) return { ...pair, kind: "hit", label: "Damage", damage };
  if (step.lines.some((l) => / = 0 damage\.$/.test(l.text)))
    return { ...pair, kind: "blocked", label: "Blocked", damage: 0 };
  return { ...pair, kind: "clash", label: "Attack", damage: null };
}
