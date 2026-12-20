import { useEffect, useState } from "react";
import { DownloadSimple, Check } from "@phosphor-icons/react";

const workerPath = "/offline.js";
const prefix = "there-and-back-again-offline-";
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
        setEnabled(false);
        const names = (await caches.keys()).filter((name) =>
          name.startsWith(prefix),
        );
        await Promise.all(names.map((name) => caches.delete(name)));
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
          disabled={busy}
          onClick={() => void toggle()}
        >
          {enabled ? <Check size={17} /> : <DownloadSimple size={17} />}
          {enabled ? "Remove offline files" : "Enable offline play"}
        </button>
      )}
    </div>
  );
}
