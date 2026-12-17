import { z } from "zod";
import { isKnownCourse } from "@/cms/store";
import { useProgress } from "./store";

const wordStat = z.object({
  correct: z.number().int().nonnegative(),
  incorrect: z.number().int().nonnegative(),
  seen: z.number().int().nonnegative(),
  ease: z.number().min(1).max(5),
  interval: z.number().nonnegative(),
  due: z.number().nonnegative(),
});

const attempt = z.object({
  nonce: z.string().min(1).max(80),
  kind: z.enum(["assignment", "exam", "grammar", "sentences", "particles", "reading", "practice"]),
  refId: z.string().min(1).max(80),
  title: z.string().max(200),
  score: z.number().int().nonnegative(),
  total: z.number().int().nonnegative(),
  at: z.number().nonnegative(),
});

const courseSlice = z.object({
  words: z.record(z.string().max(40), wordStat),
  grammarDone: z.record(z.string().max(40), z.boolean()),
  particlesDone: z.record(z.string().max(40), z.boolean()).optional(),
  articlesDone: z.record(z.string().max(40), z.boolean()).optional(),
  attempts: z.array(attempt).max(40),
});

const progressSchema = z.object({
  locale: z.enum(["ja", "zh", "en"]).transform((value) => (value === "en" ? "zh" : value)),
  theme: z.enum(["light", "dark", "system"]),
  showRomaji: z.boolean(),
  courseId: z.string().min(1).max(40).optional(),
  books: z.record(z.string().max(40), courseSlice).optional(),
  xp: z.number().int().nonnegative(),
  streak: z.number().int().nonnegative(),
  lastStudyDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),
  words: z.record(z.string().max(40), wordStat),
  grammarDone: z.record(z.string().max(40), z.boolean()),
  particlesDone: z.record(z.string().max(40), z.boolean()).optional(),
  articlesDone: z.record(z.string().max(40), z.boolean()).optional(),
  attempts: z.array(attempt).max(40),
});

export const backupSchema = z.object({
  app: z.literal("kotoba"),
  version: z.literal(1),
  exportedAt: z.string().max(40).optional(),
  progress: progressSchema,
});

export type BackupFile = z.infer<typeof backupSchema>;

const MAX_BYTES = 2_000_000;

export function buildBackup(): BackupFile {
  const state = useProgress.getState();
  const exportedAt = new Date().toISOString();
  return {
    app: "kotoba",
    version: 1,
    exportedAt,
    progress: {
      locale: state.locale,
      theme: state.theme,
      showRomaji: state.showRomaji,
      courseId: state.courseId,
      books: {
        ...state.books,
        [state.courseId]: {
          words: state.words,
          grammarDone: state.grammarDone,
          particlesDone: state.particlesDone,
          articlesDone: state.articlesDone,
          attempts: state.attempts,
        },
      },
      xp: state.xp,
      streak: state.streak,
      lastStudyDate: state.lastStudyDate,
      words: state.words,
      grammarDone: state.grammarDone,
      particlesDone: state.particlesDone,
      articlesDone: state.articlesDone,
      attempts: state.attempts,
    },
  };
}

export function downloadBackup() {
  const payload = buildBackup();
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `kotoba-progress-${(payload.exportedAt ?? "progress").slice(0, 10)}.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export function parseBackup(text: string): { ok: true; data: BackupFile } | { ok: false } {
  if (text.length > MAX_BYTES) return { ok: false };
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { ok: false };
  }
  const parsed = backupSchema.safeParse(raw);
  if (!parsed.success) return { ok: false };
  return { ok: true, data: parsed.data };
}

export function applyBackup(data: BackupFile) {
  const progress = data.progress;
  const known = progress.courseId && isKnownCourse(progress.courseId);
  const courseId = known ? progress.courseId! : useProgress.getState().courseId;
  const slice = {
    words: progress.words,
    grammarDone: progress.grammarDone,
    particlesDone: progress.particlesDone ?? {},
    articlesDone: progress.articlesDone ?? {},
    attempts: progress.attempts,
  };
  const saved = Object.fromEntries(
    Object.entries(progress.books ?? {}).map(([id, book]) => [
      id,
      {
        words: book.words,
        grammarDone: book.grammarDone,
        particlesDone: book.particlesDone ?? {},
        articlesDone: book.articlesDone ?? {},
        attempts: book.attempts,
      },
    ]),
  );
  const books = {
    ...saved,
    [courseId]: slice,
  };
  const active = books[courseId] ?? slice;
  useProgress.setState({
    locale: progress.locale,
    theme: progress.theme,
    showRomaji: progress.showRomaji,
    xp: progress.xp,
    streak: progress.streak,
    lastStudyDate: progress.lastStudyDate,
    courseId,
    books,
    words: active.words,
    grammarDone: active.grammarDone,
    particlesDone: active.particlesDone ?? {},
    articlesDone: active.articlesDone ?? {},
    attempts: active.attempts,
  });
}
