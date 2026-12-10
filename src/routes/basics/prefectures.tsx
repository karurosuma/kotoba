import { Link, createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { prefectures, regions } from "@/lib/basics";
import { mapBlocks, mapCols, mapRows } from "@/lib/japan-map";
import { copy } from "@/lib/copy";
import { speakJapanese } from "@/lib/speak";
import { useProgress } from "@/lib/store";
import { cn } from "@/lib/cn";

export const Route = createFileRoute("/basics/prefectures")({
  component: PrefecturesPage,
});

function PrefecturesPage() {
  const locale = useProgress((state) => state.locale);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState("13");
  const needle = query.trim().toLowerCase();
  const visible = useMemo(
    () =>
      prefectures.filter((item) => {
        if (!needle) return true;
        return item.name.includes(needle) || item.kana.includes(needle) || item.zh.toLowerCase().includes(needle);
      }),
    [needle],
  );
  const current = prefectures[Number(selected) - 1] ?? prefectures[0];
  const regionId = current?.region;

  function choose(code: string, kana: string) {
    setSelected(code);
    speakJapanese(kana);
  }

  return (
    <div>
      <Link to="/basics" className="text-sm text-muted-foreground">
        {copy.back[locale]}
      </Link>
      <h1 className="mt-4 font-display text-4xl font-medium">{copy.basicsPrefectures[locale]}</h1>
      <p className="mt-3 max-w-xl text-muted-foreground">{copy.basicsPrefecturesLead[locale]}</p>

      <div className="mt-6 max-w-xl">
        <svg viewBox={`-0.6 -0.6 ${mapCols + 1.2} ${mapRows + 1.2}`} className="w-full" role="img" aria-label={copy.basicsPrefectures[locale]}>
          {mapBlocks.map((block) => {
            const item = prefectures[Number(block.code) - 1];
            const active = block.code === selected;
            const same = item?.region === regionId;
            const short = block.name === "北海道" ? "北海道" : block.name.replace(/(県|都|府)$/u, "");
            const size = Math.min(block.h * 0.5, (block.w * 0.8) / short.length);
            const showLabel = block.w >= 2 && block.h >= 2 && size >= 0.42;
            return (
              <g key={block.code}>
                <rect
                  x={block.x + 0.12}
                  y={block.y + 0.12}
                  width={block.w - 0.24}
                  height={block.h - 0.24}
                  rx={0.28}
                  fill={active ? "var(--accent)" : same ? "var(--secondary)" : "var(--card)"}
                  stroke={same ? "var(--accent)" : "var(--line)"}
                  strokeWidth={active ? 0.16 : 0.06}
                  className="cursor-pointer"
                  onClick={() => item && choose(block.code, item.kana)}
                />
                {showLabel ? (
                  <text
                    x={block.x + block.w / 2}
                    y={block.y + block.h / 2}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize={size}
                    fill={active ? "var(--accent-fg)" : "var(--fg)"}
                    className="pointer-events-none"
                    style={{ fontFamily: "inherit" }}
                  >
                    {short}
                  </text>
                ) : null}
              </g>
            );
          })}
        </svg>
        {current ? (
          <button
            type="button"
            onClick={() => speakJapanese(current.kana)}
            className="mt-3 flex w-full items-baseline justify-between gap-4 text-left"
          >
            <span>
              <span lang="ja" className="font-display text-3xl">
                {current.name}
              </span>
              <span lang="ja" className="mt-1 block text-sm text-muted-foreground">
                {current.kana}
              </span>
            </span>
            <span className="text-right text-sm text-muted-foreground">
              {regions.find((region) => region.id === current.region)?.label[locale]}
              <span className="mt-1 block">{current.zh}</span>
            </span>
          </button>
        ) : null}
        <p className="mt-2 text-xs text-muted-foreground">
          {copy.mapNote[locale]} {copy.mapCredit[locale]}
        </p>
      </div>

      <label className="sr-only" htmlFor="prefecture-search">
        {copy.searchPlaceholder[locale]}
      </label>
      <input
        id="prefecture-search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder={copy.searchPlaceholder[locale]}
        className="mt-6 h-11 w-full rounded-lg border border-border bg-card px-3 text-base sm:max-w-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      />
      {regions.map((region) => {
        const items = visible.filter((item) => item.region === region.id);
        if (items.length === 0) return null;
        return (
          <section key={region.id} className="mt-10">
            <h2 className="font-display text-2xl">{region.label[locale]}</h2>
            <ul className="mt-3 divide-y divide-border border-y border-border">
              {items.map((item) => {
                const code = String(prefectures.indexOf(item) + 1).padStart(2, "0");
                return (
                  <li key={item.name}>
                    <button
                      type="button"
                      onClick={() => choose(code, item.kana)}
                      className={cn(
                        "flex w-full items-baseline justify-between gap-4 py-3 text-left",
                        code === selected && "text-foreground",
                      )}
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
                );
              })}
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
