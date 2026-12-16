import { Link, createFileRoute } from "@tanstack/react-router";
import { useCourseEntry } from "@/cms/store";
import { copy } from "@/lib/copy";
import { percent, summarize } from "@/lib/review";
import { useProgress } from "@/lib/store";

export const Route = createFileRoute("/")({
  component: Home,
});

function Home() {
  const locale = useProgress((state) => state.locale);
  const stats = useProgress((state) => state.words);
  const grammarDone = useProgress((state) => state.grammarDone);
  const particlesDone = useProgress((state) => state.particlesDone);
  const articlesDone = useProgress((state) => state.articlesDone);
  const xp = useProgress((state) => state.xp);
  const streak = useProgress((state) => state.streak);
  const entry = useCourseEntry();
  const course = entry.course;
  const courseTitle = entry.title[locale];
  const grammarPoints = course.grammar;
  const summary = summarize(stats, course.words);
  const nextGrammar = grammarPoints.find((point) => !grammarDone[point.id]);

  return (
    <div>
      <p className="text-xs font-medium tracking-widest text-muted-foreground">
        {copy.today[locale]} · {courseTitle}
      </p>
      <h1 className="mt-2 max-w-xl font-display text-5xl leading-none font-medium tracking-tight">
        {copy.brandMark[locale]}
      </h1>
      <p className="mt-4 max-w-md text-lg text-muted-foreground">{copy.tagline[locale]}</p>

      <dl className="mt-8 grid grid-cols-3 gap-3 border-y border-border py-4">
        <div>
          <dt className="text-xs text-muted-foreground">{copy.dayStreak[locale]}</dt>
          <dd className="mt-1 font-display text-3xl tabular-nums">{streak}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">{copy.dueReview[locale]}</dt>
          <dd className="mt-1 font-display text-3xl tabular-nums">{summary.due}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">{copy.accuracy[locale]}</dt>
          <dd className="mt-1 font-display text-3xl tabular-nums">{percent(summary.accuracy)}</dd>
        </div>
      </dl>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        {summary.due > 0 ? (
          <Link
            to="/words/drill"
            search={{ pos: "all" }}
            className="press inline-flex min-h-12 items-center rounded-full bg-accent px-6 text-sm font-medium text-accent-foreground"
          >
            {copy.reviewCta[locale]}
          </Link>
        ) : nextGrammar ? (
          <Link
            to="/grammar/$pointId"
            params={{ pointId: nextGrammar.id }}
            className="press inline-flex min-h-12 items-center rounded-full bg-accent px-6 text-sm font-medium text-accent-foreground"
          >
            {copy.continueLabel[locale]}
          </Link>
        ) : (
          <Link
            to="/words"
            search={{ part: "words" }}
            className="press inline-flex min-h-12 items-center rounded-full bg-accent px-6 text-sm font-medium text-accent-foreground"
          >
            {copy.continueLabel[locale]}
          </Link>
        )}
        <p className="text-sm text-muted-foreground">
          {summary.fresh} {copy.newWords[locale]} · {xp} {copy.xp[locale]}
        </p>
      </div>
      <div className="mt-4 flex flex-wrap gap-4">
        <Link to="/studio" className="inline-flex min-h-11 items-center text-sm text-muted-foreground">
          {copy.navStudio[locale]}
        </Link>
        <Link to="/progress" className="inline-flex min-h-11 items-center text-sm text-muted-foreground">
          {copy.navProgress[locale]}
        </Link>
      </div>

      <h2 className="mt-12 text-xs font-medium tracking-widest text-muted-foreground">{copy.modules[locale]}</h2>
      <ol className="mt-3 divide-y divide-border border-y border-border">
        <Module
          index="01"
          href="/basics"
          title={copy.modBasicsTitle[locale]}
          body={copy.modBasicsBody[locale]}
        />
        <Module
          index="02"
          href="/words"
          title={copy.modWordsTitle[locale]}
          body={copy.modWordsBody[locale]}
          meta={`${summary.seen} / ${summary.seen + summary.fresh}`}
        />
        <Module
          index="03"
          href="/words"
          part="grammar"
          title={copy.modGrammarTitle[locale]}
          body={copy.modGrammarBody[locale]}
          meta={`${grammarPoints.filter((point) => grammarDone[point.id]).length} / ${grammarPoints.length}`}
        />
        <Module
          index="04"
          href="/words"
          part="particles"
          title={copy.modParticlesTitle[locale]}
          body={copy.modParticlesBody[locale]}
          meta={`${course.particles.filter((item) => particlesDone[item.id]).length} / ${course.particles.length}`}
        />
        <Module
          index="05"
          href="/reading"
          title={copy.modReadingTitle[locale]}
          body={copy.modReadingBody[locale]}
          meta={`${course.articles.filter((item) => articlesDone[item.id]).length} / ${course.articles.length}`}
        />
        <Module
          index="06"
          href="/assess"
          title={copy.modAssessTitle[locale]}
          body={copy.modAssessBody[locale]}
        />
      </ol>
      <p className="mt-8 max-w-md text-sm text-muted-foreground">{copy.installHint[locale]}</p>
    </div>
  );
}

function Module({
  index,
  href,
  title,
  body,
  meta,
  part,
}: {
  index: string;
  href: "/basics" | "/words" | "/reading" | "/assess";
  title: string;
  body: string;
  meta?: string;
  part?: "words" | "grammar" | "particles";
}) {
  const inner = (
    <>
      <span className="w-8 pt-1 text-xs tabular-nums text-muted-foreground">{index}</span>
      <span className="min-w-0 flex-1">
        <span className="block font-display text-2xl">{title}</span>
        <span className="mt-1 block text-sm text-muted-foreground">{body}</span>
      </span>
      {meta ? <span className="pt-2 text-sm tabular-nums text-muted-foreground">{meta}</span> : null}
    </>
  );
  return (
    <li>
      {href === "/words" ? (
        <Link to="/words" search={{ part: part ?? "words" }} className="flex items-start gap-4 py-5">
          {inner}
        </Link>
      ) : (
        <Link to={href} className="flex items-start gap-4 py-5">
          {inner}
        </Link>
      )}
    </li>
  );
}
