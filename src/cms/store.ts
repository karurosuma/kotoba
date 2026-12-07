import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { Locale } from "@/lib/content/types";
import { courseById, seedCourse, type Course } from "./model";
import { useProgress } from "@/lib/store";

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
      resetCourse: () => set({ course: seedCourse, updatedAt: new Date().toISOString() }),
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
  const courseId = useProgress((state) => state.courseId);
  return courseById(courseId).course;
}
