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

async function putUrl(cache: Cache, url: string): Promise<"hit" | "ok" | "fail"> {
  const hit = await cache.match(url);
  if (hit) return "hit";
  const response = await fetch(url);
  if (!response.ok) return "fail";
  await cache.put(url, response);
  return "ok";
}

async function storeVersion(version: VersionFile): Promise<"saved" | "partial"> {
  if (!("caches" in window)) return "partial";
  const base = appBase();
  const cache = await caches.open(OFFLINE_CACHE);
  let show = !readBuild();
  let done = 0;
  const report = (phase: OfflinePack["phase"]) => emit({ phase, done, total: version.files.length, show });
  report("saving");
  let failed = false;
  for (const file of version.files) {
    const url = new URL(file, base).href;
    try {
      const result = await putUrl(cache, url);
      if (result !== "hit") show = true;
      if (result === "fail") failed = true;
    } catch {
      failed = true;
      show = true;
    }
    done += 1;
    report("saving");
  }
  if (failed) {
    report("partial");
    return "partial";
  }
  if (readBuild() !== version.id) {
    try {
      const index = new URL("index.html", base);
      const bust = new URL(index.href);
      bust.searchParams.set("check", String(Date.now()));
      const shell = await fetch(bust, { cache: "no-store" });
      if (!shell.ok) throw new Error("shell");
      await cache.put(index.href, shell);
      const rootBust = new URL(base.href);
      rootBust.searchParams.set("check", String(Date.now()));
      const root = await fetch(rootBust, { cache: "no-store" });
      if (root.ok) await cache.put(base.href, root);
    } catch {
      report("partial");
      return "partial";
    }
  }
  if (runningBuild() === version.id) {
    const keep = new Set(version.files.map((file) => new URL(file, base).href));
    for (const request of await cache.keys()) {
      const path = new URL(request.url).pathname;
      if (!path.includes("/assets/") || keep.has(request.url)) continue;
      await cache.delete(request);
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
