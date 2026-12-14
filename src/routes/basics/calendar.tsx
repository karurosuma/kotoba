import { Link, createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { monthDays, months, weekdays } from "@/lib/basics";
import { copy } from "@/lib/copy";
import { L } from "@/lib/content/types";
import { readHour, readNumber } from "@/lib/numbers";
import { speakJapanese } from "@/lib/speak";
import { useProgress } from "@/lib/store";
import { cn } from "@/lib/cn";

export const Route = createFileRoute("/basics/calendar")({
  component: CalendarPage,
});

const weekHead = ["日", "月", "火", "水", "木", "金", "土"];

const seasons = [
  { jp: "春", kana: "はる", months: L("3–5月", "3–5月") },
  { jp: "夏", kana: "なつ", months: L("6–8月", "6–8月") },
  { jp: "秋", kana: "あき", months: L("9–11月", "9–11月") },
  { jp: "冬", kana: "ふゆ", months: L("12–2月", "12–2月") },
];

const funMinutes: { n: number; kana: string }[] = [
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
  note,
}: {
  label: string;
  kana: string;
  spoken: string;
  active: boolean;
  onPick: () => void;
  note?: string;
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
      {note ? <span lang="ja" className="text-[9px] text-muted-foreground">{note}</span> : null}
    </button>
  );
}

function CalendarPage() {
  const locale = useProgress((state) => state.locale);
  const [cursor, setCursor] = useState({ year: 2026, month: 11 });
  const [day, setDay] = useState(10);
  const [mode, setMode] = useState<"12" | "24">("12");
  const [picked, setPicked] = useState("7");
  const { year, month } = cursor;
  const first = new Date(year, month, 1).getDay();
  const count = new Date(year, month + 1, 0).getDate();
  const cells: (number | null)[] = Array.from({ length: first }, () => null);
  for (let date = 1; date <= count; date += 1) cells.push(date);
  while (cells.length % 7 !== 0) cells.push(null);
  const selected = Math.min(day, count);
  const reading = monthDays[selected - 1];
  const weekday = weekdays[new Date(year, month, selected).getDay()] ?? weekdays[0];
  const yearKana = `${readNumber(year, true)}ねん`;

  function shift(delta: number) {
    const next = new Date(year, month + delta, 1);
    setCursor({ year: next.getFullYear(), month: next.getMonth() });
  }

  return (
    <div>
      <Link to="/basics" className="text-sm text-muted-foreground">
        {copy.back[locale]}
      </Link>
      <h1 className="mt-4 font-display text-4xl font-medium">{copy.basicsCalendar[locale]}</h1>
      <p className="mt-3 max-w-xl text-muted-foreground">{copy.basicsCalendarLead[locale]}</p>

      <section className="mt-8 max-w-lg">
        <div className="flex items-center justify-between gap-3">
          <button type="button" onClick={() => shift(-1)} className="press size-11 rounded-full border border-border" aria-label={copy.back[locale]}>
            ‹
          </button>
          <button
            type="button"
            onClick={() => speakJapanese(`${months[month]?.kana ?? ""} ${yearKana}`)}
            className="text-center"
          >
            <span lang="ja" className="block font-display text-3xl">
              {months[month]?.jp}
            </span>
            <span lang="ja" className="mt-1 block text-sm text-muted-foreground">
              {months[month]?.kana}
            </span>
            <span lang="ja" className="mt-1 block text-sm text-muted-foreground">
              {year}年 · {yearKana}
            </span>
          </button>
          <button type="button" onClick={() => shift(1)} className="press size-11 rounded-full border border-border" aria-label={copy.identifyNext[locale]}>
            ›
          </button>
        </div>

        <div className="mt-6 grid grid-cols-7 gap-1.5">
          {weekHead.map((label, index) => (
            <div key={label} className="pb-1 text-center text-xs text-muted-foreground">
              <span lang="ja">{label}</span>
              <span lang="ja" className="mt-0.5 block text-[10px]">
                {weekdays[index]?.kana.replace("ようび", "")}
              </span>
            </div>
          ))}
          {cells.map((date, index) =>
            date ? (
              <button
                key={`${year}-${month}-${date}`}
                type="button"
                onClick={() => {
                  setDay(date);
                  const item = monthDays[date - 1];
                  if (item) speakJapanese(item.kana);
                }}
                className={cn(
                  "press flex aspect-square flex-col items-center justify-center overflow-hidden rounded-lg border px-0.5",
                  date === selected ? "border-accent bg-secondary" : "border-border bg-card",
                )}
              >
                <span className="font-display text-lg leading-none tabular-nums">{date}</span>
                {(monthDays[date - 1]?.kana.length ?? 9) <= 4 || date === 14 || date === 24 ? (
                  <span
                    lang="ja"
                    className={cn(
                      "mt-0.5 text-center text-muted-foreground",
                      date === 14 || date === 24 ? "text-[9px] leading-tight" : "text-[10px] leading-none",
                    )}
                  >
                    {date === 14 ? (
                      <>
                        じゅう
                        <br />
                        よっか
                      </>
                    ) : date === 24 ? (
                      <>
                        にじゅう
                        <br />
                        よっか
                      </>
                    ) : (
                      monthDays[date - 1]?.kana
                    )}
                  </span>
                ) : null}
              </button>
            ) : (
              <span key={`empty-${index}`} className="aspect-square" />
            ),
          )}
        </div>

        {reading ? (
          <button
            type="button"
            onClick={() => speakJapanese(`${reading.kana} ${weekday.kana}`)}
            className="mt-6 w-full rounded-xl border border-border bg-card px-4 py-4 text-left"
          >
            <span lang="ja" className="font-display text-3xl">
              {reading.jp}
            </span>
            <span lang="ja" className="mt-1 block text-muted-foreground">
              {reading.kana} · {weekday.jp} {weekday.kana}
            </span>
            <span className="mt-2 block text-sm text-muted-foreground">{reading.gloss[locale]}</span>
          </button>
        ) : null}
        <p className="mt-3 text-sm text-muted-foreground">{copy.calendarDayNote[locale]}</p>
        <p className="mt-2 text-sm text-muted-foreground">{copy.calendarYearNote[locale]}</p>
      </section>

      <section className="mt-12">
        <h2 className="font-display text-2xl">{copy.calendarSeason[locale]}</h2>
        <ul className="mt-3 grid max-w-lg grid-cols-2 gap-2 sm:grid-cols-4">
          {seasons.map((item) => (
            <li key={item.jp}>
              <button
                type="button"
                onClick={() => speakJapanese(item.kana)}
                className="press flex aspect-square w-full flex-col items-center justify-center rounded-lg border border-border bg-card text-center"
              >
                <span lang="ja" className="font-display text-3xl leading-none">
                  {item.jp}
                </span>
                <span lang="ja" className="mt-2 text-xs text-muted-foreground">
                  {item.kana}
                </span>
                <span className="text-xs text-muted-foreground">{item.months[locale]}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-12">
        <h2 className="font-display text-2xl">{copy.basicsTime[locale]}</h2>
        <p className="mt-2 max-w-xl text-sm text-muted-foreground">{copy.basicsTimeLead[locale]}</p>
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
                <h3 className="font-display text-2xl">
                  {copy[half][locale]}
                  <span lang="ja" className="ml-2 text-base text-muted-foreground">
                    {half === "am" ? "ごぜん" : "ごご"}
                  </span>
                </h3>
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

        <div className="mt-12 max-w-lg">
          <h3 className="font-display text-2xl">{copy.timeMinute[locale]}</h3>
          <p className="mt-2 text-sm text-muted-foreground">{copy.timeMinuteNote[locale]}</p>
          <div className="mt-4 space-y-5">
            <div>
              <h4 lang="ja" className="text-sm text-muted-foreground">
                {copy.minuteFun[locale]}
              </h4>
              <div className="mt-2 grid grid-cols-4 gap-2">
                {funMinutes.map((item) => (
                  <HourCell
                    key={item.n}
                    label={String(item.n)}
                    kana={item.kana}
                    spoken={item.kana}
                    active={picked === `m${item.n}`}
                    onPick={() => setPicked(`m${item.n}`)}
                  />
                ))}
              </div>
            </div>
            <div>
              <h4 lang="ja" className="text-sm text-muted-foreground">
                {copy.minutePun[locale]}
              </h4>
              <div className="mt-2 grid grid-cols-4 gap-2">
                {punMinutes.map((item) => (
                  <HourCell
                    key={item.n}
                    label={String(item.n)}
                    kana={item.kana}
                    note={item.alt}
                    spoken={item.kana}
                    active={picked === `m${item.n}`}
                    onPick={() => setPicked(`m${item.n}`)}
                  />
                ))}
              </div>
            </div>
          </div>
          <p className="mt-4 text-sm text-muted-foreground">{copy.halfHour[locale]}</p>
        </div>
      </section>
    </div>
  );
}
