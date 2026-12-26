// Keep this download independent of both the game files and the small cache of
// recently viewed cards. Cache keys are the source of truth after any restart.
export const offlinePrefix = "there-and-back-again-offline-";
type Scan = [path: string, bytes: number];
type Manifest = { revision: string; files: Scan[] };
type Action = "inspect" | "download" | "remove";
type Progress = {
  total: number;
  bytes: number;
  saved: number;
  savedBytes: number;
  action?: Action;
  error?: string;
};

export function parseScans(value: Manifest) {
  if (
    !/^[0-9a-f]{16}$/.test(value.revision) ||
    !Array.isArray(value.files) ||
    !value.files.length
  )
    throw new Error("Invalid scan manifest");
  const names = new Set<string>();
  for (const [path, bytes] of value.files) {
    if (
      !/^\/cards\/(?:quests\/)?[\w.-]+\.(?:jpg|png)$/.test(path) ||
      !Number.isSafeInteger(bytes) ||
      bytes < 1 ||
      names.has(path)
    )
      throw new Error("Invalid scan entry");
    names.add(path);
  }
  return value;
}

export const megabytes = (bytes: number) =>
  Math.ceil(bytes / 1_000_000).toLocaleString("en") + " MB";

// Both entry points (Preferences and Local saves) observe the same task.
// Closing a dialog leaves the transfer running while this page stays open.
const listeners = new Set<() => void>();
let progress: Progress = { total: 0, bytes: 0, saved: 0, savedBytes: 0 };
let download: AbortController | undefined;
export const collectionProgress = () => progress;
export function watchCollection(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
function report(update: Partial<Progress>) {
  progress = { ...progress, ...update };
  for (const listener of listeners) listener();
}
export function pauseCollection() {
  download?.abort();
}

async function storeScan(
  cache: Cache,
  [path, bytes]: Scan,
  signal: AbortSignal,
) {
  const response = await fetch(path, {
    mode: "same-origin",
    redirect: "error",
    signal,
  });
  const type = response.headers.get("content-type") ?? "";
  if (!response.ok || !/^image\/(?:jpeg|png)\b/i.test(type))
    throw new Error("Invalid image response");
  // Reject truncated transfers or a response from a mismatched deployment.
  const body = await response.arrayBuffer();
  if (body.byteLength !== bytes) throw new Error("Image size changed");
  if (signal.aborted) return;
  await cache.put(
    path,
    new Response(body, { headers: { "content-type": type } }),
  );
  return bytes;
}

async function updateCollection(action: Action, signal: AbortSignal) {
  const response = await fetch("/offline-scans.json", {
    signal,
    mode: "same-origin",
  });
  if (!response.ok) throw new Error("Scan manifest unavailable");
  const { revision, files } = parseScans(await response.json());
  const name = offlinePrefix + "collection-" + revision;
  const bytes = files.reduce((sum, [, size]) => sum + size, 0);
  if (action === "remove") {
    await caches.delete(name);
    report({ saved: 0, savedBytes: 0 });
    return;
  }
  const existing = (await caches.has(name)) ? await caches.open(name) : null;
  const saved = new Set(
    (await existing?.keys())?.map((r) => new URL(r.url).pathname),
  );
  const pending = files.filter(([path]) => !saved.has(path));
  const needed = pending.reduce((sum, [, size]) => sum + size, 0);
  report({
    total: files.length,
    bytes,
    saved: files.length - pending.length,
    savedBytes: bytes - needed,
  });
  if (action !== "download" || !needed || signal.aborted) return;
  const estimate = await navigator.storage?.estimate?.().catch(() => undefined);
  if (
    estimate?.quota != null &&
    estimate.usage != null &&
    estimate.quota - estimate.usage < needed
  ) {
    report({
      error: `Not enough space. Free up at least ${megabytes(needed - estimate.quota + estimate.usage)} and try again.`,
    });
    return;
  }
  const cache = existing ?? (await caches.open(name));
  // Drain each small batch before reporting a pause or error so that removing
  // the collection never races a pending write from the same page.
  for (let i = 0; i < pending.length && !signal.aborted; i += 4) {
    const results = await Promise.allSettled(
      pending.slice(i, i + 4).map((scan) => storeScan(cache, scan, signal)),
    );
    let { saved, savedBytes } = progress;
    for (const result of results) {
      if (result.status === "fulfilled" && result.value) {
        saved++;
        savedBytes += result.value;
      }
    }
    report({ saved, savedBytes });
    const error = results.find((result) => result.status === "rejected");
    if (error) throw error.reason;
  }
}

export async function runCollection(action: Action) {
  if (progress.action) return;
  const controller = new AbortController();
  if (action === "download") download = controller;
  report({ action, error: undefined });
  try {
    await updateCollection(action, controller.signal);
  } catch (error) {
    if (!controller.signal.aborted)
      report({
        error:
          error instanceof DOMException && error.name === "QuotaExceededError"
            ? "Storage is full. Free space and resume to keep the images already saved."
            : action === "download"
              ? "Download interrupted. Check your connection and available space, then try again."
              : action === "remove"
                ? "Could not remove the images. Please try again."
                : "Could not check saved images. Please try again.",
      });
  } finally {
    download = undefined;
    report({ action: undefined });
  }
}
