import { Link, createFileRoute } from "@tanstack/react-router";
import { monthDays, months, weekdays, years, type Reading } from "@/lib/basics";
import { copy } from "@/lib/copy";
import { speakJapanese } from "@/lib/speak";
import { useProgress } from "@/lib/store";

export const Route = createFileRoute("/basics/calendar")({
  component: CalendarPage,
});

function Rows({ items, locale }: { items: Reading[]; locale: "ja" | "zh" }) {
  return (
    <ul className="mt-3 divide-y divide-border border-y border-border">
      {items.map((item) => (
        <li key={item.jp} className="flex items-baseline justify-between gap-4 py-3">
          <button type="button" onClick={() => speakJapanese(item.kana)} className="text-left">
            <span lang="ja" className="font-display text-2xl">
              {item.jp}
            </span>
            <span lang="ja" className="mt-1 block text-sm text-muted-foreground">
              {item.kana}
            </span>
          </button>
          <span className="text-right text-sm text-muted-foreground">{item.gloss[locale]}</span>
        </li>
      ))}
    </ul>
  );
}

function CalendarPage() {
  const locale = useProgress((state) => state.locale);
  return (
    <div>
      <Link to="/basics" className="text-sm text-muted-foreground">
        {copy.back[locale]}
      </Link>
      <h1 className="mt-4 font-display text-4xl font-medium">{copy.basicsCalendar[locale]}</h1>
      <p className="mt-3 max-w-xl text-muted-foreground">{copy.basicsCalendarLead[locale]}</p>

      <section className="mt-10">
        <h2 className="font-display text-2xl">{copy.calendarMonth[locale]}</h2>
        <Rows items={months} locale={locale} />
      </section>
      <section className="mt-10">
        <h2 className="font-display text-2xl">{copy.calendarDay[locale]}</h2>
        <p className="mt-2 max-w-xl text-sm text-muted-foreground">{copy.calendarDayNote[locale]}</p>
        <Rows items={monthDays} locale={locale} />
      </section>
      <section className="mt-10">
        <h2 className="font-display text-2xl">{copy.calendarWeek[locale]}</h2>
        <Rows items={weekdays} locale={locale} />
      </section>
      <section className="mt-10">
        <h2 className="font-display text-2xl">{copy.calendarYear[locale]}</h2>
        <p className="mt-2 max-w-xl text-sm text-muted-foreground">{copy.calendarYearNote[locale]}</p>
        <Rows items={years} locale={locale} />
      </section>
    </div>
  );
}
