import { Link, createFileRoute } from "@tanstack/react-router";
import { copy } from "@/lib/copy";
import { L } from "@/lib/content/types";
import { speakJapanese } from "@/lib/speak";
import { useProgress } from "@/lib/store";

export const Route = createFileRoute("/basics/directions")({
  component: DirectionsPage,
});

const compass: ({ jp: string; kana: string; zh: string } | null)[] = [
  { jp: "北西", kana: "ほくせい", zh: "西北" },
  { jp: "北", kana: "きた", zh: "北" },
  { jp: "北東", kana: "ほくとう", zh: "東北" },
  { jp: "西", kana: "にし", zh: "西" },
  null,
  { jp: "東", kana: "ひがし", zh: "東" },
  { jp: "南西", kana: "なんせい", zh: "西南" },
  { jp: "南", kana: "みなみ", zh: "南" },
  { jp: "南東", kana: "なんとう", zh: "東南" },
];

const places = [
  { jp: "上", kana: "うえ", zh: "上" },
  { jp: "下", kana: "した", zh: "下" },
  { jp: "右", kana: "みぎ", zh: "右" },
  { jp: "左", kana: "ひだり", zh: "左" },
  { jp: "前", kana: "まえ", zh: "前" },
  { jp: "後ろ", kana: "うしろ", zh: "後" },
  { jp: "中", kana: "なか", zh: "中" },
  { jp: "隣", kana: "となり", zh: "旁邊" },
];

const note = L(
  "東西南北はひがし・にし・みなみ・きた。組み合わせると音読みです。北東はほくとう、南東はなんとう。",
  "東西南北單獨說時讀ひがし、にし、みなみ、きた。組成方位時改用音讀。北東讀ほくとう，南東讀なんとう。",
);

function DirectionsPage() {
  const locale = useProgress((state) => state.locale);
  return (
    <div>
      <Link to="/basics" className="text-sm text-muted-foreground">
        {copy.back[locale]}
      </Link>
      <h1 className="mt-4 font-display text-4xl font-medium">{copy.basicsDirections[locale]}</h1>
      <p className="mt-3 max-w-xl text-muted-foreground">{copy.basicsDirectionsLead[locale]}</p>
      <div className="mt-8 grid max-w-md grid-cols-3 gap-2">
        {compass.map((item, index) =>
          item ? (
            <button
              key={item.jp}
              type="button"
              onClick={() => speakJapanese(item.kana)}
              className="press flex aspect-square flex-col items-center justify-center rounded-lg border border-border bg-card px-1 text-center"
            >
              <span lang="ja" className="font-display text-2xl leading-none">
                {item.jp}
              </span>
              <span lang="ja" className="mt-1 text-[11px] text-muted-foreground">
                {item.kana}
              </span>
              <span className="text-[11px] text-muted-foreground">{item.zh}</span>
            </button>
          ) : (
            <span key={`center-${index}`} className="aspect-square" />
          ),
        )}
      </div>
      <ul className="mt-8 grid max-w-lg grid-cols-2 gap-2 sm:grid-cols-4">
        {places.map((item) => (
          <li key={item.jp}>
            <button
              type="button"
              onClick={() => speakJapanese(item.kana)}
              className="press flex aspect-square w-full flex-col items-center justify-center rounded-lg border border-border bg-card text-center"
            >
              <span lang="ja" className="font-display text-2xl leading-none">
                {item.jp}
              </span>
              <span lang="ja" className="mt-1 text-xs text-muted-foreground">
                {item.kana}
              </span>
              <span className="text-xs text-muted-foreground">{item.zh}</span>
            </button>
          </li>
        ))}
      </ul>
      <p className="mt-6 max-w-xl text-sm text-muted-foreground">{note[locale]}</p>
    </div>
  );
}
