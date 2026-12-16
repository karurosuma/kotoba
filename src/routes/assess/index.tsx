import { Link, createFileRoute } from "@tanstack/react-router";
import { useMemo } from "react";
import { useCourse } from "@/cms/store";
import { copy } from "@/lib/copy";
import type { Course } from "@/cms/model";
import type { Locale } from "@/lib/content/types";
import { isPracticeId, practiceIds, practiceQuestions, practiceTitle, type PracticeId } from "@/lib/practice";
import { percent } from "@/lib/review";
import { bestRatio, useProgress, type Attempt } from "@/lib/store";
import { QuizRunner } from "@/components/quiz";
import { PageHeader, quietLinkClass } from "@/components/ui";

export const Route = createFileRoute("/assess/")({
  validateSearch: (search: Record<string, unknown>): { practice?: PracticeId } => ({
    practice: isPracticeId(search.practice) ? search.practice : undefined,
  }),
  component: AssessPage,
});

function titleFor(attempt: Attempt, locale: Locale, course: Course) {
  return (
    course.assessments.find((item) => item.id === attempt.refId)?.title[locale] ??
    course.grammar.find((item) => item.id === attempt.refId)?.title[locale] ??
    course.particles.find((item) => item.id === attempt.refId)?.title[locale] ??
    (attempt.refId === "sentences" ? copy.sentenceLab[locale] : attempt.title)
  );
}

function AssessPage() {
  const { practice } = Route.useSearch();
  const locale = useProgress((state) => state.locale);
  const attempts = useProgress((state) => state.attempts);
  const course = useCourse();
  if (practice) return <PracticeRun id={practice} course={course} locale={locale} />;
  return <AssessList locale={locale} course={course} attempts={attempts} />;
}

const practiceCopy: Record<PracticeId, { title: keyof typeof copy; body: keyof typeof copy }> = {
  "dictate-word": { title: "dictateWord", body: "dictateWordBody" },
  "dictate-sentence": { title: "dictateSentence", body: "dictateSentenceBody" },
  reorder: { title: "reorderPractice", body: "reorderPracticeBody" },
  furigana: { title: "furiganaPractice", body: "furiganaPracticeBody" },
  translate: { title: "translatePractice", body: "translatePracticeBody" },
  "true-false": { title: "trueFalse", body: "trueFalseBody" },
};

function PracticeRun({ id, course, locale }: { id: PracticeId; course: Course; locale: Locale }) {
  const questions = useMemo(() => practiceQuestions(course, id), [course, id]);
  const title = practiceTitle(id)[locale];
  if (questions.length === 0) {
    return (
      <div>
        <h1 className="font-display text-4xl font-medium">{title}</h1>
        <p className="mt-4 text-muted-foreground">{copy.emptyPractice[locale]}</p>
        <Link to="/assess" className={`${quietLinkClass} mt-6`}>
          {copy.back[locale]}
        </Link>
      </div>
    );
  }
  return (
    <QuizRunner
      title={title}
      kicker={copy.practiceTitle[locale]}
      questions={questions}
      mode="tutor"
      refId={id}
      kind="practice"
      back={
        <Link to="/assess" className={quietLinkClass}>
          {copy.back[locale]}
        </Link>
      }
    />
  );
}

function AssessList({
  locale,
  course,
  attempts,
}: {
  locale: Locale;
  course: Course;
  attempts: Attempt[];
}) {
  const assignments = course.assessments.filter((item) => item.kind === "assignment");
  const exams = course.assessments.filter((item) => item.kind === "exam");

  return (
    <div>
      <PageHeader kicker={copy.navAssess[locale]} title={copy.assessTitle[locale]} body={copy.assessBody[locale]} />
      <h2 className="text-xs font-medium tracking-widest text-muted-foreground">{copy.assignments[locale]}</h2>
      <ul className="mt-3 divide-y divide-border border-y border-border">
        {assignments.map((item) => {
          const best = bestRatio(attempts, item.id);
          return (
            <li key={item.id}>
              <Link
                to="/assess/a/$assignmentId"
                params={{ assignmentId: item.id }}
                className="flex flex-col gap-2 py-5 sm:flex-row sm:items-center"
              >
                <span className="min-w-0 flex-1">
                  <span className="block font-display text-2xl">{item.title[locale]}</span>
                  <span className="mt-1 block text-sm text-muted-foreground">{item.blurb[locale]}</span>
                </span>
                <span className="text-sm tabular-nums text-muted-foreground">
                  {item.questions.length} {copy.questions[locale]} · {best === null ? copy.notTried[locale] : `${copy.best[locale]} ${percent(best)}`}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>

      <h2 className="mt-10 text-xs font-medium tracking-widest text-muted-foreground">{copy.exam[locale]}</h2>
      <ul className="mt-3 divide-y divide-border border-y border-border">
        {exams.map((item) => {
          const best = bestRatio(attempts, item.id);
          return (
            <li key={item.id}>
              <Link
                to="/assess/e/$examId"
                params={{ examId: item.id }}
                className="flex flex-col gap-2 py-5 sm:flex-row sm:items-center"
              >
                <span className="min-w-0 flex-1">
                  <span className="block font-display text-2xl">{item.title[locale]}</span>
                  <span className="mt-1 block text-sm text-muted-foreground">{item.blurb[locale]}</span>
                </span>
                <span className="text-sm tabular-nums text-muted-foreground">
                  {item.minutes} {copy.minutes[locale]} · {best === null ? copy.notTried[locale] : `${copy.best[locale]} ${percent(best)}`}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>

      <h2 className="mt-10 text-xs font-medium tracking-widest text-muted-foreground">{copy.practiceTitle[locale]}</h2>
      <ul className="mt-3 divide-y divide-border border-y border-border">
        {practiceIds.map((id) => {
          const text = practiceCopy[id];
          const count = practiceQuestions(course, id).length;
          return (
            <li key={id}>
              <Link to="/assess" search={{ practice: id }} className="flex flex-col gap-2 py-5 sm:flex-row sm:items-center">
                <span className="min-w-0 flex-1">
                  <span className="block font-display text-2xl">{copy[text.title][locale]}</span>
                  <span className="mt-1 block text-sm text-muted-foreground">{copy[text.body][locale]}</span>
                </span>
                <span className="text-sm tabular-nums text-muted-foreground">
                  {count} {copy.questions[locale]}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>

      <h2 className="mt-10 text-xs font-medium tracking-widest text-muted-foreground">{copy.recent[locale]}</h2>
      {attempts.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">{copy.noAttempts[locale]}</p>
      ) : (
        <ul className="mt-3 divide-y divide-border border-t border-border">
          {attempts.slice(0, 6).map((attempt) => (
            <li key={attempt.nonce} className="flex items-center justify-between gap-3 py-3 text-sm">
              <span>{titleFor(attempt, locale, course)}</span>
              <span className="tabular-nums text-muted-foreground">
                {attempt.score}/{attempt.total}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
