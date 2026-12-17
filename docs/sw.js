const CACHE = "kotoba-v2";
const PACK_DB = "kotoba-pack";
const PACK_STORE = "files";

function openPack() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(PACK_DB, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(PACK_STORE)) db.createObjectStore(PACK_STORE);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function packed(url) {
  const db = await openPack();
  try {
    const clean = new URL(url);
    clean.search = "";
    clean.hash = "";
    return await new Promise((resolve, reject) => {
      const request = db.transaction(PACK_STORE, "readonly").objectStore(PACK_STORE).get(clean.href);
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error);
    });
  } finally {
    db.close();
  }
}

function packedResponse(record) {
  if (!record?.body) return null;
  const type = record.type || "application/octet-stream";
  return new Response(record.body, { headers: { "content-type": type } });
}

function scopeUrl(path) {
  return new URL(path, self.registration.scope);
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      try {
        const cache = await caches.open(CACHE);
        await cache.add(scopeUrl("index.html"));
      } catch {
        /* The page fills the shell cache after it starts. */
      }
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)));
      await self.clients.claim();
    })(),
  );
});

function isAsset(pathname) {
  return pathname.includes("/assets/");
}

async function cacheFirst(request) {
  const cache = await caches.open(CACHE);
  try {
    const cached = await cache.match(request);
    if (cached) return cached;
  } catch {
    /* iOS can throw on a damaged entry. */
  }
  try {
    const saved = packedResponse(await packed(request.url));
    if (saved) return saved;
  } catch {
    /* The network can still answer. */
  }
  const response = await fetch(request);
  if (response.ok) {
    try {
      await cache.put(request, response.clone());
    } catch {
      /* A file iOS will not cache is stored by the page. */
    }
  }
  return response;
}

async function networkFirst(request, navigation) {
  const cache = await caches.open(CACHE);
  try {
    const response = await fetch(request);
    if (response.ok) await cache.put(request, response.clone());
    return response;
  } catch {
    const cached = await cache.match(request);
    if (cached) return cached;
    if (navigation) {
      const shell = (await cache.match(scopeUrl("index.html"))) || (await cache.match(self.registration.scope));
      if (shell) return shell;
    }
    return new Response("オフライン", {
      status: 503,
      headers: { "content-type": "text/plain; charset=utf-8" },
    });
  }
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.endsWith("/sw.js")) return;

  if (request.cache === "no-store" || request.cache === "reload" || url.searchParams.has("check")) {
    return;
  }

  if (request.mode === "navigate") {
    event.respondWith(networkFirst(request, true));
    return;
  }

  if (isAsset(url.pathname)) {
    event.respondWith(cacheFirst(request));
    return;
  }

  event.respondWith(networkFirst(request, false));
});
