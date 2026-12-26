import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import type { Action, GameState } from "../game/types";
import {
  emptyRoom,
  permittedMove,
  readInvitation,
  type Room,
} from "./online-protocol";
import type { startSession } from "./online-session";

export function useOnlineTable(
  local: GameState | null,
  atTable: boolean,
  onAction: (action: Action) => boolean,
  notify: (message: string) => void,
  onEnter: () => void,
  onLeave: () => void,
) {
  const [room, setRoom] = useState<Room>(emptyRoom);
  const [invite, setInvite] = useState(() =>
    readInvitation(location.hash) ? location.hash : "",
  );
  const [open, setOpen] = useState(!!invite);
  const session = useRef<ReturnType<typeof startSession> | null>(null);
  const generation = useRef(0);
  const joined = useRef(false);
  const latest = useRef({ onAction, notify, onEnter, onLeave, local });
  useLayoutEffect(() => {
    latest.current = { onAction, notify, onEnter, onLeave, local };
  });
  const dispose = useCallback(() => {
    generation.current++;
    session.current?.close();
    session.current = null;
  }, []);
  const stop = useCallback(
    (reason = "") => {
      dispose();
      if (joined.current) latest.current.onLeave();
      joined.current = false;
      setRoom({ ...emptyRoom, error: reason });
      setOpen(!!reason);
      if (!reason) setInvite("");
    },
    [dispose],
  );
  useEffect(() => dispose, [dispose]);
  useEffect(() => {
    // Keep seat secrets out of subsequent copies of the page URL.
    if (invite && readInvitation(location.hash))
      window.history.replaceState(
        null,
        "",
        location.pathname + location.search,
      );
  }, [invite]);
  useLayoutEffect(() => {
    if (room.mode !== "host") return;
    if (!local || !atTable) stop();
    else session.current?.publish(local);
  }, [room.mode, local, atTable, stop]);

  async function connect(guest: boolean) {
    const invitation = guest ? readInvitation(invite) : null;
    if (guest && !invitation) {
      setRoom({
        ...emptyRoom,
        error: "Paste a complete invitation from the host.",
      });
      return;
    }
    dispose();
    const token = generation.current;
    setRoom({ ...emptyRoom, mode: "connecting" });
    const fail = (message: string) => {
      if (token === generation.current) stop(message);
    };
    try {
      const { startSession } = await import("./online-session");
      if (token !== generation.current) return;
      session.current = startSession(latest.current.local, invitation, {
        fail,
        note: (message) => latest.current.notify(message),
        act: (action) =>
          token === generation.current && latest.current.onAction(action),
        update: (change) => {
          if (token !== generation.current) return;
          if (change.mode === "guest" && !joined.current) {
            joined.current = true;
            setOpen(false);
            latest.current.onEnter();
          }
          setRoom((old) => ({ ...old, ...change }));
        },
      });
    } catch {
      fail(
        "Unable to open the online table. Check your connection and WebRTC support.",
      );
    }
  }
  function move(action: Action) {
    if (!room.remote || !permittedMove(room.remote, room.seat, action)) {
      notify(
        "You control Player " +
          (room.seat + 1) +
          ". Wait for your seat or select it when allowed.",
      );
      return false;
    }
    return session.current?.move(action) ?? false;
  }
  const retry = () => session.current?.retry();
  const replace = (seat: number, link: string, taken: boolean) =>
    session.current?.replace(seat, link, taken);
  return {
    room,
    invite,
    setInvite,
    open,
    setOpen,
    connect,
    stop,
    move,
    retry,
    replace,
  };
}
export type OnlineTable = ReturnType<typeof useOnlineTable>;
