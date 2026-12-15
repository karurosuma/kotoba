import { Link, createFileRoute } from "@tanstack/react-router";
import { copy } from "@/lib/copy";
import { useProgress } from "@/lib/store";
import { PageHeader } from "@/components/ui";

export const Route = createFileRoute("/basics/")({
  component: BasicsPage,
});

const items = [
  { to: "/basics/kana", index: "01", title: "basicsKana", body: "basicsKanaBody" },
  { to: "/basics/order", index: "02", title: "basicsOrder", body: "basicsOrderBody" },
  { to: "/basics/greetings", index: "03", title: "basicsGreetings", body: "basicsGreetingsBody" },
  { to: "/basics/calendar", index: "04", title: "basicsCalendar", body: "basicsCalendarBody" },
  { to: "/basics/counters", index: "05", title: "basicsCounters", body: "basicsCountersBody" },
  { to: "/basics/colors", index: "06", title: "basicsColors", body: "basicsColorsBody" },
  { to: "/basics/directions", index: "07", title: "basicsDirections", body: "basicsDirectionsBody" },
  { to: "/basics/weather", index: "08", title: "basicsWeather", body: "basicsWeatherBody" },
  { to: "/basics/prefectures", index: "09", title: "basicsPrefectures", body: "basicsPrefecturesBody" },
  { to: "/basics/holidays", index: "10", title: "basicsHolidays", body: "basicsHolidaysBody" },
] as const;

function BasicsPage() {
  const locale = useProgress((state) => state.locale);
  return (
    <div>
      <PageHeader kicker={copy.navBasics[locale]} title={copy.basicsTitle[locale]} body={copy.basicsBody[locale]} />
      <ol className="divide-y divide-border border-y border-border">
        {items.map((item) => (
          <li key={item.to}>
            <Link to={item.to} className="flex items-start gap-4 py-5">
              <span className="w-8 pt-1 text-xs tabular-nums text-muted-foreground">{item.index}</span>
              <span className="min-w-0 flex-1">
                <span className="block font-display text-2xl">{copy[item.title][locale]}</span>
                <span className="mt-1 block text-sm text-muted-foreground">{copy[item.body][locale]}</span>
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}
