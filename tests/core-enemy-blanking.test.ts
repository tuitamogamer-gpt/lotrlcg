import assert from "node:assert/strict";
import test from "node:test";
import { applyAction, playTargets } from "../src/game/engine";
import { card } from "../src/game/cards";
import { fx, get, make, stats, threatOf } from "../src/game/core";
import { flush } from "../src/game/effects";
import { engage, phaseEnd } from "../src/game/board";
import { selectSeat, seatView } from "../src/game/table";
import { syncAttachmentText } from "../src/game/attachment-text";
import { TEMPLE_PLAYER as P } from "../src/game/temple-player-support";
import type { GameState, Unit } from "../src/game/types";
import { reload } from "./against-shadow-final-fixtures";
import {
  templePlayerFixture,
  templePlayerHand,
} from "./temple-player-fixtures";

// Play Revealed in Wrath by the normal action path. A lasting effect targets
// a physical enemy, including when another fellowship resolves its attack.
function game(phase: GameState["phase"], players = 1) {
  const s = templePlayerFixture(players);
  s.heroes[0] = make(s, "04001"); // Elrohir (Noldor)
  s.startingHeroes = s.heroes.map((h) => h.code);
  s.phase = phase;
  return s;
}

function blank(s: GameState, enemy: Unit) {
  const event = templePlayerHand(s, P.wrath);
  assert.ok(playTargets(s, event).some((u) => u.id === enemy.id));
  s = applyAction(s, { type: "PLAY", id: event.id, target: enemy.id });
  assert.equal(s.choice, null);
  s = reload(s);
  assert.equal(get(s, enemy.id)?.blanked, true);
  return s;
}

function defend(s: GameState, enemy: Unit, defender = s.heroes[2]) {
  return applyAction(s, {
    type: "DEFEND",
    enemyId: enemy.id,
    defenderId: defender.id,
  });
}

for (const blocked of [true, false]) {
  const mode = blocked ? "blank" : "printed";
  test(`Beastmaster with ${mode} text still resolves its ordinary shadow`, () => {
    let s = game("defense");
    const enemy = make(s, "01091");
    s.engaged.push(enemy);
    enemy.shadows = ["01104"]; // +1 threat for one engaged enemy
    s.encounterDeck = ["01089", "01099"];
    if (blocked) s = blank(s, enemy);
    s = defend(s, enemy);
    assert.equal(s.threat, 21);
    assert.equal(s.encounterDeck.length, blocked ? 2 : 1);
    assert.equal(s.heroes[2].damage, blocked ? 1 : 2);
  });

  test(`Misty Mountain Goblins with ${mode} text and a separate copy as a shadow`, () => {
    let s = game("defense");
    const enemy = make(s, "01111");
    s.engaged.push(enemy);
    enemy.shadows = [enemy.code];
    s.progress = 3;
    if (blocked) s = blank(s, enemy);
    s = defend(s, enemy);
    assert.equal(s.progress, blocked ? 2 : 1);
  });

  test(`Wargs with ${mode} text and a shadow without an effect`, () => {
    let s = game("defense");
    const enemy = make(s, "01085");
    s.engaged.push(enemy);
    enemy.shadows = ["01099"];
    if (blocked) s = blank(s, enemy);
    s = defend(s, enemy);
    assert.equal(
      s.staging.some((u) => u.id === enemy.id),
      !blocked,
    );
    assert.equal(
      s.engaged.some((u) => u.id === enemy.id),
      blocked,
    );
  });

  test(`Marsh Adder with ${mode} text attacking another fellowship`, () => {
    let s = game("defense", 2);
    const enemy = make(s, "01084");
    enemy.owner = 1;
    seatView(s, 1).engaged.push(enemy);
    if (blocked) s = blank(s, enemy);
    selectSeat(s, 1);
    s.table!.turn = 1;
    s = defend(s, enemy, s.heroes[0]);
    assert.equal(seatView(s, 0).threat, 20);
    assert.equal(seatView(s, 1).threat, blocked ? 20 : 21);
    reload(s);
  });

  test(`Hill Troll with ${mode} text still destroys its defender`, () => {
    let s = game("defense");
    const enemy = make(s, "01082");
    const ally = make(s, "01013");
    s.engaged.push(enemy);
    s.allies.push(ally);
    const excess =
      stats(s, enemy).attack - stats(s, ally).defense - stats(s, ally).health;
    assert.ok(excess > 0);
    if (blocked) s = blank(s, enemy);
    s = defend(s, enemy, ally);
    assert.ok(!get(s, ally.id));
    assert.equal(s.threat, blocked ? 20 : 20 + excess);
  });

  test(`Hummerhorns with ${mode} text after optional engagement`, () => {
    let s = game("encounter");
    const enemy = make(s, "01075");
    s.staging.push(enemy);
    if (blocked) s = blank(s, enemy);
    s = applyAction(s, { type: "ENGAGE", id: enemy.id });
    assert.equal(s.choice?.title, blocked ? undefined : "Assign 5 damage");
  });

  test(`Forest Spider with ${mode} text at engagement`, () => {
    let s = game("encounter");
    const enemy = make(s, "01096");
    s.staging.push(enemy);
    if (blocked) s = blank(s, enemy);
    s = applyAction(s, { type: "ENGAGE", id: enemy.id });
    phaseEnd(s);
    assert.equal(stats(s, s.engaged[0]).attack, blocked ? 2 : 3);
  });

  test(`Eastern Crows with ${mode} text when defeated`, () => {
    let s = game("attack");
    const enemy = make(s, "01115");
    s.engaged.push(enemy);
    if (blocked) s = blank(s, enemy);
    s = applyAction(s, {
      type: "ATTACK",
      enemyId: enemy.id,
      attackerIds: [s.heroes[2].id],
    });
    assert.ok(!get(s, enemy.id));
    assert.equal(s.encounterDiscard.includes(enemy.code), blocked);
    assert.equal(s.encounterDeck.includes(enemy.code), !blocked);
  });

  test(`Dungeon Jailor with ${mode} text on quest failure`, () => {
    let s = game("staging");
    const enemy = make(s, "01101");
    s.staging.push(enemy, make(s, "01108"));
    if (blocked) s = blank(s, enemy);
    s.queue.push(fx("failedQuest", { value: 2 }));
    flush(s);
    assert.equal(s.threat, 22);
    assert.equal(s.choice?.title, blocked ? undefined : "Dungeon Jailor");
  });
}

for (const code of ["01083", "octgn:e8db9cc7-d53f-4ce9-991d-31078b2d507a"]) {
  test(`Goblin Sniper (${code}) can be engaged only while its restriction is blank`, () => {
    let s = game("encounter");
    const enemy = make(s, code);
    s.staging.push(enemy, make(s, "01096"));
    const action = { type: "ENGAGE", id: enemy.id } as const;
    assert.throws(() => applyAction(s, action), /Goblin Sniper/);
    s = blank(s, enemy);
    s = applyAction(s, action);
    assert.equal(s.engaged[0].id, enemy.id);
  });
}

test("Hunters from Mordor lose only their own Clue bonuses until the phase ends", () => {
  let s = game("staging");
  const first = make(s, "02021");
  const second = make(s, "02021");
  s.staging.push(first, second, make(s, "02014"));
  s = blank(s, first);
  const printed = card(first.code);
  const values = (enemy: Unit) => [stats(s, enemy).attack, threatOf(s, enemy)];
  assert.deepEqual(values(s.staging[0]), [printed.attack, printed.threat]);
  assert.deepEqual(values(s.staging[1]), [
    printed.attack! + 2,
    printed.threat! + 2,
  ]);
  phaseEnd(s);
  syncAttachmentText(s);
  assert.deepEqual(values(s.staging[0]), values(s.staging[1]));
});

test("Forest Spider keeps each engagement bonus until the round ends, even across players", () => {
  const s = game("encounter", 2);
  const spider = make(s, "01096");
  s.staging.push(spider);
  engage(s, spider);
  selectSeat(s, 1);
  engage(s, spider);
  assert.equal(stats(s, spider).attack, 4);
  assert.equal(seatView(s, 0).engaged.length, 0);
  assert.equal(s.engaged[0].id, spider.id);
});

test("Nazgûl attachment restriction applies to play only and expires while the text is blank", () => {
  let s = game("planning");
  const enemy = make(s, "01102");
  s.engaged.push(enemy);
  const snare = templePlayerHand(s, "01069");
  assert.equal(playTargets(s, snare).length, 0);
  assert.equal(playTargets(s, snare, { putIntoPlay: true })[0]?.id, enemy.id);
  s = blank(s, enemy);
  assert.equal(playTargets(s, snare)[0]?.id, enemy.id);
});

test("Blanking the Nazgûl prevents the sacrifice without cancelling the shadow's own threat", () => {
  let s = game("defense");
  const enemy = make(s, "01102");
  s.engaged.push(enemy);
  enemy.shadows = ["01104"];
  s = blank(s, enemy);
  s = defend(s, enemy);
  assert.equal(s.threat, 21);
  assert.equal(s.choice, null);
});

test("Ufthak keeps existing resources but gains neither the bonus nor a new token while blank", () => {
  let s = game("defense");
  const enemy = make(s, "01090");
  s.engaged.push(enemy);
  enemy.resources = 2;
  const attack = card(enemy.code).attack!;
  assert.equal(stats(s, enemy).attack, attack + 4);
  s = blank(s, enemy);
  assert.equal(stats(s, s.engaged[0]).attack, attack);
  s = defend(s, enemy);
  assert.equal(s.engaged[0].resources, 2);
  phaseEnd(s);
  assert.equal(stats(s, s.engaged[0]).attack, attack + 4);
});
