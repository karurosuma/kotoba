import { Link, createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useCourse } from "@/cms/store";
import { copy } from "@/lib/copy";
import type { Pos, Word } from "@/lib/content/types";
import { adjectiveKind, verbVoice } from "@/lib/content/classify";
import { useProgress, masteryLevel } from "@/lib/store";
import { Mastery, PageHeader } from "@/components/ui";
import { cn } from "@/lib/cn";

export const Route = createFileRoute("/words/")({
  validateSearch: (search: Record<string, unknown>): { part: "words" | "grammar" | "particles" } => ({
    part: search.part === "grammar" || search.part === "particles" ? search.part : "words",
  }),
  component: WordsPage,
});

const filters: { id: Pos | "all"; label: keyof typeof copy }[] = [
  { id: "all", label: "posAll" },
  { id: "noun", label: "posNoun" },
  { id: "verb", label: "posVerb" },
  { id: "adjective", label: "posAdj" },
  { id: "adverb", label: "posAdv" },
];

function kindLabel(word: Word, locale: "ja" | "zh") {
  const adj = adjectiveKind(word);
  if (adj === "i") return copy.adjI[locale];
  if (adj === "na") return copy.adjNa[locale];
  const voice = verbVoice(word);
  if (voice === "intransitive") return copy.intransitive[locale];
  if (voice === "transitive") return copy.transitive[locale];
  if (voice === "both") return copy.bothVoice[locale];
  return null;
}

function WordsPage() {
  const { part } = Route.useSearch();
  const locale = useProgress((state) => state.locale);
  const showRomaji = useProgress((state) => state.showRomaji);
  const setShowRomaji = useProgress((state) => state.setShowRomaji);
  const stats = useProgress((state) => state.words);
  const grammarDone = useProgress((state) => state.grammarDone);
  const particlesDone = useProgress((state) => state.particlesDone);
  const course = useCourse();
  const words = course.words;
  const [pos, setPos] = useState<Pos | "all">("all");
  const [query, setQuery] = useState("");

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return words.filter((word) => {
      if (pos !== "all" && word.pos !== pos) return false;
      if (!needle) return true;
      return (
        word.kanji.includes(needle) ||
        word.kana.includes(needle) ||
        word.romaji.includes(needle) ||
        word.meaning[locale].toLowerCase().includes(needle)
      );
    });
  }, [locale, pos, query, words]);

  const parts = [
    { id: "words", label: "navWords" },
    { id: "grammar", label: "navGrammar" },
    { id: "particles", label: "navParticles" },
  ] as const;

  return (
    <div>
      <PageHeader
        kicker={copy.navStudy[locale]}
        title={part === "grammar" ? copy.grammarTitle[locale] : part === "particles" ? copy.particlesTitle[locale] : copy.vocabTitle[locale]}
        body={part === "grammar" ? copy.grammarBody[locale] : part === "particles" ? copy.particlesBody[locale] : copy.vocabBody[locale]}
        action={
          part === "words" ? (
            <Link
              to="/words/drill"
              search={{ pos }}
              className="press inline-flex min-h-11 items-center rounded-full bg-accent px-5 text-sm font-medium text-accent-foreground"
            >
              {copy.drillThese[locale]}
            </Link>
          ) : null
        }
      />
      <div className="mb-6 flex gap-2 overflow-x-auto pb-1">
        {parts.map((item) => (
          <Link
            key={item.id}
            to="/words"
            search={{ part: item.id }}
            className={cn(
              "press inline-flex h-11 shrink-0 items-center rounded-full px-4 text-sm",
              part === item.id ? "bg-secondary font-medium text-foreground" : "text-muted-foreground",
            )}
          >
            {copy[item.label][locale]}
          </Link>
        ))}
      </div>
      {part === "grammar" ? (
        <>
          <ol className="divide-y divide-border border-y border-border">
            {course.grammar.map((point) => (
              <li key={point.id}>
                <Link to="/grammar/$pointId" params={{ pointId: point.id }} className="flex items-start gap-4 py-5">
                  <span className="w-8 pt-1 text-xs tabular-nums text-muted-foreground">{point.number}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-display text-2xl">{point.title[locale]}</span>
                    <span lang="ja" className="mt-1 block text-sm text-muted-foreground">
                      {point.pattern}
                    </span>
                  </span>
                  {grammarDone[point.id] ? (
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
        </>
      ) : part === "particles" ? (
        <ol className="divide-y divide-border border-y border-border">
          {course.particles.map((item) => (
            <li key={item.id}>
              <Link to="/particles/$particleId" params={{ particleId: item.id }} className="flex items-start gap-4 py-5">
                <span lang="ja" className="w-10 pt-1 font-display text-2xl">
                  {item.mark}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-display text-2xl">{item.title[locale]}</span>
                  <span lang="ja" className="mt-1 block text-sm text-muted-foreground">
                    {item.pattern}
                  </span>
                </span>
                {particlesDone[item.id] ? <span className="pt-2 text-xs text-muted-foreground">{copy.done[locale]}</span> : null}
              </Link>
            </li>
          ))}
        </ol>
      ) : (
        <>
      <div className="mb-6 flex flex-wrap gap-x-4 gap-y-2">
        <Link to="/words/identify" search={{ kind: "adjective" }} className="text-sm text-muted-foreground">
          {copy.identifyAdj[locale]}
        </Link>
        <Link to="/words/identify" search={{ kind: "verb" }} className="text-sm text-muted-foreground">
          {copy.identifyVerb[locale]}
        </Link>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <label className="sr-only" htmlFor="word-search">
          {copy.searchPlaceholder[locale]}
        </label>
        <input
          id="word-search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={copy.searchPlaceholder[locale]}
          className="h-11 w-full rounded-lg border border-border bg-card px-3 text-base sm:max-w-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        />
        <button
          type="button"
          onClick={() => setShowRomaji(!showRomaji)}
          className={cn(
            "press h-11 rounded-full border px-4 text-sm",
            showRomaji ? "border-accent bg-secondary" : "border-border bg-card",
          )}
          aria-pressed={showRomaji}
        >
          {copy.romaji[locale]}
        </button>
      </div>
      <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
        {filters.map((filter) => (
          <button
            key={filter.id}
            type="button"
            onClick={() => setPos(filter.id)}
            className={cn(
              "press h-11 shrink-0 rounded-full px-4 text-sm",
              pos === filter.id ? "bg-secondary font-medium text-foreground" : "text-muted-foreground",
            )}
          >
            {copy[filter.label][locale]}
          </button>
        ))}
      </div>
      <p className="mt-4 text-sm text-muted-foreground tabular-nums">
        {visible.length} {copy.wordCount[locale]}
      </p>
      {visible.length === 0 ? (
        <p className="mt-8 text-muted-foreground">{copy.noMatch[locale]}</p>
      ) : (
        <ul className="mt-2 divide-y divide-border border-y border-border">
          {visible.map((word) => (
            <li key={word.id} style={{ contentVisibility: "auto", containIntrinsicSize: "auto 4.5rem" }}>
              <Link to="/words/$wordId" params={{ wordId: word.id }} className="flex min-h-16 items-center gap-4 py-3">
                <span lang="ja" className="w-24 shrink-0 font-display text-3xl">
                  {word.kanji}
                </span>
                <span className="min-w-0 flex-1">
                  <span lang="ja" className="block text-sm text-muted-foreground">
                    {word.kana}
                    {showRomaji ? <span className="ml-2">{word.romaji}</span> : null}
                  </span>
                  <span className="block truncate">{word.meaning[locale]}</span>
                </span>
                {kindLabel(word, locale) ? (
                  <span className="shrink-0 text-xs text-muted-foreground">{kindLabel(word, locale)}</span>
                ) : null}
                <Mastery level={masteryLevel(stats[word.id])} />
              </Link>
            </li>
          ))}
        </ul>
      )}
        </>
      )}
    </div>
  );
}
