import { z } from "zod";
import { articles, type Article } from "@/lib/content/articles";
import { assessments, type Assessment } from "@/lib/content/assessments";
import { grammarPoints, type GrammarPoint } from "@/lib/content/grammar";
import { particles, type Particle } from "@/lib/content/particles";
import { sentenceDrills } from "@/lib/content/sentences";
import { words } from "@/lib/content/words";
import type { Example, Localized, Question, Word } from "@/lib/content/types";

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

export function seedFromModules(): Course {
  return {
    words: structuredClone(words),
    grammar: structuredClone(grammarPoints),
    particles: structuredClone(particles),
    articles: structuredClone(articles),
    sentences: structuredClone(sentenceDrills),
    assessments: structuredClone(assessments),
  };
}

export type CourseEntry = {
  id: string;
  title: Localized;
  course: Course;
};

const publishedFiles = import.meta.glob("../../contents/*.json", {
  eager: true,
  import: "default",
}) as Record<string, unknown>;

function idFromFile(path: string, explicit: string | undefined) {
  const file = path.split("/").pop() ?? path;
  const stem = file.replace(/\.json$/i, "");
  return (explicit || stem).trim().toLowerCase();
}

function issueText(path: string, error: z.ZodError) {
  const detail = error.issues
    .slice(0, 5)
    .map((issue) => `${issue.path.join(".") || "file"}: ${issue.message}`)
    .join("; ");
  return `${path} is not a Kotoba course export. ${detail}`;
}

function completeCourse(course: z.infer<typeof courseSchema>): Course {
  const seed = seedFromModules();
  return {
    words: course.words,
    grammar: course.grammar,
    particles: course.particles ?? seed.particles,
    articles: course.articles ?? seed.articles,
    sentences: course.sentences,
    assessments: course.assessments,
  };
}

/** Every JSON file in contents/. The file name is the course id unless the file sets one. */
export function loadCatalog(): CourseEntry[] {
  const entries = Object.entries(publishedFiles).map(([path, raw]) => {
    const parsed = courseFileSchema.safeParse(raw);
    if (!parsed.success) throw new Error(issueText(path, parsed.error));
    const id = idFromFile(path, parsed.data.id);
    if (!/^[a-z0-9][a-z0-9-]{0,39}$/.test(id)) {
      throw new Error(`${path}: course id must be letters, numbers, and hyphens`);
    }
    const title = parsed.data.title ?? { ja: id, zh: id };
    return { id, title, course: completeCourse(parsed.data.course) };
  });
  const seen = new Set<string>();
  for (const entry of entries) {
    if (seen.has(entry.id)) throw new Error(`Two course files use the id "${entry.id}"`);
    seen.add(entry.id);
  }
  entries.sort((a, b) => a.id.localeCompare(b.id));
  if (entries.length > 0) return entries;
  return [{ id: "n5", title: { ja: "N5", zh: "N5" }, course: seedFromModules() }];
}

export const courseCatalog = loadCatalog();

export function courseById(id: string): CourseEntry {
  return courseCatalog.find((entry) => entry.id === id) ?? courseCatalog[0];
}

export function bundledCourse(): Course {
  return courseCatalog[0].course;
}

export const seedCourse = bundledCourse();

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
