import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { useSyncExternalStore } from "react";
import { courseCatalog } from "@/cms/model";
import type { Locale } from "./content/types";

export type ThemeMode = "light" | "dark" | "system";
export type Grade = "again" | "good" | "easy";

export type WordStat = {
  correct: number;
  incorrect: number;
  seen: number;
  ease: number;
  interval: number;
  due: number;
};

export type Attempt = {
  nonce: string;
  kind: "assignment" | "exam" | "grammar" | "sentences" | "particles" | "reading" | "practice";
  refId: string;
  title: string;
  score: number;
  total: number;
  at: number;
};

type CourseSlice = {
  words: Record<string, WordStat>;
  grammarDone: Record<string, boolean>;
  particlesDone: Record<string, boolean>;
  articlesDone: Record<string, boolean>;
  attempts: Attempt[];
};

const defaultCourseId = courseCatalog[0]?.id ?? "";

let progressHydrated = false;
const progressListeners = new Set<() => void>();

/** Called once progress has been read from this browser, so course bodies load for the saved course. */
export function markProgressHydrated() {
  if (progressHydrated) return;
  progressHydrated = true;
  for (const listener of progressListeners) listener();
}

export function useProgressHydrated() {
  return useSyncExternalStore(
    (listener) => {
      progressListeners.add(listener);
      return () => progressListeners.delete(listener);
    },
    () => progressHydrated,
    () => false,
  );
}

type ProgressState = {
  locale: Locale;
  theme: ThemeMode;
  showRomaji: boolean;
  courseId: string;
  books: Record<string, CourseSlice>;
  xp: number;
  streak: number;
  lastStudyDate: string | null;
  words: Record<string, WordStat>;
  grammarDone: Record<string, boolean>;
  particlesDone: Record<string, boolean>;
  articlesDone: Record<string, boolean>;
  attempts: Attempt[];
  setLocale: (locale: Locale) => void;
  setTheme: (theme: ThemeMode) => void;
  setShowRomaji: (value: boolean) => void;
  setCourse: (id: string) => void;
  gradeWord: (id: string, grade: Grade) => void;
  recordAttempt: (attempt: Attempt) => void;
  markGrammar: (id: string) => void;
  markParticle: (id: string) => void;
  markArticle: (id: string) => void;
  reset: () => void;
};

const DAY = 86_400_000;

const storage = {
  getItem: (name: string) => (typeof window === "undefined" ? null : localStorage.getItem(name)),
  setItem: (name: string, value: string) => {
    if (typeof window !== "undefined") localStorage.setItem(name, value);
  },
  removeItem: (name: string) => {
    if (typeof window !== "undefined") localStorage.removeItem(name);
  },
};

function dateKey(d = new Date()) {
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${day}`;
}

function withStudy(state: { streak: number; lastStudyDate: string | null }) {
  const today = dateKey();
  if (state.lastStudyDate === today) {
    return { streak: state.streak, lastStudyDate: today };
  }
  const yesterdayDate = new Date();
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  const yesterday = dateKey(yesterdayDate);
  const streak = state.lastStudyDate === yesterday ? state.streak + 1 : 1;
  return { streak, lastStudyDate: today };
}

function freshStat(): WordStat {
  return { correct: 0, incorrect: 0, seen: 0, ease: 2.3, interval: 0, due: 0 };
}

function emptySlice(): CourseSlice {
  return { words: {}, grammarDone: {}, particlesDone: {}, articlesDone: {}, attempts: [] };
}

function sliceOf(state: CourseSlice): CourseSlice {
  return {
    words: state.words,
    grammarDone: state.grammarDone,
    particlesDone: state.particlesDone,
    articlesDone: state.articlesDone,
    attempts: state.attempts,
  };
}

function keepBook(
  state: CourseSlice & { courseId: string; books: Record<string, CourseSlice> },
  patch: Partial<CourseSlice>,
) {
  const slice = { ...sliceOf(state), ...patch };
  return { ...patch, books: { ...state.books, [state.courseId]: slice } };
}

const initial = {
  locale: "zh" as Locale,
  theme: "system" as ThemeMode,
  showRomaji: false,
  courseId: defaultCourseId,
  books: {} as Record<string, CourseSlice>,
  xp: 0,
  streak: 0,
  lastStudyDate: null as string | null,
  words: {} as Record<string, WordStat>,
  grammarDone: {} as Record<string, boolean>,
  particlesDone: {} as Record<string, boolean>,
  articlesDone: {} as Record<string, boolean>,
  attempts: [] as Attempt[],
};

export const useProgress = create<ProgressState>()(
  persist(
    (set) => ({
      ...initial,
      setLocale: (locale) => set({ locale }),
      setTheme: (theme) => set({ theme }),
      setShowRomaji: (showRomaji) => set({ showRomaji }),
      setCourse: (id) =>
        set((state) => {
          if (!/^[a-z0-9][a-z0-9-]{0,39}$/.test(id) || id === state.courseId) return state;
          const books = { ...state.books, [state.courseId]: sliceOf(state) };
          const next = books[id] ?? emptySlice();
          return { courseId: id, books, ...next };
        }),
      gradeWord: (id, grade) =>
        set((state) => {
          const prev = state.words[id] ?? freshStat();
          let ease = prev.ease;
          let interval = prev.interval;
          let correct = prev.correct;
          let incorrect = prev.incorrect;
          let xp = 2;
          if (grade === "again") {
            ease = Math.max(1.3, ease - 0.2);
            interval = 0;
            incorrect += 1;
            xp = 2;
          } else if (grade === "good") {
            interval = interval < 1 ? 1 : Math.max(1, Math.round(interval * ease));
            correct += 1;
            xp = 8;
          } else {
            ease = Math.min(2.8, ease + 0.15);
            interval = interval < 1 ? 3 : Math.max(3, Math.round(interval * ease * 1.3));
            correct += 1;
            xp = 12;
          }
          const next: WordStat = {
            correct,
            incorrect,
            seen: prev.seen + 1,
            ease,
            interval,
            due: Date.now() + interval * DAY,
          };
          const words = { ...state.words, [id]: next };
          return {
            ...withStudy(state),
            xp: state.xp + xp,
            ...keepBook(state, { words }),
          };
        }),
      recordAttempt: (attempt) =>
        set((state) => {
          if (state.attempts.some((row) => row.nonce === attempt.nonce)) return state;
          const ratio = attempt.total === 0 ? 0 : attempt.score / attempt.total;
          const gained = attempt.score * 5 + (ratio >= 0.7 ? 20 : 0);
          const attempts = [attempt, ...state.attempts].slice(0, 40);
          return {
            ...withStudy(state),
            xp: state.xp + gained,
            ...keepBook(state, { attempts }),
          };
        }),
      markGrammar: (id) =>
        set((state) => keepBook(state, { grammarDone: { ...state.grammarDone, [id]: true } })),
      markParticle: (id) =>
        set((state) => keepBook(state, { particlesDone: { ...state.particlesDone, [id]: true } })),
      markArticle: (id) =>
        set((state) => keepBook(state, { articlesDone: { ...state.articlesDone, [id]: true } })),
      reset: () =>
        set((state) => ({
          ...initial,
          locale: state.locale,
          theme: state.theme,
          showRomaji: state.showRomaji,
          courseId: state.courseId,
          books: { ...state.books, [state.courseId]: emptySlice() },
        })),
    }),
    {
      name: "kotoba",
      storage: createJSONStorage(() => storage),
      skipHydration: true,
      partialize: (state) => ({
        locale: state.locale,
        theme: state.theme,
        showRomaji: state.showRomaji,
        courseId: state.courseId,
        books: { ...state.books, [state.courseId]: sliceOf(state) },
        xp: state.xp,
        streak: state.streak,
        lastStudyDate: state.lastStudyDate,
        words: state.words,
        grammarDone: state.grammarDone,
        particlesDone: state.particlesDone,
        articlesDone: state.articlesDone,
        attempts: state.attempts,
      }),
    },
  ),
);

export function masteryLevel(stat: WordStat | undefined): 0 | 1 | 2 | 3 | 4 {
  if (!stat || stat.seen === 0) return 0;
  if (stat.interval >= 7) return 4;
  if (stat.interval >= 3) return 3;
  if (stat.interval >= 1) return 2;
  return 1;
}

export function isDue(stat: WordStat | undefined, now = Date.now()) {
  if (!stat || stat.seen === 0) return false;
  return stat.due <= now;
}

export function bestRatio(attempts: Attempt[], refId: string) {
  const rows = attempts.filter((row) => row.refId === refId);
  if (!rows.length) return null;
  return Math.max(...rows.map((row) => (row.total === 0 ? 0 : row.score / row.total)));
}
