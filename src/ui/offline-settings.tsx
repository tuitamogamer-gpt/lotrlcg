import { useEffect, useState, useSyncExternalStore } from "react";
import { DownloadSimple, Check } from "@phosphor-icons/react";
import {
  collectionProgress,
  megabytes,
  offlinePrefix,
  pauseCollection,
  runCollection,
  watchCollection,
} from "./offline-collection";
import "./offline-settings.css";

const workerPath = "/offline.js";
const supported =
  import.meta.env.PROD && "serviceWorker" in navigator && "caches" in window;

async function registration() {
  const current = await navigator.serviceWorker.getRegistration("/");
  const worker = current?.active ?? current?.waiting ?? current?.installing;
  if (worker && new URL(worker.scriptURL).pathname !== workerPath)
    throw new Error("This browser is already using another offline service.");
  return current;
}

async function install() {
  const reg = await navigator.serviceWorker.register(workerPath, {
    updateViaCache: "none",
  });
  if (reg.active) return;
  const worker = reg.installing ?? reg.waiting;
  if (!worker) throw new Error("Could not prepare the offline files.");
  await new Promise<void>((resolve, reject) => {
    function change() {
      if (worker!.state === "activated") resolve();
      else if (worker!.state === "redundant")
        reject(
          new Error("Check your connection and free space, then try again."),
        );
      else return;
      worker!.removeEventListener("statechange", change);
    }
    worker.addEventListener("statechange", change);
    change();
  });
}

export function OfflineSettings() {
  const [enabled, setEnabled] = useState<boolean>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const scans = useSyncExternalStore(watchCollection, collectionProgress);
  const downloading = scans.action === "download";
  const complete = scans.total > 0 && scans.saved === scans.total;
  useEffect(() => {
    if (enabled) void runCollection("inspect");
  }, [enabled]);
  useEffect(() => {
    if (!supported) return;
    let live = true;
    registration()
      .then((reg) => {
        if (live) setEnabled(!!reg?.active);
      })
      .catch(() => {
        if (live) setError("Offline storage is unavailable in this browser.");
      });
    return () => {
      live = false;
    };
  }, []);
  if (!supported) return null;
  async function toggle() {
    setBusy(true);
    setError("");
    try {
      const current = await registration();
      if (enabled) {
        await current?.unregister();
        const names = (await caches.keys()).filter((name) =>
          name.startsWith(offlinePrefix),
        );
        await Promise.all(names.map((name) => caches.delete(name)));
        setEnabled(false);
      } else {
        await install();
        setEnabled(true);
      }
    } catch {
      setError(
        enabled
          ? "Could not remove all offline files. Please try again."
          : "Could not save the game files. Check your connection and available storage.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="preference-section">
      <h3>Offline play</h3>
      <p role="status">
        {busy
          ? enabled
            ? "Removing offline files…"
            : "Saving the game and card library…"
          : enabled
            ? "Ready on this device. Open this address to play offline. Removing the files keeps your saves."
            : "Save the rules and library in this browser. Up to 80 card images are kept as you play."}{" "}
        Some illustrations and online features need internet access.
      </p>
      {error && <p role="alert">{error}</p>}
      {enabled !== undefined && (
        <button
          className="secondary"
          type="button"
          disabled={busy || !!scans.action}
          onClick={() => void toggle()}
        >
          {enabled ? <Check size={17} /> : <DownloadSimple size={17} />}
          {enabled ? "Remove offline files" : "Enable offline play"}
        </button>
      )}
      {enabled && (
        <section className="offline-scans" aria-label="Offline card images">
          <h3>Card images</h3>
          {scans.total > 0 && (
            <>
              <p>
                {complete
                  ? "All bundled scans are saved on this device."
                  : "Save the full-size scans included with the game. You can close this panel while they download."}
              </p>
              <progress
                aria-label="Card images saved"
                value={scans.saved}
                max={scans.total}
              />
              <div className="offline-count">
                <span>
                  {scans.saved.toLocaleString("en")} of{" "}
                  {scans.total.toLocaleString("en")} images
                </span>
                <span>
                  {megabytes(scans.savedBytes)} / {megabytes(scans.bytes)}
                </span>
              </div>
            </>
          )}
          <p role="status">
            {downloading
              ? "Downloading images… Keep this tab open."
              : scans.action === "remove"
                ? "Removing saved images…"
                : scans.action === "inspect"
                  ? "Checking saved images…"
                  : scans.saved > 0 && !complete
                    ? "Paused. Your saved images are available offline."
                    : ""}
          </p>
          {scans.error && <p role="alert">{scans.error}</p>}
          <div className="offline-buttons">
            {downloading ? (
              <button
                className="secondary"
                type="button"
                onClick={pauseCollection}
              >
                Pause download
              </button>
            ) : (
              !complete && (
                <button
                  className="secondary"
                  type="button"
                  disabled={busy || !!scans.action}
                  onClick={() =>
                    void runCollection(scans.total ? "download" : "inspect")
                  }
                >
                  <DownloadSimple size={17} />
                  {scans.saved
                    ? "Resume download"
                    : scans.total
                      ? "Download card images"
                      : "Check saved images"}
                </button>
              )
            )}
            {!downloading && scans.saved > 0 && (
              <button
                className="secondary"
                type="button"
                disabled={busy || !!scans.action}
                onClick={() => void runCollection("remove")}
              >
                Remove card images
              </button>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
