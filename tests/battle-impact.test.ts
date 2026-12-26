import test from "node:test";
import assert from "node:assert/strict";
import type { ResolutionStep } from "../src/game/types.ts";
import { clashForStep } from "../src/ui/battle-impact.ts";

function attack(overrides: Partial<ResolutionStep> = {}): ResolutionStep {
  return {
    id: 12,
    round: 2,
    phase: "defense",
    player: 0,
    kind: "combat",
    title: "Enemy attack result",
    detail: "",
    cards: [
      { code: "01089", label: "Attacker", instanceId: "e" },
      { code: "01001", label: "Defender", instanceId: "h" },
    ],
    changes: [],
    lines: [],
    ...overrides,
  };
}

function line(text: string): ResolutionStep["lines"][number] {
  return { id: 8, round: 2, text, kind: "normal" };
}

test("a declaration, a shadow and an unassigned attack have no impact", () => {
  for (const kind of ["action", "shadow"] as const)
    assert.equal(clashForStep(attack({ kind })), null);
  assert.equal(
    clashForStep(attack({ cards: attack().cards.slice(0, 1) })),
    null,
  );
  assert.equal(clashForStep(attack({ cards: attack().cards.slice(1) })), null);
});

test("impact uses the damage actually received by the target", () => {
  const step = attack({
    lines: [line("Dol Guldur Orcs attacks for 7 − 2 defense = 5 damage.")],
    changes: [
      {
        code: "01002",
        label: "Théodred · Damage",
        before: "0 / 4",
        after: "3 / 4",
      },
      { code: "01001", label: "Aragorn · Resources", before: "0", after: "2" },
    ],
  });
  assert.equal(clashForStep(step)?.kind, "clash");
  step.changes.push({
    code: "01001",
    label: "Aragorn · Damage",
    before: "1 / 5",
    after: "3 / 5",
  });
  assert.equal(clashForStep(step)?.damage, 2);
  assert.equal(clashForStep(step)?.kind, "hit");
});

test("only an explicit zero-damage result earns the shield", () => {
  const step = attack();
  assert.equal(clashForStep(step)?.damage, null);
  step.lines.push(
    line("Dol Guldur Orcs attacks for 2 − 2 defense = 0 damage."),
  );
  assert.equal(clashForStep(step)?.kind, "blocked");
  assert.equal(clashForStep(step)?.damage, 0);
});

test("leaving play alone does not imply a defeated target", () => {
  const step = attack({
    changes: [
      {
        code: "01001",
        label: "Aragorn",
        before: "In play",
        after: "Left play",
      },
    ],
    lines: [line("Théodred has fallen.")],
  });
  assert.equal(clashForStep(step)?.kind, "clash");
  step.lines.push(line("Aragorn has fallen."));
  assert.equal(clashForStep(step)?.kind, "defeated");
  assert.equal(clashForStep(step)?.label, "Fallen");
  assert.equal(clashForStep(step)?.damage, null);
});

test("a joint strike retains each attacker and a departed enemy", () => {
  const step = attack({
    phase: "attack",
    title: "Player attack result",
    cards: [
      { code: "01089", label: "Left play" },
      { code: "01013", label: "Attacker", instanceId: "a1" },
      { code: "01013", label: "Attacker", instanceId: "a2" },
      { code: "01089", label: "Target", instanceId: "e" },
    ],
    changes: [
      {
        code: "01089",
        label: "Dol Guldur Orcs",
        before: "Engaged",
        after: "Left play",
      },
    ],
    lines: [line("Dol Guldur Orcs is defeated.")],
  });
  const result = clashForStep(step);
  assert.equal(result?.label, "Defeated");
  assert.deepEqual(
    result?.attackers.map((c) => c.instanceId),
    ["a1", "a2"],
  );
  assert.deepEqual(
    result?.targets.map((c) => c.instanceId),
    ["e"],
  );
});
