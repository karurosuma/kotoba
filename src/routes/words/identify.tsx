import { Link, createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useCourse } from "@/cms/store";
import { adjectiveKind, verbVoice } from "@/lib/content/classify";
import { copy } from "@/lib/copy";
import type { Word } from "@/lib/content/types";
import { useProgress } from "@/lib/store";
import { Button, quietLinkClass } from "@/components/ui";
import { cn } from "@/lib/cn";

type Kind = "adjective" | "verb";

export const Route = createFileRoute("/words/identify")({
  validateSearch: (search: Record<string, unknown>): { kind: Kind } => ({
    kind: search.kind === "verb" ? "verb" : "adjective",
  }),
  component: IdentifyPage,
});

function shuffle(ids: string[]) {
  const next = ids.slice();
  for (let i = next.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const swap = next[i];
    next[i] = next[j] ?? swap;
    next[j] = swap;
  }
  return next;
}

function answerOf(word: Word, kind: Kind) {
  return kind === "adjective" ? adjectiveKind(word) : verbVoice(word);
}

function IdentifyPage() {
  const { kind } = Route.useSearch();
  const locale = useProgress((state) => state.locale);
  const words = useCourse().words;
  const pool = useMemo(
    () =>
      words.filter((word) => {
        const answer = answerOf(word, kind);
        return answer === "i" || answer === "na" || answer === "intransitive" || answer === "transitive";
      }),
    [kind, words],
  );
  const [order, setOrder] = useState<string[]>([]);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [correct, setCorrect] = useState(0);

  useEffect(() => {
    setOrder(shuffle(pool.map((word) => word.id)));
    setIndex(0);
    setPicked(null);
    setCorrect(0);
  }, [pool]);

  const word = words.find((item) => item.id === order[index]);
  const done = order.length > 0 && index >= order.length;
  const choices =
    kind === "adjective"
      ? [
          { id: "i", label: copy.adjI[locale] },
          { id: "na", label: copy.adjNa[locale] },
        ]
      : [
          { id: "intransitive", label: copy.intransitive[locale] },
          { id: "transitive", label: copy.transitive[locale] },
        ];

  if (pool.length === 0) {
    return (
      <section>
        <h1 className="font-display text-4xl font-medium">{copy.identifyTitle[locale]}</h1>
        <p className="mt-3 text-muted-foreground">{copy.identifyEmpty[locale]}</p>
        <Link to="/words" search={{ part: "words" }} className={`${quietLinkClass} mt-6`}>
          {copy.backWords[locale]}
        </Link>
      </section>
    );
  }

  if (done || !word) {
    return (
      <section>
        <h1 className="font-display text-4xl font-medium">{copy.sessionDone[locale]}</h1>
        <p className="mt-4 font-display text-3xl tabular-nums">
          {correct}
          <span className="text-base text-muted-foreground"> / {order.length}</span>
        </p>
        <div className="mt-6 flex flex-wrap gap-2">
          <Button
            onClick={() => {
              setOrder(shuffle(pool.map((item) => item.id)));
              setIndex(0);
              setPicked(null);
              setCorrect(0);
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

  const answer = answerOf(word, kind);
  const explain =
    answer === "i"
      ? copy.explainAdjI[locale]
      : answer === "na"
        ? copy.explainAdjNa[locale]
        : answer === "intransitive"
          ? copy.explainIntransitive[locale]
          : copy.explainTransitive[locale];

  return (
    <section>
      <Link to="/words" search={{ part: "words" }} className="text-sm text-muted-foreground">
        {copy.back[locale]}
      </Link>
      <p className="mt-4 text-xs font-medium tracking-widest text-muted-foreground">
        {kind === "adjective" ? copy.identifyAdj[locale] : copy.identifyVerb[locale]}
        <span className="ml-3 tabular-nums">
          {index + 1} / {order.length}
        </span>
      </p>
      <p className="mt-3 max-w-xl text-sm text-muted-foreground">
        {kind === "adjective" ? copy.identifyAdjRule[locale] : copy.identifyVerbRule[locale]}
      </p>
      <h1 lang="ja" className="mt-8 font-display text-6xl leading-none font-medium">
        {word.kanji}
      </h1>
      <p lang="ja" className="mt-3 text-lg text-muted-foreground">
        {word.kana}
      </p>
      <p className="mt-2 text-xl">{word.meaning[locale]}</p>
      <div className="mt-8 flex flex-wrap gap-2">
        {choices.map((choice) => {
          const show = picked !== null;
          const right = choice.id === answer;
          return (
            <button
              key={choice.id}
              type="button"
              disabled={show}
              onClick={() => {
                setPicked(choice.id);
                if (choice.id === answer) setCorrect((count) => count + 1);
              }}
              className={cn(
                "press min-h-12 rounded-full border px-5 text-sm",
                !show && "border-border bg-card",
                show && right && "border-accent bg-secondary",
                show && !right && picked === choice.id && "border-danger text-danger",
              )}
            >
              {choice.label}
            </button>
          );
        })}
      </div>
      {picked ? (
        <div className="mt-6">
          <p className="max-w-xl text-sm">{explain}</p>
          <Button className="mt-4" onClick={() => { setIndex((value) => value + 1); setPicked(null); }}>
            {copy.identifyNext[locale]}
          </Button>
        </div>
      ) : null}
    </section>
  );
}
