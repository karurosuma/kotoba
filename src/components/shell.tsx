import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { BookOpen, BookOpenText, ClipboardCheck, Home, Library, Moon, Sun, Monitor, Settings } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore, Suspense, type ReactNode } from "react";
import { useStudyCatalog } from "@/cms/store";
import { Button } from "@/components/ui";
import { copy } from "@/lib/copy";
import { cn } from "@/lib/cn";
import { checkForUpdate, useOfflinePack, type UpdateResult } from "@/lib/offline";
import { revision } from "@/lib/revision";
import { useProgress, type ThemeMode } from "@/lib/store";
import type { Locale } from "@/lib/content/types";

const links = [
  { to: "/", label: "navHome", icon: Home },
  { to: "/basics", label: "navBasics", icon: Library },
  { to: "/words", label: "navStudy", icon: BookOpen },
  { to: "/reading", label: "navReading", icon: BookOpenText },
  { to: "/assess", label: "navAssess", icon: ClipboardCheck },
] as const;

const sectionActive = { includeSearch: false, includeHash: true } as const;
const homeActive = { exact: true, includeSearch: false, includeHash: true } as const;

function activeOptionsFor(to: string) {
  return to === "/" ? homeActive : sectionActive;
}

function useOnline() {
  const [online, setOnline] = useState(true);
  useEffect(() => {
    const sync = () => setOnline(navigator.onLine);
    sync();
    window.addEventListener("online", sync);
    window.addEventListener("offline", sync);
    return () => {
      window.removeEventListener("online", sync);
      window.removeEventListener("offline", sync);
    };
  }, []);
  return online;
}

function useMounted() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

function useMatchedIds() {
  const joined = useRouterState({
    select: (state) => state.matches.map((match) => match.routeId).join("\n"),
  });
  return joined ? joined.split("\n") : [];
}

function tabActive(ids: readonly string[], to: string) {
  if (to === "/") return ids.includes("/");
  if (to === "/words") {
    return ids.some(
      (id) =>
        id === "/words" ||
        id.startsWith("/words/") ||
        id === "/grammar" ||
        id.startsWith("/grammar/") ||
        id === "/particles" ||
        id.startsWith("/particles/"),
    );
  }
  return ids.some((id) => id === to || id.startsWith(`${to}/`));
}

function courseSection(pathname: string) {
  const path = pathname.replace(/\/+$/, "") || "/";
  return (
    path === "/words" ||
    path.startsWith("/words/") ||
    path === "/grammar" ||
    path.startsWith("/grammar/") ||
    path === "/particles" ||
    path.startsWith("/particles/") ||
    path === "/reading" ||
    path.startsWith("/reading/") ||
    path === "/assess" ||
    path.startsWith("/assess/")
  );
}

function courseModule(pathname: string) {
  const path = pathname.replace(/\/+$/, "") || "/";
  if (/^\/words\/(?!drill$|identify$)[^/]+$/.test(path)) return "/words" as const;
  if (/^\/grammar\/(?!sentences$)[^/]+$/.test(path)) return "/grammar" as const;
  if (/^\/particles\/[^/]+$/.test(path)) return "/particles" as const;
  if (/^\/reading\/[^/]+$/.test(path)) return "/reading" as const;
  if (/^\/assess\/(?:a|e)\/[^/]+$/.test(path)) return "/assess" as const;
  return null;
}

function CoursePicker() {
  const locale = useProgress((state) => state.locale);
  const options = useStudyCatalog();
  if (options.length === 0) return null;
  return (
    <div className="mb-8">
      <p className="text-xs font-medium tracking-widest text-muted-foreground">{copy.courses[locale]}</p>
      <CourseSelect allowSingle className="mt-3 w-full" />
    </div>
  );
}
function CourseSelect({ className, allowSingle = false }: { className?: string; allowSingle?: boolean }) {
  const locale = useProgress((state) => state.locale);
  const courseId = useProgress((state) => state.courseId);
  const setCourse = useProgress((state) => state.setCourse);
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const options = useStudyCatalog();
  if (options.length === 0 || (!allowSingle && options.length < 2)) return null;
  const selected = options.some((entry) => entry.id === courseId) ? courseId : options[0].id;
  return (
    <select
      aria-label={copy.courses[locale]}
      value={selected}
      onChange={(event) => {
        const id = event.target.value;
        setCourse(id);
        const modulePath = courseModule(pathname);
        if (modulePath) void navigate({ to: modulePath, replace: true });
      }}
      className={cn(
        "h-11 min-w-0 rounded-lg border border-border bg-card px-2 text-sm text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
        className,
      )}
    >
      {options.map((entry) => (
        <option key={entry.id} value={entry.id}>
          {entry.title[locale] || entry.id}
        </option>
      ))}
    </select>
  );
}

function LocaleSelect() {
  const locale = useProgress((state) => state.locale);
  const setLocale = useProgress((state) => state.setLocale);
  return (
    <select
      aria-label={copy.langLabel[locale]}
      value={locale}
      onChange={(event) => setLocale(event.target.value as Locale)}
      className="h-11 shrink-0 rounded-lg border border-border bg-card px-2 text-sm text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      <option value="ja">日本語</option>
      <option value="zh">繁體</option>
    </select>
  );
}

function ThemeButton() {
  const locale = useProgress((state) => state.locale);
  const theme = useProgress((state) => state.theme);
  const setTheme = useProgress((state) => state.setTheme);
  const order: ThemeMode[] = ["light", "dark", "system"];
  const labels = {
    light: copy.themeLight[locale],
    dark: copy.themeDark[locale],
    system: copy.themeSystem[locale],
  };
  const Icon = theme === "light" ? Sun : theme === "dark" ? Moon : Monitor;
  return (
    <button
      type="button"
      aria-label={`${copy.themeLabel[locale]}: ${labels[theme]}`}
      onClick={() => setTheme(order[(order.indexOf(theme) + 1) % order.length] ?? "system")}
      className="press inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-border bg-card text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      <Icon className="size-4" aria-hidden="true" />
    </button>
  );
}

function PackMeter({ done, total, label }: { done: number; total: number; label: string }) {
  const width = total > 0 ? `${Math.min(100, (done / total) * 100)}%` : "0%";
  return (
    <div
      className="mt-2 h-1 overflow-hidden rounded-full bg-secondary"
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={done}
      aria-label={label}
    >
      <div className="h-full bg-accent" style={{ width }} />
    </div>
  );
}

function FirstLoadPack() {
  const locale = useProgress((state) => state.locale);
  const pack = useOfflinePack();
  if (!pack.show) return null;
  if (pack.phase === "partial") {
    return (
      <p className="border-b border-border px-4 py-3 text-sm text-muted-foreground md:px-8">{copy.packPartial[locale]}</p>
    );
  }
  if (pack.phase !== "saving" || pack.total < 1) return null;
  return (
    <div className="border-b border-border px-4 py-3 md:px-8">
      <p className="text-sm text-muted-foreground tabular-nums">
        {copy.packSaving[locale]} {pack.done}/{pack.total}
      </p>
      <PackMeter done={pack.done} total={pack.total} label={copy.packSaving[locale]} />
    </div>
  );
}

function SettingsButton({ placement }: { placement: "up" | "down" }) {
  const locale = useProgress((state) => state.locale);
  const pack = useOfflinePack();
  const rootRef = useRef<HTMLDivElement>(null);
  const openedAt = useRef(0);
  const [open, setOpen] = useState(false);
  const [box, setBox] = useState<{ top: number; left: number } | null>(null);
  const [status, setStatus] = useState<UpdateResult | "checking" | "idle">("idle");
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  const place = () => {
    const node = rootRef.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    const width = 256;
    const margin = 8;
    let left = placement === "down" ? rect.right - width : rect.left;
    left = Math.max(margin, Math.min(left, window.innerWidth - width - margin));
    const top = placement === "down" ? rect.bottom + margin : rect.top - margin;
    setBox({ top, left });
  };

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    place();
    const onPointer = (event: PointerEvent) => {
      if (event.pointerType === "mouse" && Date.now() - openedAt.current < 700) return;
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [open, placement]);

  const note =
    pack.phase === "saving"
      ? `${copy.packSaving[locale]} ${pack.done}/${pack.total}`
      : pack.phase === "saved"
        ? copy.packSaved[locale]
        : pack.phase === "partial"
          ? copy.packPartial[locale]
          : "";
  const result =
    status === "checking"
      ? copy.checking[locale]
      : status === "current"
        ? copy.upToDate[locale]
        : status === "ready"
          ? copy.updateReady[locale]
          : status === "offline"
            ? copy.updateOffline[locale]
            : status === "failed"
              ? copy.updateFailed[locale]
              : "";

  return (
    <div
      className="relative shrink-0"
      ref={rootRef}
      onPointerDown={(event) => event.stopPropagation()}
    >
      <button
        type="button"
        aria-label={copy.settings[locale]}
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => {
          openedAt.current = Date.now();
          place();
          setOpen((value) => !value);
        }}
        style={{ touchAction: "manipulation" }}
        className="press inline-flex size-11 items-center justify-center rounded-full border border-border bg-card text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <Settings className="size-4" aria-hidden="true" />
      </button>
      {open && box ? (
        <div
          role="dialog"
          aria-label={copy.settings[locale]}
          className="fixed z-30 w-64 border border-border bg-card p-4"
          style={{
            top: box.top,
            left: box.left,
            transform: placement === "up" ? "translateY(-100%)" : undefined,
          }}
        >
          <p className="text-sm font-medium text-foreground">{copy.settings[locale]}</p>
          {note ? <p className="mt-2 text-sm text-muted-foreground">{note}</p> : null}
          {pack.phase === "saving" && pack.total > 0 ? (
            <PackMeter done={pack.done} total={pack.total} label={copy.packSaving[locale]} />
          ) : null}
          <Button
            variant="outline"
            className="mt-3 w-full"
            disabled={status === "checking"}
            onClick={() => {
              setStatus("checking");
              void checkForUpdate().then(setStatus);
            }}
          >
            {copy.checkUpdate[locale]}
          </Button>
          {result ? (
            <p aria-live="polite" className="mt-3 text-sm text-muted-foreground">
              {result}
            </p>
          ) : null}
          {status === "ready" ? (
            <Button variant="primary" className="mt-3 w-full" onClick={() => window.location.reload()}>
              {copy.updateReload[locale]}
            </Button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

function NavLinks({ onNavigate, ready }: { onNavigate?: () => void; ready: boolean }) {
  const locale = useProgress((state) => state.locale);
  const ids = useMatchedIds();
  return (
    <nav className="flex flex-col gap-1">
      {links.map((item) => {
        const active = ready && tabActive(ids, item.to);
        const Icon = item.icon;
        return (
          <Link
            key={item.to}
            to={item.to}
            onClick={onNavigate}
            activeOptions={activeOptionsFor(item.to)}
            className={cn(
              "flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm",
              active ? "bg-secondary font-medium text-foreground" : "text-muted-foreground",
            )}
          >
            <Icon className="size-4" aria-hidden="true" />
            {copy[item.label][locale]}
          </Link>
        );
      })}
      <Link
        to="/progress"
        onClick={onNavigate}
        activeOptions={sectionActive}
        className={cn(
          "flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm",
          ready && tabActive(ids, "/progress")
            ? "bg-secondary font-medium text-foreground"
            : "text-muted-foreground",
        )}
      >
        {copy.navProgress[locale]}
      </Link>
      <Link
        to="/studio"
        onClick={onNavigate}
        activeOptions={sectionActive}
        className={cn(
          "flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm",
          ready && tabActive(ids, "/studio") ? "bg-secondary font-medium text-foreground" : "text-muted-foreground",
        )}
      >
        {copy.navStudio[locale]}
      </Link>
    </nav>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  const locale = useProgress((state) => state.locale);
  const courseId = useProgress((state) => state.courseId);
  const online = useOnline();
  const ids = useMatchedIds();
  const ready = useMounted();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const inCourse = courseSection(pathname);
  useEffect(() => {
    document.documentElement.lang = locale === "ja" ? "ja" : "zh-Hant";
  }, [locale]);

  if (pathname.startsWith("/studio")) {
    return <div className="min-h-dvh bg-background text-foreground">{children}</div>;
  }

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <div className="md:grid md:grid-cols-[15rem_minmax(0,1fr)]">
        <aside className="sticky top-0 z-30 hidden h-dvh flex-col border-r border-border px-4 py-6 md:flex">
          <div className="mb-8 px-3">
            <Link to="/" activeOptions={homeActive} className="block">
              <span className="font-display text-3xl leading-none">{copy.brandMark[locale]}</span>
              <span className="mt-1 block text-xs tracking-widest text-muted-foreground">
                {copy.brand[locale]}
              </span>
            </Link>
            {revision ? (
              <p className="mt-1 text-xs tracking-widest text-muted-foreground">{revision}</p>
            ) : null}
          </div>
          <NavLinks ready={ready} />
          <div className="mt-auto grid gap-2 px-1 pt-6">
            {inCourse ? <CourseSelect className="w-full" /> : null}
            <div className="flex items-center gap-2">
              <LocaleSelect />
              <ThemeButton />
              <SettingsButton placement="up" />
            </div>
          </div>
        </aside>
        <div className="min-w-0">
          <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-border bg-background px-4 py-3 md:hidden">
            <div>
              <Link to="/" activeOptions={homeActive} className="font-display text-2xl leading-none">
                {copy.brandMark[locale]}
              </Link>
              {revision ? (
                <p className="mt-1 text-xs tracking-widest text-muted-foreground">{revision}</p>
              ) : null}
            </div>
            <div className="flex min-w-0 items-center gap-2">
              <div className="flex min-w-0 items-center gap-2 overflow-x-auto">
                {inCourse ? <CourseSelect className="w-36 shrink-0" /> : null}
                <LocaleSelect />
              </div>
              <ThemeButton />
              <SettingsButton placement="down" />
            </div>
          </header>
          {online ? null : (
            <p className="border-b border-border bg-secondary px-4 py-3 text-sm text-foreground">
              {copy.offline[locale]}
            </p>
          )}
          <FirstLoadPack />
          <main key={`${pathname}:${courseId}`} className="page-enter mx-auto w-full max-w-5xl px-4 pt-6 pb-nav md:px-8 md:pt-10 md:pb-16">
            {inCourse ? null : <CoursePicker />}
            <Suspense fallback={null}>{children}</Suspense>
          </main>
        </div>
      </div>
      <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-background md:hidden">
        <ul className="nav-safe grid grid-cols-5">
          {links.map((item) => {
            const active = ready && tabActive(ids, item.to);
            const Icon = item.icon;
            return (
              <li key={item.to}>
                <Link
                  to={item.to}
                  activeOptions={activeOptionsFor(item.to)}
                  className={cn(
                    "flex min-h-14 flex-col items-center justify-center gap-1 text-xs",
                    active ? "font-medium text-foreground" : "text-muted-foreground",
                  )}
                >
                  <Icon className="size-4" aria-hidden="true" />
                  {copy[item.label][locale]}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
