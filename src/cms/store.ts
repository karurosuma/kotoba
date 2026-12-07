import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { Locale } from "@/lib/content/types";
import { bundledCourse, seedCourse, type Course } from "./model";

type CmsState = {
  locale: Locale;
  hydrated: boolean;
  updatedAt: string | null;
  course: Course;
  setLocale: (locale: Locale) => void;
  replaceCourse: (course: Course) => void;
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

export const useCms = create<CmsState>()(
  persist(
    (set) => ({
      locale: "zh",
      hydrated: false,
      updatedAt: null,
      course: seedCourse,
      setLocale: (locale) => set({ locale }),
      replaceCourse: (course) => set({ course, updatedAt: new Date().toISOString() }),
      resetCourse: () => set({ course: bundledCourse(), updatedAt: new Date().toISOString() }),
      updateCourse: (recipe) =>
        set((state) => ({
          course: recipe(state.course),
          updatedAt: new Date().toISOString(),
        })),
    }),
    {
      name: "kotoba-cms",
      storage: createJSONStorage(() => storage),
      skipHydration: true,
      partialize: (state) => ({
        locale: state.locale,
        updatedAt: state.updatedAt,
        course: state.course,
      }),
    },
  ),
);

export function useCourse() {
  const hydrated = useCms((state) => state.hydrated);
  const course = useCms((state) => state.course);
  const source = hydrated ? course : seedCourse;
  const seedById = new Map(seedCourse.words.map((word) => [word.id, word]));
  return {
    ...source,
    words: source.words.map((word) => {
      const seed = seedById.get(word.id);
      if (!seed?.forms?.length) return word;
      const seen = new Set((word.forms ?? []).map((form) => form.id));
      const missing = seed.forms.filter((form) => !seen.has(form.id));
      if (missing.length === 0) return word;
      return { ...word, forms: [...(word.forms ?? []), ...missing] };
    }),
    particles: source.particles?.length ? source.particles : seedCourse.particles,
    articles: source.articles?.length ? source.articles : seedCourse.articles,
  };
}
