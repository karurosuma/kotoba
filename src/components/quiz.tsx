import { useEffect, useRef, useState, type ReactNode } from "react";
import { copy } from "@/lib/copy";
import { cn } from "@/lib/cn";
import { speakJapanese, speakJapaneseParts, stopJapanese } from "@/lib/speak";
import type { Locale, Question } from "@/lib/content/types";
import { useProgress, type Attempt } from "@/lib/store";
import { Button } from "./ui";

function normalizeJa(value: string) {
  const kana = value.normalize("NFKC").replace(/[\u30a1-\u30f6]/g, (char) => String.fromCharCode(char.charCodeAt(0) - 0x60));
  return kana.replace(/[\s\u3000。、．，,.！？!?・「」『』（）()]/g, "");
}

function isRight(question: Question, raw: string | undefined) {
  if (!raw) return false;
  if (question.kind === "choice" || question.kind === "boolean") return raw === question.answer;
  if (question.kind === "order") return raw === question.answer.join("|");
  const got = normalizeJa(raw);
  return [question.answer, ...(question.accept ?? [])].some((item) => item && normalizeJa(item) === got);
}

function choiceLabel(question: Question, id: string | undefined, locale: Locale) {
  if (!id) return copy.blank[locale];
  if (question.kind !== "choice") return id;
  return question.choices.find((item) => item.id === id)?.text[locale] ?? id;
}

function booleanLabel(id: string | undefined, locale: Locale) {
  if (id === "true") return copy.matches[locale];
  if (id === "false") return copy.notMatch[locale];
  return copy.blank[locale];
}

function reviewYours(question: Question, raw: string | undefined, locale: Locale) {
  if (!raw) return copy.blank[locale];
  if (question.kind === "choice") return choiceLabel(question, raw, locale);
  if (question.kind === "boolean") return booleanLabel(raw, locale);
  if (question.kind === "order") return raw.split("|").join("");
  return raw;
}

function reviewKey(question: Question, locale: Locale) {
  if (question.kind === "choice") return choiceLabel(question, question.answer, locale);
  if (question.kind === "boolean") return booleanLabel(question.answer, locale);
  if (question.kind === "order") return question.answer.join("");
  return question.answer;
}

function ArticleColumn({ text, locale }: { text: string; locale: Locale }) {
  const paragraphs = text
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);
  const [hearing, setHearing] = useState(false);

  useEffect(() => () => stopJapanese(), []);

  if (paragraphs.length === 0) return null;

  function listen() {
    if (hearing) {
      stopJapanese();
      setHearing(false);
      return;
    }
    setHearing(true);
    speakJapaneseParts(paragraphs, () => setHearing(false));
  }

  return (
    <div className="mx-auto mt-8 max-w-xl">
      <div className="flex justify-center">
        <button
          type="button"
          aria-pressed={hearing}
          onClick={listen}
          className={cn("press min-h-11 rounded-full border border-border px-4 text-sm", hearing ? "bg-secondary" : "bg-card")}
        >
          {hearing ? copy.stopListen[locale] : copy.listen[locale]}
        </button>
      </div>
      <div className="mt-4 bg-card px-5 py-10 sm:px-10 sm:py-14">
        {paragraphs.map((paragraph, paragraphIndex) => {
          const lead = paragraphIndex === 0;
          const first = paragraph.slice(0, 1);
          const rest = paragraph.slice(1);
          return (
            <section key={`${paragraphIndex}-${paragraph.slice(0, 16)}`} className="clear-both mb-12 flow-root last:mb-0">
              <p lang="ja" className="font-display text-[1.45rem] leading-[1.95] tracking-wide">
                {lead ? <span className="float-left mt-1 mr-3 font-display text-6xl leading-none">{first}</span> : null}
                {lead ? rest : paragraph}
              </p>
            </section>
          );
        })}
      </div>
    </div>
  );
}

export function QuizRunner({
  title,
  kicker,
  questions,
  mode,
  seconds,
  refId,
  kind,
  onDone,
  back,
}: {
  title: string;
  kicker?: string;
  questions: Question[];
  mode: "tutor" | "exam";
  seconds?: number;
  refId: string;
  kind: Attempt["kind"];
  onDone?: (result: { score: number; total: number }) => void;
  back: ReactNode;
}) {
  const locale = useProgress((state) => state.locale);
  const recordAttempt = useProgress((state) => state.recordAttempt);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [built, setBuilt] = useState<string[]>([]);
  const [typed, setTyped] = useState("");
  const [checked, setChecked] = useState(false);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [left, setLeft] = useState(seconds ?? 0);
  const [phase, setPhase] = useState<"play" | "done">("play");
  const [showReview, setShowReview] = useState(false);
  const [result, setResult] = useState<Attempt | null>(null);
  const answersRef = useRef(answers);
  const pickedRef = useRef(picked);
  const builtRef = useRef(built);
  const typedRef = useRef(typed);
  const indexRef = useRef(index);
  const finished = useRef(false);
  answersRef.current = answers;
  pickedRef.current = picked;
  builtRef.current = built;
  typedRef.current = typed;
  indexRef.current = index;

  const question = questions[index];
  const assess = kind === "assignment" || kind === "exam" || kind === "practice";

  function currentRaw(q: Question | undefined) {
    if (!q) return undefined;
    if (q.kind === "choice" || q.kind === "boolean") return pickedRef.current ?? undefined;
    if (q.kind === "order") return builtRef.current.length ? builtRef.current.join("|") : undefined;
    const text = typedRef.current.trim();
    return text || undefined;
  }

  function snapshot() {
    const map = { ...answersRef.current };
    const current = questions[indexRef.current];
    if (current) {
      const raw = currentRaw(current);
      if (raw) map[current.id] = raw;
    }
    return map;
  }

  function finish(map: Record<string, string>) {
    if (finished.current) return;
    finished.current = true;
    const score = questions.filter((item) => isRight(item, map[item.id])).length;
    const attempt: Attempt = {
      nonce: `${Date.now()}-${refId}-${score}`,
      kind,
      refId,
      title,
      score,
      total: questions.length,
      at: Date.now(),
    };
    setAnswers(map);
    setResult(attempt);
    setPhase("done");
    recordAttempt(attempt);
    onDone?.({ score, total: questions.length });
  }

  useEffect(() => {
    if (mode !== "exam" || phase !== "play" || !seconds) return;
    const timer = window.setInterval(() => {
      setLeft((value) => (value <= 1 ? 0 : value - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [mode, phase, seconds]);

  useEffect(() => {
    if (mode === "exam" && phase === "play" && seconds && left === 0) {
      finish(snapshot());
    }
    // finish is stable enough for the zero-tick; refs hold the latest answers.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left, mode, phase, seconds]);

  const dictateLine =
    phase === "play" && questions[index]?.kind === "dictate" ? (questions[index].speak ?? "") : "";

  useEffect(() => {
    if (!dictateLine) return;
    speakJapanese(dictateLine);
    return () => stopJapanese();
  }, [dictateLine, index]);

  function commitAndGo(nextIndex: number | "end") {
    const map = snapshot();
    setAnswers(map);
    if (nextIndex === "end") {
      finish(map);
      return;
    }
    setIndex(nextIndex);
    setPicked(null);
    setBuilt([]);
    setTyped("");
    setChecked(false);
  }

  function retake() {
    finished.current = false;
    setIndex(0);
    setPicked(null);
    setBuilt([]);
    setTyped("");
    setChecked(false);
    setAnswers({});
    setShowReview(false);
    setResult(null);
    setLeft(seconds ?? 0);
    setPhase("play");
  }

  if (phase === "done" && result) {
    const ratio = result.total === 0 ? 0 : result.score / result.total;
    const passed = ratio >= 0.7;
    return (
      <section>
        <p className="text-xs font-medium tracking-widest text-muted-foreground">{copy.result[locale]}</p>
        <h1 className="mt-1 font-display text-4xl font-medium tracking-tight">{title}</h1>
        <p className="mt-6 font-display text-6xl tabular-nums">
          {result.score}
          <span className="text-2xl text-muted-foreground"> / {result.total}</span>
        </p>
        <p className="mt-2 text-sm text-muted-foreground">
          {Math.round(ratio * 100)}% · {passed ? copy.passed[locale] : copy.passNote[locale]}
        </p>
        <div className="mt-6 flex flex-wrap gap-2">
          <Button onClick={() => setShowReview((value) => !value)}>
            {showReview ? copy.hideReview[locale] : copy.review[locale]}
          </Button>
          <Button variant="secondary" onClick={retake}>
            {copy.retake[locale]}
          </Button>
          {back}
        </div>
        {showReview ? (
          <ol className="mt-8 divide-y divide-border border-y border-border">
            {questions.map((item, itemIndex) => {
              const raw = answers[item.id];
              const ok = isRight(item, raw);
              const yours = reviewYours(item, raw, locale);
              const answer = reviewKey(item, locale);
              return (
                <li key={item.id} className="py-4">
                  <p className="text-xs text-muted-foreground">
                    {itemIndex + 1} · {ok ? copy.correct[locale] : copy.incorrect[locale]}
                  </p>
                  <p className="mt-1">{item.prompt[locale]}</p>
                  {item.kind === "boolean" && item.stimulus ? <ArticleColumn text={item.stimulus} locale={locale} /> : null}
                  {item.kind === "boolean" ? (
                    <p className="mt-2 font-display text-xl">{item.statement[locale] || item.statement.ja}</p>
                  ) : null}
                  {item.kind === "choice" && item.stimulus ? (
                    <p lang="ja" className="mt-2 font-display text-xl">
                      {item.stimulus}
                    </p>
                  ) : null}
                  {item.kind === "furigana" && item.stimulus ? (
                    <p lang="ja" className="mt-2 font-display text-xl">
                      {item.stimulus}
                    </p>
                  ) : null}
                  <p className="mt-2 text-sm">
                    <span className="text-muted-foreground">{copy.yourAnswer[locale]} </span>
                    <span lang="ja">{yours}</span>
                  </p>
                  {ok ? null : (
                    <p className="mt-1 text-sm">
                      <span className="text-muted-foreground">{copy.answerKey[locale]} </span>
                      <span lang="ja">{answer}</span>
                    </p>
                  )}
                  <p className="mt-2 text-sm text-muted-foreground">{item.explain[locale]}</p>
                </li>
              );
            })}
          </ol>
        ) : null}
      </section>
    );
  }

  if (!question) return null;

  const remaining = question.kind === "order" ? question.bank.filter((token) => !built.includes(token)) : [];
  const rawNow =
    question.kind === "choice" || question.kind === "boolean"
      ? (picked ?? undefined)
      : question.kind === "order"
        ? built.length
          ? built.join("|")
          : undefined
        : typed.trim() || undefined;
  const canSubmit =
    question.kind === "choice" || question.kind === "boolean"
      ? Boolean(picked)
      : question.kind === "order"
        ? built.length === question.answer.length
        : typed.trim().length > 0;
  const correctNow = checked && isRight(question, rawNow);
  const minutes = String(Math.floor(left / 60)).padStart(2, "0");
  const secs = String(left % 60).padStart(2, "0");
  const last = index === questions.length - 1;

  return (
    <section>
      {assess ? <div className="mb-6">{back}</div> : null}
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          {kicker ? (
            <p className="text-xs font-medium tracking-widest text-muted-foreground">{kicker}</p>
          ) : null}
          <h1 className="mt-1 font-display text-3xl font-medium tracking-tight">{title}</h1>
        </div>
        {mode === "exam" && seconds ? (
          <p className="text-right">
            <span className="block text-xs text-muted-foreground">{copy.timeLeft[locale]}</span>
            <span className="font-display text-2xl tabular-nums">
              {minutes}:{secs}
            </span>
          </p>
        ) : null}
      </div>
      <p className="text-sm text-muted-foreground tabular-nums">
        {copy.card[locale]} {index + 1} {copy.of[locale]} {questions.length}
      </p>
      <div className="mt-2 h-1 overflow-hidden rounded-full bg-secondary">
        <div
          className="h-full bg-accent"
          style={{ width: `${(index / questions.length) * 100}%` }}
        />
      </div>
      {question.kind === "boolean" && question.stimulus ? <ArticleColumn text={question.stimulus} locale={locale} /> : null}
      <p className="mt-8 text-lg">{question.prompt[locale]}</p>
      {question.kind === "choice" && question.stimulus ? (
        <p lang="ja" className="mt-3 font-display text-3xl">
          {question.stimulus}
        </p>
      ) : null}
      {question.kind === "furigana" && question.stimulus ? (
        <p lang="ja" className="mt-3 font-display text-5xl">
          {question.stimulus}
        </p>
      ) : null}
      {question.kind === "translate" && question.cue ? (
        <p className="mt-3 text-2xl">{question.cue[locale] || question.cue.zh || question.cue.ja}</p>
      ) : null}
      {question.kind === "dictate" && question.speak ? (
        <button
          type="button"
          onClick={() => speakJapanese(question.speak ?? "")}
          className="press mt-4 min-h-11 rounded-full border border-border px-4 text-sm"
        >
          {copy.listen[locale]}
        </button>
      ) : null}
      {question.kind === "boolean" ? (
        <p className="mt-4 font-display text-3xl">{question.statement[locale] || question.statement.ja}</p>
      ) : null}

      {question.kind === "boolean" ? (
        <div className="mt-6 grid grid-cols-2 gap-2">
          {(["true", "false"] as const).map((id) => {
            const selected = picked === id;
            const showOk = checked && id === question.answer;
            const showBad = checked && selected && id !== question.answer;
            return (
              <button
                key={id}
                type="button"
                disabled={checked}
                onClick={() => setPicked(id)}
                className={cn(
                  "press min-h-11 rounded-lg border px-4 py-3 text-base",
                  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                  showOk && "border-ok bg-ok/10",
                  showBad && "border-danger bg-danger/10",
                  !showOk && !showBad && selected && "border-accent bg-secondary",
                  !showOk && !showBad && !selected && "border-border bg-card",
                )}
              >
                {id === "true" ? copy.matches[locale] : copy.notMatch[locale]}
              </button>
            );
          })}
        </div>
      ) : question.kind === "choice" ? (
        <ul className="mt-6 grid gap-2">
          {question.choices.map((option) => {
            const selected = picked === option.id;
            const showOk = checked && option.id === question.answer;
            const showBad = checked && selected && option.id !== question.answer;
            return (
              <li key={option.id}>
                <button
                  type="button"
                  disabled={checked}
                  onClick={() => setPicked(option.id)}
                  className={cn(
                    "press min-h-11 w-full rounded-lg border px-4 py-3 text-left text-base",
                    "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                    showOk && "border-ok bg-ok/10",
                    showBad && "border-danger bg-danger/10",
                    !showOk && !showBad && selected && "border-accent bg-secondary",
                    !showOk && !showBad && !selected && "border-border bg-card",
                  )}
                >
                  <span lang={option.text[locale] === option.text.ja ? "ja" : undefined}>{option.text[locale]}</span>
                </button>
              </li>
            );
          })}
        </ul>
      ) : question.kind === "order" ? (
        <div className="mt-6">
          <p className="text-xs text-muted-foreground">{copy.yourSentence[locale]}</p>
          <div className="mt-2 flex min-h-16 flex-wrap gap-2 rounded-xl border border-border bg-card p-3">
            {built.length === 0 ? (
              <span className="text-sm text-muted-foreground">{copy.tapBuild[locale]}</span>
            ) : (
              built.map((token, tokenIndex) => (
                <button
                  key={`${token}-${tokenIndex}`}
                  type="button"
                  disabled={checked}
                  lang="ja"
                  onClick={() => setBuilt((rows) => rows.filter((_, i) => i !== tokenIndex))}
                  className="press min-h-11 rounded-full border border-border bg-background px-3 text-base"
                >
                  {token}
                </button>
              ))
            )}
          </div>
          <p className="mt-4 text-xs text-muted-foreground">{copy.tapBuild[locale]}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {remaining.map((token) => (
              <button
                key={token}
                type="button"
                disabled={checked}
                lang="ja"
                onClick={() => setBuilt((rows) => [...rows, token])}
                className="press min-h-11 rounded-full border border-border bg-secondary px-3 text-base"
              >
                {token}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <label className="mt-6 block">
          <span className="text-xs text-muted-foreground">{copy.typeAnswer[locale]}</span>
          <input
            value={typed}
            disabled={checked}
            lang="ja"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            onChange={(event) => setTyped(event.target.value)}
            className="mt-2 h-12 w-full rounded-lg border border-border bg-card px-3 text-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          />
        </label>
      )}

      {checked ? (
        <p
          className={cn("mt-4 text-sm", correctNow ? "text-ok" : "text-danger")}
          aria-live="polite"
        >
          {correctNow ? copy.correct[locale] : copy.incorrect[locale]}
          {" · "}
          {question.explain[locale]}
        </p>
      ) : null}

      <div className="mt-6 flex flex-wrap gap-2">
        {mode === "tutor" && !checked ? (
          <Button
            disabled={!canSubmit}
            onClick={() => setChecked(true)}
          >
            {copy.check[locale]}
          </Button>
        ) : null}
        {mode === "tutor" && checked ? (
          <Button onClick={() => commitAndGo(last ? "end" : index + 1)}>
            {last ? copy.finish[locale] : copy.next[locale]}
          </Button>
        ) : null}
        {mode === "exam" ? (
          <Button
            disabled={!canSubmit}
            onClick={() => commitAndGo(last ? "end" : index + 1)}
          >
            {last ? copy.submit[locale] : copy.next[locale]}
          </Button>
        ) : null}
        {assess && (mode === "exam" || !checked) ? (
          <Button variant="outline" onClick={() => commitAndGo(last ? "end" : index + 1)}>
            {copy.skip[locale]}
          </Button>
        ) : null}
        {question.kind === "order" && !checked ? (
          <Button variant="ghost" onClick={() => setBuilt([])}>
            {copy.clear[locale]}
          </Button>
        ) : null}
      </div>
    </section>
  );
}
