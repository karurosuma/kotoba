import { Link, createFileRoute } from "@tanstack/react-router";
import { useCourse } from "@/cms/store";
import { copy } from "@/lib/copy";
import { useProgress } from "@/lib/store";
import { QuizRunner } from "@/components/quiz";
import { quietLinkClass } from "@/components/ui";

export const Route = createFileRoute("/grammar/$pointId")({
  component: LessonPage,
});

function LessonPage() {
  const { pointId } = Route.useParams();
  const point = useCourse().grammar.find((item) => item.id === pointId);
  const locale = useProgress((state) => state.locale);
  const markGrammar = useProgress((state) => state.markGrammar);

  if (!point) {
    return (
      <div>
        <p>{copy.notFound[locale]}</p>
        <Link to="/grammar" className={`${quietLinkClass} mt-4`}>
          {copy.allGrammar[locale]}
        </Link>
      </div>
    );
  }

  return (
    <article>
      <Link to="/grammar" className="text-sm text-muted-foreground">
        {copy.back[locale]}
      </Link>
      <p className="mt-4 text-xs font-medium tracking-widest text-muted-foreground">
        {copy.lesson[locale]} {point.number}
      </p>
      <h1 className="mt-2 font-display text-4xl font-medium tracking-tight">{point.title[locale]}</h1>
      <p className="mt-3 max-w-xl text-muted-foreground">{point.summary[locale]}</p>

      <section className="mt-8 rounded-xl border border-border bg-card p-5">
        <p className="text-xs font-medium tracking-widest text-muted-foreground">{copy.pattern[locale]}</p>
        <p lang="ja" className="mt-2 font-display text-3xl">
          {point.pattern}
        </p>
      </section>

      <section className="mt-8 max-w-2xl">
        <h2 className="font-display text-2xl">{copy.explanation[locale]}</h2>
        <p className="mt-3 text-base leading-relaxed">{point.explanation[locale]}</p>
      </section>

      <section className="mt-10">
        <h2 className="font-display text-2xl">{copy.examples[locale]}</h2>
        <ul className="mt-2 divide-y divide-border border-t border-border">
          {point.examples.map((example) => (
            <li key={example.jp} className="py-4">
              <p lang="ja" className="font-display text-2xl">
                {example.jp}
              </p>
              <p lang="ja" className="mt-1 text-sm text-muted-foreground">
                {example.kana}
              </p>
              <p className="mt-2 text-sm">{example.gloss[locale]}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-12 border-t border-border pt-8">
        <QuizRunner
          title={copy.practice[locale]}
          kicker={point.title[locale]}
          questions={point.drills}
          mode="tutor"
          refId={point.id}
          kind="grammar"
          onDone={() => markGrammar(point.id)}
          back={
            <Link to="/grammar" className={quietLinkClass}>
              {copy.allGrammar[locale]}
            </Link>
          }
        />
      </section>
    </article>
  );
}
