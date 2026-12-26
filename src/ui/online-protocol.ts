import type { Action, GameState } from "../game/types";

// A different invitation for every seat. The secret travels over the data
// channel, never in the signalling ID, a query parameter or the save.
export const onlineToken = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(16)), (n) =>
    n.toString(16).padStart(2, "0"),
  ).join("");

export function readInvitation(input: string) {
  const match =
    /^(?:https?:\/\/[^#\s]+)?#?table=(journey-[0-9a-f]{32})\.([0-9a-f]{32})$/i.exec(
      input.trim(),
    );
  return match ? { id: match[1], key: match[2] } : null;
}

const simple = new Set([
  "KEEP",
  "MULLIGAN",
  "NEXT",
  "COMMIT",
  "END_ATTACKS",
  "RESOLVE_ESCAPE",
  "RESOLVE_SAILING",
  "RESOLVE_HIDE",
]);
const id = (v: unknown): v is string =>
  typeof v === "string" &&
  v.length > 0 &&
  v.length <= 8192 &&
  !Object.hasOwn(Object.prototype, v);
const ids = (v: unknown) =>
  Array.isArray(v) &&
  v.length <= 500 &&
  v.every(id) &&
  new Set(v).size === v.length;
const number = (v: unknown) =>
  typeof v === "number" && Number.isSafeInteger(v) && v >= 0 && v <= 1000000;
const record = (v: unknown): v is Record<string, unknown> =>
  !!v && typeof v === "object" && !Array.isArray(v);

// The host interprets a small allowlist of action messages. The rules engine
// still checks turn order, payment, targets and all scenario-specific legality.
export function permittedMove(
  game: GameState,
  seat: number,
  a: unknown,
): a is Action {
  if (
    !game.table ||
    !Number.isInteger(seat) ||
    seat < 1 ||
    seat >= game.table.seats.length ||
    !record(a) ||
    !id(a.type) ||
    !Object.hasOwn(a, "type")
  )
    return false;
  if (a.type === "SELECT_SEAT")
    return (
      !game.choice &&
      !game.flow?.pending &&
      !game.table.seats[seat].eliminated &&
      a.seat === seat
    );
  if (game.table.active !== seat) return false;
  if (a.type === "CONTINUE")
    return number(a.stepId) && a.stepId === game.flow?.pending?.id;
  if (game.flow?.pending || game.status !== "playing") return false;
  if (game.choice)
    return (
      a.type === "CHOOSE" &&
      id(a.id) &&
      game.choice.options.some((o) => o.id === a.id)
    );
  if (simple.has(a.type)) return true;
  switch (a.type) {
    case "TOGGLE_QUEST":
    case "ENGAGE":
    case "TRAVEL":
      return id(a.id);
    case "ABILITY":
      return id(a.id) && (a.attachmentId === undefined || id(a.attachmentId));
    case "CLAIM":
      return id(a.id) && id(a.heroId);
    case "PLAY":
    case "PLAY_DECK":
    case "PLAY_DISCARD":
      return (
        (a.type !== "PLAY" || id(a.id)) &&
        (a.type !== "PLAY_DISCARD" || number(a.index)) &&
        (a.target === undefined || a.target === "" || id(a.target)) &&
        (a.amount === undefined || number(a.amount)) &&
        (a.payment === undefined ||
          (record(a.payment) &&
            Object.entries(a.payment).every(([k, v]) => id(k) && number(v))))
      );
    case "ATTACK":
      return id(a.enemyId) && ids(a.attackerIds);
    case "DEFEND":
      return (
        id(a.enemyId) &&
        (a.defenderId === null || id(a.defenderId)) &&
        (a.defenderIds === undefined || ids(a.defenderIds))
      );
    default:
      return false;
  }
}
export type Room = {
  mode: "idle" | "connecting" | "host" | "guest";
  invites: string[];
  joined: number[];
  seat: number;
  error: string;
  remote: GameState | null;
  waiting: boolean;
  reconnecting: boolean;
};
export const emptyRoom: Room = {
  mode: "idle",
  invites: [],
  joined: [],
  seat: 0,
  error: "",
  remote: null,
  waiting: false,
  reconnecting: false,
};
