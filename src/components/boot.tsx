import { useEffect, useState, type ReactNode } from "react";
import { courseCatalog } from "@/cms/model";
import { useCms } from "@/cms/store";
import { useProgress, markProgressHydrated, type ThemeMode } from "@/lib/store";

function applyTheme(theme: ThemeMode) {
  const dark =
    theme === "dark" ||
    (theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", dark);
  document.documentElement.style.colorScheme = dark ? "dark" : "light";
}

export function AppBoot({ children }: { children: ReactNode }) {
  const theme = useProgress((state) => state.theme);
  const locale = useProgress((state) => state.locale);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      await Promise.resolve(useCms.persist.rehydrate());
      const cmsLocale = useCms.getState().locale as string;
      useCms.setState({ hydrated: true, locale: cmsLocale === "ja" ? "ja" : "zh" });
      await Promise.resolve(useProgress.persist.rehydrate());
      const locale = useProgress.getState().locale as string;
      if (locale !== "ja" && locale !== "zh") useProgress.setState({ locale: "zh" });
      const state = useProgress.getState();
      const studioIds = new Set(useCms.getState().courses.map((item) => item.id));
      const known =
        courseCatalog.some((entry) => entry.id === state.courseId) || studioIds.has(state.courseId);
      if ((!state.courseId || !known) && courseCatalog[0]) {
        const id = courseCatalog[0].id;
        const slice = {
          words: state.words,
          grammarDone: state.grammarDone,
          particlesDone: state.particlesDone ?? {},
          articlesDone: state.articlesDone ?? {},
          attempts: state.attempts,
        };
        const books = { ...(state.books ?? {}), [id]: state.books?.[id] ?? slice };
        const active = state.courseId && !known ? (books[id] ?? slice) : slice;
        useProgress.setState({
          courseId: id,
          books,
          words: active.words,
          grammarDone: active.grammarDone,
          particlesDone: active.particlesDone ?? {},
          articlesDone: active.articlesDone ?? {},
          attempts: active.attempts,
        });
      }
      if (!cancelled) {
        markProgressHydrated();
        setReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    applyTheme(theme);
    if (theme !== "system") return;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => applyTheme("system");
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [ready, theme]);

  useEffect(() => {
    if (!ready) return;
    document.documentElement.lang = locale === "zh" ? "zh-Hant" : locale;
  }, [ready, locale]);

  useEffect(() => {
    if (!import.meta.env.PROD || import.meta.env.VITE_PAGES === "1" || !("serviceWorker" in navigator)) return;
    void navigator.serviceWorker.register("/sw.js").catch(() => undefined);
  }, []);

  return children;
}
