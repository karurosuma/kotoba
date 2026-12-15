import { Link, Navigate, createFileRoute } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { useCourse } from "@/cms/store";
import { copy } from "@/lib/copy";
import { speakJapaneseParts, stopJapanese } from "@/lib/speak";
import { useProgress } from "@/lib/store";
import { QuizRunner } from "@/components/quiz";
import { quietLinkClass } from "@/components/ui";

export const Route = createFileRoute("/reading/$articleId")({
  component: ArticlePage,
});

function ArticlePage() {
  const { articleId } = Route.useParams();
  const articles = useCourse().articles;
  const item = articles.find((article) => article.id === articleId);
  const locale = useProgress((state) => state.locale);
  const markArticle = useProgress((state) => state.markArticle);
  const [showKana, setShowKana] = useState(false);
  const [showGloss, setShowGloss] = useState(false);
  const [hearing, setHearing] = useState<"all" | number | null>(null);
  const hearId = useRef(0);

  if (!item) return <Navigate to="/reading" replace />;

  const index = articles.findIndex((article) => article.id === item.id);
  const prev = index > 0 ? articles[index - 1] : undefined;
  const next = index >= 0 && index < articles.length - 1 ? articles[index + 1] : undefined;
  const letters = item.paragraphs.reduce((sum, paragraph) => sum + paragraph.jp.length, 0);
  const minutes = Math.max(1, Math.round(letters / 400));

  function spoken(paragraph: { jp: string; kana: string }) {
    return paragraph.kana || paragraph.jp;
  }

  function listen(key: "all" | number, parts: string[]) {
    if (hearing === key) {
      hearId.current += 1;
      stopJapanese();
      setHearing(null);
      return;
    }
    const id = ++hearId.current;
    setHearing(key);
    speakJapaneseParts(parts, () => {
      if (hearId.current === id) setHearing(null);
    });
  }

  return (
    <article className="mx-auto max-w-2xl">
      <Link to="/reading" className="text-sm text-muted-foreground">
        {copy.back[locale]}
      </Link>

      <header className="mt-6 border-y-2 border-foreground py-8">
        <p className="text-center font-display text-sm tracking-[0.28em]">{copy.brandMark[locale]}</p>
        <p className="mt-2 text-center text-xs text-muted-foreground">
          {copy.navReading[locale]} · {item.number}
        </p>
        <h1 className="mx-auto mt-6 max-w-xl text-center font-display text-5xl leading-none font-medium tracking-tight md:text-6xl">
          {item.title[locale]}
        </h1>
        <p className="mx-auto mt-5 max-w-lg text-center font-display text-xl leading-relaxed text-muted-foreground">
          {item.summary[locale]}
        </p>
        <p className="mt-6 text-center text-xs text-muted-foreground">
          {letters}字 · {minutes} {copy.minutes[locale]}
        </p>
      </header>

      <div className="mt-4 flex flex-wrap justify-center gap-2">
        <button
          type="button"
          aria-pressed={showKana}
          onClick={() => setShowKana((value) => !value)}
          className={`press min-h-11 rounded-full border border-border px-4 text-sm ${showKana ? "bg-secondary" : "bg-card"}`}
        >
          {showKana ? copy.hideKana[locale] : copy.showKana[locale]}
        </button>
        <button
          type="button"
          aria-pressed={showGloss}
          onClick={() => setShowGloss((value) => !value)}
          className={`press min-h-11 rounded-full border border-border px-4 text-sm ${showGloss ? "bg-secondary" : "bg-card"}`}
        >
          {showGloss ? copy.hideGloss[locale] : copy.showGloss[locale]}
        </button>
        <button
          type="button"
          aria-pressed={hearing === "all"}
          onClick={() => listen("all", item.paragraphs.map(spoken))}
          className={`press min-h-11 rounded-full border border-border px-4 text-sm ${hearing === "all" ? "bg-secondary" : "bg-card"}`}
        >
          {hearing === "all" ? copy.stopListen[locale] : copy.listen[locale]}
        </button>
      </div>

      <div className="mx-auto mt-10 max-w-xl bg-card px-5 py-10 sm:px-10 sm:py-14">
        {item.paragraphs.map((paragraph, paragraphIndex) => {
          const lead = paragraphIndex === 0;
          const first = paragraph.jp.slice(0, 1);
          const rest = paragraph.jp.slice(1);
          return (
            <section key={paragraph.jp} className="clear-both mb-12 flow-root last:mb-0">
              <button
                type="button"
                onClick={() => listen(paragraphIndex, [spoken(paragraph)])}
                className="mb-3 min-h-11 text-sm text-muted-foreground"
              >
                {hearing === paragraphIndex ? copy.stopListen[locale] : copy.listen[locale]}
              </button>
              <p lang="ja" className="font-display text-[1.45rem] leading-[1.95] tracking-wide">
                {lead ? (
                  <span className="float-left mt-1 mr-3 font-display text-6xl leading-none">{first}</span>
                ) : null}
                {lead ? rest : paragraph.jp}
              </p>
              {showKana ? (
                <p lang="ja" className="clear-both mt-3 text-sm leading-relaxed text-muted-foreground">
                  {paragraph.kana}
                </p>
              ) : null}
              {showGloss ? (
                <p className="clear-both mt-3 border-l border-border pl-4 text-sm leading-relaxed text-muted-foreground">
                  {paragraph.gloss[locale]}
                </p>
              ) : null}
            </section>
          );
        })}
      </div>

      {prev || next ? (
        <nav className="mt-8 flex items-center justify-between gap-4 border-t border-border pt-4 text-sm">
          {prev ? (
            <Link to="/reading/$articleId" params={{ articleId: prev.id }} className="min-h-11 py-2 text-muted-foreground">
              {copy.prevArticle[locale]}
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link to="/reading/$articleId" params={{ articleId: next.id }} className="min-h-11 py-2 text-right text-muted-foreground">
              {copy.nextArticle[locale]}
            </Link>
          ) : null}
        </nav>
      ) : null}

      <section className="mt-14 border-t-2 border-foreground pt-8">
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
