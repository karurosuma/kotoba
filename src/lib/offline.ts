import { useSyncExternalStore } from "react";

/** Keep in sync with public/sw.js */
export const OFFLINE_CACHE = "kotoba-v2";
const BUILD_KEY = "kotoba-build";

export type UpdateResult = "current" | "ready" | "offline" | "failed";

export type OfflinePack = {
  phase: "idle" | "saving" | "saved" | "partial";
  done: number;
  total: number;
  /** Page progress: the first pack, or this pass had to download a file. */
  show: boolean;
};

type VersionFile = { id: string; files: string[] };

const idlePack: OfflinePack = { phase: "idle", done: 0, total: 0, show: false };
let pack: OfflinePack = idlePack;
const listeners = new Set<() => void>();
let tail: Promise<void> = Promise.resolve();
let started = false;

function emit(next: OfflinePack) {
  pack = next;
  for (const listener of listeners) listener();
}

export function useOfflinePack() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => pack,
    () => idlePack,
  );
}

function appBase() {
  return new URL(import.meta.env.BASE_URL, window.location.origin);
}

function runningBuild() {
  return document.querySelector('meta[name="kotoba-build"]')?.getAttribute("content") ?? "";
}

function readBuild() {
  try {
    return localStorage.getItem(BUILD_KEY);
  } catch {
    return null;
  }
}

function writeBuild(id: string) {
  try {
    localStorage.setItem(BUILD_KEY, id);
  } catch {
    /* private mode */
  }
}

function versionFiles(files: unknown): string[] | null {
  if (!Array.isArray(files) || files.length === 0) return null;
  const out: string[] = [];
  for (const file of files) {
    if (typeof file !== "string" || !file.startsWith("assets/") || file.includes("..")) return null;
    out.push(file);
  }
  return out;
}

async function fetchRemoteVersion(): Promise<VersionFile | null> {
  const url = new URL("version.json", appBase());
  url.searchParams.set("check", String(Date.now()));
  const response = await fetch(url, { cache: "no-store" });
  if (!response.ok) return null;
  const body = (await response.json()) as { id?: unknown; files?: unknown };
  const files = versionFiles(body.files);
  if (!files || typeof body.id !== "string" || !body.id) return null;
  return { id: body.id, files };
}

async function storeResponse(cache: Cache, url: string, response: Response) {
  const headers = new Headers(response.headers);
  headers.delete("content-encoding");
  headers.delete("content-length");
  headers.delete("vary");
  const body = await response.blob();
  try {
    await cache.put(url, new Response(body, { status: response.status, statusText: response.statusText, headers }));
  } catch {
    await idbPut(url, body, headers.get("content-type") || "application/octet-stream");
  }
}

const PACK_DB = "kotoba-pack";
const PACK_STORE = "files";

type PackedFile = { body: Blob; type: string };

function openPack(): Promise<IDBDatabase> {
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

async function withPack<T>(mode: IDBTransactionMode, run: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await openPack();
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(PACK_STORE, mode);
      const request = run(tx.objectStore(PACK_STORE));
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  } finally {
    db.close();
  }
}

function idbHas(url: string) {
  return withPack("readonly", (store) => store.getKey(url))
    .then((key) => key !== undefined)
    .catch(() => false);
}

function idbPut(url: string, body: Blob, type: string) {
  const record: PackedFile = { body, type };
  return withPack("readwrite", (store) => store.put(record, url)).then(() => undefined);
}

function idbDelete(url: string) {
  return withPack("readwrite", (store) => store.delete(url))
    .then(() => undefined)
    .catch(() => undefined);
}

async function pruneIdb(keep: Set<string>) {
  const db = await openPack();
  try {
    const keys = await new Promise<IDBValidKey[]>((resolve, reject) => {
      const tx = db.transaction(PACK_STORE, "readonly");
      const request = tx.objectStore(PACK_STORE).getAllKeys();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    const stale = keys.filter((key) => typeof key === "string" && !keep.has(key));
    if (stale.length === 0) return;
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(PACK_STORE, "readwrite");
      const store = tx.objectStore(PACK_STORE);
      for (const key of stale) store.delete(key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}

async function putUrl(cache: Cache, url: string): Promise<"hit" | "ok" | "fail"> {
  try {
    const cached = await cache.match(url);
    if (cached?.ok) return "hit";
  } catch {
    /* iOS can throw on a damaged entry. Replace it. */
  }
  if (await idbHas(url)) return "hit";
  const response = await fetch(url);
  if (!response.ok) return "fail";
  const headers = new Headers(response.headers);
  headers.delete("content-encoding");
  headers.delete("content-length");
  headers.delete("vary");
  const body = await response.blob();
  const type = headers.get("content-type") || body.type || "application/octet-stream";
  try {
    await cache.put(url, new Response(body.slice(0, body.size, type), { status: response.status, headers }));
    await idbDelete(url);
    return "ok";
  } catch {
    await idbPut(url, body, type);
    return "ok";
  }
}

function isQuota(error: unknown) {
  return error instanceof DOMException && (error.name === "QuotaExceededError" || error.code === 22);
}

async function pruneAssets(cache: Cache, base: URL, files: string[]) {
  const keep = new Set(files.map((file) => new URL(file, base).href));
  for (const request of await cache.keys()) {
    const path = new URL(request.url).pathname;
    if (!path.includes("/assets/") || keep.has(request.url)) continue;
    await cache.delete(request);
  }
}

async function storeVersion(version: VersionFile): Promise<"saved" | "partial"> {
  if (!("caches" in window)) return "partial";
  try {
    await navigator.storage?.persist?.();
  } catch {
    /* iOS may refuse persistence. The save still continues. */
  }
  const base = appBase();
  const cache = await caches.open(OFFLINE_CACHE);
  const keep = new Set(version.files.map((file) => new URL(file, base).href));
  let show = !readBuild();
  let done = 0;
  const report = (phase: OfflinePack["phase"]) => emit({ phase, done, total: version.files.length, show });
  report("saving");
  const failed: string[] = [];
  for (const file of version.files) {
    await whenVisible();
    const url = new URL(file, base).href;
    let result: "hit" | "ok" | "fail" = "fail";
    try {
      result = await putUrl(cache, url);
    } catch (error) {
      try {
        if (isQuota(error)) {
          await pruneAssets(cache, base, version.files);
          await pruneIdb(keep);
        }
        result = await putUrl(cache, url);
      } catch {
        result = "fail";
      }
    }
    if (result !== "hit") show = true;
    if (result === "fail") failed.push(url);
    done += 1;
    report("saving");
  }
  if (failed.length > 0) {
    try {
      await pruneAssets(cache, base, version.files);
      await pruneIdb(keep);
    } catch {
      /* A full disk still has to retry the missing files. */
    }
    for (const url of failed) {
      await whenVisible();
      try {
        if ((await putUrl(cache, url)) === "fail") {
          report("partial");
          return "partial";
        }
      } catch {
        report("partial");
        return "partial";
      }
    }
  }
  if (readBuild() !== version.id) {
    try {
      const index = new URL("index.html", base);
      const bust = new URL(index.href);
      bust.searchParams.set("check", String(Date.now()));
      const shell = await fetch(bust, { cache: "reload" });
      if (!shell.ok) throw new Error("shell");
      await storeResponse(cache, index.href, shell);
      try {
        const rootBust = new URL(base.href);
        rootBust.searchParams.set("check", String(Date.now()));
        const root = await fetch(rootBust, { cache: "reload" });
        if (root.ok) await storeResponse(cache, base.href, root);
      } catch {
        /* index.html is enough for an offline open */
      }
    } catch {
      report("partial");
      return "partial";
    }
  }
  if (runningBuild() === version.id) {
    try {
      await pruneAssets(cache, base, version.files);
      await pruneIdb(keep);
    } catch {
      /* old files can stay until a later save */
    }
  }
  try {
    await putUrl(cache, new URL("index.html", base).href);
  } catch {
    /* navigation can still use a document cached earlier */
  }
  writeBuild(version.id);
  report("saved");
  return "saved";
}

function whenVisible() {
  if (typeof document === "undefined" || !document.hidden) return Promise.resolve();
  return new Promise<void>((resolve) => {
    const done = () => {
      if (document.hidden) return;
      document.removeEventListener("visibilitychange", done);
      resolve();
    };
    document.addEventListener("visibilitychange", done);
  });
}

function enqueue<T>(job: () => Promise<T>): Promise<T> {
  const run = tail.then(job, job);
  tail = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

export function registerOffline() {
  if (!import.meta.env.PROD || !("serviceWorker" in navigator)) return;
  const script = new URL("sw.js", appBase());
  void navigator.serviceWorker
    .register(script.href, { scope: import.meta.env.BASE_URL, updateViaCache: "none" })
    .catch(() => undefined);
}

export function startOfflineSave() {
  if (started || !import.meta.env.PROD || typeof window === "undefined") return;
  started = true;
  const run = () => {
    void enqueue(async () => {
      if (!navigator.onLine) return;
      try {
        const version = await fetchRemoteVersion();
        if (!version) return;
        await storeVersion(version);
      } catch {
        if (pack.phase === "saving") emit({ phase: "partial", done: pack.done, total: pack.total, show: pack.show });
        else if (readBuild()) emit({ phase: "saved", done: pack.done, total: pack.total, show: false });
      }
    });
  };
  const kick = () => {
    if ("requestIdleCallback" in window) {
      window.requestIdleCallback(() => setTimeout(run, 1200), { timeout: 8000 });
    } else {
      setTimeout(run, 2000);
    }
  };
  if (!navigator.onLine) {
    window.addEventListener("online", kick, { once: true });
    if (readBuild()) emit({ phase: "saved", done: 0, total: 0, show: false });
    return;
  }
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && pack.phase === "partial") run();
  });
  kick();
}

export function checkForUpdate(): Promise<UpdateResult> {
  if (import.meta.env.DEV) return Promise.resolve("current");
  if (typeof navigator !== "undefined" && !navigator.onLine) return Promise.resolve("offline");
  return enqueue(async () => {
    if (!navigator.onLine) return "offline";
    try {
      if ("serviceWorker" in navigator) {
        const registration = await navigator.serviceWorker.getRegistration(appBase().href);
        await registration?.update();
      }
      const version = await fetchRemoteVersion();
      if (!version) return "failed";
      const running = runningBuild();
      const stored = await storeVersion(version);
      if (stored !== "saved") return "failed";
      if (running && running !== version.id) return "ready";
      return "current";
    } catch {
      return "failed";
    }
  });
}
