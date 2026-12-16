import { Link, createFileRoute } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { useCourse } from "@/cms/store";
import { copy } from "@/lib/copy";
import type { Course } from "@/cms/model";
import { percent, summarize, weakWords } from "@/lib/review";
import { applyBackup, downloadBackup, parseBackup, type BackupFile } from "@/lib/backup";
import { useProgress, type Attempt } from "@/lib/store";
import { Button, PageHeader } from "@/components/ui";
import type { Locale } from "@/lib/content/types";

export const Route = createFileRoute("/progress")({
  component: ProgressPage,
});

function titleFor(attempt: Attempt, locale: Locale, course: Course) {
  return (
    course.assessments.find((item) => item.id === attempt.refId)?.title[locale] ??
    course.grammar.find((item) => item.id === attempt.refId)?.title[locale] ??
    course.particles.find((item) => item.id === attempt.refId)?.title[locale] ??
    (attempt.refId === "sentences" ? copy.sentenceLab[locale] : attempt.title)
  );
}

function ProgressPage() {
  const locale = useProgress((state) => state.locale);
  const stats = useProgress((state) => state.words);
  const grammarDone = useProgress((state) => state.grammarDone);
  const particlesDone = useProgress((state) => state.particlesDone);
  const attempts = useProgress((state) => state.attempts);
  const xp = useProgress((state) => state.xp);
  const streak = useProgress((state) => state.streak);
  const reset = useProgress((state) => state.reset);
  const course = useCourse();
  const summary = summarize(stats, course.words);
  const weak = weakWords(stats, course.words);
  const grammarRows = [...course.grammar].sort(
    (a, b) => Number(Boolean(grammarDone[a.id])) - Number(Boolean(grammarDone[b.id])),
  );
  const particleRows = [...course.particles].sort(
    (a, b) => Number(Boolean(particlesDone[a.id])) - Number(Boolean(particlesDone[b.id])),
  );
  const grammarCount = course.grammar.filter((item) => grammarDone[item.id]).length;
  const particleCount = course.particles.filter((item) => particlesDone[item.id]).length;
  const [armed, setArmed] = useState(false);
  const [pending, setPending] = useState<BackupFile | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  return (
    <div>
      <PageHeader kicker={copy.navProgress[locale]} title={copy.progressTitle[locale]} body={copy.progressBody[locale]} />
      <dl className="grid grid-cols-2 gap-4 border-y border-border py-4 sm:grid-cols-4">
        <Stat label={copy.wordsSeen[locale]} value={String(summary.seen)} />
        <Stat label={copy.steady[locale]} value={String(summary.steady)} />
        <Stat label={copy.dayStreak[locale]} value={String(streak)} />
        <Stat label={copy.accuracy[locale]} value={percent(summary.accuracy)} />
        <Stat label={copy.grammarTitle[locale]} value={`${grammarCount} / ${course.grammar.length}`} />
        <Stat label={copy.particlesTitle[locale]} value={`${particleCount} / ${course.particles.length}`} />
      </dl>
      <p className="mt-3 text-sm text-muted-foreground tabular-nums">
        {xp} {copy.xp[locale]} · {summary.correct + summary.incorrect} {copy.reviews[locale]}
      </p>

      <h2 className="mt-10 font-display text-2xl">{copy.needsWork[locale]}</h2>
      {weak.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">{copy.weakEmpty[locale]}</p>
      ) : (
        <ul className="mt-3 divide-y divide-border border-y border-border">
          {weak.map((word) => (
            <li key={word.id}>
              <Link to="/words/$wordId" params={{ wordId: word.id }} className="flex min-h-14 items-center gap-4 py-3">
                <span lang="ja" className="w-24 font-display text-2xl">
                  {word.kanji}
                </span>
                <span className="text-sm text-muted-foreground">{word.meaning[locale]}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {grammarRows.length === 0 ? null : (
        <>
          <h2 className="mt-10 font-display text-2xl">{copy.grammarTitle[locale]}</h2>
          <ul className="mt-3 divide-y divide-border border-y border-border">
            {grammarRows.map((point) => (
              <li key={point.id}>
                <Link to="/grammar/$pointId" params={{ pointId: point.id }} className="flex min-h-14 items-center gap-4 py-3">
                  <span className="w-8 text-xs tabular-nums text-muted-foreground">{point.number}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block">{point.title[locale]}</span>
                    <span lang="ja" className="block text-sm text-muted-foreground">{point.pattern}</span>
                  </span>
                  {grammarDone[point.id] ? <span className="text-xs text-muted-foreground">{copy.done[locale]}</span> : null}
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}

      {particleRows.length === 0 ? null : (
        <>
          <h2 className="mt-10 font-display text-2xl">{copy.particlesTitle[locale]}</h2>
          <ul className="mt-3 divide-y divide-border border-y border-border">
            {particleRows.map((item) => (
              <li key={item.id}>
                <Link to="/particles/$particleId" params={{ particleId: item.id }} className="flex min-h-14 items-center gap-4 py-3">
                  <span lang="ja" className="w-10 font-display text-2xl">{item.mark}</span>
                  <span className="min-w-0 flex-1">{item.title[locale]}</span>
                  {particlesDone[item.id] ? <span className="text-xs text-muted-foreground">{copy.done[locale]}</span> : null}
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}

      <h2 className="mt-10 font-display text-2xl">{copy.attempts[locale]}</h2>
      {attempts.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">{copy.noAttempts[locale]}</p>
      ) : (
        <ul className="mt-3 divide-y divide-border border-t border-border">
          {attempts.map((attempt) => (
            <li key={attempt.nonce} className="flex items-center justify-between gap-3 py-3 text-sm">
              <span>{titleFor(attempt, locale, course)}</span>
              <span className="tabular-nums text-muted-foreground">
                {attempt.score}/{attempt.total}
              </span>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-12 border-t border-border pt-8">
        <h2 className="font-display text-2xl">{copy.saveFile[locale]}</h2>
        <p className="mt-2 max-w-xl text-sm text-muted-foreground">{copy.saveHint[locale]}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button
            variant="outline"
            onClick={() => {
              downloadBackup();
              setNotice(copy.saved[locale]);
              setPending(null);
            }}
          >
            {copy.saveFile[locale]}
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              setNotice(null);
              fileRef.current?.click();
            }}
          >
            {copy.loadFile[locale]}
          </Button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (!file) return;
              const reader = new FileReader();
              reader.onload = () => {
                const parsed = parseBackup(String(reader.result ?? ""));
                if (!parsed.ok) {
                  setPending(null);
                  setNotice(copy.loadInvalid[locale]);
                  return;
                }
                setPending(parsed.data);
                setNotice(copy.loadConfirm[locale]);
              };
              reader.readAsText(file);
            }}
          />
        </div>
        {pending ? (
          <div className="mt-3 flex flex-wrap gap-2">
            <Button
              onClick={() => {
                applyBackup(pending);
                setPending(null);
                setNotice(copy.loaded[locale]);
              }}
            >
              {copy.loadFile[locale]}
            </Button>
            <Button variant="ghost" onClick={() => { setPending(null); setNotice(null); }}>
              {copy.cancel[locale]}
            </Button>
          </div>
        ) : null}
        {notice ? <p className="mt-2 text-sm text-muted-foreground">{notice}</p> : null}
      </div>

      <div className="mt-8">
        {armed ? (
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              onClick={() => {
                reset();
                setArmed(false);
              }}
            >
              {copy.resetYes[locale]}
            </Button>
            <Button variant="ghost" onClick={() => setArmed(false)}>
              {copy.cancel[locale]}
            </Button>
          </div>
        ) : (
          <Button variant="ghost" onClick={() => setArmed(true)}>
            {copy.reset[locale]}
          </Button>
        )}
        {armed ? <p className="mt-2 text-sm text-muted-foreground">{copy.resetConfirm[locale]}</p> : null}
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-1 font-display text-3xl tabular-nums">{value}</dd>
    </div>
  );
}
