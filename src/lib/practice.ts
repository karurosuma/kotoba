import type { Course } from "@/cms/model";
import { L, type Example, type Question } from "@/lib/content/types";
import { copy } from "@/lib/copy";

export const practiceIds = ["dictate-word", "dictate-sentence", "reorder", "furigana", "translate"] as const;

export type PracticeId = (typeof practiceIds)[number];

export function isPracticeId(value: unknown): value is PracticeId {
  return typeof value === "string" && (practiceIds as readonly string[]).includes(value);
}

const limit = 16;

function hasKanji(value: string) {
  return /[\u3400-\u9fff]/.test(value);
}

function examplesOf(course: Course) {
  const rows: Example[] = [];
  const seen = new Set<string>();
  const push = (item: Example) => {
    if (!item.jp || seen.has(item.jp)) return;
    seen.add(item.jp);
    rows.push(item);
  };
  for (const word of course.words) word.examples.forEach(push);
  for (const point of course.grammar) point.examples.forEach(push);
  for (const item of course.particles) item.examples.forEach(push);
  return rows;
}

function orderQuestions(course: Course) {
  const rows: Question[] = [];
  const seen = new Set<string>();
  const push = (item: Question) => {
    if (item.kind !== "order" || seen.has(item.id)) return;
    seen.add(item.id);
    rows.push(item);
  };
  course.sentences.forEach(push);
  for (const point of course.grammar) point.drills.forEach(push);
  for (const item of course.particles) item.drills.forEach(push);
  return rows.slice(0, limit);
}

export function practiceTitle(id: PracticeId) {
  if (id === "dictate-word") return copy.dictateWord;
  if (id === "dictate-sentence") return copy.dictateSentence;
  if (id === "reorder") return copy.reorderPractice;
  if (id === "furigana") return copy.furiganaPractice;
  return copy.translatePractice;
}

export function practiceQuestions(course: Course, id: PracticeId): Question[] {
  if (id === "dictate-word") {
    return course.words
      .filter((word) => word.kana)
      .slice(0, limit)
      .map((word) => ({
        id: `dw-${word.id}`.slice(0, 60),
        kind: "dictate" as const,
        prompt: copy.promptDictate,
        speak: word.kana,
        answer: word.kana,
        accept: [word.kanji],
        explain: L(`${word.kanji}（${word.kana}）`, `${word.kanji}（${word.kana}） ${word.meaning.zh}`),
      }));
  }
  if (id === "dictate-sentence") {
    return examplesOf(course)
      .slice(0, limit)
      .map((example, index) => ({
        id: `ds-${index + 1}`,
        kind: "dictate" as const,
        prompt: copy.promptDictate,
        speak: example.kana || example.jp,
        answer: example.jp,
        accept: [example.kana],
        explain: L(example.jp, `${example.jp} ${example.gloss.zh}`),
      }));
  }
  if (id === "reorder") return orderQuestions(course);
  if (id === "furigana") {
    return course.words
      .filter((word) => hasKanji(word.kanji) && word.kana && word.kana !== word.kanji)
      .slice(0, limit)
      .map((word) => ({
        id: `fg-${word.id}`.slice(0, 60),
        kind: "furigana" as const,
        prompt: copy.promptFurigana,
        stimulus: word.kanji,
        answer: word.kana,
        explain: L(`${word.kanji}は「${word.kana}」です。`, `${word.kanji} 的讀音是「${word.kana}」。`),
      }));
  }
  return examplesOf(course)
    .filter((example) => example.gloss.ja || example.gloss.zh)
    .slice(0, limit)
    .map((example, index) => ({
      id: `tr-${index + 1}`,
      kind: "translate" as const,
      prompt: copy.promptTranslate,
      cue: example.gloss,
      answer: example.jp,
      accept: [example.kana],
      explain: L(example.kana ? `${example.jp}（${example.kana}）` : example.jp, example.jp),
    }));
}
