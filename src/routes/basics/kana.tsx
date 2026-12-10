import { Link, createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { dakuten, gojuon, tsuAndN, yoon, type Kana } from "@/lib/basics";
import { copy } from "@/lib/copy";
import { speakJapanese } from "@/lib/speak";
import { useProgress } from "@/lib/store";
import { cn } from "@/lib/cn";

export const Route = createFileRoute("/basics/kana")({
  component: KanaPage,
});

function Cell({ kana, kata, romaji }: { kana: Kana | null; kata: boolean; romaji: boolean }) {
  if (!kana) return <span />;
  const glyph = kata ? kana.kata : kana.hira;
  return (
    <button
      type="button"
      onClick={() => speakJapanese(kana.hira)}
      className="press flex min-h-14 flex-col items-center justify-center rounded-lg border border-border bg-card"
    >
      <span lang="ja" className="font-display text-2xl leading-none">
        {glyph}
      </span>
      {romaji ? <span className="mt-1 text-xs text-muted-foreground">{kana.romaji}</span> : null}
    </button>
  );
}

function KanaPage() {
  const locale = useProgress((state) => state.locale);
  const [kata, setKata] = useState(false);
  const [romaji, setRomaji] = useState(false);
  return (
    <div>
      <Link to="/basics" className="text-sm text-muted-foreground">
        {copy.back[locale]}
      </Link>
      <h1 className="mt-4 font-display text-4xl font-medium">{copy.basicsKana[locale]}</h1>
      <p className="mt-3 max-w-xl text-muted-foreground">{copy.basicsKanaLead[locale]}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setKata(false)}
          className={cn("press h-11 rounded-full border px-4 text-sm", !kata ? "border-accent bg-secondary" : "border-border")}
          aria-pressed={!kata}
        >
          {copy.kanaHiragana[locale]}
        </button>
        <button
          type="button"
          onClick={() => setKata(true)}
          className={cn("press h-11 rounded-full border px-4 text-sm", kata ? "border-accent bg-secondary" : "border-border")}
          aria-pressed={kata}
        >
          {copy.kanaKatakana[locale]}
        </button>
        <button
          type="button"
          onClick={() => setRomaji((value) => !value)}
          className={cn("press h-11 rounded-full border px-4 text-sm", romaji ? "border-accent bg-secondary" : "border-border")}
          aria-pressed={romaji}
        >
          {copy.romaji[locale]}
        </button>
      </div>

      <section className="mt-10">
        <h2 className="font-display text-2xl">{copy.kanaGojuon[locale]}</h2>
        <div className="mt-3 grid grid-cols-5 gap-2">
          {gojuon.flat().map((kana, index) => (
            <Cell key={index} kana={kana} kata={kata} romaji={romaji} />
          ))}
          <Cell kana={tsuAndN} kata={kata} romaji={romaji} />
        </div>
        <p className="mt-3 max-w-xl text-sm text-muted-foreground">{copy.kanaOld[locale]}</p>
      </section>

      <section className="mt-10">
        <h2 className="font-display text-2xl">{copy.kanaDakuten[locale]}</h2>
        <div className="mt-3 grid grid-cols-5 gap-2">
          {dakuten.flat().map((kana) => (
            <Cell key={kana.hira} kana={kana} kata={kata} romaji={romaji} />
          ))}
        </div>
      </section>

      <section className="mt-10">
        <h2 className="font-display text-2xl">{copy.kanaYoon[locale]}</h2>
        <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
          {yoon.map((kana) => (
            <Cell key={kana.hira} kana={kana} kata={kata} romaji={romaji} />
          ))}
        </div>
      </section>
    </div>
  );
}
