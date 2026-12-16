import { z } from "zod";
import type { Article } from "@/lib/content/articles";
import type { Assessment } from "@/lib/content/assessments";
import type { GrammarPoint } from "@/lib/content/grammar";
import type { Particle } from "@/lib/content/particles";
import type { BooleanQuestion, Example, Localized, Question, Word, WriteQuestion } from "@/lib/content/types";
import { courseIndex } from "virtual:kotoba-catalog";

export type Course = {
  words: Word[];
  grammar: GrammarPoint[];
  particles: Particle[];
  articles: Article[];
  sentences: Question[];
  assessments: Assessment[];
};

export type CourseFile = {
  app: "kotoba-cms";
  version: 1;
  exportedAt: string;
  id?: string;
  title?: Localized;
  course: Course;
};

const text = z.string().max(4000);
const localized = z.object({ ja: text, zh: text });
const example = z.object({
  jp: text,
  kana: text,
  gloss: localized,
});
const form = z.object({
  id: z.enum(["dictionary", "masu", "te", "nai", "ta", "ba", "volitional", "potential", "imperative", "passive", "causative", "prohibitive", "passiveCausative", "plain", "negative", "past", "connective"]),
  jp: text,
  kana: text,
});
const word = z.object({
  id: z.string().min(1).max(60),
  pos: z.enum(["noun", "verb", "adjective", "adverb"]),
  kanji: text,
  kana: text,
  romaji: text,
  meaning: localized,
  note: localized.optional(),
  forms: z.array(form).max(20).optional(),
  verbClass: z.enum(["godan", "ichidan", "irregular"]).optional(),
  transitivity: z.enum(["intransitive", "transitive", "both"]).optional(),
  adjKind: z.enum(["i", "na"]).optional(),
  examples: z.array(example).max(8),
});
const choice = z.object({
  id: z.string().min(1).max(60),
  text: localized,
});
const question = z.discriminatedUnion("kind", [
  z.object({
    id: z.string().min(1).max(60),
    kind: z.literal("choice"),
    prompt: localized,
    stimulus: text.optional(),
    choices: z.array(choice).min(2).max(6),
    answer: z.string().min(1).max(60),
    explain: localized,
  }),
  z.object({
    id: z.string().min(1).max(60),
    kind: z.literal("order"),
    prompt: localized,
    bank: z.array(text).min(2).max(12),
    answer: z.array(text).min(2).max(12),
    explain: localized,
  }),
  z.object({
    id: z.string().min(1).max(60),
    kind: z.literal("dictate"),
    prompt: localized,
    stimulus: text.optional(),
    cue: localized.optional(),
    speak: text.optional(),
    answer: z.string().min(1).max(4000),
    accept: z.array(text).max(8).optional(),
    explain: localized,
  }),
  z.object({
    id: z.string().min(1).max(60),
    kind: z.literal("furigana"),
    prompt: localized,
    stimulus: text.optional(),
    cue: localized.optional(),
    speak: text.optional(),
    answer: z.string().min(1).max(4000),
    accept: z.array(text).max(8).optional(),
    explain: localized,
  }),
  z.object({
    id: z.string().min(1).max(60),
    kind: z.literal("translate"),
    prompt: localized,
    stimulus: text.optional(),
    cue: localized.optional(),
    speak: text.optional(),
    answer: z.string().min(1).max(4000),
    accept: z.array(text).max(8).optional(),
    explain: localized,
  }),
  z.object({
    id: z.string().min(1).max(60),
    kind: z.literal("boolean"),
    prompt: localized,
    stimulus: text.optional(),
    statement: localized,
    answer: z.enum(["true", "false"]),
    explain: localized,
  }),
]);
const grammar = z.object({
  id: z.string().min(1).max(60),
  number: z.string().min(1).max(8),
  title: localized,
  pattern: text,
  summary: localized,
  explanation: localized,
  examples: z.array(example).max(8),
  drills: z.array(question).max(12),
});
const assessment = z.object({
  id: z.string().min(1).max(60),
  kind: z.enum(["assignment", "exam"]),
  minutes: z.number().int().min(1).max(180),
  timed: z.boolean(),
  title: localized,
  blurb: localized,
  questions: z.array(question).min(1).max(40),
});

const particle = grammar.extend({
  mark: text,
  reading: text,
});
const article = z.object({
  id: z.string().min(1).max(60),
  number: z.string().min(1).max(8),
  title: localized,
  summary: localized,
  paragraphs: z.array(z.object({ jp: text, kana: text, gloss: localized })).min(1).max(12),
  questions: z.array(question).max(12),
});

export const courseSchema = z.object({
  words: z.array(word).max(400),
  grammar: z.array(grammar).max(80),
  particles: z.array(particle).max(40).optional(),
  articles: z.array(article).max(20).optional(),
  sentences: z.array(question).max(80),
  assessments: z.array(assessment).max(40),
});

export const courseFileSchema = z.object({
  app: z.literal("kotoba-cms"),
  version: z.literal(1),
  exportedAt: z.string().max(40).optional(),
  id: z.string().min(1).max(40).optional(),
  title: localized.optional(),
  course: courseSchema,
});

export function emptyLocalized(): Localized {
  return { ja: "", zh: "" };
}

export async function seedFromModules(): Promise<Course> {
  const [wordMod, grammarMod, particleMod, articleMod, sentenceMod, assessmentMod] = await Promise.all([
    import("@/lib/content/words"),
    import("@/lib/content/grammar"),
    import("@/lib/content/particles"),
    import("@/lib/content/articles"),
    import("@/lib/content/sentences"),
    import("@/lib/content/assessments"),
  ]);
  return {
    words: structuredClone(wordMod.words),
    grammar: structuredClone(grammarMod.grammarPoints),
    particles: structuredClone(particleMod.particles),
    articles: structuredClone(articleMod.articles),
    sentences: structuredClone(sentenceMod.sentenceDrills),
    assessments: structuredClone(assessmentMod.assessments),
  };
}

export type CourseEntry = {
  id: string;
  title: Localized;
  course: Course;
};

const courseLoaders = import.meta.glob("../../contents/*.json", {
  import: "default",
}) as Record<string, () => Promise<unknown>>;

const loaderByFile = new Map<string, () => Promise<unknown>>();
for (const [path, load] of Object.entries(courseLoaders)) {
  const file = path.split("/").pop() ?? path;
  loaderByFile.set(file, load);
}

function catalogEntries() {
  const entries = courseIndex.map((item) => ({ ...item }));
  const seen = new Set<string>();
  for (const entry of entries) {
    if (!/^[a-z0-9][a-z0-9-]{0,39}$/.test(entry.id)) {
      throw new Error(`${entry.file}: course id must be letters, numbers, and hyphens`);
    }
    if (seen.has(entry.id)) throw new Error(`Two course files use the id "${entry.id}"`);
    seen.add(entry.id);
  }
  entries.sort((a, b) => a.id.localeCompare(b.id));
  return entries;
}

const catalog = catalogEntries();

/** Published courses, id and title only. Bodies load through `loadPublishedCourse`. */
export const courseCatalog: { id: string; title: Localized }[] = catalog.map(({ id, title }) => ({ id, title }));

const fileById = new Map(catalog.map((entry) => [entry.id, entry.file]));
const coursePending = new Map<string, Promise<CourseEntry>>();

function issueText(path: string, error: z.ZodError) {
  const detail = error.issues
    .slice(0, 5)
    .map((issue) => `${issue.path.join(".") || "file"}: ${issue.message}`)
    .join("; ");
  return `${path} is not a Kotoba course export. ${detail}`;
}

async function finishCourse(file: string, raw: unknown): Promise<Course> {
  const parsed = courseFileSchema.safeParse(raw);
  if (!parsed.success) throw new Error(issueText(file, parsed.error));
  const course = parsed.data.course;
  const particles =
    course.particles ?? structuredClone((await import("@/lib/content/particles")).particles);
  const articles = course.articles ?? structuredClone((await import("@/lib/content/articles")).articles);
  return {
    words: course.words,
    grammar: course.grammar,
    particles,
    articles,
    sentences: course.sentences,
    assessments: course.assessments,
  };
}

/** Load one published course. Repeated calls share the same promise. */
export function loadPublishedCourse(id: string): Promise<CourseEntry> {
  const pending = coursePending.get(id);
  if (pending) return pending;
  const file = fileById.get(id);
  const load = file ? loaderByFile.get(file) : undefined;
  const title = courseCatalog.find((entry) => entry.id === id)?.title ?? { ja: id, zh: id };
  if (!file || !load) {
    const task = Promise.resolve({ id, title, course: blankCourse() });
    coursePending.set(id, task);
    return task;
  }
  const task = load().then(async (raw) => ({ id, title, course: await finishCourse(file, raw) }));
  coursePending.set(id, task);
  return task;
}

export function blankExample(): Example {
  return { jp: "", kana: "", gloss: emptyLocalized() };
}

export function blankChoiceQuestion(id: string): Question {
  return {
    id,
    kind: "choice",
    prompt: emptyLocalized(),
    choices: [
      { id: "a", text: emptyLocalized() },
      { id: "b", text: emptyLocalized() },
    ],
    answer: "a",
    explain: emptyLocalized(),
  };
}

export function blankOrderQuestion(id: string): Question {
  return {
    id,
    kind: "order",
    prompt: emptyLocalized(),
    bank: ["", ""],
    answer: ["", ""],
    explain: emptyLocalized(),
  };
}

export function blankBooleanQuestion(id: string): BooleanQuestion {
  return {
    id,
    kind: "boolean",
    prompt: emptyLocalized(),
    statement: emptyLocalized(),
    answer: "true",
    explain: emptyLocalized(),
  };
}

export function blankWriteQuestion(id: string, kind: WriteQuestion["kind"]): Question {
  return {
    id,
    kind,
    prompt: emptyLocalized(),
    stimulus: kind === "furigana" ? "" : undefined,
    cue: kind === "translate" ? emptyLocalized() : undefined,
    speak: kind === "dictate" ? "" : undefined,
    answer: "",
    accept: [],
    explain: emptyLocalized(),
  };
}

export function blankWord(): Word {
  return {
    id: "",
    pos: "noun",
    kanji: "",
    kana: "",
    romaji: "",
    meaning: emptyLocalized(),
    examples: [blankExample()],
  };
}

export function blankGrammar(): GrammarPoint {
  return {
    id: "",
    number: "01",
    title: emptyLocalized(),
    pattern: "",
    summary: emptyLocalized(),
    explanation: emptyLocalized(),
    examples: [blankExample()],
    drills: [],
  };
}

export function blankParticle(): Particle {
  return { ...blankGrammar(), mark: "", reading: "" };
}

export function blankArticle(): Article {
  return {
    id: "",
    number: "01",
    title: emptyLocalized(),
    summary: emptyLocalized(),
    paragraphs: [blankExample()],
    questions: [],
  };
}

export function blankAssessment(): Assessment {
  return {
    id: "",
    kind: "assignment",
    minutes: 5,
    timed: false,
    title: emptyLocalized(),
    blurb: emptyLocalized(),
    questions: [blankChoiceQuestion("q1")],
  };
}

export function blankCourse(): Course {
  return { words: [], grammar: [], particles: [], articles: [], sentences: [], assessments: [] };
}

const courseIdPattern = /^[a-z0-9][a-z0-9-]{0,39}$/;

export function courseIdFrom(value: string) {
  return value.trim().toLowerCase().replace(/\.json$/i, "");
}

export function isCourseId(id: string) {
  return courseIdPattern.test(id);
}

export function downloadCourse(entry: { id: string; title: Localized; course: Course }) {
  const exportedAt = new Date().toISOString();
  const file: CourseFile = {
    app: "kotoba-cms",
    version: 1,
    exportedAt,
    id: entry.id,
    title: entry.title,
    course: entry.course,
  };
  const blob = new Blob([JSON.stringify(file, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${entry.id}.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export function parseCourseFile(
  raw: string,
  filename = "",
): { ok: true; id: string; title: Localized; course: Course } | { ok: false } {
  if (raw.length > 2_000_000) return { ok: false };
  try {
    const parsed = courseFileSchema.safeParse(JSON.parse(raw));
    if (!parsed.success) return { ok: false };
    const id = courseIdFrom(parsed.data.id || filename);
    if (!isCourseId(id)) return { ok: false };
    const given = parsed.data.title;
    const title = given ? { ja: given.ja || id, zh: given.zh || given.ja || id } : { ja: id, zh: id };
    const course = parsed.data.course;
    return {
      ok: true,
      id,
      title,
      course: {
        ...course,
        particles: course.particles ?? [],
        articles: course.articles ?? [],
      },
    };
  } catch {
    return { ok: false };
  }
}

export function moveItem<T>(list: T[], index: number, direction: -1 | 1) {
  const next = index + direction;
  if (next < 0 || next >= list.length) return list;
  const copy = list.slice();
  const [item] = copy.splice(index, 1);
  if (item === undefined) return list;
  copy.splice(next, 0, item);
  return copy;
}
