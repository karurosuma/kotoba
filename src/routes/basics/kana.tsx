import { Link, createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { KanaWriter } from "@/components/kana-writer";
import { dakuten, gojuon, tsuAndN, yoon, type Kana } from "@/lib/basics";
import { copy } from "@/lib/copy";
import { speakJapanese } from "@/lib/speak";
import { useProgress } from "@/lib/store";
import { cn } from "@/lib/cn";

export const Route = createFileRoute("/basics/kana")({
  component: KanaPage,
});

function Cell({
  kana,
  kata,
  romaji,
  active,
  onPick,
}: {
  kana: Kana | null;
  kata: boolean;
  romaji: boolean;
  active: boolean;
  onPick: (kana: Kana) => void;
}) {
  if (!kana) return <span />;
  const glyph = kata ? kana.kata : kana.hira;
  return (
    <button
      type="button"
      onClick={() => onPick(kana)}
      className={cn(
        "press flex min-h-14 flex-col items-center justify-center rounded-lg border bg-card",
        active ? "border-accent bg-secondary" : "border-border",
      )}
      aria-pressed={active}
    >
      <span
        lang="ja"
        className={cn(
          "font-display leading-none whitespace-nowrap",
          glyph.length > 1 ? "text-[clamp(0.95rem,4.2vw,1.5rem)]" : "text-2xl",
        )}
      >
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
  const [picked, setPicked] = useState<Kana>(gojuon[0]?.[0] ?? tsuAndN);
  const [run, setRun] = useState(0);

  function pick(kana: Kana) {
    setPicked(kana);
    setRun((value) => value + 1);
    speakJapanese(kana.hira);
  }

  function replay() {
    setRun((value) => value + 1);
    speakJapanese(picked.hira);
  }

  const glyph = kata ? picked.kata : picked.hira;
  return (
    <div>
      <Link to="/basics" className="text-sm text-muted-foreground">
        {copy.back[locale]}
      </Link>
      <h1 className="mt-4 font-display text-4xl font-medium">{copy.basicsKana[locale]}</h1>
      <p className="mt-3 max-w-xl text-muted-foreground">{copy.basicsKanaLead[locale]}</p>
      <div className="-mx-4 mt-6 border-y border-border bg-background px-4 py-6 md:-mx-8 md:px-8">
        <button type="button" onClick={replay} className="mx-auto block w-full max-w-[min(100%,62vh)] text-center" aria-label={glyph}>
          <KanaWriter glyph={glyph} run={run} />
          <span className="mt-3 block text-lg text-muted-foreground">{picked.romaji}</span>
        </button>
        <p className="mt-3 text-center text-xs text-muted-foreground">
          <a href="https://kanjivg.tagaini.net" className="underline decoration-border underline-offset-2">
            KanjiVG
          </a>
        </p>
      </div>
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
            <Cell key={index} kana={kana} kata={kata} romaji={romaji} active={kana?.hira === picked.hira} onPick={pick} />
          ))}
          <Cell kana={tsuAndN} kata={kata} romaji={romaji} active={picked.hira === tsuAndN.hira} onPick={pick} />
        </div>
        <p className="mt-3 max-w-xl text-sm text-muted-foreground">{copy.kanaOld[locale]}</p>
      </section>

      <section className="mt-10">
        <h2 className="font-display text-2xl">{copy.kanaDakuten[locale]}</h2>
        <div className="mt-3 grid grid-cols-5 gap-2">
          {dakuten.flat().map((kana) => (
            <Cell key={kana.hira} kana={kana} kata={kata} romaji={romaji} active={picked.hira === kana.hira} onPick={pick} />
          ))}
        </div>
      </section>

      <section className="mt-10">
        <h2 className="font-display text-2xl">{copy.kanaYoon[locale]}</h2>
        <div className="mt-3 grid grid-cols-5 gap-2">
          {yoon.flatMap((kana, index) => {
            const slot = index % 3;
            const cell = (
              <Cell
                key={kana.hira}
                kana={kana}
                kata={kata}
                romaji={romaji}
                active={picked.hira === kana.hira}
                onPick={pick}
              />
            );
            if (slot === 0) return [cell];
            return [<span key={`${kana.hira}-gap`} />, cell];
          })}
        </div>
      </section>
    </div>
  );
}
