import assert from "node:assert/strict";
import test from "node:test";
import { STARTERS } from "../src/game/cards";
import { get, make, stats } from "../src/game/core";
import { createGame, playTargets, restoreSave } from "../src/game/engine";
import { ETTEN } from "../src/game/ettenmoors-support";
import { NIGHTMARE_DD } from "../src/game/nightmare";
import { SHADOW_FLAME as S } from "../src/game/shadow-flame-support";
import { forOwner, seatView, syncSeat } from "../src/game/table";
import type { GameState, Unit } from "../src/game/types";
import { WATCHER_WATER } from "../src/game/watcher-water-support";
import { base as ettenmoors } from "./ettenmoors-fixtures";
import { calm, nightmareGame, opening } from "./nightmare-fixtures";
import { applyAction as act } from "./pass-resource-window";

function game(two = false) {
  const d = STARTERS.find((deck) => deck.id === "tactics")!;
  const seats = two
    ? [d, STARTERS[0]].map((deck) => ({
        heroes: [...deck.heroes],
        deckId: deck.id,
      }))
    : undefined;
  let s = createGame(42, d.cards, d.heroes, d.id, { seats });
  while (s.phase === "setup") s = act(s, { type: "KEEP" });
  for (const hero of s.heroes) hero.resources = 5;
  s.staging = [];
  s.hand = [];
  return s;
}
function attach(s: GameState, host: Unit, code: string) {
  host.attachments.push({ id: make(s, code).id, code, exhausted: false });
}
function hand(s: GameState, code: string) {
  const u = make(s, code);
  s.hand.push(u);
  return u;
}
function reload(s: GameState) {
  syncSeat(s);
  const restored = restoreSave(JSON.parse(JSON.stringify(s)));
  assert.ok(restored);
  return restored;
}

test("Rain of Arrows pays with gained Ranged and hits only enemies engaged with the chosen player", () => {
  let s = game(true);
  const archer = s.heroes[0],
    rain = hand(s, "01033");
  attach(s, archer, "02097");
  s.engaged = [make(s, "01082")];
  forOwner(s, 1, () => {
    attach(s, s.heroes[0], "02097");
    s.engaged = [make(s, "01082"), make(s, "01082")];
  });
  assert.deepEqual(
    playTargets(s, rain).map((u) => u.id),
    [archer.id, s.heroes[1].id],
  );
  s = act(s, { type: "PLAY", id: rain.id, target: archer.id });
  assert.equal(get(s, archer.id)?.exhausted, true);
  s = act(reload(s), { type: "CHOOSE", id: "player-1" });
  assert.equal(seatView(s, 0).engaged[0].damage, 0);
  assert.deepEqual(
    seatView(s, 1).engaged.map((u) => u.damage),
    [1, 1],
  );
  assert.ok(seatView(s, 0).discard.includes(rain.code));
});

test("Rain of Arrows cannot use lost Ranged or a character unable to exhaust", () => {
  const s = game(),
    rain = hand(s, "01033");
  s.engaged = [make(s, "01082")];
  attach(s, s.heroes[1], "octgn:617bc2e6-05a9-4c99-b3ff-8304ecb6ef32");
  attach(s, s.heroes[0], "02097");
  attach(s, s.heroes[0], WATCHER_WATER.wrapped);
  assert.deepEqual(playTargets(s, rain), []);
  assert.throws(() =>
    act(s, { type: "PLAY", id: rain.id, target: s.heroes[1].id }),
  );
});

for (const [code, title] of [
  ["01021", "Common Cause"],
  ["01033", "Rain of Arrows"],
  ["01035", "Quick Strike"],
]) {
  test(`${title} pays exhaustion before Counter-Spell cancels its effect`, () => {
    let s = game();
    const source = s.heroes[1],
      foe = make(s, "01082"),
      bane = make(s, S.bane),
      event = hand(s, code);
    source.phaseResourceIcons = ["leadership"];
    s.heroes[0].exhausted = true;
    s.engaged = [foe];
    attach(s, bane, S.counter);
    s.staging = [bane];
    s.encounterDeck = [S.flame];
    s = act(s, { type: "PLAY", id: event.id, target: source.id });
    assert.equal(get(s, source.id)?.exhausted, true);
    assert.equal(s.heroes[0].exhausted, true);
    assert.equal(get(s, foe.id)?.damage, 0);
    assert.equal(s.choice, null);
    assert.ok(s.discard.includes(code));
    assert.ok(s.encounterDiscard.includes(S.counter));
  });
}

test("Quick Strike keeps a paid attacker through save and reload and exhausts only once", () => {
  let s = game();
  const source = s.heroes[1],
    foe = make(s, "01096"),
    event = hand(s, "01035");
  s.engaged = [foe];
  s = act(s, { type: "PLAY", id: event.id, target: source.id });
  assert.equal(get(s, source.id)?.exhausted, true);
  assert.equal(s.choice?.title, "Quick Strike");
  s = act(reload(s), { type: "CHOOSE", id: foe.id });
  assert.equal(get(s, foe.id)?.damage, 2);
  assert.equal(get(s, source.id)?.exhausted, true);
  assert.deepEqual(s.discard, [event.code]);
});

test("Ever Vigilant cannot ready the ally promoted by Sword-thain, but Common Cause can", () => {
  let s = game();
  const promoted = make(s, "01014"),
    ordinary = make(s, "01013"),
    vigilant = hand(s, "01020"),
    cause = hand(s, "01021");
  attach(s, promoted, "10149");
  promoted.exhausted = ordinary.exhausted = true;
  s.heroes.push(promoted);
  s.allies.push(ordinary);
  const source = s.heroes[0];
  source.phaseResourceIcons = ["leadership"];
  assert.deepEqual(
    playTargets(s, vigilant).map((u) => u.id),
    [ordinary.id],
  );
  s = act(s, { type: "PLAY", id: cause.id, target: source.id });
  assert.equal(get(s, source.id)?.exhausted, true);
  s = act(s, { type: "CHOOSE", id: promoted.id });
  assert.equal(get(s, promoted.id)?.exhausted, false);
  assert.equal(get(s, ordinary.id)?.exhausted, true);
});

test("A Light in the Dark cannot duplicate an already staged Nightmare Snow-Giant, which Feint may still target", () => {
  const s = calm(opening(nightmareGame("redhorn-gate")), "defense");
  const giant = make(s, NIGHTMARE_DD.giant),
    enemy = make(s, "01082"),
    light = hand(s, "01052"),
    feint = hand(s, "01034");
  s.heroes[0].phaseResourceIcons = ["spirit"];
  s.heroes[0].resources = 3;
  s.staging.push(giant);
  s.engaged = [enemy];
  assert.ok(playTargets(s, feint).some((x) => x.id === giant.id));
  assert.deepEqual(
    playTargets(s, light).map((x) => x.id),
    [enemy.id],
  );
  assert.throws(() => act(s, { type: "PLAY", id: light.id, target: giant.id }));
});

test("Forage resolves before Ranger Spikes enters unattached and preserves its physical identity", () => {
  let s = ettenmoors();
  s.staging.push(make(s, ETTEN.forage));
  const payer = s.heroes[0],
    trap = hand(s, "05017");
  payer.phaseResourceIcons = ["lore"];
  payer.resources = 2;
  s = act(reload(s), {
    type: "PLAY",
    id: trap.id,
    payment: { [payer.id]: 2 },
  });
  assert.equal(get(s, payer.id)?.damage, 1);
  assert.equal(get(s, payer.id)?.resources, 0);
  assert.deepEqual(
    s.staging.filter((x) => x.id === trap.id).map((x) => x.code),
    [trap.code],
  );
  assert.ok(!s.discard.includes(trap.code));
  assert.equal(s.pendingPlayerPlays, undefined);
});

test("Forage destroys Quick Strike's payer before its exhaustion cost and no attack is offered", () => {
  let s = ettenmoors();
  s.staging.push(make(s, ETTEN.forage));
  const payer = s.heroes[0],
    event = hand(s, "01035"),
    enemy = make(s, "01096");
  payer.phaseResourceIcons = ["tactics"];
  payer.damage = stats(s, payer).health - 1;
  s.engaged = [enemy];
  s = act(reload(s), {
    type: "PLAY",
    id: event.id,
    target: payer.id,
    payment: { [payer.id]: 1 },
  });
  assert.equal(get(s, payer.id), undefined);
  assert.equal(get(s, enemy.id)?.damage, 0);
  assert.ok(s.discard.includes(event.code));
  assert.equal(s.choice, null);
  assert.equal(s.pendingPlayerPlays, undefined);
});

test("Fortune or Fate cannot restore a fallen hero while another version of that title is in play", () => {
  let s = game(true);
  const hero = seatView(s, 1).heroes[0];
  forOwner(s, 1, () => {
    s.heroes.shift();
    s.discard.push(hero.code);
    s.fallenThreat += 12;
  });
  const alternate = make(s, "04053");
  s.heroes.push(alternate);
  s.heroes[0].phaseResourceIcons = ["spirit"];
  const fate = hand(s, "01054");
  assert.deepEqual(playTargets(s, fate), []);
  assert.throws(() =>
    act(s, { type: "PLAY", id: fate.id, target: "discard-1-0" }),
  );
  s.heroes.pop();
  s = act(s, { type: "PLAY", id: fate.id, target: "discard-1-0" });
  assert.ok(seatView(s, 1).heroes.some((h) => h.code === hero.code));
  assert.equal(seatView(s, 1).fallenThreat, 0);
  assert.equal(seatView(s, 0).heroes.length, 3);
});

test("Beorn's immunity is inactive in the discard pile and resumes on his return", () => {
  let s = game();
  s.heroes[0].phaseResourceIcons = ["spirit"];
  s.discard = ["131005"];
  s.fallenThreat = 12;
  const fate = hand(s, "01054");
  s = act(s, { type: "PLAY", id: fate.id, target: "discard-0" });
  const beorn = s.heroes.find((x) => x.code === "131005")!;
  assert.ok(beorn);
  assert.ok(!playTargets(s, hand(s, "01032")).some((x) => x.id === beorn.id));
});
