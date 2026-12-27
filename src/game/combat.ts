import * as DreamCards from "./dreamchaser-campaign-cards";
import { hasText } from "./text-alias";
import * as EredCards from "./ered-campaign-cards";
import {
  angmarClueUndeadBonus,
  angmarLootAttackKilled,
  angmarLootDefendersDeclared,
  angmarSilverthornBonus,
} from "./angmar-campaign-loot";
import {
  sagaCampaignAttackBonus,
  sagaCampaignAttackDefensePenalty,
  sagaCampaignAttackersDeclared,
  sagaCampaignAttackKilled,
  sagaCampaignAttackStarted,
  sagaCampaignDefendersDeclared,
} from "./saga-campaign-cards";
import { wainridersPlayerAttackKilled } from "./wainriders-player";
import { POM } from "./passage-marshes-support";
import { hobbitPlayerNoDefenseExhaust } from "./hobbit-player-cards";
import * as BlackRidersPlayers from "./black-riders-player-cards";
import * as TreasonPlayers from "./treason-saruman-player-cards";
import * as LandShadowPlayers from "./land-shadow-player-cards";
import * as FlameWestPlayers from "./flame-west-player-cards";
import * as MountainFirePlayers from "./mountain-fire-player-cards";
import * as RoadDarkensPlayers from "./road-darkens-player-cards";
import { roadDarkensFrodoDefended } from "./lotr-saga";
import {
  otdPlayerAttackersDeclared,
  otdPlayerAttackResolved,
} from "./otd-player-cards";
import { ereborAttackBonus } from "./erebor-treasures";
import { ulfastPlayerAttackEffects } from "./ulfast-player";
import { ulfastPlayerAttackBonus } from "./ulfast-player-support";
import {
  landSorrowPlayerAttackBonus,
  landSorrowPlayerAttackKilled,
} from "./land-sorrow-player";
import * as ShadowEastPlayers from "./shadow-east-player";
import * as WrathPlayers from "./wrath-ruin-player";
import * as ShadowEastSupport from "./shadow-east-player-support";
import * as EredFinalSupport from "./ered-final-player-support";
import * as EredFinalPlayers from "./ered-final-player";
import * as EredPlayers from "./ered-mithrin-player";
import * as WildsPlayers from "./wilds-player";
import * as BatchPlayers from "./batch4-player";
import { batch4Scenario } from "./batch4-scenarios";
import { dealEnemyShadows } from "./considered-engagement";
import * as SandsPlayers from "./beneath-sands-player";
import * as RacePlayers from "./race-harad-player";
import { haradPlayerNoExhaustDefense } from "./harad-player-support";
import * as MumakPlayers from "./mumakil-player";
import { haradDefendersDeclared } from "./harad-player-responses";
import { cityPrepareAttack } from "./city";
import * as Umbar from "./escape-umbar";
import * as Mordor from "./long-arm-mordor";
import * as CityHoldLine from "./city-hold-line";
import { cityPlayerAttackBonus } from "./city-player-support";
import * as Cobas from "./cobas";
import * as DrownedCompanions from "./drowned-companions";
import * as CobasReactive from "./cobas-reactive";
import * as CobasPlayers from "./cobas-player";
import * as Storm from "./stormcaller";
import * as StormPlayers from "./stormcaller-player";
import * as Raid from "./raid-grey-havens";
import * as Depths from "./depths";
import * as TempleEncounters from "./temple-encounters";
import { shipCanAttack, shipCanDefend } from "./ships";
import * as GreyPlayers from "./grey-havens-player";
import * as Voyage from "./voyage-belegaer";
import { dikeAttackDeclared } from "./deadmens-dike";
import * as Realm from "./lost-realm-player";
import * as Angmar from "./angmar-player";
import * as Rhudaur from "./rhudaur";
import * as Antlered from "./antlered";
import * as Tharbad from "./tharbad";
import { threatOf } from "./core";
import * as Trials from "./three-trials";
import { playerEffectImmune } from "./player-effect-immunity";
import { fangornAttackStarted } from "./fangorn";
import { catchAttackStarted } from "./catch-orc";
import * as Isengard from "./voice-isengard";
import * as MorgulQuest from "./morgul-vale";
import * as Druadan from "./druadan-forest";
import * as Amon from "./amon-din";
import * as Osgiliath from "./assault-osgiliath";
import { enemyAttackPrevented } from "./core";
import { finalRingAttackBonus } from "./ring-maker-final-player";
import {
  amonPlayerCannotDeclareAttack,
  amonPlayerCanAttackEnemy,
  amonPlayerAttackResolved,
  amonPlayerDefendersExhausted,
} from "./amon-din-player-cards";
import {
  consideredEngaged,
  beginConsideredEnemyShadows,
} from "./considered-engagement";
import { shadowFlameEnemyAttackStart } from "./shadow-flame";
import { druadanPlayerAttackKilled } from "./druadan-player-cards";
import { morgulPlayerAttackBonus } from "./morgul-player-cards";
import { longDarkCanAttack } from "./long-dark";
import {
  heirsPlayerNoDefenseExhaust,
  heirsPlayerDefendersDeclared,
} from "./heirs-player-cards";
import {
  collectorAttackersDeclared,
  collectorAttackKilled,
  collectorDefendersDeclared,
} from "./collector-player-cards";
import { effectiveTraits } from "./expansion-passives";
import {
  watcherWaterPlayerAttackEffects,
  watcherWaterRedirectAttack,
  watcherWaterEnemyAttackStart,
} from "./watcher-water";
import {
  foundationsPlayerNoAttackExhaust,
  foundationsPlayerAttackResolved,
  foundationsPlayerCombatDamage,
} from "./foundations-player-cards";
import { canFight } from "./core";
import { syncAttachmentText } from "./attachment-text";
import { khazadCanAttack, khazadCanRangedAttack } from "./khazad-dum";
import { longDarkPlayerAttackersDeclared } from "./long-dark-player-cards";
import { redhornCanDefend, redhornDefendersDeclared } from "./redhorn-gate";
import {
  rohanStagingAttack,
  rohanAttackDeclared,
  rohanAttackResolved,
} from "./rohan-player-cards";
import {
  watcherPlayerAttackBonus,
  watcherPlayerNoDefenseExhaust,
} from "./watcher-player-cards";
import {
  redhornPlayerAttackBonus,
  redhornPlayerAttackKilled,
} from "./redhorn-player-cards";
import { khazadAfterCombatDamage, KHAZAD } from "./khazad-dum";
// Enemy and player attacks.
import { card, name } from "./cards";
import type { GameState, Unit } from "./types";

import {
  activeSeat,
  ownerOf,
  playerOrder,
  defendersFor,
  forcedDefenders,
  attackersFor,
  forOwner,
  allCharacters,
  hasKeyword,
  losesRanged,
} from "./table";

import { fx, get, log, prepend, requireRule, stats } from "./core";
import { damage, raiseThreat, exhaustCharacter } from "./board";
import { carrockCombatDamage, carrockNoExhaustDefender } from "./carrock";
import { gondorAttackKilled } from "./gondor-player-cards";
import { rhosgobelCanFight } from "./rhosgobel";
import { pathOfNeed } from "./expansion-passives";
import { utilityAttackDeclared } from "./utility-attachments";
import { emynPlayerAttackKilled } from "./emyn-player-cards";
import { marshPlayerAttackResolved } from "./marsh-player-cards";
import {
  heirsCanDefend,
  heirsCombatDamageTarget,
  heirsDamageAmount,
} from "./heirs-numenor";
import { stewardFearAttackStarted } from "./steward-fear";

import { mirkwoodPlayerAttackDefense } from "./mirkwood-player-cards";

import {
  khazadPlayerAttackKilled,
  khazadPlayerAttackResolved,
} from "./khazad-player-cards";

export function playerAttack(
  s: GameState,
  enemy: Unit,
  ids: string[],
  regular = false,
  abilityMode?:
    | "haldir"
    | "hands-upon-bow"
    | "knight"
    | "battle-fury"
    | "quick-strike"
    | "charge-into-battle"
    | "great-yew-bow"
    | "roheryn"
    | "eomer"
    | "anduril",
) {
  ids = [...new Set(ids)];
  const exhaustionPaid =
    abilityMode === "battle-fury" || abilityMode === "quick-strike";
  requireRule(
    ids.every((id) => {
      const u = get(s, id);
      return (
        u &&
        !batch4Scenario(s).cannotAttack?.(s, u, enemy) &&
        shipCanAttack(enemy, u) &&
        Cobas.cobasCanAttackEnemy(s, enemy, u) &&
        Voyage.voyageCanAttackEnemy(s, enemy, u) &&
        Storm.stormcallerCanAttackEnemy(s, enemy, u)
      );
    }),
    "The selected characters cannot attack this enemy.",
  );
  requireRule(
    !amonPlayerCannotDeclareAttack(s, activeSeat(s)),
    "Hobbit-sense prevents this fellowship from declaring attacks this round.",
  );
  requireRule(ids.length > 0, "Choose at least one attacker.");
  requireRule(
    longDarkCanAttack(s, enemy),
    "Rock Adder cannot be attacked until it deals damage this round.",
  );
  const attackers = ids.map((id) =>
    (abilityMode === "haldir"
      ? allCharacters(s).filter(
          (u) =>
            u.code === "08056" &&
            ownerOf(s, u) === activeSeat(s) &&
            !u.exhausted &&
            rhosgobelCanFight(enemy, u),
        )
      : abilityMode === "hands-upon-bow"
        ? allCharacters(s).filter(
            (u) =>
              ownerOf(s, u) === activeSeat(s) &&
              canFight(u) &&
              hasKeyword(u, "Ranged") &&
              !losesRanged(s, u) &&
              khazadCanAttack(u) &&
              khazadCanRangedAttack(s, enemy, u, false) &&
              rhosgobelCanFight(enemy, u),
          )
        : abilityMode === "great-yew-bow"
          ? allCharacters(s).filter(
              (u) =>
                ownerOf(s, u) === activeSeat(s) &&
                canFight(u) &&
                greatYewBowCanAttack(s, enemy, u),
            )
          : abilityMode === "roheryn"
            ? allCharacters(s).filter(
                (u) =>
                  ownerOf(s, u) === activeSeat(s) &&
                  u.attachments.some((a) => a.code === "145012") &&
                  rhosgobelCanFight(enemy, u),
              )
            : abilityMode === "eomer"
              ? allCharacters(s).filter(
                  (u) =>
                    ownerOf(s, u) === activeSeat(s) &&
                    eomerCanAttack(s, enemy, u),
                )
              : abilityMode === "anduril"
                ? // Andúril (a campaign boon): its hero, even exhausted by defending.
                  allCharacters(s).filter(
                    (u) =>
                      ownerOf(s, u) === activeSeat(s) &&
                      u.attachments.some((a) => a.code === "142014") &&
                      rhosgobelCanFight(enemy, u),
                  )
                : attackersFor(
                    s,
                    enemy,
                    exhaustionPaid ? ids[0] : undefined,
                    abilityMode === "charge-into-battle",
                  )
    ).find((u) => u.id === id),
  );
  if (abilityMode === "haldir")
    requireRule(ids.length === 1, "Haldir must attack alone with his ability.");
  if (abilityMode === "charge-into-battle")
    requireRule(
      s.staging.some((u) => u.id === enemy.id) &&
        !card(enemy.code).is_unique &&
        !playerEffectImmune(s, enemy, "22007"),
      "Charge into Battle requires an eligible non-unique enemy in the staging area.",
    );
  if (abilityMode === "hands-upon-bow")
    requireRule(
      ids.length === 1 &&
        s.staging.some((u) => u.id === enemy.id) &&
        !playerEffectImmune(s, enemy, "04131"),
      "Hands Upon the Bow declares its single paid Ranged attacker against an eligible staging enemy.",
    );
  if (abilityMode === "roheryn")
    requireRule(
      ids.length === 1 && s.engaged.some((u) => u.id === enemy.id),
      "Roheryn declares only its hero against the enemy engaged with you.",
    );
  if (abilityMode === "great-yew-bow")
    requireRule(
      ids.length === 1 &&
        s.staging.some((u) => u.id === enemy.id) &&
        !playerEffectImmune(s, enemy, "132014"),
      "Great Yew Bow declares only its hero against an enemy in the staging area.",
    );
  if (abilityMode === "anduril")
    requireRule(
      ids.length === 1,
      "Andúril declares only its hero against the enemy that just attacked.",
    );
  if (abilityMode === "eomer")
    requireRule(
      ids.length === 1 &&
        s.staging.some((u) => u.id === enemy.id) &&
        !playerEffectImmune(s, enemy, "146003"),
      "Éomer's Response declares him alone against an enemy in the staging area.",
    );
  requireRule(
    attackers.every(Boolean),
    "All attackers must be ready characters.",
  );
  requireRule(
    attackers.some((u) => u && ownerOf(s, u) === activeSeat(s)),
    "Declare an attack with at least one character you control.",
  );
  const staging = s.staging.some((u) => u.id === enemy.id);
  requireRule(
    (abilityMode !== undefined && !exhaustionPaid) ||
      !staging ||
      amonPlayerCanAttackEnemy(s, enemy) ||
      playerOrder(s).some((p) => consideredEngaged(s, enemy, p)) ||
      (attackers.length === 1 && attackers[0]!.code === "01009") ||
      attackers.every(
        (u) =>
          u &&
          (rohanStagingAttack(s, u) ||
            (enemy.code === KHAZAD.archer && hasKeyword(u, "Ranged"))),
      ),
    "Only Dúnhere can attack a staging enemy, and he must attack alone.",
  );
  const scenarioAttackProblem = batch4Scenario(s).attackProblem?.(
    s,
    enemy,
    ids,
  );
  requireRule(!scenarioAttackProblem, scenarioAttackProblem ?? "");
  // Graxar (the Dream-chaser campaign): one attacker each round.
  const campaignAttackProblem = DreamCards.dreamchaserAttackProblem(
    s,
    enemy,
    ids,
  );
  requireRule(!campaignAttackProblem, campaignAttackProblem ?? "");
  DreamCards.dreamchaserAttackDeclared(s, enemy, ids);
  requireRule(
    batch4Scenario(s).playerAttackDeclared?.(s, enemy, ids) !== false,
    "This attack cannot pay the scenario's progress cost.",
  );
  if (abilityMode === "charge-into-battle")
    (s.playerAttackContexts ??= []).push({
      enemyId: enemy.id,
      player: activeSeat(s),
    });
  Raid.raidPlayerAttackStarted(s, enemy);
  Depths.depthsPlayerAttackStarted(s, enemy);
  const priorQueue = s.queue.length;
  attackers.forEach((u) => {
    // Éomer is declared after questing exhausted him; a ready Éomer (Captains
    // of the West) exhausts as he is declared.
    // Andúril's hero attacks after defending; a ready hero exhausts.
    if (
      (abilityMode === "eomer" || abilityMode === "anduril") &&
      !u!.exhausted &&
      !Angmar.angmarNoCombatExhaust(s, u!) &&
      !pathOfNeed(s, u!) &&
      !foundationsPlayerNoAttackExhaust(u!)
    )
      exhaustCharacter(s, u!);
    if (
      abilityMode !== "hands-upon-bow" &&
      abilityMode !== "great-yew-bow" &&
      abilityMode !== "roheryn" &&
      abilityMode !== "eomer" &&
      abilityMode !== "anduril" &&
      !exhaustionPaid &&
      !Angmar.angmarNoCombatExhaust(s, u!) &&
      (abilityMode === "knight" ||
        abilityMode === "haldir" ||
        (!pathOfNeed(s, u!) && !foundationsPlayerNoAttackExhaust(u!)))
    )
      requireRule(exhaustCharacter(s, u!), "This attacker cannot exhaust.");
  });
  const exhaustionResponses = s.queue.splice(0, s.queue.length - priorQueue);
  utilityAttackDeclared(s, enemy, attackers as Unit[]);
  const beforeSting = s.queue.length;
  EredFinalPlayers.eredFinalPlayerAttackersDeclared(
    s,
    enemy,
    attackers as Unit[],
  );
  const stingResponses = s.queue.splice(0, s.queue.length - beforeSting);
  if (regular) {
    if (!s.earlyAttackPlayers) enemy.attacked = true;
    if (
      s.table ||
      s.earlyAttackPlayers ||
      playerOrder(s).some((p) => consideredEngaged(s, enemy, p))
    )
      enemy.attackedBy = [...(enemy.attackedBy ?? []), activeSeat(s)];
  }
  prepend(
    s,
    ...exhaustionResponses,
    ...stingResponses,
    fx("roadAttackers", { ids }),
    ...attackers
      .filter((u) =>
        u!.attachments.some(
          (a) => !a.blanked && a.code === "rc133" && !a.exhausted,
        ),
      )
      .map((u) =>
        fx("valorResponse", {
          target: u!.id,
          source: enemy.id,
          player: ownerOf(s, u!),
        }),
      ),
    ...ulfastPlayerAttackEffects(s, enemy, attackers as Unit[]),
    ...Depths.depthsPlayerAttackEffects(s, enemy, ids),
    ...TempleEncounters.templePlayerAttackEffects(s, enemy, ids),
    ...DrownedCompanions.drownedPlayerAttackEffects(s, enemy, ids),
    ...CobasPlayers.cobasPlayerAttackEffects(s, enemy, ids),
    ...Mordor.mordorPlayerAttackEffects(s, enemy, ids),
    ...(batch4Scenario(s).attackersDeclared?.(s, enemy, ids) ?? []),
    ...MumakPlayers.mumakilAttackersDeclared(s, enemy, attackers as Unit[]),
    ...SandsPlayers.beneathSandsPlayerAttackersDeclared(
      s,
      enemy,
      attackers as Unit[],
    ),
    ...WildsPlayers.wildsPlayerAttackersDeclared(s, enemy, attackers as Unit[]),
    ...EredPlayers.eredMithrinPlayerAttackersDeclared(
      s,
      enemy,
      attackers as Unit[],
    ),
    ...otdPlayerAttackersDeclared(s, enemy, attackers as Unit[], abilityMode),
    ...TreasonPlayers.treasonPlayerAttackersDeclared(
      s,
      enemy,
      attackers as Unit[],
    ),
    ...LandShadowPlayers.landShadowPlayerAttackersDeclared(
      s,
      enemy,
      attackers as Unit[],
    ),
    ...MountainFirePlayers.mountainFirePlayerAttackersDeclared(
      s,
      enemy,
      attackers as Unit[],
    ),
    ...sagaCampaignAttackersDeclared(s, enemy, attackers as Unit[]),
    ...DreamCards.dreamchaserAttackersDeclared(s, enemy, attackers as Unit[]),
    fx("resolvePlayerAttack", {
      target: enemy.id,
      ids,
      value:
        (staging &&
        attackers.length === 1 &&
        attackers[0]!.code === "01009" &&
        !attackers[0]!.blanked
          ? 1
          : 0) + (abilityMode === "hands-upon-bow" ? 1 : 0),
    }),
  );
  const attackResultIndex = s.queue.findIndex(
    (e) => e.kind === "resolvePlayerAttack" && e.target === enemy.id,
  );
  if (attackResultIndex >= 0)
    s.queue.splice(
      attackResultIndex + 1,
      0,
      fx("wildsAttackCleanup", { ids }),
      fx("ulfastPlayerAttackCleanup", { ids, target: enemy.id }),
      ...(abilityMode === "charge-into-battle"
        ? [
            fx("playerAttackContextEnd", {
              target: enemy.id,
              player: activeSeat(s),
            }),
          ]
        : []),
    );
  rohanAttackDeclared(s, enemy, attackers as Unit[]);
  longDarkPlayerAttackersDeclared(s, ids);
  collectorAttackersDeclared(s, ids);
  prepend(s, ...watcherWaterPlayerAttackEffects(s, enemy, ids));
  Angmar.angmarAttackDeclared(s, enemy, attackers as Unit[]);
}

/**
 * Éomer (The Mountain of Fire): after he commits to the quest, his Response
 * declares him as an attacker against an enemy in the staging area even though
 * questing exhausted him.
 */
export function eomerCanAttack(s: GameState, enemy: Unit, u: Unit) {
  return (
    hasText(u, "146003") &&
    !u.blanked &&
    canFight(u) &&
    !batch4Scenario(s).cannotAttack?.(s, u, enemy) &&
    shipCanAttack(enemy, u) &&
    Cobas.cobasCanAttackEnemy(s, enemy, u) &&
    Voyage.voyageCanAttackEnemy(s, enemy, u) &&
    Storm.stormcallerCanAttackEnemy(s, enemy, u) &&
    longDarkCanAttack(s, enemy) &&
    khazadCanAttack(u) &&
    rhosgobelCanFight(enemy, u) &&
    !amonPlayerCannotDeclareAttack(s, ownerOf(s, u))
  );
}
/** Great Yew Bow: its hero attacks alone, as a ranged attack, into staging. */
export function greatYewBowCanAttack(s: GameState, enemy: Unit, u: Unit) {
  return (
    u.attachments.some((a) => a.code === "132014" && !a.blanked) &&
    !batch4Scenario(s).cannotAttack?.(s, u, enemy) &&
    shipCanAttack(enemy, u) &&
    Cobas.cobasCanAttackEnemy(s, enemy, u) &&
    Voyage.voyageCanAttackEnemy(s, enemy, u) &&
    Storm.stormcallerCanAttackEnemy(s, enemy, u) &&
    longDarkCanAttack(s, enemy) &&
    khazadCanAttack(u) &&
    khazadCanRangedAttack(s, enemy, u, true) &&
    rhosgobelCanFight(enemy, u)
  );
}

export function resolvePlayerAttack(
  s: GameState,
  enemy: Unit,
  ids: string[],
  stagingBonus: number,
) {
  if (!s.used.includes("phase:attack-resolved"))
    s.used.push("phase:attack-resolved");
  const attackers = ids.map((id) => get(s, id)).filter((u): u is Unit => !!u);
  const contributions = Object.fromEntries(
    attackers.map((u) => [
      u.id,
      Druadan.druadanForestAttackStat(s) === "will" ||
      batch4Scenario(s).attackStat?.(s, enemy) === "will"
        ? stats(s, u).will
        : stats(s, u).attack +
          StormPlayers.stormcallerAttackBonus(s, u) +
          finalRingAttackBonus(s, u, enemy) +
          ShadowEastSupport.shadowEastPlayerAttackBonus(s, u, enemy) +
          ulfastPlayerAttackBonus(s, u, enemy) +
          landSorrowPlayerAttackBonus(s, u, enemy) +
          BlackRidersPlayers.blackRidersPlayerAttackBonus(s, u, enemy) +
          cityPlayerAttackBonus(s, u, enemy) +
          morgulPlayerAttackBonus(s, u, enemy) +
          redhornPlayerAttackBonus(s, u, enemy) +
          ereborAttackBonus(s, u, enemy) +
          watcherPlayerAttackBonus(s, u, enemy) +
          Rhudaur.rhudaurAttackBonus(s, enemy, u) +
          (batch4Scenario(s).playerAttackBonus?.(s, u, enemy, attackers) ?? 0) +
          EredCards.eredCampaignPlayerAttackBonus(s, u, enemy) +
          sagaCampaignAttackBonus(s, u, attackers) +
          DreamCards.dreamchaserPlayerAttackBonus(s, u) +
          angmarSilverthornBonus(s, u, enemy) +
          angmarClueUndeadBonus(s, u, enemy, "attack") +
          FlameWestPlayers.flameWestPlayerAttackBonus(s, u, attackers) +
          (card(enemy.code).traits?.includes("Orc")
            ? u.attachments.filter((a) => !a.blanked && a.code === "01039")
                .length
            : 0) +
          (attackers.length === 1 ? stagingBonus : 0),
    ]),
  );
  const power = Object.values(contributions).reduce((total, n) => total + n, 0);
  const defense = Math.max(
    0,
    (LandShadowPlayers.landShadowPlayerAttackDefense(s, enemy, ids) ??
      mirkwoodPlayerAttackDefense(s, enemy, ids)) -
      // Intimidation (a campaign boon): -2 defense for this attack.
      sagaCampaignAttackDefensePenalty(s, enemy),
  );
  const unreplaced = heirsDamageAmount(s, enemy, Math.max(0, power - defense));
  if (
    MorgulQuest.morgulRedirectDamage(
      s,
      enemy,
      unreplaced,
      { combatDamage: true },
      ids,
    )
  )
    return;
  const amount = MorgulQuest.morgulDamageAmount(s, enemy, unreplaced);
  log(
    s,
    `${attackers.map((u) => name(u!)).join(" + ")} attack ${name(enemy)}: ${power} attack − ${defense} defense = ${amount} damage.`,
  );
  const lastKnownTraits = effectiveTraits(enemy);
  const remainingHealth = stats(s, enemy).health - enemy.damage;
  const lethal = amount >= remainingHealth;
  const engagedPlayer = s.staging.some((u) => u.id === enemy.id)
    ? s.playerAttackContexts?.at(-1)?.enemyId === enemy.id
      ? s.playerAttackContexts.at(-1)!.player
      : undefined
    : ownerOf(s, enemy);
  if (Druadan.druadanForestAttackProgress(s, enemy, amount)) {
    playerAttackResolved(s, enemy, ids, 0, remainingHealth);
    return;
  }
  if (watcherWaterRedirectAttack(s, enemy, ids, amount, remainingHealth))
    return;
  const assigned = damage(s, enemy.id, amount, { combatDamage: true });
  const killed =
    lethal &&
    assigned &&
    (!get(s, enemy.id) ||
      (enemy.code === "21072.B" && get(s, enemy.id)?.code === "21072") ||
      // The Passage of the Marshes: a defeated Gollum flips to Sméagol.
      (enemy.code === POM.gollum && get(s, enemy.id)?.code === POM.smeagol));
  if (killed && s.status === "playing")
    playerAttackKilled(s, enemy, ids, engagedPlayer, lastKnownTraits);
  playerAttackResolved(s, enemy, ids, assigned ? amount : 0, remainingHealth);
  if (assigned && s.status === "playing")
    foundationsPlayerCombatDamage(s, enemy, ids, amount, contributions);
}
/** Actual attack completion, including a Tentacle's replacement damage. */
export function playerAttackResolved(
  s: GameState,
  enemy: Unit,
  ids: string[],
  amount: number,
  remainingHealth: number,
) {
  SandsPlayers.beneathSandsPlayerAttackResolved(s, ids);
  otdPlayerAttackResolved(s, ids);
  TreasonPlayers.treasonPlayerAttackResolved(s, ids);
  LandShadowPlayers.landShadowPlayerAttackResolved(s, ids);
  MountainFirePlayers.mountainFirePlayerAttackResolved(s, ids);
  WildsPlayers.wildsPlayerAttackResolved(s, ids);
  EredPlayers.eredMithrinPlayerAttackResolved(s, ids);
  Raid.raidPlayerAttackFinished(s, enemy);
  Depths.depthsPlayerAttackFinished(s, enemy);
  TempleEncounters.templePlayerAttackFinished(s, enemy);
  DrownedCompanions.drownedPlayerAttackFinished(s, enemy);
  CobasPlayers.cobasPlayerAttackFinished(s, enemy.id, true);
  StormPlayers.stormcallerAttackFinished(s, ids);
  DreamCards.dreamchaserPlayerAttackResolved(s, ids);
  if (s.status !== "playing") return;
  batch4Scenario(s).playerAttackResolved?.(
    s,
    enemy,
    ids,
    amount,
    remainingHealth,
  );
  rohanAttackResolved(s, enemy, ids, amount, remainingHealth);
  amonPlayerAttackResolved(s, enemy, ids, amount);
  khazadPlayerAttackResolved(s, enemy, ids);
  foundationsPlayerAttackResolved(s, ids);
  prepend(s, ...marshPlayerAttackResolved(s, ids));
}

/** After an enemy is destroyed by attack damage, including assigned excess damage. */
export function playerAttackKilled(
  s: GameState,
  enemy: Unit,
  ids: string[],
  engagedPlayer?: number,
  lastKnownTraits = effectiveTraits(enemy),
) {
  const attackers = ids.map((id) => get(s, id)).filter((u): u is Unit => !!u);
  const responses = attackers.flatMap((u) => [
    ...(hasText(u, "01005") ? [`01005:${u.id}`] : []),
    ...u.attachments
      .filter((a) => !a.blanked && a.code === "01039")
      .map((a) => `01039:${a.id}`),
  ]);
  if (responses.length)
    prepend(
      s,
      fx("attackProgress", { ids: responses, player: s.table?.first ?? 0 }),
    );
  ShadowEastPlayers.shadowEastPlayerAttackKilled(s, enemy, ids, engagedPlayer);
  WrathPlayers.wrathRuinPlayerAttackKilled(s, enemy, ids, engagedPlayer);
  landSorrowPlayerAttackKilled(s, enemy, ids);
  BlackRidersPlayers.blackRidersPlayerAttackKilled(s, enemy, ids);
  TreasonPlayers.treasonPlayerAttackKilled(s, enemy, ids);
  MountainFirePlayers.mountainFirePlayerAttackKilled(s, enemy, ids);
  EredPlayers.eredMithrinPlayerAttackKilled(s, enemy, ids);
  EredCards.eredCampaignAttackKilled(s, enemy, ids);
  BatchPlayers.batch4PlayerAttackKilled(s, enemy, ids);
  Realm.realmAttackKilled(s, ids);
  CobasPlayers.cobasPlayerAttackKilled(s);
  Angmar.angmarAttackKilled(s, enemy, ids);
  angmarLootAttackKilled(s, enemy, ids);
  Isengard.isengardAttackKilled(s, ids);
  wainridersPlayerAttackKilled(s, ids);
  RacePlayers.raceHaradPlayerAttackKilled(s, enemy, ids);
  druadanPlayerAttackKilled(s, enemy, ids, lastKnownTraits);
  collectorAttackKilled(s, enemy, ids, lastKnownTraits);
  redhornPlayerAttackKilled(s, ids);
  gondorAttackKilled(
    s,
    attackers.map((u) => u.id),
  );
  khazadPlayerAttackKilled(s, enemy, ids);
  sagaCampaignAttackKilled(s, ids, lastKnownTraits);
  emynPlayerAttackKilled(
    s,
    enemy,
    attackers.map((u) => u.id),
    engagedPlayer,
  );
}

export function combatDamage(
  s: GameState,
  target: Unit,
  enemy: Unit,
  amount: number,
) {
  target = heirsCombatDamageTarget(s, target);
  const remainingHealth = stats(s, target).health - target.damage;
  if (!damage(s, target.id, amount, { enemyId: enemy.id, combatDamage: true }))
    return;
  applyCombatDamageConsequences(s, target, enemy, amount, remainingHealth);
}

/** Each actual defender receives its own conditional and declared-defense bonuses. */
export function combatDefenderDefense(
  s: GameState,
  defender: Unit,
  enemy: Unit,
  combat: NonNullable<GameState["combat"]>,
) {
  const override = batch4Scenario(s).defenseOverride?.(s, defender, enemy);
  if (override !== undefined) return Math.max(0, override);
  return Math.max(
    0,
    stats(s, defender).defense +
      Angmar.angmarDefenseBonus(s, defender, enemy) +
      Rhudaur.rhudaurDefenseBonus(s, enemy, defender) +
      BlackRidersPlayers.blackRidersPlayerDefenseBonus(s, defender, enemy) +
      RoadDarkensPlayers.roadDarkensPlayerDefenseBonus(s, defender, enemy) +
      angmarSilverthornBonus(s, defender, enemy) +
      angmarClueUndeadBonus(s, defender, enemy, "defense") -
      (combat.defensePenalty ?? 0),
  );
}

/** The attack actually begins once, before its declaration and response windows. */
export function enemyAttackStarted(s: GameState, enemy: Unit, player: number) {
  if (enemyAttackPrevented(s, enemy, player)) return;
  batch4Scenario(s).enemyAttackStarted?.(s, enemy, player);
  sagaCampaignAttackStarted(s, enemy, player);
  Umbar.umbarAttackStarted(s, enemy, player);
  shadowFlameEnemyAttackStart(s, enemy, player);
  stewardFearAttackStarted(s, enemy, player);
  Amon.amonDinAttackStarted(s, enemy);
  MorgulQuest.morgulAttackStarted(s, enemy);
  catchAttackStarted(s, enemy, player);
  fangornAttackStarted(s);
  Trials.trialsAttackStarted(s, enemy);
  Tharbad.tharbadAttackStarted(s, enemy);
  Antlered.antleredAttackStarted(s, enemy);
  dikeAttackDeclared(s, enemy, player);
  Voyage.voyageAttackStarted(s, enemy, player);
  Raid.raidAttackStarted(s, enemy, player);
  Depths.depthsAttackStarted(s, enemy, player);
}

export function applyCombatDamageConsequences(
  s: GameState,
  target: Unit,
  enemy: Unit,
  amount: number,
  remainingHealth: number,
) {
  const killed = amount >= remainingHealth;
  if (enemy.code === "01082" && !enemy.blanked)
    forOwner(s, ownerOf(s, enemy), () => {
      raiseThreat(s, Math.max(0, amount - remainingHealth), "encounter");
    });
  khazadAfterCombatDamage(s, enemy, target, amount, remainingHealth);
  carrockCombatDamage(s, target, enemy, amount);
  if (
    killed &&
    enemy.code === "01082" &&
    s.campaign &&
    s.scenarioId === "anduin" &&
    !s.campaignScarred &&
    s.status === "playing"
  ) {
    s.campaignScarred = true;
    prepend(
      s,
      ...playerOrder(s).map((player) =>
        fx("earnPermanent", { code: "rc138", player }),
      ),
    );
  }
}

export function beginEnemyAttack(
  s: GameState,
  enemy: Unit,
  ids: string[],
  returnWolf = false,
  watcherResolved = false,
  shadowsPrepared = false,
  greyHavensResolved = false,
  anchorDefenders = false,
  holdLine?: "skip" | "declared",
) {
  const priorImmediate =
    s.combat?.immediate && s.combat.enemyId === enemy.id ? s.combat : undefined;
  const cobasRamming = s.combat?.enemyId === enemy.id && s.combat?.cobasRamming;
  syncAttachmentText(s, enemy);
  if (enemyAttackPrevented(s, enemy)) {
    s.combat = {
      ...priorImmediate,
      enemyId: enemy.id,
      defenderId: null,
      defenderIds: [],
      attackBonus: 0,
    };
    prepend(s, fx("enemyDone", { flag: true }));
    log(s, `${name(enemy)} cannot attack this player during this phase.`);
    return;
  }
  if (!watcherResolved && watcherWaterEnemyAttackStart(s, enemy, returnWolf))
    return;
  if (
    !holdLine &&
    !greyHavensResolved &&
    CityHoldLine.cityHoldLineOfferAttack(
      s,
      enemy,
      ids,
      returnWolf,
      watcherResolved,
      shadowsPrepared,
    )
  )
    return;
  if (
    holdLine !== "declared" &&
    !greyHavensResolved &&
    GreyPlayers.greyHavensOfferAnchorAttack(
      s,
      enemy,
      ids,
      returnWolf,
      watcherResolved,
      shadowsPrepared,
    )
  )
    return;
  requireRule(
    new Set(ids).size === ids.length &&
      (ids.length <= 1 ||
        s.standTogether ||
        anchorDefenders ||
        (holdLine === "declared" && ids.length <= 3)),
    "Multiple defenders require Stand Together.",
  );
  const forced = anchorDefenders ? undefined : forcedDefenders(s, enemy);
  requireRule(
    !forced?.length || ids.some((id) => forced.some((u) => u.id === id)),
    "This attack must be defended by the character with the most damage.",
  );
  const defenders = ids.map((id) =>
    (anchorDefenders
      ? GreyPlayers.greyHavensAnchorDefenders(s, enemy)
      : defendersFor(s, enemy)
    ).find((u) => u.id === id),
  );
  requireRule(
    defenders.every(
      (u) =>
        !!u &&
        shipCanDefend(enemy, u) &&
        rhosgobelCanFight(enemy, u) &&
        redhornCanDefend(enemy, u) &&
        heirsCanDefend(s, enemy, u) &&
        Druadan.druadanForestCanDefend(s, enemy, u) &&
        !batch4Scenario(s).cannotDefend?.(s, enemy, u),
    ),
    "Choose ready characters able to defend.",
  );
  requireRule(
    ids.length <= 1 ||
      holdLine === "declared" ||
      defenders.every((u) => u && ownerOf(s, u) === activeSeat(s)),
    "Stand Together combines characters controlled by the defending player.",
  );
  if (!shadowsPrepared && Depths.depthsBeforeNormalDefense(s, enemy)) return;
  if (!shadowsPrepared && Antlered.antleredBeforeNormalDefense(s, enemy))
    return;
  if (
    !shadowsPrepared &&
    batch4Scenario(s).beforeNormalDefense?.(s, enemy, ids)
  )
    return;
  // Beastmaster's Forced effect precedes declaration responses (including Spearman).
  if (enemy.code === "01091" && !enemy.blanked) {
    const dealt = dealEnemyShadows(s, enemy);
    if (dealt.length) {
      log(
        s,
        "Dol Guldur Beastmaster receives an additional shadow before the defender is declared.",
      );
    }
  }
  if (!shadowsPrepared) cityPrepareAttack(s, enemy);
  const freshConsideredShadows =
    !shadowsPrepared && beginConsideredEnemyShadows(s, enemy);
  const beforeForced = s.queue.length;
  // A normal attack builds its combat below: its "when attacks" triggers
  // mark a provisional one, and the attack keeps their marks.
  let started: NonNullable<GameState["combat"]> | undefined;
  if (!shadowsPrepared) {
    if (!s.combat)
      s.combat = started = {
        enemyId: enemy.id,
        attackPlayer: activeSeat(s),
        defenderId: null,
        defenderIds: [],
        attackBonus: 0,
        damageDealt: 0,
      };
    enemyAttackStarted(s, enemy, activeSeat(s));
  }
  redhornDefendersDeclared(s, enemy, ids);
  const forcedResponses = s.queue.splice(0, s.queue.length - beforeForced);
  const priorQueue = s.queue.length;
  const actuallyExhausted: string[] = [];
  for (const d of defenders.filter((d) => d && get(s, d.id)))
    if (
      !anchorDefenders &&
      // A forced defender defends even if it is already exhausted.
      !(d!.exhausted && forced?.some((u) => u.id === d!.id)) &&
      !Antlered.antleredNoDefenseExhaust(d!) &&
      !EredFinalSupport.eredFinalPlayerNoDefenseExhaust(s, d!) &&
      !Angmar.angmarNoCombatExhaust(s, d!) &&
      !heirsPlayerNoDefenseExhaust(s, d!) &&
      !haradPlayerNoExhaustDefense(s, d!) &&
      !watcherPlayerNoDefenseExhaust(d!) &&
      !carrockNoExhaustDefender(enemy, d!) &&
      !hobbitPlayerNoDefenseExhaust(d!) &&
      !pathOfNeed(s, d!)
    ) {
      requireRule(exhaustCharacter(s, d!), "This defender cannot exhaust.");
      actuallyExhausted.push(d!.id);
    }
  const exhaustionResponses = s.queue.splice(0, s.queue.length - priorQueue);
  s.combat = {
    // Declaration responses can suspend this function before it builds the attack.
    // Retain the pending immediate attack's source, bonuses and cleanup metadata.
    ...priorImmediate,
    ...started,
    enemyId: enemy.id,
    ...(Trials.trialsGuardian(enemy)
      ? { trialsGuardianThreat: threatOf(s, enemy) }
      : {}),
    attackPlayer: activeSeat(s),
    damageDealt: 0,
    ...(cobasRamming ? { cobasRamming: true } : {}),
    defenderId: ids[0] ?? null,
    defenderIds: ids,
    attackBonus: (priorImmediate ?? started)?.attackBonus ?? 0,
    ...(freshConsideredShadows ? { freshConsideredShadows: true } : {}),
    ...(priorImmediate ? { immediatePendingDeclaration: false } : {}),
    returnWolf,
    returnToStaging:
      !enemy.blanked &&
      ["01085", KHAZAD.warg].includes(enemy.code) &&
      enemy.shadows.some((code) => !card(code).shadow),
  };
  if (holdLine === "declared") CityHoldLine.cityHoldLineDeclared(s, ids);
  if (!ids.length) Osgiliath.assaultOsgiliathAttackUndefended(s, s.combat);
  if (enemy.code === "01084" && !enemy.blanked) raiseThreat(s, 1, "encounter");
  for (const d of defenders.filter((d) => d && get(s, d.id)))
    if (
      d!.code === "01029" &&
      !d!.blanked &&
      !playerEffectImmune(s, enemy, "01029")
    )
      damage(s, enemy.id, 1);
  if (!get(s, enemy.id)) {
    prepend(s, ...forcedResponses, ...exhaustionResponses, fx("enemyDone"));
    return;
  }
  const beforeSting = s.queue.length;
  EredFinalPlayers.eredFinalPlayerDefendersDeclared(
    s,
    enemy,
    defenders.filter((d): d is Unit => !!d),
  );
  const stingResponses = s.queue.splice(0, s.queue.length - beforeSting);
  prepend(
    s,
    ...forcedResponses,
    ...exhaustionResponses,
    ...stingResponses,
    fx("redhornDefenders", { ids }),
    ...EredPlayers.eredMithrinPlayerDefendersDeclared(
      s,
      enemy,
      defenders as Unit[],
    ),
    ...BatchPlayers.batch4PlayerDefendersDeclared(
      s,
      enemy,
      defenders.filter((d): d is Unit => !!d),
    ),
    ...defenders
      .filter((d): d is Unit => !!d)
      .flatMap((d) => WildsPlayers.wildsPlayerDefenderDeclared(s, enemy, d)),
    ...CobasReactive.cobasReactiveDefendersDeclared(
      s,
      enemy,
      defenders.filter((d): d is Unit => !!d),
    ),
    fx("swiftStrike"),
    fx("mirkwoodCombatWindow"),
    fx("gondorDefenseWindow", { ids }),
    ...Depths.depthsDefendersDeclared(
      s,
      enemy,
      defenders.filter((d): d is Unit => !!d),
    ),
    ...DrownedCompanions.drownedDefendersDeclared(
      s,
      enemy,
      defenders.filter((d): d is Unit => !!d),
    ),
    ...haradDefendersDeclared(
      s,
      enemy,
      defenders.filter((d): d is Unit => !!d),
    ),
    ...Mordor.mordorDefendersDeclared(
      s,
      enemy,
      defenders.filter((d): d is Unit => !!d),
    ),
    ...(batch4Scenario(s).defendersDeclared?.(
      s,
      enemy,
      defenders.filter((d): d is Unit => !!d),
    ) ?? []),
    ...roadDarkensFrodoDefended(
      s,
      enemy,
      defenders.filter((d): d is Unit => !!d),
      actuallyExhausted,
    ),
    ...LandShadowPlayers.landShadowPlayerDefendersDeclared(
      s,
      enemy,
      defenders.filter((d): d is Unit => !!d),
      actuallyExhausted,
    ),
    ...FlameWestPlayers.flameWestPlayerDefendersDeclared(
      s,
      enemy,
      defenders.filter((d): d is Unit => !!d),
    ),
    ...MumakPlayers.mumakilDefendersDeclared(
      s,
      enemy,
      defenders.filter((d): d is Unit => !!d),
      actuallyExhausted,
    ),
    ...CobasPlayers.cobasPlayerDefendersDeclared(
      s,
      enemy,
      defenders.filter((d): d is Unit => !!d),
    ),
    ...TempleEncounters.templeDefendersDeclared(
      s,
      enemy,
      defenders.filter((d): d is Unit => !!d),
    ),
    ...sagaCampaignDefendersDeclared(
      s,
      enemy,
      defenders.filter((d): d is Unit => !!d),
      actuallyExhausted,
    ),
    ...angmarLootDefendersDeclared(
      s,
      enemy,
      defenders.filter((d): d is Unit => !!d),
      actuallyExhausted,
    ),
    ...DreamCards.dreamchaserDefendersDeclared(
      s,
      enemy,
      defenders.filter((d): d is Unit => !!d),
    ),
    ...(holdLine === "declared"
      ? [
          fx("cityHoldLineGroupOffer", {
            target: enemy.id,
            player: activeSeat(s),
          }),
        ]
      : []),
    ...enemy.shadows.map((code) => fx("shadowReveal", { code })),
    fx("mirkwoodCombatWindow"),
    fx("gondorDefenseWindow", { ids }),
    fx("enemyDamage"),
    fx("enemyDone"),
  );
  collectorDefendersDeclared(s, ids);
  heirsPlayerDefendersDeclared(s, enemy, ids);
  for (const d of defenders.filter((d): d is Unit => !!d && !!get(s, d.id)))
    Angmar.angmarDefenderDeclared(s, d);
  const beforeSmall = s.queue.length;
  amonPlayerDefendersExhausted(s, enemy, actuallyExhausted);
  const smallResponses = s.queue.splice(0, s.queue.length - beforeSmall);
  const mandatory = new Set([...forcedResponses, ...exhaustionResponses]);
  const afterMandatory = s.queue.reduce(
    (last, e, index) => (mandatory.has(e) ? index + 1 : last),
    0,
  );
  s.queue.splice(afterMandatory, 0, ...smallResponses);
}
