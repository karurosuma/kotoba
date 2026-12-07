import { Link, createFileRoute } from "@tanstack/react-router";
import { useCourse } from "@/cms/store";
import { copy } from "@/lib/copy";
import { useProgress } from "@/lib/store";
import { PageHeader } from "@/components/ui";

export const Route = createFileRoute("/reading/")({
  component: ReadingPage,
});

function ReadingPage() {
  const locale = useProgress((state) => state.locale);
  const done = useProgress((state) => state.articlesDone);
  const items = useCourse().articles;

  return (
    <div>
      <PageHeader kicker={copy.navReading[locale]} title={copy.readingTitle[locale]} body={copy.readingBody[locale]} />
      <ol className="divide-y divide-border border-y border-border">
        {items.map((item) => (
          <li key={item.id}>
            <Link to="/reading/$articleId" params={{ articleId: item.id }} className="flex items-start gap-4 py-5">
              <span className="w-8 pt-1 text-xs tabular-nums text-muted-foreground">{item.number}</span>
              <span className="min-w-0 flex-1">
                <span className="block font-display text-2xl">{item.title[locale]}</span>
                <span className="mt-1 block text-sm text-muted-foreground">{item.summary[locale]}</span>
              </span>
              {done[item.id] ? <span className="pt-2 text-xs text-muted-foreground">{copy.done[locale]}</span> : null}
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}
