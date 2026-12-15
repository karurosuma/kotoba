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
  const locale = useProgress((state) => state.locale);
  const showRomaji = useProgress((state) => state.showRomaji);
  const setShowRomaji = useProgress((state) => state.setShowRomaji);
  const stats = useProgress((state) => state.words);
  const words = useCourse().words;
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

  return (
    <div>
      <PageHeader
        kicker={copy.navWords[locale]}
        title={copy.vocabTitle[locale]}
        body={copy.vocabBody[locale]}
        action={
          <Link
            to="/words/drill"
            search={{ pos }}
            className="press inline-flex min-h-11 items-center rounded-full bg-accent px-5 text-sm font-medium text-accent-foreground"
          >
            {copy.drillThese[locale]}
          </Link>
        }
      />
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
    </div>
  );
}
