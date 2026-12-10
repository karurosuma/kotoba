import { Link, createFileRoute } from "@tanstack/react-router";
import { useCourse } from "@/cms/store";
import { copy } from "@/lib/copy";
import type { WordForm } from "@/lib/content/types";
import { adjectiveKind, verbVoice } from "@/lib/content/classify";
import { masteryLevel, useProgress, type Grade } from "@/lib/store";
import { Mastery, quietLinkClass } from "@/components/ui";

export const Route = createFileRoute("/words/$wordId")({
  component: WordPage,
});

const formLabel: Record<WordForm["id"], keyof typeof copy> = {
  dictionary: "formDictionary",
  masu: "formMasu",
  te: "formTe",
  nai: "formNai",
  ta: "formTa",
  ba: "formBa",
  volitional: "formVolitional",
  potential: "formPotential",
  imperative: "formImperative",
  passive: "formPassive",
  causative: "formCausative",
  prohibitive: "formProhibitive",
  passiveCausative: "formPassiveCausative",
  plain: "formPlain",
  negative: "formNegative",
  past: "formPast",
  connective: "formConnective",
};

function speak(text: string) {
  if (typeof window === "undefined" || !window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = "ja-JP";
  utter.rate = 0.92;
  window.speechSynthesis.speak(utter);
}

function WordPage() {
  const { wordId } = Route.useParams();
  const word = useCourse().words.find((item) => item.id === wordId);
  const locale = useProgress((state) => state.locale);
  const showRomaji = useProgress((state) => state.showRomaji);
  const stat = useProgress((state) => state.words[wordId]);
  const gradeWord = useProgress((state) => state.gradeWord);

  if (!word) {
    return (
      <div>
        <p>{copy.notFound[locale]}</p>
        <Link to="/words" className={`${quietLinkClass} mt-4`}>
          {copy.backWords[locale]}
        </Link>
      </div>
    );
  }

  const adj = adjectiveKind(word);
  const voice = verbVoice(word);
  const kind =
    word.verbClass === "godan"
      ? copy.godan[locale]
      : word.verbClass === "ichidan"
        ? copy.ichidan[locale]
        : word.verbClass === "irregular"
          ? copy.irregular[locale]
          : adj === "i"
            ? copy.adjI[locale]
            : adj === "na"
              ? copy.adjNa[locale]
              : null;
  const voiceLabel =
    voice === "intransitive"
      ? copy.intransitive[locale]
      : voice === "transitive"
        ? copy.transitive[locale]
        : voice === "both"
          ? copy.bothVoice[locale]
          : null;

  const grades: { id: Grade; label: string }[] = [
    { id: "again", label: copy.again[locale] },
    { id: "good", label: copy.good[locale] },
    { id: "easy", label: copy.easy[locale] },
  ];

  return (
    <article>
      <Link to="/words" className="text-sm text-muted-foreground">
        {copy.back[locale]}
      </Link>
      <p className="mt-4 text-xs font-medium tracking-widest text-muted-foreground">N5</p>
      <h1 lang="ja" className="mt-2 font-display text-6xl leading-none font-medium">
        {word.kanji}
      </h1>
      <p lang="ja" className="mt-3 text-lg text-muted-foreground">
        {word.kana}
        {showRomaji ? <span className="ml-2">{word.romaji}</span> : null}
      </p>
      <p className="mt-2 text-xl">{word.meaning[locale]}</p>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        {kind ? <span className="text-sm text-muted-foreground">{kind}</span> : null}
        {voiceLabel ? <span className="text-sm text-muted-foreground">{voiceLabel}</span> : null}
        <Mastery level={masteryLevel(stat)} />
        <button
          type="button"
          onClick={() => speak(word.kana)}
          className="press h-11 rounded-full border border-border px-4 text-sm"
        >
          {copy.listen[locale]}
        </button>
      </div>

      {word.note ? (
        <aside className="mt-8 rounded-xl border border-border bg-card p-4">
          <p className="text-xs font-medium tracking-widest text-muted-foreground">{copy.note[locale]}</p>
          <p className="mt-2 text-sm">{word.note[locale]}</p>
        </aside>
      ) : null}

      {word.forms ? (
        <section className="mt-10">
          <h2 className="font-display text-2xl">{copy.forms[locale]}</h2>
          <ul className="mt-3 divide-y divide-border border-t border-border">
            {word.forms.map((form) => (
              <li key={form.id} className="flex items-baseline justify-between gap-4 py-3">
                <span className="text-sm text-muted-foreground">{copy[formLabel[form.id]][locale]}</span>
                <span className="text-right">
                  <span lang="ja" className="block font-display text-xl">
                    {form.jp}
                  </span>
                  <span lang="ja" className="block text-xs text-muted-foreground">
                    {form.kana}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="mt-10">
        <h2 className="font-display text-2xl">{copy.examples[locale]}</h2>
        <ul className="mt-2 divide-y divide-border border-t border-border">
          {word.examples.map((example) => (
            <li key={example.jp} className="py-4">
              <p lang="ja" className="font-display text-2xl">
                {example.jp}
              </p>
              <p lang="ja" className="mt-1 text-sm text-muted-foreground">
                {example.kana}
              </p>
              <p className="mt-2 text-sm">{example.gloss[locale]}</p>
              <button
                type="button"
                onClick={() => speak(example.jp)}
                className="mt-2 text-sm text-muted-foreground underline-offset-4 hover:underline"
              >
                {copy.listen[locale]}
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-10">
        <h2 className="text-sm text-muted-foreground">{copy.gradePrompt[locale]}</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {grades.map((grade) => (
            <button
              key={grade.id}
              type="button"
              onClick={() => gradeWord(word.id, grade.id)}
              className="press h-11 rounded-full bg-secondary px-5 text-sm font-medium"
            >
              {grade.label}
            </button>
          ))}
        </div>
      </section>
    </article>
  );
}
