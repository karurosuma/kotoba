import { Link, createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { prefectures, regions } from "@/lib/basics";
import { copy } from "@/lib/copy";
import { speakJapanese } from "@/lib/speak";
import { useProgress } from "@/lib/store";

export const Route = createFileRoute("/basics/prefectures")({
  component: PrefecturesPage,
});

function PrefecturesPage() {
  const locale = useProgress((state) => state.locale);
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();
  const visible = useMemo(
    () =>
      prefectures.filter((item) => {
        if (!needle) return true;
        return item.name.includes(needle) || item.kana.includes(needle) || item.zh.toLowerCase().includes(needle);
      }),
    [needle],
  );

  return (
    <div>
      <Link to="/basics" className="text-sm text-muted-foreground">
        {copy.back[locale]}
      </Link>
      <h1 className="mt-4 font-display text-4xl font-medium">{copy.basicsPrefectures[locale]}</h1>
      <p className="mt-3 max-w-xl text-muted-foreground">{copy.basicsPrefecturesLead[locale]}</p>
      <label className="sr-only" htmlFor="prefecture-search">
        {copy.searchPlaceholder[locale]}
      </label>
      <input
        id="prefecture-search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder={copy.searchPlaceholder[locale]}
        className="mt-4 h-11 w-full rounded-lg border border-border bg-card px-3 text-base sm:max-w-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      />
      {regions.map((region) => {
        const items = visible.filter((item) => item.region === region.id);
        if (items.length === 0) return null;
        return (
          <section key={region.id} className="mt-10">
            <h2 className="font-display text-2xl">{region.label[locale]}</h2>
            <ul className="mt-3 divide-y divide-border border-y border-border">
              {items.map((item) => (
                <li key={item.name}>
                  <button
                    type="button"
                    onClick={() => speakJapanese(item.kana)}
                    className="flex w-full items-baseline justify-between gap-4 py-3 text-left"
                  >
                    <span>
                      <span lang="ja" className="font-display text-2xl">
                        {item.name}
                      </span>
                      <span lang="ja" className="mt-1 block text-sm text-muted-foreground">
                        {item.kana}
                      </span>
                    </span>
                    <span className="text-sm text-muted-foreground">{item.zh}</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
      <p className="mt-6 text-sm tabular-nums text-muted-foreground">
        {visible.length} / {prefectures.length}
      </p>
    </div>
  );
}
