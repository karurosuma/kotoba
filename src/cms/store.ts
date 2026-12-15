import { use } from "react";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { Locale, Localized } from "@/lib/content/types";
import {
  blankCourse,
  courseCatalog,
  isCourseId,
  loadPublishedCourse,
  type Course,
  type CourseEntry,
} from "./model";
import { useProgress, useProgressHydrated } from "@/lib/store";

export type StudioCourse = {
  id: string;
  title: Localized;
  course: Course;
};

type CmsState = {
  locale: Locale;
  hydrated: boolean;
  updatedAt: string | null;
  courses: StudioCourse[];
  activeId: string;
  setLocale: (locale: Locale) => void;
  setActive: (id: string) => void;
  createCourse: (id: string, title: Localized) => "ok" | "invalid" | "taken";
  renameCourse: (title: Localized) => void;
  removeCourse: (id: string) => void;
  importCourse: (entry: StudioCourse) => void;
  resetCourse: () => void;
  updateCourse: (recipe: (course: Course) => Course) => void;
};

const storage = {
  getItem: (name: string) => (typeof window === "undefined" ? null : localStorage.getItem(name)),
  setItem: (name: string, value: string) => {
    if (typeof window !== "undefined") localStorage.setItem(name, value);
  },
  removeItem: (name: string) => {
    if (typeof window !== "undefined") localStorage.removeItem(name);
  },
};

function touch(id: string, courses: StudioCourse[], recipe: (course: Course) => Course, updatedAt: string) {
  return {
    courses: courses.map((item) =>
      item.id === id ? { ...item, course: recipe(withLists(item.course)) } : item,
    ),
    updatedAt,
  };
}

function withLists(course: Course): Course {
  return {
    ...course,
    particles: course.particles ?? [],
    articles: course.articles ?? [],
  };
}

export function activeCourse(state: Pick<CmsState, "courses" | "activeId">): Course {
  const found = state.courses.find((item) => item.id === state.activeId)?.course ?? state.courses[0]?.course;
  return withLists(found ?? blankCourse());
}

export const useCms = create<CmsState>()(
  persist(
    (set) => ({
      locale: "zh",
      hydrated: false,
      updatedAt: null,
      courses: [],
      activeId: "",
      setLocale: (locale) => set({ locale }),
      setActive: (id) =>
        set((state) => (state.courses.some((item) => item.id === id) ? { activeId: id } : state)),
      createCourse: (id, title) => {
        const next = id.trim().toLowerCase();
        if (!isCourseId(next)) return "invalid";
        let result: "ok" | "taken" = "ok";
        set((state) => {
          if (state.courses.some((item) => item.id === next)) {
            result = "taken";
            return state;
          }
          return {
            courses: [...state.courses, { id: next, title, course: blankCourse() }],
            activeId: next,
            updatedAt: new Date().toISOString(),
          };
        });
        return result;
      },
      renameCourse: (title) =>
        set((state) => ({
          courses: state.courses.map((item) => (item.id === state.activeId ? { ...item, title } : item)),
          updatedAt: new Date().toISOString(),
        })),
      removeCourse: (id) =>
        set((state) => {
          const courses = state.courses.filter((item) => item.id !== id);
          const activeId = courses.some((item) => item.id === state.activeId) ? state.activeId : (courses[0]?.id ?? "");
          return { courses, activeId };
        }),
      importCourse: (entry) =>
        set((state) => {
          const exists = state.courses.some((item) => item.id === entry.id);
          const courses = exists
            ? state.courses.map((item) => (item.id === entry.id ? entry : item))
            : [...state.courses, entry];
          return { courses, activeId: entry.id, updatedAt: new Date().toISOString() };
        }),
      resetCourse: () => {
        const id = useCms.getState().activeId;
        void loadPublishedCourse(id).then((published) => {
          const course = courseCatalog.some((item) => item.id === id) ? structuredClone(published.course) : blankCourse();
          useCms.setState((state) => {
            if (state.activeId !== id) return state;
            return touch(id, state.courses, () => course, new Date().toISOString());
          });
        });
      },
      updateCourse: (recipe) =>
        set((state) => touch(state.activeId, state.courses, recipe, new Date().toISOString())),
    }),
    {
      name: "kotoba-cms",
      storage: createJSONStorage(() => storage),
      skipHydration: true,
      partialize: (state) => ({
        locale: state.locale,
        updatedAt: state.updatedAt,
        courses: state.courses,
        activeId: state.activeId,
      }),
      merge: (persisted, current) => {
        const saved = persisted as {
          locale?: Locale;
          updatedAt?: string | null;
          course?: Course;
          courses?: StudioCourse[];
          activeId?: string;
        };
        const locale = saved.locale === "ja" ? "ja" : "zh";
        const courses = (saved.courses ?? [])
          .filter((item) => item.id !== "n5")
          .map((item) => ({ ...item, course: withLists(item.course) }));
        if (courses.length) {
          const activeId = courses.some((item) => item.id === saved.activeId) ? saved.activeId! : courses[0].id;
          return { ...current, locale, updatedAt: saved.updatedAt ?? null, courses, activeId };
        }
        return { ...current, locale, courses: [], activeId: "" };
      },
    },
  ),
);

export function isKnownCourse(id: string) {
  return (
    courseCatalog.some((entry) => entry.id === id) ||
    useCms.getState().courses.some((item) => item.id === id)
  );
}

export function useStudyCatalog(): { id: string; title: Localized }[] {
  const courses = useCms((state) => state.courses);
  const hydrated = useCms((state) => state.hydrated);
  const published = new Set(courseCatalog.map((entry) => entry.id));
  const extras = hydrated ? courses.filter((item) => !published.has(item.id)) : [];
  return [
    ...courseCatalog.map((entry) => ({ id: entry.id, title: entry.title })),
    ...extras.map((item) => ({ id: item.id, title: item.title })),
  ];
}

const unloaded = { id: "", title: { ja: "", zh: "" }, course: blankCourse() };
const unloadedPromise = Promise.resolve(unloaded);

export function useCourseEntry(): CourseEntry {
  const courseId = useProgress((state) => state.courseId);
  const courses = useCms((state) => state.courses);
  const hydrated = useProgressHydrated();
  const publishedId = !hydrated
    ? ""
    : courseCatalog.some((entry) => entry.id === courseId)
      ? courseId
      : courses.some((item) => item.id === courseId)
        ? ""
        : (courseCatalog[0]?.id ?? "");
  const loaded = use(publishedId ? loadPublishedCourse(publishedId) : unloadedPromise);
  if (!hydrated) return { ...unloaded, id: courseId };
  if (publishedId && courseCatalog.some((entry) => entry.id === courseId)) return loaded;
  const local = courses.find((item) => item.id === courseId);
  if (local) return { id: local.id, title: local.title, course: withLists(local.course) };
  return publishedId ? loaded : unloaded;
}

export function useCourse() {
  return useCourseEntry().course;
}