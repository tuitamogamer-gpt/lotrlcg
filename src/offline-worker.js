/* The build supplies revision, scanRevision and files. Only public game files belong here. */
const prefix = "there-and-back-again-offline-";
const name = prefix + revision;
const art = name + "-viewed";
const collection = prefix + "collection-" + scanRevision;
const paths = new Set(files.map((path) => "/" + path));

// Store only illustrations the player actually opens. Cache limits or quota
// errors must not interfere with showing the card or saving the adventure.
let saving = Promise.resolve();
function remember(path, response) {
  const copy = response.clone();
  saving = saving
    .then(async () => {
      if (!(await caches.has(name))) return;
      const cards = await caches.open(art);
      await cards.put(path, copy);
      const keys = await cards.keys();
      for (const oldest of keys.slice(0, Math.max(0, keys.length - 80)))
        await cards.delete(oldest);
    })
    .catch(() => {});
  return saving;
}

self.addEventListener("install", (event) => {
  // addAll is atomic: a failed download leaves the previous version intact.
  event.waitUntil(
    caches
      .open(name)
      .then((cache) =>
        cache.addAll(
          files.map((file) => new Request("/" + file, { cache: "reload" })),
        ),
      ),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const old = (await caches.keys()).filter(
        (key) => key.startsWith(prefix) && key !== name && key !== collection,
      );
      await Promise.all(old.map((key) => caches.delete(key)));
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (
    request.method !== "GET" ||
    url.origin !== self.location.origin ||
    url.search ||
    request.headers.has("range") ||
    request.headers.has("authorization")
  )
    return;
  if (
    request.mode === "navigate" &&
    ["/", "/index.html"].includes(url.pathname)
  ) {
    // Always check for new releases online. Never store user navigation.
    event.respondWith(
      fetch(request).catch(async (error) => {
        const fallback = await caches.match("/index.html", { cacheName: name });
        if (fallback) return fallback;
        throw error;
      }),
    );
    return;
  }
  if (paths.has(url.pathname)) {
    // The exact public path was cached without the module loader's Origin
    // header. Use that same key on hosts that send Vary: Origin.
    event.respondWith(
      caches
        .match(url.pathname, { cacheName: name })
        .then((cached) => cached || fetch(request)),
    );
  } else if (
    request.destination === "image" &&
    /^\/cards\/[\w/.-]+\.(?:png|jpg|webp)$/i.test(url.pathname)
  ) {
    const response = (async () => {
      const cached =
        (await caches.match(url.pathname, { cacheName: collection })) ??
        (await caches.match(url.pathname, { cacheName: art }));
      if (cached) return cached;
      try {
        const result = await fetch(request);
        if (
          result.ok &&
          !result.redirected &&
          result.headers.get("content-type")?.startsWith("image/")
        )
          event.waitUntil(remember(url.pathname, result));
        return result;
      } catch {
        const thumb = url.pathname.replace(
          /^\/cards\/(\w+)\.\w+$/,
          "/cards/thumbs/$1.webp",
        );
        return (
          (await caches.match(thumb, { cacheName: name })) || Response.error()
        );
      }
    })();
    event.respondWith(response);
  }
});
