import { Link, createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { copy } from "@/lib/copy";
import { speakJapanese } from "@/lib/speak";
import { useProgress } from "@/lib/store";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui";

export const Route = createFileRoute("/basics/order")({
  component: OrderPage,
});

type Puzzle = {
  id: string;
  prompt: { ja: string; zh: string };
  tokens: string[];
  answer: string[];
  explain: { ja: string; zh: string };
  spoken: string;
};

const puzzles: Puzzle[] = [
  {
    id: "q1",
    prompt: { ja: "いつ・どこ・だれ・なに・どう の順に並べてください。", zh: "請按 いつ・どこ・だれ・なに・どう 的順序排列。" },
    tokens: ["なに", "だれ", "どう", "いつ", "どこ"],
    answer: ["いつ", "どこ", "だれ", "なに", "どう"],
    explain: { ja: "時間 → 場所 → 人 → 物 → 方法 の順が基本です。", zh: "基本順序是時間 → 地點 → 人 → 物 → 方式。" },
    spoken: "いつ どこ だれ なに どう",
  },
  {
    id: "q2",
    prompt: { ja: "「きのう がっこうで ともだちに ほんを かりました」の要素を正しい順に。", zh: "將「昨天在學校向朋友借了書」的要素排成正確順序。" },
    tokens: ["ほんを", "がっこうで", "きのう", "かりました", "ともだちに"],
    answer: ["きのう", "がっこうで", "ともだちに", "ほんを", "かりました"],
    explain: { ja: "時間・場所・相手・目的語・動詞。", zh: "時間・地點・對象・賓語・動詞。" },
    spoken: "きのう がっこうで ともだちに ほんを かりました",
  },
  {
    id: "q3",
    prompt: { ja: "疑問詞を自然な順に並べてください。", zh: "請將疑問詞排成自然的順序。" },
    tokens: ["どう", "なにを", "だれが", "どこで", "いつ"],
    answer: ["いつ", "どこで", "だれが", "なにを", "どう"],
    explain: { ja: "いつ どこで だれが なにを どう しますか。", zh: "いつ どこで だれが なにを どう しますか。" },
    spoken: "いつ どこで だれが なにを どう",
  },
];

function OrderPage() {
  const locale = useProgress((state) => state.locale);
  const [index, setIndex] = useState(0);
  const [built, setBuilt] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);
  const puzzle = puzzles[index];
  const remaining = puzzle.tokens.filter((t) => !built.includes(t));
  const correct = checked && built.join("|") === puzzle.answer.join("|");

  function reset() {
    setBuilt([]);
    setChecked(false);
  }

  function next() {
    setIndex((i) => (i + 1) % puzzles.length);
    reset();
  }

  return (
    <div>
      <Link to="/basics" className="text-sm text-muted-foreground">
        {copy.back[locale]}
      </Link>
      <h1 className="mt-4 font-display text-4xl font-medium">{copy.basicsOrder[locale]}</h1>
      <p className="mt-3 max-w-xl text-muted-foreground">{copy.basicsOrderLead[locale]}</p>

      <section className="mt-10">
        <p className="text-sm text-muted-foreground tabular-nums">
          {index + 1} / {puzzles.length}
        </p>
        <p className="mt-4 text-lg">{puzzle.prompt[locale]}</p>

        <div className="mt-6">
          <p className="text-xs text-muted-foreground">{copy.orderBuilt[locale]}</p>
          <div
            className="mt-2 flex min-h-16 flex-wrap gap-2 rounded-xl border border-border bg-card p-3"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const token = e.dataTransfer.getData("text");
              if (token && !built.includes(token)) setBuilt((b) => [...b, token]);
            }}
          >
            {built.length === 0 ? (
              <span className="text-sm text-muted-foreground">{copy.orderDrop[locale]}</span>
            ) : (
              built.map((token, i) => (
                <button
                  key={`${token}-${i}`}
                  type="button"
                  lang="ja"
                  draggable
                  onDragStart={(e) => e.dataTransfer.setData("text", token)}
                  onClick={() => setBuilt((b) => b.filter((_, idx) => idx !== i))}
                  className="press min-h-11 rounded-full border border-border bg-background px-3 text-base"
                >
                  {token}
                </button>
              ))
            )}
          </div>
        </div>

        <div className="mt-6">
          <p className="text-xs text-muted-foreground">{copy.orderBank[locale]}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {remaining.map((token) => (
              <button
                key={token}
                type="button"
                lang="ja"
                draggable
                onDragStart={(e) => e.dataTransfer.setData("text", token)}
                onClick={() => setBuilt((b) => [...b, token])}
                className="press min-h-11 rounded-full border border-border bg-secondary px-3 text-base"
              >
                {token}
              </button>
            ))}
          </div>
        </div>

        {checked ? (
          <p className={cn("mt-4 text-sm", correct ? "text-ok" : "text-danger")}>
            {correct ? copy.correct[locale] : copy.incorrect[locale]}
            {" · "}
            {puzzle.explain[locale]}
          </p>
        ) : null}

        <div className="mt-6 flex flex-wrap gap-2">
          {!checked ? (
            <Button disabled={built.length !== puzzle.answer.length} onClick={() => setChecked(true)}>
              {copy.check[locale]}
            </Button>
          ) : (
            <Button onClick={next}>{copy.next[locale]}</Button>
          )}
          <Button variant="ghost" onClick={reset}>
            {copy.clear[locale]}
          </Button>
          <Button variant="secondary" onClick={() => speakJapanese(puzzle.spoken)}>
            {copy.listen[locale]}
          </Button>
        </div>
      </section>

      <aside className="mt-12 max-w-xl rounded-xl border border-border bg-card p-4 text-sm text-muted-foreground">
        <p>{copy.basicsOrderNote[locale]}</p>
      </aside>
    </div>
  );
}
