import assert from "node:assert/strict";
import test from "node:test";
import { applyAction } from "../src/game/engine";
import { make } from "../src/game/core";
import { dealEnemyShadows } from "../src/game/considered-engagement";
import { KHAZAD } from "../src/game/khazad-dum";
import { base, reload } from "./against-shadow-final-fixtures";

const massing = "01112",
  orcs = "01089",
  underShadow = "01104",
  goblins = "01111",
  road = "01099";

for (const players of [1, 2]) {
  for (const guided of [false, true]) {
    test(`Massing at Night interrupts Beastmaster without losing the pending shadow (${players} players, guided ${guided})`, () => {
      let s = base("mirkwood", players);
      s.phase = "defense";
      s.progress = 2;
      const enemy = make(s, "01091"); // Already dealt Massing, deals itself Orcs at attack declaration.
      s.engaged.push(enemy);
      s.encounterDeck = [massing, orcs, underShadow, goblins, road];
      dealEnemyShadows(s, enemy);
      if (guided)
        s.flow = { nextId: 1, mode: "all", history: [], pending: null };
      s = applyAction(s, {
        type: "DEFEND",
        enemyId: enemy.id,
        defenderId: s.heroes[0].id,
      });
      const revealed: string[] = [];
      let reviews = 0;
      while (s.flow?.pending) {
        assert.ok(++reviews < 100, "the attack must finish");
        const step = s.flow.pending;
        // A second review can describe the effect of this same shadow.
        if (step.kind === "shadow" && s.queue[0]?.kind === "shadowResponse") {
          revealed.push(step.cards[0].code);
          assert.deepEqual(
            s.engaged[0].shadows.slice(0, s.engaged[0].revealedShadowCount),
            revealed,
          );
        }
        s = applyAction(reload(s), { type: "CONTINUE", stepId: step.id });
      }
      const order = [
        massing,
        underShadow,
        ...(players === 2 ? [goblins] : []),
        orcs,
      ];
      if (guided) assert.deepEqual(revealed, order);
      assert.equal(s.choice, null);
      assert.equal(s.engaged[0].revealedShadowCount, order.length);
      assert.deepEqual(s.engaged[0].shadows, order);
      assert.equal(s.threat, 21);
      assert.equal(s.progress, players === 2 ? 1 : 2);
      assert.equal(s.heroes[0].damage, 2, "3 attack + 1 from Orcs − 2 defense");
      reload(s);
    });
  }
}

test("Nested Massing draws and resolves each printed copy only once", () => {
  let s = base("mirkwood");
  s.phase = "defense";
  const enemy = make(s, "01089");
  s.engaged.push(enemy);
  enemy.shadows = [massing, orcs];
  enemy.faceupShadows = [true, true];
  s.encounterDeck = [massing, underShadow, road];
  s = applyAction(s, {
    type: "DEFEND",
    enemyId: enemy.id,
    defenderId: s.heroes[0].id,
  });
  assert.deepEqual(s.engaged[0].shadows, [massing, massing, underShadow, orcs]);
  assert.deepEqual(s.engaged[0].faceupShadows, [true, false, false, true]);
  assert.equal(s.engaged[0].revealedShadowCount, 4);
  assert.deepEqual(s.encounterDeck, [road]);
  assert.equal(s.threat, 21);
  assert.equal(s.heroes[0].damage, 1);
  reload(s);
});

for (const code of ["01085", KHAZAD.warg]) {
  test(`${code} returns to staging after a blank shadow dealt by Massing during the attack`, () => {
    let s = base("mirkwood");
    s.phase = "defense";
    const enemy = make(s, code);
    s.engaged.push(enemy);
    enemy.shadows = [massing];
    s.encounterDeck = [road];
    s = applyAction(s, {
      type: "DEFEND",
      enemyId: enemy.id,
      defenderId: s.heroes[0].id,
    });
    assert.equal(s.engaged.length, 0);
    assert.equal(s.staging[0].id, enemy.id);
    assert.deepEqual(s.encounterDiscard, [massing, road]);
  });
}

test("Silver Lamp checks the hero's readiness at each deal, including subsequent batches", () => {
  const s = base("mirkwood");
  s.phase = "defense";
  const enemy = make(s, "01089");
  s.engaged.push(enemy);
  const hero = s.heroes[0];
  hero.attachments.push({ id: "lamp", code: "07009", exhausted: false });
  s.encounterDeck = [massing, orcs, underShadow, goblins, road];
  dealEnemyShadows(s, enemy, 2);
  hero.exhausted = true;
  dealEnemyShadows(s, enemy);
  hero.exhausted = false;
  dealEnemyShadows(s, enemy, 2);
  assert.deepEqual(enemy.faceupShadows, [true, true, false, true, true]);
  assert.equal(enemy.revealedShadowCount ?? 0, 0);
  reload(s);
});
