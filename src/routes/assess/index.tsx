import { Link, createFileRoute } from "@tanstack/react-router";
import { useCourse } from "@/cms/store";
import { copy } from "@/lib/copy";
import type { Course } from "@/cms/model";
import type { Locale } from "@/lib/content/types";
import { percent } from "@/lib/review";
import { bestRatio, useProgress, type Attempt } from "@/lib/store";
import { PageHeader } from "@/components/ui";

export const Route = createFileRoute("/assess/")({
  component: AssessPage,
});

function titleFor(attempt: Attempt, locale: Locale, course: Course) {
  return (
    course.assessments.find((item) => item.id === attempt.refId)?.title[locale] ??
    course.grammar.find((item) => item.id === attempt.refId)?.title[locale] ??
    (attempt.refId === "sentences" ? copy.sentenceLab[locale] : attempt.title)
  );
}

function AssessPage() {
  const locale = useProgress((state) => state.locale);
  const attempts = useProgress((state) => state.attempts);
  const course = useCourse();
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
