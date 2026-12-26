import { useState } from "react";
import { Check, Copy, GlobeHemisphereWest } from "@phosphor-icons/react";
import { Modal } from "./modal";
import type { OnlineTable } from "./use-online-table";
import type { GameState } from "../game/types";
import { seatName } from "../game/table";

export default function OnlineDialog({
  online,
  game,
  prepare,
}: {
  online: OnlineTable;
  game: GameState | null;
  prepare: () => void;
}) {
  const { room, invite, setInvite, setOpen, connect, stop } = online;
  const [copied, setCopied] = useState("");
  const [manual, setManual] = useState(false);
  const [replacing, setReplacing] = useState("");
  const connecting = room.mode === "connecting";
  const host = room.mode === "host";
  const guest = room.mode === "guest";
  const close = () => (connecting ? stop() : setOpen(false));
  return (
    <Modal title="Online table" className="online-dialog" onClose={close}>
      <div className="online-body">
        <div className="online-heading">
          <GlobeHemisphereWest size={36} weight="duotone" />
          <div>
            <strong>
              {host
                ? "You are hosting"
                : guest
                  ? "Player " + (room.seat + 1)
                  : connecting
                    ? "Connecting…"
                    : "Play with friends"}
            </strong>
            <p>
              {host
                ? "Send each person their own link. Keep this tab open."
                : guest
                  ? "The host saves this adventure. Your local game stays separate."
                  : "Two to four players share one cooperative table."}
            </p>
          </div>
        </div>
        {room.error && <p role="alert">{room.error}</p>}
        {connecting ? (
          <p role="status">
            Waiting for the connection. This may take a few seconds.
          </p>
        ) : host && game ? (
          <>
            {room.invites.map((link, i) => {
              const taken = room.joined.includes(i + 1);
              const target = link + (taken ? "-connected" : "-open");
              return (
                <section key={link}>
                  <div className="online-seat">
                    <strong>
                      Player {i + 2} · {seatName(game, i + 1)}
                    </strong>
                    {replacing !== target && (
                      <button
                        type="button"
                        className="online-replace"
                        aria-label={"Replace link for Player " + (i + 2)}
                        onClick={() => setReplacing(target)}
                      >
                        Replace link
                      </button>
                    )}
                  </div>
                  {replacing === target && (
                    <div className="online-confirm">
                      <p>
                        {taken
                          ? "Disconnect this player and expire their link?"
                          : "Expire the old invitation and create a new one?"}{" "}
                        Other seats stay connected.
                      </p>
                      <div className="online-controls">
                        <button
                          className="secondary"
                          onClick={() => setReplacing("")}
                        >
                          Keep link
                        </button>
                        <button
                          className="primary"
                          onClick={() => {
                            setReplacing("");
                            setManual(false);
                            setCopied("");
                            online.replace(i + 1, link, taken);
                          }}
                        >
                          {taken ? "Disconnect & replace" : "Create new link"}
                        </button>
                      </div>
                    </div>
                  )}
                  {replacing !== target &&
                    (taken ? (
                      <p role="status">
                        <Check /> Connected
                      </p>
                    ) : (
                      <div className="online-copy">
                        <input
                          aria-label={"Player " + (i + 2) + " invitation"}
                          value={link}
                          readOnly
                          onFocus={(e) => e.target.select()}
                        />
                        <button
                          className="secondary"
                          onClick={async (e) => {
                            const input =
                              e.currentTarget.parentElement?.querySelector(
                                "input",
                              );
                            try {
                              await navigator.clipboard.writeText(link);
                              setManual(false);
                            } catch {
                              input?.focus();
                              input?.select();
                              setManual(true);
                            }
                            setCopied(link);
                          }}
                        >
                          {copied === link && !manual ? (
                            <>
                              <Check /> Copied
                            </>
                          ) : (
                            <>
                              <Copy /> Copy link
                            </>
                          )}
                        </button>
                      </div>
                    ))}
                </section>
              );
            })}
            {manual && (
              <p role="status">
                Copy the selected invitation and send it privately.
              </p>
            )}
            <p>
              Anyone with an unused link can take its seat. Closing the table
              expires all links. The host can manage every seat.
            </p>
          </>
        ) : guest && game ? (
          room.reconnecting ? (
            <section>
              <strong role="status">Restoring your connection…</strong>
              <p>
                You can read your cards while we reconnect. Check the last move
                when the table updates.
              </p>
              <button className="secondary" onClick={online.retry}>
                Retry now
              </button>
            </section>
          ) : (
            <section aria-label="Players at the table">
              {game.table?.seats.map((_, i) => (
                <div className="online-seat" key={i}>
                  <div>
                    <strong>
                      Player {i + 1}
                      {room.seat === i ? " · You" : ""}
                    </strong>
                    <p>{seatName(game, i)}</p>
                  </div>
                  <small
                    className={
                      i === 0 || room.joined.includes(i) ? "online-present" : ""
                    }
                  >
                    {i === 0
                      ? "Host"
                      : room.joined.includes(i)
                        ? "Connected"
                        : "Host controls"}
                  </small>
                </div>
              ))}
            </section>
          )
        ) : (
          !guest && (
            <>
              {(!invite || game) && (
                <section>
                  <strong>Host a game</strong>
                  {game ? (
                    <>
                      <p>
                        Play as Player 1. Invite friends to the other seats or
                        control them yourself.
                      </p>
                      <button
                        className="primary"
                        onClick={() => void connect(false)}
                      >
                        Open table
                      </button>
                    </>
                  ) : (
                    <>
                      <p>
                        Choose decks and start a cooperative adventure. Select
                        Online beside the player seats to invite friends.
                      </p>
                      <button
                        className="secondary"
                        onClick={() => {
                          setOpen(false);
                          prepare();
                        }}
                      >
                        Set up multiplayer
                      </button>
                    </>
                  )}
                </section>
              )}
              {!game && (
                <section>
                  <label htmlFor="invitation">Join a friend</label>
                  <input
                    id="invitation"
                    autoComplete="off"
                    spellCheck={false}
                    value={invite}
                    onChange={(e) => setInvite(e.target.value)}
                    placeholder="Paste your invitation link"
                  />
                  <button
                    className="primary"
                    disabled={!invite.trim()}
                    onClick={() => void connect(true)}
                  >
                    Join table
                  </button>
                </section>
              )}
            </>
          )
        )}
        {!guest && !connecting && (
          <small>
            Play with trusted friends. Everyone receives the full game state,
            including hands and hidden decks.{" "}
            {import.meta.env.VITE_PEER_SERVER
              ? "This site uses a configured PeerServer."
              : "PeerJS Cloud helps connect browsers."}{" "}
            Players may see each other’s IP address.
          </small>
        )}
        {(host || guest) && (
          <div className="online-controls">
            <button className="secondary" onClick={() => stop()}>
              {host ? "Close table" : "Leave table"}
            </button>
            <button className="primary" onClick={close}>
              Back to game
            </button>
          </div>
        )}
        {connecting && (
          <button className="secondary" onClick={() => stop()}>
            Cancel connection
          </button>
        )}
      </div>
    </Modal>
  );
}
