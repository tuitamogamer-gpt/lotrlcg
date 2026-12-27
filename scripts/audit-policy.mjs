// Deterministic play using only visible units, the active hand and the
// options offered by the engine. Never inspect the draw piles or shadows.
import { card } from "../src/game/cards.ts";
import { amonPlayerCannotDeclareAttack } from "../src/game/amon-din-player-cards.ts";
import { batch4Scenario } from "../src/game/batch4-scenarios.ts";
import { dreamchaserAttackProblem } from "../src/game/dreamchaser-campaign-cards.ts";
import { dreadMustCommit } from "../src/game/dread-realm.ts";
import { emynMuilMustCommit } from "../src/game/emyn-muil.ts";
import {
  availableAbilities,
  canCommit,
  canPlay,
  canTravel,
  characters,
  enemyAttackPrevented,
  engagementCost,
  needsTarget,
  optionalEngagementProblem,
  playTargets,
  stats,
} from "../src/game/engine.ts";
import { stormcallerCanAttackEnemy } from "../src/game/stormcaller.ts";
import {
  activeSeat,
  allEngaged,
  attackersFor,
  defendersFor,
  ownerOf,
} from "../src/game/table.ts";
import {
  consideredEngaged,
  engagedEnemies,
  normalAttackPending,
} from "../src/game/considered-engagement.ts";
import {
  DREAM_CHASER_SCENARIOS,
  greyHavensSimulationAction,
  greyHavensSimulationChoice,
} from "../tests/grey-havens-simulation-driver.ts";

const best = (list, rank) => [...list].sort((a, b) => rank(b) - rank(a))[0];
const isAlly = (u) => card(u.code).type_code === "ally";
const spawn = (u) => card(u.code).name === "Ungoliant's Spawn";
const hitPoints = (s, u) => stats(s, u).health - u.damage;
const combat = (s) => [
  ...engagedEnemies(s),
  ...s.staging.filter(
    (u) =>
      card(u.code).type_code === "enemy" && engagementCost(s, u) <= s.threat,
  ),
];

function pick(s) {
  const { title, options } = s.choice;
  const id = (value) => options.find((o) => o.id === value);
  const code = (value) => options.find((o) => o.code === value);
  const allies = characters(s).filter((u) => id(u.id));
  const enemies = [...engagedEnemies(s), ...s.staging].filter(
    (u) => id(u.id) && card(u.code).type_code === "enemy",
  );
  if (title.startsWith("Théodred")) return code("01001") ?? options[0];
  if (title.startsWith("Aragorn")) return id("ready");
  if (title.startsWith("Gandalf")) {
    const foe = best(
      enemies,
      (u) => (hitPoints(s, u) <= 4 ? 10 : 0) + stats(s, u).attack,
    );
    return foe ? id(foe.id) : id(s.threat >= 35 ? "threat" : "draw");
  }
  if (title === "Sneak Attack") return code("01073");
  if (title.includes("Leave the Path")) return code("01076");
  if (title === "Old Forest Road") {
    const ready = best(allies, (u) => stats(s, u).attack);
    if (ready) return id(ready.id);
  }
  if (title.includes("Assign") && allies.length) {
    const target = best(
      allies,
      (u) => hitPoints(s, u) + Number(u.code === "01003"),
    );
    return id(target.id);
  }
  if (title.includes("Son of Arnor") || title.includes("Valiant Sacrifice"))
    return id("skip");
  if (DREAM_CHASER_SCENARIOS.includes(s.scenarioId))
    return greyHavensSimulationChoice(s);
  return (
    id("resolve") ??
    id("ready") ??
    id("continue") ??
    options.find((o) => o.id !== "skip")
  );
}

// Steward of Gondor generates resources. Unexpected Courage frees an
// exhausted hero to fight after committing to the quest.
function attachment(s, code) {
  for (const hero of s.heroes) {
    const item = hero.attachments.find((a) => a.code === code);
    if (
      item &&
      availableAbilities(s, hero).some((o) => o.id === item.id && !o.disabled)
    )
      return { type: "ABILITY", id: hero.id, attachmentId: item.id };
  }
}

function planning(s) {
  const use = attachment(s, "01026");
  if (use) return use;
  const gandalf = s.hand.some((u) => u.code === "01073");
  const priorities = {
    "01026": 100,
    "01027": 90,
    "01057": 80,
    "01014": 75,
    "01073": 70,
  };
  const candidates = [];
  for (const u of s.hand) {
    const sneak = u.code === "01023" && gandalf;
    if (!(sneak || priorities[u.code] || isAlly(u)) || canPlay(s, u)) continue;
    const target = needsTarget(u)
      ? best(playTargets(s, u), (h) => Number(h.code === "01001"))
      : undefined;
    if (needsTarget(u) && !target) continue;
    const c = card(u.code);
    candidates.push({
      action: {
        type: "PLAY",
        id: u.id,
        ...(target ? { target: target.id } : {}),
      },
      score: sneak
        ? 95
        : (priorities[u.code] ??
          3 * (c.willpower ?? 0) + (c.attack ?? 0) - (c.cost ?? 0)),
    });
  }
  return best(candidates, (c) => c.score)?.action;
}

function quest(s) {
  const ready = characters(s).filter((u) => canCommit(s, u));
  const required = ready.find(
    (u) =>
      !s.committedIds.includes(u.id) &&
      (emynMuilMustCommit(s) || dreadMustCommit(s, u)),
  );
  if (required) return { type: "TOGGLE_QUEST", id: required.id };
  const spare = new Set();
  const foes = combat(s);
  // Aragorn can ready with Théodred's resource. Save a defender and
  // enough attack to make progress against an enemy already in play.
  const aragorn = ready.find(
    (u) =>
      u.code === "01001" &&
      !u.blanked &&
      (u.resources || ready.some((h) => h.code === "01002" && !h.blanked)),
  );
  const road = s.staging.some((u) => u.code === "01099") && !s.activeLocation;
  const faramir = ready.find((u) => u.code === "01014" && !u.blanked);
  if (faramir && ready.length >= 4) spare.add(faramir.id);
  const unassigned = () =>
    ready.filter(
      (u) => !spare.has(u.id) && u !== aragorn && u.code !== "01002",
    );
  if (foes.length) {
    const defender = best(
      unassigned(),
      (u) => 5 * Number(isAlly(u)) + stats(s, u).defense - 2 * stats(s, u).will,
    );
    if (defender && (!road || isAlly(defender))) spare.add(defender.id);
    const enemy = best(foes, (u) => Number(spawn(u)) * 10 - hitPoints(s, u));
    let need =
      hitPoints(s, enemy) +
      stats(s, enemy).defense -
      (aragorn ? stats(s, aragorn).attack : 0) -
      (road ? 2 : 0);
    while (need > 0 && spare.size + 2 < ready.length) {
      const fighter = best(
        unassigned(),
        (u) => 2 * stats(s, u).attack - stats(s, u).will,
      );
      if (!fighter || stats(s, fighter).attack <= 0) break;
      spare.add(fighter.id);
      need -= stats(s, fighter).attack;
    }
  }
  // Out of the Depths allows at most one ally per committed hero.
  const atAllyLimit =
    s.scenarioId === "foundations-of-stone" &&
    s.stage === 5 &&
    s.allies.filter((u) => s.committedIds.includes(u.id)).length >=
      s.heroes.filter((u) => s.committedIds.includes(u.id)).length;
  const missing = ready.find(
    (u) =>
      stats(s, u).will > 0 &&
      !(atAllyLimit && isAlly(u)) &&
      !spare.has(u.id) &&
      !s.committedIds.includes(u.id),
  );
  return missing
    ? { type: "TOGGLE_QUEST", id: missing.id }
    : { type: "COMMIT" };
}

function defend(s) {
  const enemy = engagedEnemies(s).find(
    (u) => normalAttackPending(s, u) && !enemyAttackPrevented(s, u),
  );
  if (!enemy) return { type: "NEXT" };
  const defender = best(
    defendersFor(s, enemy),
    (u) =>
      5 * Number(isAlly(u)) +
      stats(s, u).defense -
      stats(s, u).attack +
      (hitPoints(s, u) + stats(s, u).defense > stats(s, enemy).attack ? 3 : 0),
  );
  // A healthy Glóin can take an undefended attack and earn resources,
  // preserving the other heroes' counterattack.
  const risk =
    defender &&
    !isAlly(defender) &&
    combat(s).length === 1 &&
    s.heroes.some(
      (u) => u.code === "01003" && hitPoints(s, u) > stats(s, enemy).attack,
    );
  return {
    type: "DEFEND",
    enemyId: enemy.id,
    defenderId: risk ? null : (defender?.id ?? null),
  };
}

function attackGroup(s, enemy) {
  const player = activeSeat(s);
  const perPlayer =
    s.table || s.earlyAttackPlayers || consideredEngaged(s, enemy);
  if (perPlayer ? enemy.attackedBy?.includes(player) : enemy.attacked)
    return [];
  const legalGroup = (units) => {
    const ids = units.map((u) => u.id);
    return (
      !batch4Scenario(s).attackProblem?.(s, enemy, ids) &&
      !dreamchaserAttackProblem(s, enemy, ids)
    );
  };
  const eligible = attackersFor(s, enemy).filter((u) =>
    stormcallerCanAttackEnemy(s, enemy, u),
  );
  // Ranged characters can assist, but cannot declare for a different seat.
  const own = eligible.filter((u) => ownerOf(s, u) === player);
  if (!own.length) return [];
  if (legalGroup(eligible)) return eligible;
  // Some enemies only permit a single attacker or forbid outside support.
  if (legalGroup(own)) return own;
  const solo = best(
    own.filter((u) => legalGroup([u])),
    (u) => stats(s, u).attack,
  );
  return solo ? [solo] : [];
}

function attack(s) {
  if (s.table && activeSeat(s) !== s.table.turn)
    return { type: "SELECT_SEAT", seat: s.table.turn };
  if (amonPlayerCannotDeclareAttack(s)) return { type: "END_ATTACKS" };
  const pickTarget = (enemies) =>
    best(
      enemies
        .map((enemy) => ({ enemy, attackers: attackGroup(s, enemy) }))
        .filter(({ attackers }) => attackers.length),
      ({ enemy }) =>
        Number(spawn(enemy)) * 100 -
        hitPoints(s, enemy) -
        stats(s, enemy).defense,
    );
  // Prioritize our own engaged enemies before making a ranged attack elsewhere.
  const target =
    pickTarget(engagedEnemies(s)) ??
    (s.table &&
      pickTarget(allEngaged(s).filter((e) => ownerOf(s, e) !== activeSeat(s))));
  if (!target) return { type: "END_ATTACKS" };
  const { enemy, attackers } = target;
  const bonus = s.hand.find((u) => u.code === "01022" && !canPlay(s, u));
  if (
    bonus &&
    attackers.reduce((n, u) => n + stats(s, u).attack, 0) <
      hitPoints(s, enemy) + stats(s, enemy).defense
  )
    return { type: "PLAY", id: bonus.id };
  return {
    type: "ATTACK",
    enemyId: enemy.id,
    attackerIds: attackers.map((u) => u.id),
  };
}

export function tacticalAction(s) {
  if (s.flow?.pending) return { type: "CONTINUE", stepId: s.flow.pending.id };
  if (s.choice)
    return { type: "CHOOSE", id: (pick(s) ?? s.choice.options[0]).id };
  if (s.escapeTest) return { type: "RESOLVE_ESCAPE" };
  if (s.hideTest?.phase === "actions") return { type: "RESOLVE_HIDE" };
  if (s.sailing?.test?.phase === "actions") return { type: "RESOLVE_SAILING" };
  if (DREAM_CHASER_SCENARIOS.includes(s.scenarioId)) {
    const action = greyHavensSimulationAction(s);
    if (action) return action;
  }
  if (s.phase === "setup") return { type: "KEEP" };
  if (s.phase === "planning") return planning(s) ?? { type: "NEXT" };
  if (s.phase === "quest") return quest(s);
  if (s.phase === "staging") {
    const ally = s.allies.find(
      (u) =>
        u.code === "01014" &&
        !u.exhausted &&
        availableAbilities(s, u).some((o) => !o.id && !o.disabled),
    );
    if (ally) return { type: "ABILITY", id: ally.id };
    const ready = attachment(s, "01057");
    if (ready) return ready;
  }
  if (s.phase === "travel") {
    const location = best(
      s.staging.filter((u) => !canTravel(s, u)),
      (u) => (u.code === "01099" ? 10 : (card(u.code).threat ?? 0)),
    );
    if (location) return { type: "TRAVEL", id: location.id };
  }
  if (s.phase === "encounter") {
    const enemy = s.staging.find(
      (u) => spawn(u) && !optionalEngagementProblem(s, u),
    );
    if (enemy) return { type: "ENGAGE", id: enemy.id };
  }
  if (s.phase === "defense") return defend(s);
  if (s.phase === "attack") return attack(s);
  return { type: "NEXT" };
}
