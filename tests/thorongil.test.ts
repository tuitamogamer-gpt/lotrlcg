import test from "node:test";
import assert from "node:assert/strict";
import {
  applyAction,
  createGame,
  playTargets,
  restoreSave,
  validateSave,
} from "../src/game/engine";
import { STARTERS, SCRIPTED, card } from "../src/game/cards";
import {
  engagementCost,
  fx,
  make,
  playCost,
  stats,
  threatOf,
} from "../src/game/core";
import { flush } from "../src/game/effects";
import { playerAttackKilled } from "../src/game/combat";
import { availableAbilities } from "../src/game/actions";
import { syncSeat } from "../src/game/table";
import {
  effectiveKeyword,
  hasResourceIcon,
} from "../src/game/expansion-passives";
import { thorongilVersions } from "../src/game/fortress-nurn-player";
import {
  THORONGIL,
  gainedHeroText,
  hasText,
  textCodes,
} from "../src/game/text-alias";
import { THORONGIL_ACTIONS } from "../src/game/thorongil-abilities";
import type { GameState, Unit } from "../src/game/types";

/** The 18 titles with more than one non-[fellowship], non-[baggins] hero version. */
const VERSIONS: Record<string, string[]> = {
  Aragorn: ["01001", "04053", "09001", "22137"],
  Gimli: ["01004", "16001"],
  Legolas: ["01005", "16002"],
  Éowyn: ["01007", "145002"],
  Denethor: ["01010", "12001"],
  Glorfindel: ["01011", "04101"],
  Éomer: ["07001", "146003"],
  Merry: ["10001", "141003"],
  "Bilbo Baggins": ["02001", "19112"],
  "Frodo Baggins": ["02025", "21002"],
  "Prince Imrahil": ["02050", "12138"],
  Boromir: ["02095", "05002"],
  "Brand son of Bain": ["02072", "18001"],
  "Dáin Ironfoot": ["02116", "19084"],
  Beregond: ["05001", "145003"],
  Pippin: ["06056", "141004"],
  Théoden: ["06134", "143002"],
  Faramir: ["06081", "144002"],
};
function reload(s: GameState): GameState {
  syncSeat(s);
  const raw = JSON.parse(JSON.stringify(s));
  assert.ok(validateSave(raw), "the save validates");
  return restoreSave(raw)!;
}
const act = (s: GameState, action: Parameters<typeof applyAction>[1]) =>
  applyAction(reload(s), action);
/** A planning-phase solo game: no hand, no staging, heroes with 10 resources. */
function game(seed = 41) {
  const d = STARTERS[0];
  const s = applyAction(createGame(seed, d.cards, d.heroes, d.id), {
    type: "KEEP",
  });
  s.hand = [];
  s.staging = [];
  s.phase = "planning";
  for (const h of s.heroes) h.resources = 10;
  return s;
}
/** The first hero becomes `host`, holding `gained` on its Thorongil. */
function host(s: GameState, code: string, gained?: string) {
  const h = s.heroes[0];
  h.code = code;
  h.attachments = h.attachments.filter((a) => a.code !== THORONGIL);
  if (gained)
    h.attachments.push({
      id: `thorongil-${s.nextId++}`,
      code: THORONGIL,
      exhausted: false,
      heroCard: gained,
    });
  return h;
}
const thorongil = (u: Unit) => u.attachments.find((a) => a.code === THORONGIL)!;
const run = (s: GameState, ...effects: ReturnType<typeof fx>[]) => {
  s.queue.push(...effects);
  flush(s);
  return s;
};

test("Thorongil is registered; the collection holds the other versions of each of 18 heroes", () => {
  assert.ok(SCRIPTED.has(THORONGIL));
  assert.equal(card(THORONGIL).cost, "3");
  assert.equal(card(THORONGIL).is_unique, true);
  for (const [title, codes] of Object.entries(VERSIONS))
    for (const code of codes) {
      assert.equal(card(code).name, title);
      assert.deepEqual(
        thorongilVersions(code),
        codes.filter((c) => c !== code).sort(),
        `${title} (${code})`,
      );
    }
  // Heroes without another version, and [fellowship] or [baggins] versions.
  assert.deepEqual(thorongilVersions("01002"), []);
  for (const code of [...SCRIPTED].filter((c) => {
    try {
      return (
        card(c).type_code === "hero" &&
        ["fellowship", "baggins"].includes(card(c).sphere_code ?? "")
      );
    } catch {
      return false;
    }
  }))
    for (const versions of Object.values(VERSIONS))
      assert.ok(!versions.includes(code));
});

test("Played on a hero you control (never [fellowship] or [baggins]), Thorongil's Response attaches the chosen version; the hero gains its resource icon and keywords", () => {
  let s = game();
  const gimli = host(s, "01004");
  const t = make(s, THORONGIL);
  t.owner = 0;
  s.hand.push(t);
  assert.ok(
    playTargets(s, t).some((u) => u.id === gimli.id),
    "a hero you control",
  );
  // A [baggins] hero is no target.
  const bilbo = s.heroes[1];
  bilbo.code = "131001";
  if (card("131001").sphere_code === "baggins")
    assert.ok(!playTargets(s, t).some((u) => u.id === bilbo.id));
  assert.equal(hasResourceIcon(gimli, "leadership"), false);
  assert.equal(effectiveKeyword(gimli, "Sentinel"), false);
  s = act(s, { type: "PLAY", id: t.id, target: gimli.id } as never);
  assert.match(
    s.choice!.title,
    /^Thorongil · After you attach Thorongil to Gimli/,
  );
  assert.deepEqual(
    s.choice!.options.map((o) => o.id),
    ["16001", "skip"],
  );
  assert.equal(
    s.choice!.options[0].label,
    "Attach Gimli (Leadership) to Thorongil",
  );
  s = act(s, { type: "CHOOSE", id: "16001" });
  const g = s.heroes.find((h) => h.id === gimli.id)!;
  assert.equal(thorongil(g).heroCard, "16001");
  assert.equal(gainedHeroText(g), "16001");
  assert.deepEqual(textCodes(g), ["01004", "16001"]);
  assert.ok(hasText(g, "16001") && hasText(g, "01004") && !hasText(g, "01005"));
  // Gimli (Leadership)'s [leadership] icon and Sentinel; his own [tactics] too.
  assert.equal(hasResourceIcon(g, "leadership"), true);
  assert.equal(hasResourceIcon(g, "tactics"), true);
  assert.equal(effectiveKeyword(g, "Sentinel"), true);
  assert.ok(
    s.log.some(
      (l) =>
        l.text ===
        "Thorongil: Gimli (Leadership) is attached to Thorongil; Gimli gains its game text and its Leadership resource icon.",
    ),
  );
  // Blanked text blanks the gained keywords too.
  g.blanked = true;
  assert.equal(effectiveKeyword(g, "Sentinel"), false);
  delete g.blanked;
  reload(s);
});

test("Thorongil's Response may be skipped, and a hero without another version gains nothing", () => {
  let s = game();
  const aragorn = host(s, "01001");
  let t = make(s, THORONGIL);
  t.owner = 0;
  s.hand.push(t);
  s = act(s, { type: "PLAY", id: t.id, target: aragorn.id } as never);
  assert.deepEqual(
    s.choice!.options.map((o) => o.id),
    ["04053", "09001", "22137", "skip"],
  );
  s = act(s, { type: "CHOOSE", id: "skip" });
  assert.equal(thorongil(s.heroes[0]).heroCard, undefined);
  // Théodred has no other version.
  s = game(43);
  const theodred = host(s, "01002");
  t = make(s, THORONGIL);
  t.owner = 0;
  s.hand.push(t);
  s = act(s, { type: "PLAY", id: t.id, target: theodred.id } as never);
  assert.equal(s.choice, null);
  assert.ok(
    s.log.some((l) =>
      /the collection holds no other version of Théodred/.test(l.text),
    ),
  );
});

test("Saves keep a collection hero card, only on Thorongil; a replaced hero keeps the card and gains its text", () => {
  const s = game();
  const gimli = host(s, "01004", "16001");
  assert.equal(validateSave(JSON.parse(JSON.stringify(s))), true);
  // Unknown codes, other card types and [baggins] or [fellowship] heroes.
  for (const bad of ["nope", "01039", "131001", "141001"]) {
    thorongil(gimli).heroCard = bad;
    assert.equal(validateSave(JSON.parse(JSON.stringify(s))), false, bad);
  }
  thorongil(gimli).heroCard = "16001";
  // An effect that replaces the hero keeps Thorongil and its hero card: the
  // new hero gains that card's game text.
  gimli.code = "01005";
  assert.equal(validateSave(JSON.parse(JSON.stringify(s))), true);
  assert.ok(hasText(gimli, "16001"));
  gimli.code = "01004";
  // Another attachment never holds a hero card.
  gimli.attachments.push({
    id: "a-1",
    code: "01039",
    exhausted: false,
    heroCard: "16001",
  });
  assert.equal(validateSave(JSON.parse(JSON.stringify(s))), false);
});

test("Gained constant effects: Gimli, Faramir and Merry's attack, Boromir's, Dáin's, Brand's and Théoden's bonuses, Aragorn's defense penalty, Pippin's engagement cost, Bilbo's draw and the cost reductions of Beregond and Théoden", () => {
  // Gimli (Tactics): +1 attack for each damage.
  let s = game();
  let h = host(s, "16001", "01004");
  const before = stats(s, h).attack;
  h.damage = 2;
  assert.equal(stats(s, h).attack, before + 2);
  host(s, "16001");
  assert.equal(stats(s, h).attack, before, "without the gained text");
  // Faramir (Lore): +1 attack for each enemy in the staging area.
  s = game();
  h = host(s, "144002", "06081");
  const base = stats(s, h).attack;
  s.staging.push(make(s, "01074"), make(s, "01082"));
  assert.equal(stats(s, h).attack, base + 2);
  // A blank (face-down) Thorongil grants nothing.
  thorongil(h).facedown = true;
  assert.equal(stats(s, h).attack, base, "Thorongil's text is blank");
  delete thorongil(h).facedown;
  assert.equal(stats(s, h).attack, base + 2);
  // Merry (Tactics): +1 attack for each Hobbit hero you control.
  s = game();
  h = host(s, "10001", "141003");
  assert.equal(stats(s, h).attack, card("10001").attack! + 1);
  s.heroes[1].code = "06056";
  assert.equal(stats(s, h).attack, card("10001").attack! + 2);
  // Boromir (Leadership): Gondor allies get +1 attack while he has a resource.
  s = game();
  h = host(s, "02095", "05002");
  const guard = make(s, "01013");
  guard.owner = 0;
  s.allies.push(guard);
  assert.equal(stats(s, guard).attack, card("01013").attack! + 1);
  h.resources = 0;
  assert.equal(stats(s, guard).attack, card("01013").attack!);
  // Dáin Ironfoot (Leadership): while he is ready, Dwarf characters get +1/+1.
  s = game();
  h = host(s, "19084", "02116");
  const dwarf = s.heroes[1];
  dwarf.code = "01004";
  assert.equal(stats(s, dwarf).will, card("01004").willpower! + 1);
  assert.equal(stats(s, h).attack, card("19084").attack! + 1, "himself too");
  h.exhausted = true;
  assert.equal(stats(s, dwarf).will, card("01004").willpower!);
  // Brand son of Bain (Leadership): Dale characters you control with a player
  // attachment get +1 willpower; Thorongil is one.
  s = game();
  h = host(s, "02072", "18001");
  assert.equal(stats(s, h).will, card("02072").willpower! + 1);
  // Théoden (Tactics): each [tactics] hero with a printed [tactics] icon gets
  // +1 willpower; the icon Thorongil grants is not printed.
  s = game();
  h = host(s, "143002", "06134");
  s.heroes[1].code = "01005";
  assert.equal(stats(s, s.heroes[1]).will, card("01005").willpower! + 1);
  assert.equal(stats(s, h).will, card("143002").willpower!);
  // Aragorn (Tactics): each enemy engaged with you gets -1 defense.
  s = game();
  host(s, "01001", "09001");
  const enemy = make(s, "01076");
  s.engaged.push(enemy);
  assert.equal(stats(s, enemy).defense, card("01076").defense! - 1);
  // Pippin (Lore): +1 engagement cost for each Hobbit hero you control.
  s = game();
  host(s, "06056", "141004");
  const spider = make(s, "01074");
  s.staging.push(spider);
  assert.equal(engagementCost(s, spider), card("01074").engagement! + 1);
  // Bilbo Baggins (Lore): the first player draws 1 additional card in the
  // resource phase.
  const drawn = (gained?: string) => {
    const g = game();
    host(g, "19112", gained);
    const hand = g.hand.length;
    run(g, fx("nextRound"));
    return g.hand.length - hand;
  };
  assert.equal(drawn("02001"), drawn() + 1);
  // Beregond (Tactics): Weapon and Armor attachments on him cost 2 less.
  s = game();
  h = host(s, "145003", "05001");
  assert.equal(playCost(s, card("01041"), h), 0);
  assert.equal(playCost(s, card("01041"), s.heroes[1]), 2);
  // Théoden (Spirit): the first Rohan ally each round costs 1 less.
  s = game();
  host(s, "06134", "143002");
  assert.equal(playCost(s, card("01030")), Number(card("01030").cost) - 1);
  host(s, "06134");
  assert.equal(playCost(s, card("01030")), Number(card("01030").cost));
});

test("Gained Responses: Leadership Aragorn readies after committing, Legolas places progress after a kill, Prince Imrahil readies when a character leaves play, Frodo cancels damage", () => {
  // Aragorn (Leadership) on Spirit Aragorn: after he commits to a quest.
  let s = game();
  const a = host(s, "22137", "01001");
  a.committed = true;
  a.exhausted = true;
  s.queue.push(fx("aragorn", { target: a.id, player: 0 }));
  flush(s);
  assert.match(s.choice!.title, /Aragorn’s response/);
  s = act(s, {
    type: "CHOOSE",
    id: s.choice!.options.find((o) => o.id === "ready")!.id,
  });
  for (let n = 0; s.choice && n < 5; n++)
    s = act(s, { type: "CHOOSE", id: s.choice.options[0].id });
  assert.equal(s.heroes[0].exhausted, false);
  assert.equal(s.heroes[0].resources, 9);
  // Frodo Baggins (Spirit) on Leadership Frodo: damage becomes threat.
  s = game();
  const frodo = host(s, "21002", "02025");
  const threat = s.threat;
  s.queue.push(fx("damage", { target: frodo.id, value: 2 }));
  flush(s);
  assert.match(s.choice?.title ?? "", /Frodo Baggins · Damage response/);
  s = act(s, { type: "CHOOSE", id: "cancel-damage" });
  for (let n = 0; s.choice && n < 5; n++)
    s = act(s, { type: "CHOOSE", id: s.choice.options[0].id });
  assert.equal(s.heroes[0].damage, 0);
  assert.equal(s.threat, threat + 2);
  // Legolas (Tactics) on Spirit Legolas: after an attack he joined kills an enemy.
  s = game();
  const legolas = host(s, "16002", "01005");
  const spider = make(s, "01074");
  s.engaged.push(spider);
  playerAttackKilled(s, spider, [legolas.id], 0);
  flush(s);
  const progress = s.progress;
  s = act(s, { type: "CHOOSE", id: `01005:${legolas.id}` });
  for (let n = 0; s.choice && n < 5; n++)
    s = act(s, { type: "CHOOSE", id: s.choice.options[0].id });
  assert.equal(s.progress, progress + 2);
  // Prince Imrahil (Leadership) on Tactics Imrahil: after a character leaves play.
  s = game();
  const imrahil = host(s, "12138", "02050");
  imrahil.exhausted = true;
  const guard = make(s, "01013");
  guard.owner = 0;
  s.allies.push(guard);
  run(s, fx("damage", { target: guard.id, value: 9 }));
  assert.ok(!s.allies.some((u) => u.id === guard.id), "the ally is destroyed");
  assert.match(s.choice?.title ?? "", /Prince Imrahil/);
  s = act(s, { type: "CHOOSE", id: "ready-imrahil" });
  for (let n = 0; s.choice && n < 5; n++)
    s = act(s, { type: "CHOOSE", id: s.choice.options[0].id });
  assert.equal(s.heroes[0].exhausted, false);
});

test("Gained Actions are listed and triggered through Thorongil: Lore Aragorn's refresh, Spirit Éowyn's discard, Lore Denethor's look, Lore Glorfindel's healing, Tactics Éowyn's readying and Tactics Boromir's readying", () => {
  assert.deepEqual(
    [...THORONGIL_ACTIONS].sort(),
    [
      "01007",
      "01010",
      "01011",
      "02095",
      "04053",
      "12001",
      "12138",
      "145002",
      "19084",
      "22137",
    ].sort(),
  );
  // Aragorn (Lore) on Leadership Aragorn: once per game, during refresh.
  let s = game();
  let h = host(s, "01001", "04053");
  const entry = () =>
    availableAbilities(s, s.heroes[0]).find(
      (x) => x.id === thorongil(s.heroes[0]).id,
    );
  assert.match(entry()!.label, /^Thorongil \(Aragorn\) · Refresh Action/);
  assert.equal(entry()!.disabled, true);
  s.phase = "refresh";
  s.startingThreat = 30;
  s.threat = 41;
  assert.equal(entry()!.disabled, false);
  s = act(s, { type: "ABILITY", id: h.id, attachmentId: thorongil(h).id });
  assert.equal(s.threat, 30);
  assert.equal(entry()!.disabled, true);
  // Éowyn (Spirit) on Tactics Éowyn: discard a card for +1 willpower.
  s = game();
  h = host(s, "145002", "01007");
  const c = make(s, "01073");
  c.owner = 0;
  s.hand.push(c);
  const will = stats(s, h).will;
  s = act(s, { type: "ABILITY", id: h.id, attachmentId: thorongil(h).id });
  s = act(s, { type: "CHOOSE", id: c.id });
  assert.equal(stats(s, s.heroes[0]).will, will + 1);
  // Denethor (Lore) on Leadership Denethor: exhaust to look at the top card.
  s = game();
  h = host(s, "12001", "01010");
  s.encounterDeck.unshift("01079");
  s = act(s, { type: "ABILITY", id: h.id, attachmentId: thorongil(h).id });
  assert.equal(s.heroes[0].exhausted, true);
  s = act(s, { type: "CHOOSE", id: "bottom" });
  assert.equal(s.encounterDeck.at(-1), "01079");
  // Glorfindel (Lore) on Spirit Glorfindel: pay 1 resource to heal 1 damage.
  s = game();
  h = host(s, "04101", "01011");
  s.heroes[1].damage = 2;
  s = act(s, { type: "ABILITY", id: h.id, attachmentId: thorongil(h).id });
  s = act(s, { type: "CHOOSE", id: s.heroes[1].id });
  for (let n = 0; s.choice && n < 5; n++)
    s = act(s, { type: "CHOOSE", id: s.choice.options[0].id });
  assert.equal(s.heroes[1].damage, 1);
  assert.equal(s.heroes[0].resources, 9);
  // Éowyn (Tactics) on Spirit Éowyn: raise threat by 3 to ready, +9 attack.
  s = game();
  h = host(s, "01007", "145002");
  h.exhausted = true;
  const threat = s.threat;
  const attack = stats(s, h).attack;
  s = act(s, { type: "ABILITY", id: h.id, attachmentId: thorongil(h).id });
  assert.equal(s.threat, threat + 3);
  assert.equal(s.heroes[0].exhausted, false);
  assert.equal(stats(s, s.heroes[0]).attack, attack + 9);
  // Boromir (Tactics) on Leadership Boromir: raise threat by 1 to ready.
  s = game();
  h = host(s, "05002", "02095");
  h.exhausted = true;
  const t2 = s.threat;
  s = act(s, { type: "ABILITY", id: h.id, attachmentId: thorongil(h).id });
  s = act(s, { type: "CHOOSE", id: "ready" });
  assert.equal(s.heroes[0].exhausted, false);
  assert.equal(s.threat, t2 + 1);
  // Without the gained text (another hero card), no Action is listed.
  s = game();
  h = host(s, "01001", "09001");
  assert.ok(
    !availableAbilities(s, s.heroes[0]).some((x) => x.id === thorongil(h).id),
  );
});

test("Every gained Action is listed through Thorongil; Spirit Aragorn's location and Leadership Denethor's resource resolve on the hero", () => {
  // Each Action-bearing version, held on Thorongil by another version.
  for (const code of THORONGIL_ACTIONS) {
    const name = card(code).name;
    const hostCode = VERSIONS[name].find((c) => c !== code)!;
    const s = game();
    const h = host(s, hostCode, code);
    const entry = availableAbilities(s, h).find(
      (x) => x.id === thorongil(h).id,
    );
    assert.ok(entry, `${name} (${code}) on ${hostCode}`);
    assert.ok(entry!.label.startsWith(`Thorongil (${name}) · `), entry!.label);
  }
  // Aragorn (Spirit) on Leadership Aragorn: exhaust to give a location -X threat.
  let s = game();
  let h = host(s, "01001", "22137");
  const location = make(s, "01087");
  s.staging.push(location);
  const before = threatOf(s, location);
  s = act(s, { type: "ABILITY", id: h.id, attachmentId: thorongil(h).id });
  assert.match(s.choice!.title, /^Aragorn · Choose a location/);
  s = act(s, { type: "CHOOSE", id: location.id });
  assert.equal(s.heroes[0].exhausted, true);
  const after = s.staging.find((l) => l.id === location.id);
  assert.equal(
    after ? threatOf(s, after) : 0,
    Math.max(0, before - stats(s, s.heroes[0]).will),
  );
  // Denethor (Leadership) on Lore Denethor: move 1 resource to a Gondor hero.
  s = game();
  h = host(s, "01010", "12001");
  s.heroes[1].code = "06081";
  s = act(s, { type: "ABILITY", id: h.id, attachmentId: thorongil(h).id });
  s = act(s, { type: "CHOOSE", id: s.heroes[1].id });
  assert.equal(s.heroes[0].resources, 9);
  assert.equal(s.heroes[1].resources, 11);
  assert.match(
    availableAbilities(s, s.heroes[0]).find(
      (x) => x.id === thorongil(s.heroes[0]).id,
    )!.label,
    /^Thorongil \(Denethor\)/,
  );
  assert.equal(
    availableAbilities(s, s.heroes[0]).find(
      (x) => x.id === thorongil(s.heroes[0]).id,
    )!.disabled,
    true,
    "once per round",
  );
});
