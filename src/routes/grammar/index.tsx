import { Link, createFileRoute } from "@tanstack/react-router";
import { useCourse } from "@/cms/store";
import { copy } from "@/lib/copy";
import { useProgress } from "@/lib/store";
import { PageHeader } from "@/components/ui";

export const Route = createFileRoute("/grammar/")({
  component: GrammarPage,
});

function GrammarPage() {
  const locale = useProgress((state) => state.locale);
  const done = useProgress((state) => state.grammarDone);
  const grammarPoints = useCourse().grammar;

  return (
    <div>
      <PageHeader kicker={copy.navGrammar[locale]} title={copy.grammarTitle[locale]} body={copy.grammarBody[locale]} />
      <ol className="divide-y divide-border border-y border-border">
        {grammarPoints.map((point) => (
          <li key={point.id}>
            <Link to="/grammar/$pointId" params={{ pointId: point.id }} className="flex items-start gap-4 py-5">
              <span className="w-8 pt-1 text-xs tabular-nums text-muted-foreground">{point.number}</span>
              <span className="min-w-0 flex-1">
                <span className="block font-display text-2xl">{point.title[locale]}</span>
                <span lang="ja" className="mt-1 block text-sm text-muted-foreground">
                  {point.pattern}
                </span>
              </span>
              {done[point.id] ? (
                <span className="pt-2 text-xs text-muted-foreground">{copy.done[locale]}</span>
              ) : null}
            </Link>
          </li>
        ))}
      </ol>
      <section className="mt-10 rounded-2xl border border-border bg-card p-5">
        <h2 className="font-display text-2xl">{copy.sentenceLab[locale]}</h2>
        <p className="mt-2 max-w-lg text-sm text-muted-foreground">{copy.sentenceLabBody[locale]}</p>
        <Link
          to="/grammar/sentences"
          className="press mt-4 inline-flex min-h-11 items-center rounded-full bg-accent px-5 text-sm font-medium text-accent-foreground"
        >
          {copy.open[locale]}
        </Link>
      </section>
    </div>
  );
}
