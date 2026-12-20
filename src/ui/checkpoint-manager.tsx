import { useState } from "react";
import {
  BookmarkSimple,
  DownloadSimple,
  Trash,
  ArrowRight,
} from "@phosphor-icons/react";
import { scenario } from "../game/scenarios";
import type { GameState } from "../game/types";
import { Modal } from "./modal";
import {
  CHECKPOINT_LIMIT,
  NAME_LIMIT,
  readCheckpoints,
  storeCheckpoints,
  type Checkpoint,
} from "./checkpoints";
import "./checkpoints.css";

function describe(game: GameState) {
  const players = game.table?.seats.length ?? 1;
  return [
    game.playMode === "campaign" ? "Campaign" : "Adventure",
    "Round " + (game.round || 1),
    game.status === "playing" ? game.phase : game.status,
    players === 1 ? "Solo" : players + " players",
  ].join(" · ");
}

function download(entry: Checkpoint) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([JSON.stringify(entry.game)], { type: "application/json" }),
  );
  link.download =
    entry.game.scenarioId +
    "-round-" +
    (entry.game.round || 1) +
    "-" +
    entry.savedAt +
    ".json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

export function CheckpointManager({
  game,
  onClose,
  onReview,
  onBackup,
}: {
  game: GameState | null;
  onClose: () => void;
  onReview: (checkpoint: Checkpoint) => void;
  onBackup: () => void;
}) {
  const [shelf, setShelf] = useState(() => readCheckpoints());
  const [title, setTitle] = useState("");
  const [deleting, setDeleting] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const suggested = game
    ? scenario(game.scenarioId).shortName + " · Round " + (game.round || 1)
    : "";
  const full = shelf.items.length >= CHECKPOINT_LIMIT;
  function write(items: Checkpoint[], note: string) {
    try {
      const next = storeCheckpoints(shelf, items);
      setShelf(next);
      setDeleting("");
      setError("");
      setMessage(note);
      return true;
    } catch (e) {
      setMessage("");
      setError((e as Error).message);
      return false;
    }
  }
  return (
    <Modal title="Checkpoints" onClose={onClose} className="checkpoint-manager">
      <div className="checkpoint-heading">
        <p>
          Keep a copy of a turn while you continue playing. Loading one asks for
          confirmation.
        </p>
        <strong>
          {shelf.items.length} / {CHECKPOINT_LIMIT}
        </strong>
      </div>
      {shelf.blocked ? (
        <p role="alert">
          Some copies could not be read. Your original data is preserved. Export
          a recovery backup before making changes.
        </p>
      ) : game && !full ? (
        <form
          className="checkpoint-create"
          onSubmit={(event) => {
            event.preventDefault();
            const name = (title.trim() || suggested).slice(0, NAME_LIMIT);
            const savedAt = Date.now();
            const id =
              "turn-" + savedAt + "-" + Math.random().toString(36).slice(2, 10);
            if (
              write(
                [{ id, savedAt, name, game }, ...shelf.items],
                "Checkpoint saved on this device.",
              )
            )
              setTitle("");
          }}
        >
          <label htmlFor="checkpoint-name">Save current turn</label>
          <small>
            {scenario(game.scenarioId).name} · {describe(game)}
          </small>
          <input
            id="checkpoint-name"
            placeholder={suggested}
            value={title}
            maxLength={NAME_LIMIT}
            onChange={(event) => setTitle(event.target.value)}
          />
          <button type="submit" className="primary">
            <BookmarkSimple size={18} /> Save checkpoint
          </button>
        </form>
      ) : full ? (
        <p>
          All slots are in use. Download a copy before deleting a checkpoint to
          free a slot.
        </p>
      ) : (
        <p>Open an adventure to save a turn here.</p>
      )}
      {error && <p role="alert">{error}</p>}
      <div className="checkpoint-confirmed" role="status">
        {message}
      </div>
      {shelf.items.length > 0 && (
        <ul className="checkpoint-list">
          {shelf.items.map((entry) => (
            <li key={entry.id}>
              <div>
                <strong>{entry.name}</strong>
                <span>{scenario(entry.game.scenarioId).name}</span>
                <small>{describe(entry.game)}</small>
                <time dateTime={new Date(entry.savedAt).toISOString()}>
                  {new Date(entry.savedAt).toLocaleString(undefined, {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </time>
              </div>
              <div className="checkpoint-actions">
                {deleting === entry.id ? (
                  <>
                    <span>Delete this copy?</span>
                    <button type="button" onClick={() => setDeleting("")}>
                      Cancel
                    </button>
                    <button
                      type="button"
                      className="checkpoint-delete"
                      onClick={() =>
                        write(
                          shelf.items.filter((c) => c.id !== entry.id),
                          "Checkpoint deleted.",
                        )
                      }
                    >
                      Confirm delete
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      className="secondary"
                      onClick={() => onReview(entry)}
                      aria-label={"Load " + entry.name}
                    >
                      Load <ArrowRight size={16} />
                    </button>
                    <button
                      type="button"
                      title="Export checkpoint"
                      aria-label={"Download " + entry.name}
                      onClick={() => download(entry)}
                    >
                      <DownloadSimple size={19} />
                    </button>
                    <button
                      type="button"
                      disabled={shelf.blocked}
                      title="Delete checkpoint"
                      aria-label={"Delete " + entry.name}
                      onClick={() => {
                        setDeleting(entry.id);
                        setMessage("");
                      }}
                    >
                      <Trash size={18} />
                    </button>
                  </>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
      <div className="modal-actions">
        <button type="button" className="secondary" onClick={onBackup}>
          <DownloadSimple size={17} /> Export recovery backup
        </button>
      </div>
    </Modal>
  );
}
