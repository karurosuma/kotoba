import { useState } from "react";
import { copy } from "@/lib/copy";
import { speakJapanese } from "@/lib/speak";
import type { Example, Locale } from "@/lib/content/types";

export function ExampleSentence({
  example,
  locale,
  speak = true,
}: {
  example: Example;
  locale: Locale;
  speak?: boolean;
}) {
  const [kana, setKana] = useState(false);
  const [gloss, setGloss] = useState(true);
  return (
    <li className="py-4">
      <p lang="ja" className="font-display text-2xl">
        {example.jp}
      </p>
      {kana ? (
        <p lang="ja" className="mt-1 text-sm text-muted-foreground">
          {example.kana}
        </p>
      ) : null}
      {gloss ? <p className="mt-2 text-sm">{example.gloss[locale]}</p> : null}
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          aria-pressed={kana}
          onClick={() => setKana((value) => !value)}
          className={`press min-h-11 rounded-full border border-border px-4 text-sm ${kana ? "bg-secondary" : "bg-card"}`}
        >
          {kana ? copy.hideKana[locale] : copy.showKana[locale]}
        </button>
        <button
          type="button"
          aria-pressed={gloss}
          onClick={() => setGloss((value) => !value)}
          className={`press min-h-11 rounded-full border border-border px-4 text-sm ${gloss ? "bg-secondary" : "bg-card"}`}
        >
          {gloss ? copy.hideGloss[locale] : copy.showGloss[locale]}
        </button>
        {speak ? (
          <button
            type="button"
            onClick={() => speakJapanese(example.jp)}
            className="press min-h-11 rounded-full border border-border bg-card px-4 text-sm"
          >
            {copy.listen[locale]}
          </button>
        ) : null}
      </div>
    </li>
  );
}
