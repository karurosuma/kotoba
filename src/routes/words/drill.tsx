import { Link, createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useCourse } from "@/cms/store";
import { copy } from "@/lib/copy";
import type { Pos } from "@/lib/content/types";
import { buildQueue } from "@/lib/review";
import { useProgress, type Grade } from "@/lib/store";
import { Button, quietLinkClass } from "@/components/ui";

type DrillSearch = { pos: Pos | "all" };

export const Route = createFileRoute("/words/drill")({
  validateSearch: (search: Record<string, unknown>): DrillSearch => {
    const pos = search.pos;
    if (pos === "noun" || pos === "verb" || pos === "adjective" || pos === "adverb") return { pos };
    return { pos: "all" };
  },
  component: DrillPage,
});

function DrillPage() {
  const { pos } = Route.useSearch();
  const locale = useProgress((state) => state.locale);
  const showRomaji = useProgress((state) => state.showRomaji);
  const gradeWord = useProgress((state) => state.gradeWord);
  const [queue, setQueue] = useState<string[] | null>(null);
  const [index, setIndex] = useState(0);
  const [show, setShow] = useState(false);
  const [known, setKnown] = useState(0);
  const [missed, setMissed] = useState(0);
  const [done, setDone] = useState(false);

  const words = useCourse().words;

  useEffect(() => {
    const stats = useProgress.getState().words;
    setQueue(buildQueue(pos, stats, words).map((word) => word.id));
    setIndex(0);
    setShow(false);
    setKnown(0);
    setMissed(0);
    setDone(false);
  }, [pos, words]);

  if (!queue) return null;
  const word = words.find((item) => item.id === (queue[index] ?? ""));

  if (queue.length === 0 || done || !word) {
    return (
      <section>
        <h1 className="font-display text-4xl font-medium">{copy.sessionDone[locale]}</h1>
        {queue.length === 0 ? (
          <p className="mt-3 text-muted-foreground">{copy.emptyDrill[locale]}</p>
        ) : (
          <p className="mt-4 font-display text-3xl tabular-nums">
            {known} <span className="text-base text-muted-foreground">{copy.known[locale]}</span>
            <span className="mx-3 text-muted-foreground">/</span>
            {missed} <span className="text-base text-muted-foreground">{copy.missed[locale]}</span>
          </p>
        )}
        <div className="mt-6 flex flex-wrap gap-2">
          <Button
            onClick={() => {
              const stats = useProgress.getState().words;
              setQueue(buildQueue(pos, stats, words).map((item) => item.id));
              setIndex(0);
              setShow(false);
              setKnown(0);
              setMissed(0);
              setDone(false);
            }}
          >
            {copy.drillAgain[locale]}
          </Button>
          <Link to="/words" search={{ part: "words" }} className={quietLinkClass}>
            {copy.backWords[locale]}
          </Link>
        </div>
      </section>
    );
  }

  function grade(value: Grade) {
    gradeWord(word!.id, value);
    if (value === "again") setMissed((count) => count + 1);
    else setKnown((count) => count + 1);
    if (index + 1 >= queue!.length) setDone(true);
    else {
      setIndex((current) => current + 1);
      setShow(false);
    }
  }

  return (
    <section>
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-medium">{copy.drillTitle[locale]}</h1>
        <p className="text-sm tabular-nums text-muted-foreground">
          {index + 1} {copy.of[locale]} {queue.length}
        </p>
      </div>
      <div className="mt-8 rounded-2xl border border-border bg-card p-6 sm:p-10">
        <p lang="ja" className="font-display text-6xl leading-none">
          {word.kanji}
        </p>
        <p lang="ja" className="mt-3 text-lg text-muted-foreground">
          {word.kana}
          {showRomaji ? <span className="ml-2">{word.romaji}</span> : null}
        </p>
        {show ? (
          <div className="mt-8 border-t border-border pt-6">
            <p className="text-2xl">{word.meaning[locale]}</p>
            <p lang="ja" className="mt-4 font-display text-xl">
              {word.examples[0]?.jp}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">{word.examples[0]?.gloss[locale]}</p>
          </div>
        ) : (
          <p className="mt-8 text-sm text-muted-foreground">{copy.recall[locale]}</p>
        )}
      </div>
      {show ? (
        <div className="mt-4 grid grid-cols-3 gap-2">
          <Button variant="outline" onClick={() => grade("again")}>
            {copy.again[locale]}
          </Button>
          <Button variant="secondary" onClick={() => grade("good")}>
            {copy.good[locale]}
          </Button>
          <Button onClick={() => grade("easy")}>{copy.easy[locale]}</Button>
        </div>
      ) : (
        <Button className="mt-4 w-full" onClick={() => setShow(true)}>
          {copy.showAnswer[locale]}
        </Button>
      )}
    </section>
  );
}
