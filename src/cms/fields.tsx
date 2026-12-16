import type { Locale, Localized, Question } from "@/lib/content/types";
import { cmsCopy } from "./copy";
import { blankBooleanQuestion, blankChoiceQuestion, blankOrderQuestion, blankWriteQuestion, emptyLocalized } from "./model";

const inputClass =
  "mt-1 w-full rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

export function Field({
  label,
  value,
  onChange,
  area,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  area?: boolean;
}) {
  return (
    <label className="block text-sm">
      <span className="text-muted-foreground">{label}</span>
      {area ? (
        <textarea className={`${inputClass} min-h-24`} value={value} onChange={(event) => onChange(event.target.value)} />
      ) : (
        <input className={inputClass} value={value} onChange={(event) => onChange(event.target.value)} />
      )}
    </label>
  );
}

export function Trio({
  label,
  value,
  onChange,
  area,
}: {
  label: string;
  value: Localized;
  onChange: (value: Localized) => void;
  area?: boolean;
}) {
  const locales: Locale[] = ["ja", "zh"];
  return (
    <fieldset className="grid gap-3 sm:grid-cols-3">
      <legend className="mb-1 text-sm text-muted-foreground">{label}</legend>
      {locales.map((locale) => (
        <label key={locale} className="block text-sm">
          <span className="text-xs tracking-widest text-muted-foreground">{locale === "zh" ? "繁體" : "日本語"}</span>
          {area ? (
            <textarea
              className={`${inputClass} min-h-24`}
              value={value[locale]}
              onChange={(event) => onChange({ ...value, [locale]: event.target.value })}
            />
          ) : (
            <input
              className={inputClass}
              value={value[locale]}
              onChange={(event) => onChange({ ...value, [locale]: event.target.value })}
            />
          )}
        </label>
      ))}
    </fieldset>
  );
}

export function QuestionFields({
  locale,
  value,
  onChange,
}: {
  locale: Locale;
  value: Question;
  onChange: (value: Question) => void;
}) {
  return (
    <div className="grid gap-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label={cmsCopy.id[locale]} value={value.id} onChange={(id) => onChange({ ...value, id })} />
        <label className="block text-sm">
          <span className="text-muted-foreground">{cmsCopy.kind[locale]}</span>
          <select
            className={inputClass}
            value={value.kind}
            onChange={(event) => {
              const id = value.id || "item";
              const kind = event.target.value;
              if (kind === "order") onChange(blankOrderQuestion(id));
              else if (kind === "boolean") onChange(blankBooleanQuestion(id));
              else if (kind === "dictate" || kind === "furigana" || kind === "translate") onChange(blankWriteQuestion(id, kind));
              else onChange(blankChoiceQuestion(id));
            }}
          >
            <option value="choice">{cmsCopy.choice[locale]}</option>
            <option value="order">{cmsCopy.reorder[locale]}</option>
            <option value="dictate">{cmsCopy.dictate[locale]}</option>
            <option value="furigana">{cmsCopy.furigana[locale]}</option>
            <option value="translate">{cmsCopy.translateBack[locale]}</option>
            <option value="boolean">{cmsCopy.booleanKind[locale]}</option>
          </select>
        </label>
      </div>
      <Trio label={cmsCopy.prompt[locale]} value={value.prompt} onChange={(prompt) => onChange({ ...value, prompt })} area />
      {value.kind === "choice" ? (
        <>
          <Field
            label={cmsCopy.stimulus[locale]}
            value={value.stimulus ?? ""}
            onChange={(stimulus) => onChange({ ...value, stimulus: stimulus || undefined })}
          />
          <div className="grid gap-3">
            <p className="text-sm text-muted-foreground">{cmsCopy.choices[locale]}</p>
            {value.choices.map((choice, index) => (
              <div key={index} className="rounded-xl border border-border p-3">
                <Field
                  label={cmsCopy.id[locale]}
                  value={choice.id}
                  onChange={(id) => {
                    const choices = value.choices.map((item, itemIndex) => (itemIndex === index ? { ...item, id } : item));
                    onChange({ ...value, choices, answer: value.answer === choice.id ? id : value.answer });
                  }}
                />
                <div className="mt-3">
                  <Trio
                    label={cmsCopy.meaning[locale]}
                    value={choice.text}
                    onChange={(text) =>
                      onChange({
                        ...value,
                        choices: value.choices.map((item, itemIndex) => (itemIndex === index ? { ...item, text } : item)),
                      })
                    }
                  />
                </div>
              </div>
            ))}
            <button
              type="button"
              className="press min-h-11 self-start rounded-full border border-border px-4 text-sm"
              onClick={() =>
                onChange({
                  ...value,
                  choices: [...value.choices, { id: `c${value.choices.length + 1}`, text: emptyLocalized() }],
                })
              }
            >
              {cmsCopy.add[locale]}
            </button>
          </div>
          <label className="block text-sm">
            <span className="text-muted-foreground">{cmsCopy.answer[locale]}</span>
            <select className={inputClass} value={value.answer} onChange={(event) => onChange({ ...value, answer: event.target.value })}>
              {value.choices.map((choice) => (
                <option key={choice.id} value={choice.id}>
                  {choice.id}
                </option>
              ))}
            </select>
          </label>
        </>
      ) : value.kind === "boolean" ? (
        <div className="grid gap-3">
          <Field
            label={cmsCopy.passage[locale]}
            area
            value={value.stimulus ?? ""}
            onChange={(stimulus) => onChange({ ...value, stimulus: stimulus || undefined })}
          />
          <Trio
            label={cmsCopy.statement[locale]}
            value={value.statement}
            onChange={(statement) => onChange({ ...value, statement })}
            area
          />
          <label className="block text-sm">
            <span className="text-muted-foreground">{cmsCopy.answer[locale]}</span>
            <select
              className={inputClass}
              value={value.answer}
              onChange={(event) => onChange({ ...value, answer: event.target.value === "false" ? "false" : "true" })}
            >
              <option value="true">{cmsCopy.matches[locale]}</option>
              <option value="false">{cmsCopy.notMatch[locale]}</option>
            </select>
          </label>
        </div>
      ) : value.kind === "order" ? (
        <div className="grid gap-3 sm:grid-cols-2">
          <Field
            label={cmsCopy.pieces[locale]}
            area
            value={value.bank.join("\n")}
            onChange={(bank) => onChange({ ...value, bank: bank.split("\n") })}
          />
          <Field
            label={cmsCopy.order[locale]}
            area
            value={value.answer.join("\n")}
            onChange={(answer) => onChange({ ...value, answer: answer.split("\n") })}
          />
        </div>
      ) : (
        <div className="grid gap-3">
          {value.kind === "dictate" ? (
            <Field
              label={cmsCopy.speakText[locale]}
              value={value.speak ?? ""}
              onChange={(speak) => onChange({ ...value, speak })}
            />
          ) : null}
          {value.kind === "furigana" ? (
            <Field
              label={cmsCopy.kanjiPrompt[locale]}
              value={value.stimulus ?? ""}
              onChange={(stimulus) => onChange({ ...value, stimulus })}
            />
          ) : null}
          {value.kind === "translate" ? (
            <Trio
              label={cmsCopy.cue[locale]}
              value={value.cue ?? emptyLocalized()}
              onChange={(cue) => onChange({ ...value, cue })}
              area
            />
          ) : null}
          <Field label={cmsCopy.written[locale]} value={value.answer} onChange={(answer) => onChange({ ...value, answer })} />
          <Field
            label={cmsCopy.acceptLines[locale]}
            area
            value={(value.accept ?? []).join("\n")}
            onChange={(accept) => onChange({ ...value, accept: accept.split("\n").slice(0, 8) })}
          />
        </div>
      )}
      <Trio label={cmsCopy.explain[locale]} value={value.explain} onChange={(explain) => onChange({ ...value, explain })} area />
    </div>
  );
}
