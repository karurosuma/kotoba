import { Link, createFileRoute } from "@tanstack/react-router";
import { useCourse } from "@/cms/store";
import { copy } from "@/lib/copy";
import { useProgress } from "@/lib/store";
import { QuizRunner } from "@/components/quiz";
import { quietLinkClass } from "@/components/ui";

export const Route = createFileRoute("/reading/$articleId")({
  component: ArticlePage,
});

function ArticlePage() {
  const { articleId } = Route.useParams();
  const item = useCourse().articles.find((article) => article.id === articleId);
  const locale = useProgress((state) => state.locale);
  const markArticle = useProgress((state) => state.markArticle);

  if (!item) {
    return (
      <div>
        <p>{copy.notFound[locale]}</p>
        <Link to="/reading" className={`${quietLinkClass} mt-4`}>
          {copy.allArticles[locale]}
        </Link>
      </div>
    );
  }

  return (
    <article>
      <Link to="/reading" className="text-sm text-muted-foreground">
        {copy.back[locale]}
      </Link>
      <p className="mt-4 text-xs font-medium tracking-widest text-muted-foreground">{item.number}</p>
      <h1 className="mt-2 font-display text-4xl font-medium tracking-tight">{item.title[locale]}</h1>
      <p className="mt-3 max-w-xl text-muted-foreground">{item.summary[locale]}</p>

      <section className="mt-8">
        <h2 className="font-display text-2xl">{copy.passage[locale]}</h2>
        <ol className="mt-2 divide-y divide-border border-t border-border">
          {item.paragraphs.map((paragraph) => (
            <li key={paragraph.jp} className="py-5">
              <p lang="ja" className="font-display text-2xl leading-snug">
                {paragraph.jp}
              </p>
              <p lang="ja" className="mt-2 text-sm text-muted-foreground">
                {paragraph.kana}
              </p>
              <p className="mt-2 text-sm">{paragraph.gloss[locale]}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-12 border-t border-border pt-8">
        <QuizRunner
          title={copy.comprehension[locale]}
          kicker={item.title[locale]}
          questions={item.questions}
          mode="tutor"
          refId={item.id}
          kind="reading"
          onDone={() => markArticle(item.id)}
          back={
            <Link to="/reading" className={quietLinkClass}>
              {copy.allArticles[locale]}
            </Link>
          }
        />
      </section>
    </article>
  );
}
