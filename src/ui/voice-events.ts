import { cards } from "../game/cards";
import type { Action, GameState, Unit } from "../game/types";

export type VoiceEvent =
  | "ally"
  | "gear"
  | "advance"
  | "setback"
  | "travel"
  | "engage"
  | "block"
  | "wound"
  | "kill"
  | "danger"
  | "heal";

// In hot-seat games the top-level player fields follow the active player.
// The seat array keeps stable identities even during automatic handoffs.
const seats = (s: GameState) => s.table?.seats ?? [s];
const locations = (s: GameState) =>
  (s.activeLocation ? [s.activeLocation] : []).concat(
    s.extraActiveLocations ?? [],
  );

function visibleGear(s: GameState) {
  const attachments = seats(s).flatMap((seat) => [
    ...(seat.threatAttachments ?? []),
    ...seat.heroes.flatMap((u) => u.attachments),
    ...seat.allies.flatMap((u) => u.attachments),
    ...seat.engaged.flatMap((u) => u.attachments),
  ]);
  attachments.push(
    ...s.staging.flatMap((u) => u.attachments),
    ...locations(s).flatMap((u) => u.attachments),
    ...Object.values(s.questAttachments ?? {}).flat(),
  );
  return attachments.filter((a) => !a.facedown && !a.namelessCard && !a.poison);
}

/** A payment can suspend before entry, or lose its target during a response.
 * Wait for the physical card to reach play. Never inspect a hand or deck. */
function enteredPlay(
  before: GameState,
  after: GameState,
  action: Action,
): VoiceEvent | undefined {
  const fromPile =
    action.type === "PLAY_DISCARD" || action.type === "PLAY_DECK";
  if (!fromPile && action.type !== "PLAY" && !before.pendingPlayerPlays?.length)
    return;
  const ids = new Set(before.pendingPlayerPlays?.map((p) => p.unit.id));
  if (action.type === "PLAY") ids.add(action.id);
  const prior = new Set<string>();
  for (const seat of seats(before))
    for (const ally of seat.allies) prior.add(ally.id);
  const entered = (id: string) => !prior.has(id) && (fromPile || ids.has(id));
  for (const seat of seats(after))
    if (seat.allies.some((u) => entered(u.id))) return "ally";
  for (const a of visibleGear(before)) prior.add(a.id);
  if (
    visibleGear(after).some(
      (a) => entered(a.id) && cards[a.code]?.type_code === "attachment",
    )
  )
    return "gear";
}

/** Compare only surviving characters. Trading control or leaving play cannot
 * heal a wounded character. Moving damage between characters is neutral. */
function damageChange(before: GameState, after: GameState) {
  const prior = new Map<string, number>();
  for (const seat of seats(before)) {
    for (const u of seat.heroes) prior.set(u.id, u.damage);
    for (const u of seat.allies) prior.set(u.id, u.damage);
  }
  let change = 0;
  for (const seat of seats(after)) {
    for (const u of seat.heroes)
      change += u.damage - (prior.get(u.id) ?? u.damage);
    for (const u of seat.allies)
      change += u.damage - (prior.get(u.id) ?? u.damage);
  }
  return change;
}

function questProgress(before: GameState, after: GameState) {
  if (after.progress > before.progress) return true;
  const prior = new Map<string, number>();
  for (const u of locations(before)) prior.set(u.id, u.progress);
  for (const quest of Object.values(before.sideQuestSelections ?? {})) {
    const u = before.staging.find((u) => u.id === quest.id);
    if (u) prior.set(u.id, u.progress);
  }
  const advanced = (u: Unit) => u.progress > (prior.get(u.id) ?? Infinity);
  return locations(after).some(advanced) || after.staging.some(advanced);
}

/** A single response to a committed transition. The normal result, stage and
 * hero-loss announcements take precedence in the caller. */
export function voiceEvent(
  before: GameState,
  after: GameState,
  action: Action,
): VoiceEvent | undefined {
  if (
    before === after ||
    before.status !== "playing" ||
    after.status !== "playing" ||
    before.scenarioId !== after.scenarioId ||
    before.originalSeed !== after.originalSeed ||
    before.phase === "setup" ||
    action.type === "SET_REVIEW_MODE" ||
    action.type === "SELECT_SEAT" ||
    action.type === "TOGGLE_QUEST"
  )
    return;

  const prior = seats(before);
  if (
    seats(after).some(
      (seat, i) =>
        prior[i]?.threat < 40 &&
        seat.threat >= 40 &&
        !after.table?.seats[i].eliminated,
    )
  )
    return "danger";

  // New public log records distinguish destruction from a retreat and a
  // resolved defense from a declaration still waiting on a shadow card.
  // IDs stay monotonic when the log reaches its size limit.
  const lastId = before.log.at(-1)?.id ?? 0;
  let blocked = false,
    engaged = false,
    traveled = false,
    explored = false;
  for (let i = after.log.length - 1; i >= 0; i--) {
    const { id, kind, text } = after.log[i];
    if (id <= lastId) break;
    if (kind === "good") {
      if (text.endsWith(" is defeated.")) {
        // Quests can use the same wording. Match a known enemy.
        const defeated = (u: Unit) => {
          const c = cards[u.code];
          return (
            (c?.type_code === "enemy" || c?.type_code === "ship-enemy") &&
            text === `${c.name} is defeated.`
          );
        };
        if (
          prior.some((p) => p.engaged.some(defeated)) ||
          before.staging.some(defeated)
        )
          return "kill";
      }
      if (text.startsWith("Travelled to ")) traveled = true;
      if (text.endsWith(" is explored.")) explored = true;
    } else if (kind === "danger" && text.endsWith(" engages your fellowship."))
      engaged = true;
    else if (
      kind === "normal" &&
      / attacks for \d+ − \d+ defense = 0 damage\.$/.test(text)
    )
      blocked = true;
  }
  const damage = damageChange(before, after);
  if (damage > 0) return "wound";
  if (blocked) return "block";
  if (damage < 0) return "heal";
  if (before.phase === "staging" && after.lastQuest) {
    if (after.lastQuest.net < 0 && !before.lastQuest) return "setback";
    // A positive forecast alone can still be cancelled, absorbed or delayed.
    if (after.lastQuest.net > 0 && (explored || questProgress(before, after)))
      return "advance";
  }
  if (traveled) return "travel";
  if (engaged) return "engage";
  return enteredPlay(before, after, action);
}
