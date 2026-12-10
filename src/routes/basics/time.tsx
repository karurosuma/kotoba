import { Link, createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { copy } from "@/lib/copy";
import { readHour } from "@/lib/numbers";
import { speakJapanese } from "@/lib/speak";
import { useProgress } from "@/lib/store";
import { cn } from "@/lib/cn";

export const Route = createFileRoute("/basics/time")({
  component: TimePage,
});

const funMinutes: { n: number; kana: string; alt?: string }[] = [
  { n: 2, kana: "にふん" },
  { n: 5, kana: "ごふん" },
  { n: 7, kana: "ななふん" },
  { n: 9, kana: "きゅうふん" },
];

const punMinutes: { n: number; kana: string; alt?: string }[] = [
  { n: 1, kana: "いっぷん" },
  { n: 3, kana: "さんぷん" },
  { n: 4, kana: "よんぷん" },
  { n: 6, kana: "ろっぷん" },
  { n: 8, kana: "はっぷん", alt: "はちふん" },
  { n: 10, kana: "じゅっぷん", alt: "じっぷん" },
  { n: 30, kana: "さんじゅっぷん" },
];

function HourCell({
  label,
  kana,
  spoken,
  active,
  onPick,
}: {
  label: string;
  kana: string;
  spoken: string;
  active: boolean;
  onPick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={() => {
        onPick();
        speakJapanese(spoken);
      }}
      className={cn(
        "press flex aspect-square flex-col items-center justify-center rounded-lg border px-1",
        active ? "border-accent bg-secondary" : "border-border bg-card",
      )}
    >
      <span className="font-display text-xl leading-none tabular-nums">{label}</span>
      <span lang="ja" className="mt-1 text-center text-[10px] leading-tight text-muted-foreground">
        {kana}
      </span>
    </button>
  );
}

function TimePage() {
  const locale = useProgress((state) => state.locale);
  const [mode, setMode] = useState<"12" | "24">("12");
  const [picked, setPicked] = useState("7");

  return (
    <div>
      <Link to="/basics" className="text-sm text-muted-foreground">
        {copy.back[locale]}
      </Link>
      <h1 className="mt-4 font-display text-4xl font-medium">{copy.basicsTime[locale]}</h1>
      <p className="mt-3 max-w-xl text-muted-foreground">{copy.basicsTimeLead[locale]}</p>
      <div className="mt-4 flex gap-2">
        <button
          type="button"
          onClick={() => setMode("12")}
          className={cn("press h-11 rounded-full border px-4 text-sm", mode === "12" ? "border-accent bg-secondary" : "border-border")}
          aria-pressed={mode === "12"}
        >
          {copy.clock12[locale]}
        </button>
        <button
          type="button"
          onClick={() => setMode("24")}
          className={cn("press h-11 rounded-full border px-4 text-sm", mode === "24" ? "border-accent bg-secondary" : "border-border")}
          aria-pressed={mode === "24"}
        >
          {copy.clock24[locale]}
        </button>
      </div>

      {mode === "24" ? (
        <div className="mt-8 grid max-w-lg grid-cols-4 gap-2 sm:grid-cols-6">
          {Array.from({ length: 24 }, (_, hour) => {
            const kana = `${readHour(hour)}じ`;
            const id = `h${hour}`;
            return (
              <HourCell
                key={id}
                label={String(hour)}
                kana={kana}
                spoken={kana}
                active={picked === id}
                onPick={() => setPicked(id)}
              />
            );
          })}
        </div>
      ) : (
        <div className="mt-8 grid max-w-3xl gap-8 md:grid-cols-2">
          {(["am", "pm"] as const).map((half) => (
            <section key={half}>
              <h2 className="font-display text-2xl">
                {copy[half][locale]}
                <span lang="ja" className="ml-2 text-base text-muted-foreground">
                  {half === "am" ? "ごぜん" : "ごご"}
                </span>
              </h2>
              <div className="mt-3 grid grid-cols-4 gap-2">
                {Array.from({ length: 12 }, (_, index) => {
                  const hour = index + 1;
                  const kana = `${readHour(hour)}じ`;
                  const id = `${half}${hour}`;
                  return (
                    <HourCell
                      key={id}
                      label={String(hour)}
                      kana={kana}
                      spoken={`${half === "am" ? "ごぜん" : "ごご"}${kana}`}
                      active={picked === id}
                      onPick={() => setPicked(id)}
                    />
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}

      <section className="mt-12">
        <h2 className="font-display text-2xl">{copy.timeMinute[locale]}</h2>
        <p className="mt-2 max-w-xl text-sm text-muted-foreground">{copy.timeMinuteNote[locale]}</p>
        <div className="mt-4 grid max-w-lg grid-cols-2 gap-4">
          {[
            { title: copy.minuteFun[locale], items: funMinutes },
            { title: copy.minutePun[locale], items: punMinutes },
          ].map((column) => (
            <div key={column.title}>
              <h3 lang="ja" className="text-center font-display text-xl">
                {column.title}
              </h3>
              <ul className="mt-2 grid gap-2">
                {column.items.map((item) => (
                  <li key={item.n}>
                    <button
                      type="button"
                      onClick={() => speakJapanese(item.kana)}
                      className="press flex aspect-[4/3] w-full flex-col items-center justify-center rounded-lg border border-border bg-card"
                    >
                      <span className="font-display text-2xl leading-none tabular-nums">{item.n}</span>
                      <span lang="ja" className="mt-1 text-sm text-muted-foreground">
                        {item.kana}
                      </span>
                      {item.alt ? (
                        <span lang="ja" className="text-[10px] text-muted-foreground">
                          {copy.alsoRead[locale]} {item.alt}
                        </span>
                      ) : null}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="mt-4 text-sm text-muted-foreground">{copy.halfHour[locale]}</p>
      </section>
    </div>
  );
}
