import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import type { Article } from "@/lib/content/articles";
import type { Assessment } from "@/lib/content/assessments";
import type { GrammarPoint } from "@/lib/content/grammar";
import type { Particle } from "@/lib/content/particles";
import type { Locale, Localized, Question, Word } from "@/lib/content/types";
import { cmsCopy } from "./copy";
import { Field, QuestionFields, Trio } from "./fields";
import {
  blankArticle,
  blankAssessment,
  blankExample,
  blankGrammar,
  blankParticle,
  blankWord,
  blankBooleanQuestion,
  blankWriteQuestion,
  courseCatalog,
  downloadCourse,
  moveItem,
  parseCourseFile,
  type Course,
} from "./model";
import { activeCourse, useCms, type StudioCourse } from "./store";
import { useProgress } from "@/lib/store";

type View =
  | { name: "home" }
  | { name: "words" }
  | { name: "word"; id: string }
  | { name: "grammar" }
  | { name: "lesson"; id: string }
  | { name: "particles" }
  | { name: "particle"; id: string }
  | { name: "reading" }
  | { name: "article"; id: string }
  | { name: "sentences" }
  | { name: "sentence"; id: string }
  | { name: "tests" }
  | { name: "test"; id: string };

const button =
  "press inline-flex min-h-11 items-center justify-center rounded-full border border-border bg-card px-4 text-sm";
const primary = "press inline-flex min-h-11 items-center justify-center rounded-full bg-accent px-4 text-sm text-accent-foreground";

export function CmsApp() {
  const hydrated = useCms((state) => state.hydrated);
  useEffect(() => {
    void Promise.resolve(useCms.persist.rehydrate()).finally(() => {
      const locale = useCms.getState().locale as string;
      useCms.setState({ hydrated: true, locale: locale === "ja" ? "ja" : "zh" });
    });
  }, []);
  if (!hydrated) {
    return <p className="px-4 py-10 text-sm text-muted-foreground">Kotoba CMS</p>;
  }
  return <Studio />;
}

function section(view: View) {
  if (view.name === "word" || view.name === "words") return "words";
  if (view.name === "lesson" || view.name === "grammar") return "grammar";
  if (view.name === "particle" || view.name === "particles") return "particles";
  if (view.name === "article" || view.name === "reading") return "reading";
  if (view.name === "sentence" || view.name === "sentences") return "sentences";
  if (view.name === "test" || view.name === "tests") return "tests";
  return "home";
}

function Studio() {
  const locale = useCms((state) => state.locale);
  const setLocale = useCms((state) => state.setLocale);
  const courses = useCms((state) => state.courses);
  const activeId = useCms((state) => state.activeId);
  const setActive = useCms((state) => state.setActive);
  const active = courses.find((item) => item.id === activeId) ?? courses[0];
  const course = {
    words: active?.course.words ?? [],
    grammar: active?.course.grammar ?? [],
    particles: active?.course.particles ?? [],
    articles: active?.course.articles ?? [],
    sentences: active?.course.sentences ?? [],
    assessments: active?.course.assessments ?? [],
  };
  const updatedAt = useCms((state) => state.updatedAt);
  const resetCourse = useCms((state) => state.resetCourse);
  const [view, setView] = useState<View>({ name: "home" });
  const [notice, setNotice] = useState<string | null>(null);
  const [pending, setPending] = useState<StudioCourse | null>(null);
  const [resetArmed, setResetArmed] = useState(false);

  return (
    <div className="mx-auto min-h-dvh w-full max-w-5xl px-4 py-6 md:px-8 md:py-10">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
        <div>
          <p className="text-xs font-medium tracking-widest text-muted-foreground">{cmsCopy.kicker[locale]}</p>
          <h1 className="mt-1 font-display text-4xl font-medium tracking-tight">{cmsCopy.brand[locale]}</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {courses.length > 0 && active ? (
            <select
              aria-label={cmsCopy.courses[locale]}
              value={active.id}
              onChange={(event) => {
                setActive(event.target.value);
                setView({ name: "home" });
                setPending(null);
                setResetArmed(false);
              }}
              className="h-11 max-w-40 rounded-lg border border-border bg-card px-2 text-sm"
            >
              {courses.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.title[locale] || item.id}
                </option>
              ))}
            </select>
          ) : null}
          <select
            aria-label="Language"
            value={locale}
            onChange={(event) => setLocale(event.target.value as Locale)}
            className="h-11 rounded-lg border border-border bg-card px-2 text-sm"
          >
            <option value="ja">日本語</option>
            <option value="zh">繁體</option>
          </select>
          {active ? (
            <button type="button" className={button} onClick={() => { downloadCourse(active); setNotice(`${active.id}.json · ${cmsCopy.saved[locale]}`); }}>
              {cmsCopy.exportFile[locale]}
            </button>
          ) : null}
          <label className={button}>
            {cmsCopy.importFile[locale]}
            <input
              type="file"
              accept="application/json,.json"
              className="sr-only"
              onChange={(event) => {
                const file = event.target.files?.[0];
                event.target.value = "";
                if (!file) return;
                const reader = new FileReader();
                reader.onload = () => {
                  const parsed = parseCourseFile(String(reader.result ?? ""), file.name);
                  if (!parsed.ok) {
                    setPending(null);
                    setNotice(cmsCopy.invalid[locale]);
                    return;
                  }
                  setPending({ id: parsed.id, title: parsed.title, course: parsed.course });
                  const exists = useCms.getState().courses.some((item) => item.id === parsed.id);
                  setNotice(`${parsed.id}.json · ${exists ? cmsCopy.importConfirm[locale] : cmsCopy.importAdd[locale]}`);
                };
                reader.readAsText(file);
              }}
            />
          </label>
          <Link to="/" className={button} onClick={() => { if (active) useProgress.getState().setCourse(active.id); }}>
            {cmsCopy.study[locale]}
          </Link>
        </div>
      </header>

      {active ? (
      <nav className="mt-4 flex gap-2 overflow-x-auto pb-1">
        {(
          [
            ["home", cmsCopy.overview[locale]],
            ["words", cmsCopy.words[locale]],
            ["grammar", cmsCopy.grammar[locale]],
            ["particles", cmsCopy.particles[locale]],
            ["reading", cmsCopy.read[locale]],
            ["sentences", cmsCopy.sentences[locale]],
            ["tests", cmsCopy.tests[locale]],
          ] as const
        ).map(([name, label]) => (
          <button
            key={name}
            type="button"
            className={section(view) === name ? primary : button}
            onClick={() => setView({ name } as View)}
          >
            {label}
          </button>
        ))}
      </nav>
      ) : null}
      {notice ? <p className="mt-4 text-sm text-muted-foreground">{notice}</p> : null}
      {pending ? (
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            className={primary}
            onClick={() => {
              useCms.getState().importCourse(pending);
              setPending(null);
              setNotice(cmsCopy.loaded[locale]);
              setView({ name: "home" });
            }}
          >
            {cmsCopy.importFile[locale]}
          </button>
          <button type="button" className={button} onClick={() => { setPending(null); setNotice(null); }}>
            {cmsCopy.cancel[locale]}
          </button>
        </div>
      ) : null}

      <div className="mt-8">
        {!active || view.name === "home" ? (
          <Home
            locale={locale}
            entry={active}
            updatedAt={updatedAt}
            resetArmed={resetArmed}
            onResetArm={setResetArmed}
            onReset={() => {
              resetCourse();
              setResetArmed(false);
            }}
            onCreated={() => {
              setNotice(cmsCopy.courseCreated[locale]);
              setView({ name: "home" });
            }}
          />
        ) : null}
        {active && view.name === "words" ? (
          <Collection
            locale={locale}
            addLabel={cmsCopy.newWord[locale]}
            onAdd={() => setView({ name: "word", id: "new" })}
            rows={course.words.map((word) => ({
              id: word.id,
              title: word.kanji || word.kana,
              meta: `${word.kana} · ${word.meaning[locale]}`,
            }))}
            onOpen={(id) => setView({ name: "word", id })}
            onMove={(index, direction) =>
              useCms.getState().updateCourse((current) => ({ ...current, words: moveItem(current.words, index, direction) }))
            }
          />
        ) : null}
        {active && view.name === "word" ? (
          <WordEditor locale={locale} id={view.id} onDone={() => setView({ name: "words" })} />
        ) : null}
        {active && view.name === "grammar" ? (
          <Collection
            locale={locale}
            addLabel={cmsCopy.newLesson[locale]}
            onAdd={() => setView({ name: "lesson", id: "new" })}
            rows={course.grammar.map((point) => ({
              id: point.id,
              title: `${point.number} ${point.title[locale]}`,
              meta: point.pattern,
            }))}
            onOpen={(id) => setView({ name: "lesson", id })}
            onMove={(index, direction) =>
              useCms.getState().updateCourse((current) => ({ ...current, grammar: moveItem(current.grammar, index, direction) }))
            }
          />
        ) : null}
        {active && view.name === "lesson" ? (
          <LessonEditor locale={locale} id={view.id} onDone={() => setView({ name: "grammar" })} />
        ) : null}
        {active && view.name === "particles" ? (
          <Collection
            locale={locale}
            addLabel={cmsCopy.newParticle[locale]}
            onAdd={() => setView({ name: "particle", id: "new" })}
            rows={course.particles.map((item) => ({
              id: item.id,
              title: `${item.mark} ${item.title[locale]}`.trim(),
              meta: item.pattern,
            }))}
            onOpen={(id) => setView({ name: "particle", id })}
            onMove={(index, direction) =>
              useCms.getState().updateCourse((current) => ({
                ...current,
                particles: moveItem(current.particles, index, direction),
              }))
            }
          />
        ) : null}
        {active && view.name === "particle" ? (
          <ParticleEditor locale={locale} id={view.id} onDone={() => setView({ name: "particles" })} />
        ) : null}
        {active && view.name === "reading" ? (
          <Collection
            locale={locale}
            addLabel={cmsCopy.newArticle[locale]}
            onAdd={() => setView({ name: "article", id: "new" })}
            rows={course.articles.map((item) => ({
              id: item.id,
              title: `${item.number} ${item.title[locale]}`.trim(),
              meta: item.summary[locale],
            }))}
            onOpen={(id) => setView({ name: "article", id })}
            onMove={(index, direction) =>
              useCms.getState().updateCourse((current) => ({
                ...current,
                articles: moveItem(current.articles, index, direction),
              }))
            }
          />
        ) : null}
        {active && view.name === "article" ? (
          <ArticleEditor locale={locale} id={view.id} onDone={() => setView({ name: "reading" })} />
        ) : null}
        {active && view.name === "sentences" ? (
          <Collection
            locale={locale}
            addLabel={cmsCopy.newSentence[locale]}
            onAdd={() => setView({ name: "sentence", id: "new" })}
            rows={course.sentences.map((item) => ({
              id: item.id,
              title: item.prompt[locale] || item.id,
              meta: item.kind,
            }))}
            onOpen={(id) => setView({ name: "sentence", id })}
            onMove={(index, direction) =>
              useCms.getState().updateCourse((current) => ({
                ...current,
                sentences: moveItem(current.sentences, index, direction),
              }))
            }
          />
        ) : null}
        {active && view.name === "sentence" ? (
          <SentenceEditor locale={locale} id={view.id} onDone={() => setView({ name: "sentences" })} />
        ) : null}
        {active && view.name === "tests" ? (
          <Collection
            locale={locale}
            addLabel={cmsCopy.newTest[locale]}
            onAdd={() => setView({ name: "test", id: "new" })}
            rows={course.assessments.map((item) => ({
              id: item.id,
              title: item.title[locale],
              meta: `${item.kind} · ${item.questions.length}`,
            }))}
            onOpen={(id) => setView({ name: "test", id })}
            onMove={(index, direction) =>
              useCms.getState().updateCourse((current) => ({
                ...current,
                assessments: moveItem(current.assessments, index, direction),
              }))
            }
          />
        ) : null}
        {active && view.name === "test" ? <TestEditor locale={locale} id={view.id} onDone={() => setView({ name: "tests" })} /> : null}
      </div>
    </div>
  );
}

function Home({
  locale,
  entry,
  updatedAt,
  resetArmed,
  onResetArm,
  onReset,
  onCreated,
}: {
  locale: Locale;
  entry: StudioCourse | undefined;
  updatedAt: string | null;
  resetArmed: boolean;
  onResetArm: (value: boolean) => void;
  onReset: () => void;
  onCreated: () => void;
}) {
  const [draftId, setDraftId] = useState("");
  const [titleJa, setTitleJa] = useState("");
  const [titleZh, setTitleZh] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [deleteArmed, setDeleteArmed] = useState(false);
  const course = entry
    ? {
        ...entry.course,
        particles: entry.course.particles ?? [],
        articles: entry.course.articles ?? [],
      }
    : null;
  const published = entry ? courseCatalog.some((item) => item.id === entry.id) : false;
  return (
    <div>
      <p className="max-w-2xl text-muted-foreground">{cmsCopy.lead[locale]}</p>
      {entry && course ? (
        <>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <label className="block text-sm">
              <span className="text-muted-foreground">{cmsCopy.courseTitleJa[locale]}</span>
              <input
                value={entry.title.ja}
                maxLength={80}
                onChange={(event) => useCms.getState().renameCourse({ ...entry.title, ja: event.target.value })}
                className="mt-1 h-11 w-full rounded-lg border border-border bg-card px-3"
              />
            </label>
            <label className="block text-sm">
              <span className="text-muted-foreground">{cmsCopy.courseTitleZh[locale]}</span>
              <input
                value={entry.title.zh}
                maxLength={80}
                onChange={(event) => useCms.getState().renameCourse({ ...entry.title, zh: event.target.value })}
                className="mt-1 h-11 w-full rounded-lg border border-border bg-card px-3"
              />
            </label>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            {cmsCopy.courseId[locale]} · {entry.id}.json
          </p>
          <dl className="mt-6 grid grid-cols-2 gap-4 border-y border-border py-4 sm:grid-cols-3">
            {(
              [
                [cmsCopy.words[locale], course.words.length],
                [cmsCopy.grammar[locale], course.grammar.length],
                [cmsCopy.particles[locale], course.particles.length],
                [cmsCopy.read[locale], course.articles.length],
                [cmsCopy.sentences[locale], course.sentences.length],
                [cmsCopy.tests[locale], course.assessments.length],
              ] as const
            ).map(([label, value]) => (
              <div key={label}>
                <dt className="text-xs text-muted-foreground">{label}</dt>
                <dd className="mt-1 font-display text-3xl tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-sm text-muted-foreground">
            {updatedAt ? `${cmsCopy.updated[locale]} · ${updatedAt.slice(0, 16).replace("T", " ")}` : cmsCopy.never[locale]}
          </p>
        </>
      ) : null}
      <form
        className="mt-8 grid gap-3 border-t border-border pt-6 sm:grid-cols-[8rem_1fr_1fr_auto]"
        onSubmit={(event) => {
          event.preventDefault();
          const result = useCms.getState().createCourse(draftId, {
            ja: titleJa.trim() || draftId.trim().toLowerCase(),
            zh: titleZh.trim() || titleJa.trim() || draftId.trim().toLowerCase(),
          });
          if (result === "invalid") {
            setError(cmsCopy.courseIdInvalid[locale]);
            return;
          }
          if (result === "taken") {
            setError(cmsCopy.courseIdTaken[locale]);
            return;
          }
          setDraftId("");
          setTitleJa("");
          setTitleZh("");
          setError(null);
          onCreated();
        }}
      >
        <label className="block text-sm">
          <span className="text-muted-foreground">{cmsCopy.courseId[locale]}</span>
          <input
            value={draftId}
            maxLength={40}
            placeholder="n4"
            onChange={(event) => setDraftId(event.target.value)}
            className="mt-1 h-11 w-full rounded-lg border border-border bg-card px-3"
          />
        </label>
        <label className="block text-sm">
          <span className="text-muted-foreground">{cmsCopy.courseTitleJa[locale]}</span>
          <input
            value={titleJa}
            maxLength={80}
            onChange={(event) => setTitleJa(event.target.value)}
            className="mt-1 h-11 w-full rounded-lg border border-border bg-card px-3"
          />
        </label>
        <label className="block text-sm">
          <span className="text-muted-foreground">{cmsCopy.courseTitleZh[locale]}</span>
          <input
            value={titleZh}
            maxLength={80}
            onChange={(event) => setTitleZh(event.target.value)}
            className="mt-1 h-11 w-full rounded-lg border border-border bg-card px-3"
          />
        </label>
        <button type="submit" className={`${primary} sm:self-end`}>
          {cmsCopy.newCourse[locale]}
        </button>
      </form>
      {error ? <p className="mt-2 text-sm text-danger">{error}</p> : null}
      {entry ? (
      <div className="mt-8 flex flex-wrap gap-2">
        {resetArmed ? (
          <>
            <button type="button" className={primary} onClick={onReset}>
              {published ? cmsCopy.reset[locale] : cmsCopy.resetEmpty[locale]}
            </button>
            <button type="button" className={button} onClick={() => onResetArm(false)}>
              {cmsCopy.cancel[locale]}
            </button>
          </>
        ) : (
          <button type="button" className={button} onClick={() => onResetArm(true)}>
            {published ? cmsCopy.reset[locale] : cmsCopy.resetEmpty[locale]}
          </button>
        )}
        {deleteArmed ? (
          <>
            <button
              type="button"
              className={primary}
              onClick={() => {
                useCms.getState().removeCourse(entry.id);
                setDeleteArmed(false);
              }}
            >
              {cmsCopy.deleteCourse[locale]}
            </button>
            <button type="button" className={button} onClick={() => setDeleteArmed(false)}>
              {cmsCopy.cancel[locale]}
            </button>
          </>
        ) : (
          <button type="button" className={button} onClick={() => setDeleteArmed(true)}>
            {cmsCopy.deleteCourse[locale]}
          </button>
        )}
      </div>
      ) : null}
      {resetArmed ? (
        <p className="mt-2 text-sm text-muted-foreground">
          {published ? cmsCopy.resetConfirm[locale] : cmsCopy.resetEmptyConfirm[locale]}
        </p>
      ) : null}
      {deleteArmed ? <p className="mt-2 text-sm text-muted-foreground">{cmsCopy.deleteCourseConfirm[locale]}</p> : null}
    </div>
  );
}

function Collection({
  locale,
  rows,
  addLabel,
  onAdd,
  onOpen,
  onMove,
}: {
  locale: Locale;
  rows: { id: string; title: string; meta: string }[];
  addLabel: string;
  onAdd: () => void;
  onOpen: (id: string) => void;
  onMove: (index: number, direction: -1 | 1) => void;
}) {
  const [query, setQuery] = useState("");
  const visible = rows
    .map((row, index) => ({ ...row, index }))
    .filter((row) => `${row.title} ${row.meta} ${row.id}`.toLowerCase().includes(query.toLowerCase()));
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <input
          className="h-11 min-w-48 flex-1 rounded-lg border border-border bg-card px-3 text-sm"
          placeholder={cmsCopy.search[locale]}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <button type="button" className={primary} onClick={onAdd}>
          {addLabel}
        </button>
      </div>
      <ul className="mt-4 divide-y divide-border border-y border-border">
        {visible.map((row) => (
          <li key={row.id} className="flex items-center gap-3 py-3">
            <button type="button" className="min-w-0 flex-1 text-left" onClick={() => onOpen(row.id)}>
              <span className="block font-display text-2xl">{row.title}</span>
              <span className="block text-sm text-muted-foreground">{row.meta}</span>
            </button>
            <button type="button" className={button} onClick={() => onMove(row.index, -1)} aria-label={cmsCopy.up[locale]}>
              {cmsCopy.up[locale]}
            </button>
            <button type="button" className={button} onClick={() => onMove(row.index, 1)} aria-label={cmsCopy.down[locale]}>
              {cmsCopy.down[locale]}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function EditorBar({
  locale,
  onBack,
  onSave,
  onDelete,
}: {
  locale: Locale;
  onBack: () => void;
  onSave: () => void;
  onDelete?: () => void;
}) {
  return (
    <div className="mb-6 flex flex-wrap gap-2">
      <button type="button" className={button} onClick={onBack}>
        {cmsCopy.back[locale]}
      </button>
      <button type="button" className={primary} onClick={onSave}>
        {cmsCopy.save[locale]}
      </button>
      {onDelete ? (
        <button type="button" className={button} onClick={onDelete}>
          {cmsCopy.remove[locale]}
        </button>
      ) : null}
    </div>
  );
}

function useDraftError(locale: Locale) {
  const [error, setError] = useState<string | null>(null);
  function guard(id: string, taken: boolean) {
    if (!id.trim()) {
      setError(cmsCopy.required[locale]);
      return false;
    }
    if (taken) {
      setError(cmsCopy.duplicate[locale]);
      return false;
    }
    setError(null);
    return true;
  }
  return { error, guard };
}

function WordEditor({ locale, id, onDone }: { locale: Locale; id: string; onDone: () => void }) {
  const existing = useCms((state) => activeCourse(state).words.find((word) => word.id === id));
  const [draft, setDraft] = useState<Word>(existing ?? blankWord());
  const { error, guard } = useDraftError(locale);
  function save() {
    const words = activeCourse(useCms.getState()).words;
    const taken = words.some((word) => word.id === draft.id && word.id !== id);
    if (!guard(draft.id, taken)) return;
    useCms.getState().updateCourse((course) => ({
      ...course,
      words: id === "new" ? [...course.words, draft] : course.words.map((word) => (word.id === id ? draft : word)),
    }));
    onDone();
  }
  return (
    <div className="grid gap-4">
      <EditorBar
        locale={locale}
        onBack={onDone}
        onSave={save}
        onDelete={
          id === "new"
            ? undefined
            : () => {
                useCms.getState().updateCourse((course) => ({
                  ...course,
                  words: course.words.filter((word) => word.id !== id),
                }));
                onDone();
              }
        }
      />
      {error ? <p className="text-sm text-danger">{error}</p> : null}
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label={cmsCopy.id[locale]} value={draft.id} onChange={(next) => setDraft({ ...draft, id: next.trim() })} />
        <label className="block text-sm">
          <span className="text-muted-foreground">{cmsCopy.pos[locale]}</span>
          <select
            className="mt-1 h-11 w-full rounded-lg border border-border bg-card px-3 text-sm"
            value={draft.pos}
            onChange={(event) => setDraft({ ...draft, pos: event.target.value as Word["pos"] })}
          >
            <option value="noun">{cmsCopy.noun[locale]}</option>
            <option value="verb">{cmsCopy.verb[locale]}</option>
            <option value="adjective">{cmsCopy.adjective[locale]}</option>
            <option value="adverb">{cmsCopy.adverb[locale]}</option>
          </select>
        </label>
        <Field label={cmsCopy.japanese[locale]} value={draft.kanji} onChange={(kanji) => setDraft({ ...draft, kanji })} />
        <Field label={cmsCopy.reading[locale]} value={draft.kana} onChange={(kana) => setDraft({ ...draft, kana })} />
        <Field label={cmsCopy.romaji[locale]} value={draft.romaji} onChange={(romaji) => setDraft({ ...draft, romaji })} />
        {draft.pos === "verb" ? (
          <label className="block text-sm">
            <span className="text-muted-foreground">{cmsCopy.classLabel[locale]}</span>
            <select
              className="mt-1 h-11 w-full rounded-lg border border-border bg-card px-3 text-sm"
              value={draft.verbClass ?? "godan"}
              onChange={(event) => setDraft({ ...draft, verbClass: event.target.value as Word["verbClass"] })}
            >
              <option value="godan">godan</option>
              <option value="ichidan">ichidan</option>
              <option value="irregular">irregular</option>
            </select>
          </label>
        ) : null}
        {draft.pos === "verb" ? (
          <label className="block text-sm">
            <span className="text-muted-foreground">{cmsCopy.transitivity[locale]}</span>
            <select
              className="mt-1 h-11 w-full rounded-lg border border-border bg-card px-3 text-sm"
              value={draft.transitivity ?? ""}
              onChange={(event) => {
                const value = event.target.value;
                setDraft({
                  ...draft,
                  transitivity:
                    value === "intransitive" || value === "transitive" || value === "both" ? value : undefined,
                });
              }}
            >
              <option value="">—</option>
              <option value="intransitive">自動詞</option>
              <option value="transitive">他動詞</option>
              <option value="both">自他</option>
            </select>
          </label>
        ) : null}
        {draft.pos === "adjective" ? (
          <label className="block text-sm">
            <span className="text-muted-foreground">{cmsCopy.classLabel[locale]}</span>
            <select
              className="mt-1 h-11 w-full rounded-lg border border-border bg-card px-3 text-sm"
              value={draft.adjKind ?? "i"}
              onChange={(event) => setDraft({ ...draft, adjKind: event.target.value as Word["adjKind"] })}
            >
              <option value="i">い</option>
              <option value="na">な</option>
            </select>
          </label>
        ) : null}
      </div>
      <Trio label={cmsCopy.meaning[locale]} value={draft.meaning} onChange={(meaning) => setDraft({ ...draft, meaning })} />
      <Trio
        label={cmsCopy.note[locale]}
        value={draft.note ?? { ja: "", zh: "" }}
        onChange={(note) => setDraft({ ...draft, note })}
        area
      />
      <Examples locale={locale} examples={draft.examples} onChange={(examples) => setDraft({ ...draft, examples })} />
    </div>
  );
}

function Examples({
  locale,
  examples,
  onChange,
}: {
  locale: Locale;
  examples: Word["examples"];
  onChange: (examples: Word["examples"]) => void;
}) {
  return (
    <div className="grid gap-3">
      <p className="text-sm text-muted-foreground">{cmsCopy.examples[locale]}</p>
      {examples.map((example, index) => (
        <div key={index} className="grid gap-3 rounded-xl border border-border p-3">
          <Field
            label={cmsCopy.japanese[locale]}
            value={example.jp}
            onChange={(jp) => onChange(examples.map((item, itemIndex) => (itemIndex === index ? { ...item, jp } : item)))}
          />
          <Field
            label={cmsCopy.reading[locale]}
            value={example.kana}
            onChange={(kana) => onChange(examples.map((item, itemIndex) => (itemIndex === index ? { ...item, kana } : item)))}
          />
          <Trio
            label={cmsCopy.meaning[locale]}
            value={example.gloss}
            onChange={(gloss) => onChange(examples.map((item, itemIndex) => (itemIndex === index ? { ...item, gloss } : item)))}
          />
        </div>
      ))}
      <button type="button" className={button} onClick={() => onChange([...examples, blankExample()])}>
        {cmsCopy.add[locale]}
      </button>
    </div>
  );
}

function Paragraphs({
  locale,
  paragraphs,
  onChange,
}: {
  locale: Locale;
  paragraphs: Article["paragraphs"];
  onChange: (paragraphs: Article["paragraphs"]) => void;
}) {
  return (
    <div className="grid gap-3">
      <p className="text-sm text-muted-foreground">{cmsCopy.paragraphs[locale]}</p>
      {paragraphs.map((paragraph, index) => (
        <div key={index} className="grid gap-3 rounded-xl border border-border p-3">
          <Field
            label={cmsCopy.japanese[locale]}
            area
            value={paragraph.jp}
            onChange={(jp) => onChange(paragraphs.map((item, itemIndex) => (itemIndex === index ? { ...item, jp } : item)))}
          />
          <Field
            label={cmsCopy.reading[locale]}
            area
            value={paragraph.kana}
            onChange={(kana) => onChange(paragraphs.map((item, itemIndex) => (itemIndex === index ? { ...item, kana } : item)))}
          />
          <Trio
            label={cmsCopy.meaning[locale]}
            value={paragraph.gloss}
            onChange={(gloss) => onChange(paragraphs.map((item, itemIndex) => (itemIndex === index ? { ...item, gloss } : item)))}
            area
          />
          {paragraphs.length > 1 ? (
            <button
              type="button"
              className={button}
              onClick={() => onChange(paragraphs.filter((_, itemIndex) => itemIndex !== index))}
            >
              {cmsCopy.remove[locale]}
            </button>
          ) : null}
        </div>
      ))}
      <button type="button" className={button} onClick={() => onChange([...paragraphs, blankExample()])}>
        {cmsCopy.add[locale]}
      </button>
    </div>
  );
}

function LessonEditor({ locale, id, onDone }: { locale: Locale; id: string; onDone: () => void }) {
  const existing = useCms((state) => activeCourse(state).grammar.find((point) => point.id === id));
  const [draft, setDraft] = useState<GrammarPoint>(existing ?? blankGrammar());
  const { error, guard } = useDraftError(locale);
  return (
    <div className="grid gap-4">
      <EditorBar
        locale={locale}
        onBack={onDone}
        onSave={() => {
          const taken = activeCourse(useCms.getState()).grammar.some((point) => point.id === draft.id && point.id !== id);
          if (!guard(draft.id, taken)) return;
          useCms.getState().updateCourse((course) => ({
            ...course,
            grammar: id === "new" ? [...course.grammar, draft] : course.grammar.map((point) => (point.id === id ? draft : point)),
          }));
          onDone();
        }}
        onDelete={
          id === "new"
            ? undefined
            : () => {
                useCms.getState().updateCourse((course) => ({
                  ...course,
                  grammar: course.grammar.filter((point) => point.id !== id),
                }));
                onDone();
              }
        }
      />
      {error ? <p className="text-sm text-danger">{error}</p> : null}
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label={cmsCopy.id[locale]} value={draft.id} onChange={(next) => setDraft({ ...draft, id: next.trim() })} />
        <Field label="#" value={draft.number} onChange={(number) => setDraft({ ...draft, number })} />
      </div>
      <Field label={cmsCopy.pattern[locale]} value={draft.pattern} onChange={(pattern) => setDraft({ ...draft, pattern })} />
      <Trio label={cmsCopy.title[locale]} value={draft.title} onChange={(title) => setDraft({ ...draft, title })} />
      <Trio label={cmsCopy.summary[locale]} value={draft.summary} onChange={(summary) => setDraft({ ...draft, summary })} area />
      <Trio label={cmsCopy.explanation[locale]} value={draft.explanation} onChange={(explanation) => setDraft({ ...draft, explanation })} area />
      <Examples locale={locale} examples={draft.examples} onChange={(examples) => setDraft({ ...draft, examples })} />
      <QuestionStack
        locale={locale}
        items={draft.drills}
        onChange={(drills) => setDraft({ ...draft, drills })}
      />
    </div>
  );
}

function ParticleEditor({ locale, id, onDone }: { locale: Locale; id: string; onDone: () => void }) {
  const existing = useCms((state) => activeCourse(state).particles.find((item) => item.id === id));
  const [draft, setDraft] = useState<Particle>(existing ?? blankParticle());
  const { error, guard } = useDraftError(locale);
  return (
    <div className="grid gap-4">
      <EditorBar
        locale={locale}
        onBack={onDone}
        onSave={() => {
          const taken = activeCourse(useCms.getState()).particles.some((item) => item.id === draft.id && item.id !== id);
          if (!guard(draft.id, taken)) return;
          useCms.getState().updateCourse((course) => ({
            ...course,
            particles:
              id === "new" ? [...course.particles, draft] : course.particles.map((item) => (item.id === id ? draft : item)),
          }));
          onDone();
        }}
        onDelete={
          id === "new"
            ? undefined
            : () => {
                useCms.getState().updateCourse((course) => ({
                  ...course,
                  particles: course.particles.filter((item) => item.id !== id),
                }));
                onDone();
              }
        }
      />
      {error ? <p className="text-sm text-danger">{error}</p> : null}
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label={cmsCopy.id[locale]} value={draft.id} onChange={(next) => setDraft({ ...draft, id: next.trim() })} />
        <Field label="#" value={draft.number} onChange={(number) => setDraft({ ...draft, number })} />
        <Field label={cmsCopy.mark[locale]} value={draft.mark} onChange={(mark) => setDraft({ ...draft, mark })} />
        <Field label={cmsCopy.reading[locale]} value={draft.reading} onChange={(reading) => setDraft({ ...draft, reading })} />
      </div>
      <Field label={cmsCopy.pattern[locale]} value={draft.pattern} onChange={(pattern) => setDraft({ ...draft, pattern })} />
      <Trio label={cmsCopy.title[locale]} value={draft.title} onChange={(title) => setDraft({ ...draft, title })} />
      <Trio label={cmsCopy.summary[locale]} value={draft.summary} onChange={(summary) => setDraft({ ...draft, summary })} area />
      <Trio
        label={cmsCopy.explanation[locale]}
        value={draft.explanation}
        onChange={(explanation) => setDraft({ ...draft, explanation })}
        area
      />
      <Examples locale={locale} examples={draft.examples} onChange={(examples) => setDraft({ ...draft, examples })} />
      <QuestionStack locale={locale} items={draft.drills} onChange={(drills) => setDraft({ ...draft, drills })} />
    </div>
  );
}

function ArticleEditor({ locale, id, onDone }: { locale: Locale; id: string; onDone: () => void }) {
  const existing = useCms((state) => activeCourse(state).articles.find((item) => item.id === id));
  const [draft, setDraft] = useState<Article>(existing ?? blankArticle());
  const { error, guard } = useDraftError(locale);
  return (
    <div className="grid gap-4">
      <EditorBar
        locale={locale}
        onBack={onDone}
        onSave={() => {
          const taken = activeCourse(useCms.getState()).articles.some((item) => item.id === draft.id && item.id !== id);
          if (!guard(draft.id, taken)) return;
          useCms.getState().updateCourse((course) => ({
            ...course,
            articles:
              id === "new" ? [...course.articles, draft] : course.articles.map((item) => (item.id === id ? draft : item)),
          }));
          onDone();
        }}
        onDelete={
          id === "new"
            ? undefined
            : () => {
                useCms.getState().updateCourse((course) => ({
                  ...course,
                  articles: course.articles.filter((item) => item.id !== id),
                }));
                onDone();
              }
        }
      />
      {error ? <p className="text-sm text-danger">{error}</p> : null}
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label={cmsCopy.id[locale]} value={draft.id} onChange={(next) => setDraft({ ...draft, id: next.trim() })} />
        <Field label="#" value={draft.number} onChange={(number) => setDraft({ ...draft, number })} />
      </div>
      <Trio label={cmsCopy.title[locale]} value={draft.title} onChange={(title) => setDraft({ ...draft, title })} />
      <Trio label={cmsCopy.summary[locale]} value={draft.summary} onChange={(summary) => setDraft({ ...draft, summary })} area />
      <Paragraphs
        locale={locale}
        paragraphs={draft.paragraphs}
        onChange={(paragraphs) => setDraft({ ...draft, paragraphs })}
      />
      <QuestionStack
        locale={locale}
        items={draft.questions}
        onChange={(questions) => setDraft({ ...draft, questions })}
      />
    </div>
  );
}

function SentenceEditor({ locale, id, onDone }: { locale: Locale; id: string; onDone: () => void }) {
  const existing = useCms((state) => activeCourse(state).sentences.find((item) => item.id === id));
  const [draft, setDraft] = useState<Question>(existing ?? { ...blankWordQuestion() });
  const { error, guard } = useDraftError(locale);
  return (
    <div>
      <EditorBar
        locale={locale}
        onBack={onDone}
        onSave={() => {
          const taken = activeCourse(useCms.getState()).sentences.some((item) => item.id === draft.id && item.id !== id);
          if (!guard(draft.id, taken)) return;
          useCms.getState().updateCourse((course) => ({
            ...course,
            sentences:
              id === "new" ? [...course.sentences, draft] : course.sentences.map((item) => (item.id === id ? draft : item)),
          }));
          onDone();
        }}
        onDelete={
          id === "new"
            ? undefined
            : () => {
                useCms.getState().updateCourse((course) => ({
                  ...course,
                  sentences: course.sentences.filter((item) => item.id !== id),
                }));
                onDone();
              }
        }
      />
      {error ? <p className="text-sm text-danger">{error}</p> : null}
      <QuestionFields locale={locale} value={draft} onChange={setDraft} />
    </div>
  );
}

function blankWordQuestion(): Question {
  return {
    id: "",
    kind: "order",
    prompt: { ja: "", zh: "" },
    bank: ["", ""],
    answer: ["", ""],
    explain: { ja: "", zh: "" },
  };
}

function TestEditor({ locale, id, onDone }: { locale: Locale; id: string; onDone: () => void }) {
  const existing = useCms((state) => activeCourse(state).assessments.find((item) => item.id === id));
  const [draft, setDraft] = useState<Assessment>(existing ?? blankAssessment());
  const { error, guard } = useDraftError(locale);
  return (
    <div className="grid gap-4">
      <EditorBar
        locale={locale}
        onBack={onDone}
        onSave={() => {
          const taken = activeCourse(useCms.getState()).assessments.some((item) => item.id === draft.id && item.id !== id);
          if (!guard(draft.id, taken)) return;
          useCms.getState().updateCourse((course) => ({
            ...course,
            assessments:
              id === "new" ? [...course.assessments, draft] : course.assessments.map((item) => (item.id === id ? draft : item)),
          }));
          onDone();
        }}
        onDelete={
          id === "new"
            ? undefined
            : () => {
                useCms.getState().updateCourse((course) => ({
                  ...course,
                  assessments: course.assessments.filter((item) => item.id !== id),
                }));
                onDone();
              }
        }
      />
      {error ? <p className="text-sm text-danger">{error}</p> : null}
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label={cmsCopy.id[locale]} value={draft.id} onChange={(next) => setDraft({ ...draft, id: next.trim() })} />
        <label className="block text-sm">
          <span className="text-muted-foreground">{cmsCopy.kind[locale]}</span>
          <select
            className="mt-1 h-11 w-full rounded-lg border border-border bg-card px-3 text-sm"
            value={draft.kind}
            onChange={(event) => {
              const kind = event.target.value as Assessment["kind"];
              setDraft({ ...draft, kind, timed: kind === "exam" });
            }}
          >
            <option value="assignment">assignment</option>
            <option value="exam">exam</option>
          </select>
        </label>
        <Field
          label={cmsCopy.minutes[locale]}
          value={String(draft.minutes)}
          onChange={(minutes) => setDraft({ ...draft, minutes: Math.max(1, Number(minutes) || 1) })}
        />
        <label className="flex min-h-11 items-end gap-2 text-sm">
          <input
            type="checkbox"
            checked={draft.timed}
            onChange={(event) => setDraft({ ...draft, timed: event.target.checked })}
          />
          {cmsCopy.timed[locale]}
        </label>
      </div>
      <Trio label={cmsCopy.title[locale]} value={draft.title} onChange={(title) => setDraft({ ...draft, title })} />
      <Trio label={cmsCopy.blurb[locale]} value={draft.blurb} onChange={(blurb) => setDraft({ ...draft, blurb })} area />
      <QuestionStack locale={locale} items={draft.questions} onChange={(questions) => setDraft({ ...draft, questions })} />
    </div>
  );
}

function QuestionStack({
  locale,
  items,
  onChange,
}: {
  locale: Locale;
  items: Question[];
  onChange: (items: Question[]) => void;
}) {
  return (
    <div className="grid gap-4">
      <p className="text-sm text-muted-foreground">{cmsCopy.questions[locale]}</p>
      {items.map((item, index) => (
        <div key={index} className="rounded-xl border border-border p-3">
          <QuestionFields
            locale={locale}
            value={item}
            onChange={(next) => onChange(items.map((current, itemIndex) => (itemIndex === index ? next : current)))}
          />
          <button
            type="button"
            className={`${button} mt-3`}
            onClick={() => onChange(items.filter((_, itemIndex) => itemIndex !== index))}
          >
            {cmsCopy.remove[locale]}
          </button>
        </div>
      ))}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className={button}
          onClick={() =>
            onChange([
              ...items,
              {
                id: `q${items.length + 1}`,
                kind: "choice",
                prompt: { ja: "", zh: "" },
                choices: [
                  { id: "a", text: { ja: "", zh: "" } },
                  { id: "b", text: { ja: "", zh: "" } },
                ],
                answer: "a",
                explain: { ja: "", zh: "" },
              },
            ])
          }
        >
          {cmsCopy.choice[locale]}
        </button>
        <button
          type="button"
          className={button}
          onClick={() =>
            onChange([
              ...items,
              {
                id: `q${items.length + 1}`,
                kind: "order",
                prompt: { ja: "", zh: "" },
                bank: ["", ""],
                answer: ["", ""],
                explain: { ja: "", zh: "" },
              },
            ])
          }
        >
          {cmsCopy.reorder[locale]}
        </button>
        <button
          type="button"
          className={button}
          onClick={() => onChange([...items, blankBooleanQuestion(`q${items.length + 1}`)])}
        >
          {cmsCopy.booleanKind[locale]}
        </button>
        {(["dictate", "furigana", "translate"] as const).map((kind) => (
          <button
            key={kind}
            type="button"
            className={button}
            onClick={() => onChange([...items, blankWriteQuestion(`q${items.length + 1}`, kind)])}
          >
            {kind === "dictate" ? cmsCopy.dictate[locale] : kind === "furigana" ? cmsCopy.furigana[locale] : cmsCopy.translateBack[locale]}
          </button>
        ))}
      </div>
    </div>
  );
}
