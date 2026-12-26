import { Peer, type DataConnection, type PeerOptions } from "peerjs";
import { validateSave } from "../game/save";
import type { Action, GameState } from "../game/types";
import {
  onlineToken,
  permittedMove,
  readInvitation,
  type Room,
} from "./online-protocol";

type Invitation = NonNullable<ReturnType<typeof readInvitation>>;
type Events = {
  update: (change: Partial<Room>) => void;
  fail: (reason: string) => void;
  act: (action: Action) => boolean;
  note: (message: string) => void;
};
const timeout =
  "Connection timed out. Check the host is still at the table and try again.";
function options(): PeerOptions {
  // Self-hosted signalling can be selected without changing the application.
  const url = import.meta.env.VITE_PEER_SERVER;
  const server = url ? new URL(url) : undefined;
  return {
    ...(server && {
      host: server.hostname,
      path: server.pathname,
      port: Number(server.port || (server.protocol === "https:" ? 443 : 80)),
      secure: server.protocol === "https:",
    }),
    ...(import.meta.env.VITE_PEER_ICE_SERVERS && {
      config: { iceServers: JSON.parse(import.meta.env.VITE_PEER_ICE_SERVERS) },
    }),
  };
}
function packet(raw: unknown, max: number) {
  if (typeof raw !== "string" || raw.length > max) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

// One host, up to three trusted guests. Only the host broadcasts snapshots.
// PeerJS's reliable binary channel chunks large JSON strings across SCTP frames.
export function startSession(
  initial: GameState | null,
  invitation: Invitation | null,
  events: Events,
) {
  if (
    !invitation &&
    (!initial?.table || initial.table.seats.length < 2 || initial.epic)
  )
    throw new Error("Start a cooperative game with at least two players.");
  const peer = new Peer("journey-" + onlineToken(), options());
  const seats = new Map<number, DataConnection>();
  // A browser may reclaim its own channel before the host observes a drop.
  // The one-session token stays in memory and never appears in an invitation.
  const leases = new Map<number, string>();
  const lease = invitation ? onlineToken() : "";
  const keys = invitation ? [] : initial!.table!.seats.map(() => onlineToken());
  let game = initial;
  let revision = 0;
  let locked = false;
  let player = 0;
  let closed = false;
  let host: DataConnection | undefined;
  const delays = [1000, 2000, 3500, 5000];
  let attempts = 0;
  let timer = window.setTimeout(() => fail(timeout), 25000);
  const lost = "The host disconnected. Your local adventure is unchanged.";
  const links = () =>
    keys
      .slice(1)
      .map(
        (key) =>
          location.origin + location.pathname + "#table=" + peer.id + "." + key,
      );
  function presence(except?: number) {
    const joined = [...seats.keys()].sort((a, b) => a - b);
    events.update({ joined });
    seats.forEach((conn, index) => {
      if (index !== except && leases.has(index))
        send(conn, { type: "presence", joined });
    });
  }
  function close() {
    if (closed) return;
    seats.forEach((conn) => send(conn, { type: "closed" }));
    closed = true;
    window.clearTimeout(timer);
    window.removeEventListener("online", online);
    window.removeEventListener("offline", offline);
    // Allow the final control packet to flush before closing the host.
    if (seats.size) window.setTimeout(() => peer.destroy(), 250);
    else peer.destroy();
    seats.clear();
    leases.clear();
  }
  function fail(message: string) {
    if (closed) return;
    close();
    events.fail(message);
  }
  const send = (conn: DataConnection, data: object) => {
    if (!conn.open || closed) return;
    try {
      void Promise.resolve(conn.send(JSON.stringify(data))).catch(() =>
        conn.close(),
      );
    } catch {
      conn.close();
    }
  };
  function snapshot(seat: number, conn: DataConnection, error?: string) {
    send(conn, {
      type: "snapshot",
      seat,
      revision,
      game,
      error,
      joined: [...seats.keys()],
    });
  }
  function accept(conn: DataConnection) {
    if (closed || invitation) {
      conn.close();
      return;
    }
    let seat = 0;
    const deadline = window.setTimeout(() => conn.close(), 12000);
    const drop = () => {
      window.clearTimeout(deadline);
      if (closed || seat < 1 || seats.get(seat) !== conn) return;
      seats.delete(seat);
      leases.delete(seat);
      presence();
      events.note(
        "Player " + (seat + 1) + " left. You can take over their seat.",
      );
    };
    conn.on("error", () => {
      drop();
      conn.close();
    });
    conn.on("close", drop);
    conn.on("data", (raw) => {
      if (closed) return;
      const msg = packet(raw, 32768);
      if (!seat) {
        const index = keys.indexOf(msg?.key);
        const previous = seats.get(index);
        const token =
          typeof msg?.lease === "string" && /^[0-9a-f]{32}$/.test(msg.lease)
            ? msg.lease
            : null;
        if (
          msg?.type !== "join" ||
          index < 1 ||
          (previous && (!token || leases.get(index) !== token))
        ) {
          seat = -1;
          send(conn, { type: "rejected" });
          window.setTimeout(() => conn.close(), 300);
          return;
        }
        seat = index;
        window.clearTimeout(deadline);
        seats.set(seat, conn);
        if (token) leases.set(seat, token);
        previous?.close();
        presence(seat);
        events.note(
          "Player " +
            (seat + 1) +
            (previous ? " reconnected." : " joined your table."),
        );
        snapshot(seat, conn);
        return;
      }
      if (seats.get(seat) !== conn) return;
      if (
        msg?.type !== "act" ||
        locked ||
        !game ||
        msg.revision !== revision ||
        !permittedMove(game, seat, msg.action)
      ) {
        snapshot(
          seat,
          conn,
          "The table changed or this action belongs to another player.",
        );
        return;
      }
      locked = true;
      if (!events.act(msg.action)) {
        locked = false;
        snapshot(
          seat,
          conn,
          "The host could not apply that move. Check the current turn and targets.",
        );
      }
    });
  }
  function offline() {
    if (player && !attempts) recover();
  }
  function online() {
    if (attempts && !host) retry();
  }
  function retry() {
    if (!invitation || closed || !attempts || host) return;
    window.clearTimeout(timer);
    timer = window.setTimeout(recover, 7000);
    try {
      if (peer.open) join(invitation);
      else if (peer.disconnected && !peer.destroyed) peer.reconnect();
    } catch {
      recover();
    }
  }
  // Retain the last snapshot for reading. A move whose acknowledgement was
  // lost might already have been applied. Never replay it on reconnect.
  function recover() {
    if (closed) return;
    if (!player || attempts >= delays.length || peer.destroyed)
      return fail(lost);
    window.clearTimeout(timer);
    const previous = host;
    host = undefined;
    previous?.close();
    locked = true;
    events.update({ reconnecting: true, waiting: false });
    const delay = delays[attempts++];
    timer =
      navigator.onLine === false
        ? window.setTimeout(() => fail(lost), 45000)
        : window.setTimeout(retry, delay);
  }
  if (invitation) {
    window.addEventListener("online", online);
    window.addEventListener("offline", offline);
  }
  let players = 0;
  function roster(members: unknown): number[] {
    if (!Array.isArray(members)) return [player];
    return [
      ...new Set<number>(
        members.filter((i) => Number.isInteger(i) && i > 0 && i < players),
      ),
    ].sort((a, b) => a - b);
  }
  function join(invite: Invitation) {
    const conn = (host = peer.connect(invite.id, {
      reliable: true,
      serialization: "binary",
    }));
    conn.on("open", () => {
      if (host === conn) send(conn, { type: "join", key: invite.key, lease });
    });
    const drop = () => {
      if (host === conn) recover();
    };
    conn.on("close", drop);
    conn.on("error", drop);
    conn.on("data", (raw) => {
      if (closed || host !== conn) return;
      const msg = packet(raw, 8 * 1024 * 1024);
      if (msg?.type === "closed") return fail(lost);
      if (msg?.type === "presence" && player && !attempts) {
        events.update({ joined: roster(msg.joined) });
        return;
      }
      if (msg?.type === "rejected")
        return fail("This seat is taken or the invitation has expired.");
      if (
        msg?.type !== "snapshot" ||
        !Number.isSafeInteger(msg.revision) ||
        !Number.isInteger(msg.seat) ||
        (player && player !== msg.seat) ||
        !validateSave(msg.game) ||
        !msg.game.table ||
        msg.game.epic ||
        msg.seat < 1 ||
        msg.seat >= msg.game.table.seats.length
      )
        return fail(
          "The host sent an incompatible table. Check that both browsers have the same game version.",
        );
      if (msg.revision < revision) return;
      window.clearTimeout(timer);
      player = msg.seat;
      players = msg.game.table.seats.length;
      revision = msg.revision;
      if (attempts) events.note("Reconnected. The current table is ready.");
      attempts = 0;
      locked = false;
      events.update({
        mode: "guest",
        seat: player,
        remote: msg.game,
        joined: roster(msg.joined),
        reconnecting: false,
        waiting: false,
      });
      if (msg.error)
        events.note("Move declined. Check the active seat, turn and targets.");
    });
  }
  peer.on("connection", accept);
  peer.on("error", (error) => {
    if (closed) return;
    if (error.type === "peer-unavailable" && attempts) return recover();
    if (error.type === "peer-unavailable")
      fail("This table is no longer available. Ask for a new invitation.");
    else if (player || seats.size || (!invitation && peer.open))
      events.note(
        "Signalling interrupted. Existing connections may keep working.",
      );
    else fail("Could not connect. Check the network and try again.");
  });
  peer.on("disconnected", () => {
    if (!closed && !peer.destroyed) {
      try {
        peer.reconnect();
      } catch {
        events.note(
          "Signalling unavailable. Reopen the table to invite new players.",
        );
      }
    }
  });
  peer.on("open", (id) => {
    if (closed || !id) return;
    if (invitation) {
      if (attempts) retry();
      else if (!host) join(invitation);
      return;
    }
    window.clearTimeout(timer);
    events.update({
      mode: "host",
      invites: links(),
    });
  });
  return {
    close,
    retry,
    replace(seat: number, expectedLink: string, wasTaken: boolean) {
      if (
        closed ||
        invitation ||
        !Number.isInteger(seat) ||
        seat < 1 ||
        seat >= keys.length ||
        links()[seat - 1] !== expectedLink ||
        seats.has(seat) !== wasTaken
      )
        return;
      keys[seat] = onlineToken();
      const conn = seats.get(seat);
      if (conn) {
        seats.delete(seat);
        leases.delete(seat);
        send(conn, { type: "rejected" });
        window.setTimeout(() => conn.close(), 250);
        presence();
      }
      events.update({ invites: links() });
      events.note("New invitation ready for Player " + (seat + 1) + ".");
    },
    publish(next: GameState) {
      if (invitation || closed || next === game) return;
      if (
        !game ||
        game.scenarioId !== next.scenarioId ||
        next.epic ||
        next.table?.seats.length !== keys.length
      )
        return fail(
          "This game has changed. Open a new table to continue online.",
        );
      game = next;
      revision++;
      locked = false;
      seats.forEach((conn, seat) => snapshot(seat, conn));
    },
    move(action: Action) {
      if (!player || !host?.open || closed || locked) return false;
      locked = true;
      events.update({ waiting: true });
      timer = window.setTimeout(recover, 25000);
      send(host, { type: "act", revision, action });
      return true;
    },
  };
}
