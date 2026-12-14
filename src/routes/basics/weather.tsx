import { Link, createFileRoute } from "@tanstack/react-router";
import { copy } from "@/lib/copy";
import { L } from "@/lib/content/types";
import { speakJapanese } from "@/lib/speak";
import { useProgress } from "@/lib/store";

export const Route = createFileRoute("/basics/weather")({
  component: WeatherPage,
});

const sky = [
  { jp: "晴れ", kana: "はれ", zh: "晴" },
  { jp: "曇り", kana: "くもり", zh: "陰" },
  { jp: "雨", kana: "あめ", zh: "雨" },
  { jp: "雪", kana: "ゆき", zh: "雪" },
  { jp: "風", kana: "かぜ", zh: "風" },
  { jp: "霧", kana: "きり", zh: "霧" },
  { jp: "雷", kana: "かみなり", zh: "雷" },
  { jp: "台風", kana: "たいふう", zh: "颱風" },
];

const feel = [
  { jp: "暑い", kana: "あつい", zh: "熱" },
  { jp: "寒い", kana: "さむい", zh: "冷" },
  { jp: "暖かい", kana: "あたたかい", zh: "暖和" },
  { jp: "涼しい", kana: "すずしい", zh: "涼爽" },
];

const tempWords = [
  { jp: "温度", kana: "おんど", zh: "溫度" },
  { jp: "気温", kana: "きおん", zh: "氣溫" },
  { jp: "度", kana: "ど", zh: "度" },
  { jp: "摂氏", kana: "せっし", zh: "攝氏" },
  { jp: "華氏", kana: "かし", zh: "華氏" },
  { jp: "氷点下", kana: "ひょうてんか", zh: "冰點下" },
];

const temps: {
  mark: string;
  jp: string;
  kana: string;
  zh: string;
  also?: string;
  hint?: ReturnType<typeof L>;
}[] = [
  { mark: "36°C", jp: "三十六度", kana: "さんじゅうろくど", zh: "三十六度" },
  { mark: "36°C", jp: "摂氏三十六度", kana: "せっしさんじゅうろくど", zh: "攝氏三十六度" },
  { mark: "100°F", jp: "華氏百度", kana: "かしひゃくど", zh: "華氏一百度" },
  {
    mark: "100°C",
    jp: "百度",
    kana: "ひゃくど",
    zh: "一百度",
    hint: L("水が沸騰する温度です。", "水的沸點。"),
  },
  { mark: "0°C", jp: "零度", kana: "れいど", zh: "零度" },
  {
    mark: "32°F",
    jp: "華氏三十二度",
    kana: "かしさんじゅうにど",
    zh: "華氏三十二度",
    hint: L("摂氏の零度と同じです。", "和攝氏零度一樣。"),
  },
  {
    mark: "−5°C",
    jp: "氷点下五度",
    kana: "ひょうてんかごど",
    zh: "冰點下五度",
    also: "まいなすごど",
  },
  {
    mark: "37.5°C",
    jp: "三十七点五度",
    kana: "さんじゅうななてんごど",
    zh: "三十七點五度",
    hint: L("体温です。", "體溫。"),
  },
];

function WeatherPage() {
  const locale = useProgress((state) => state.locale);
  return (
    <div>
      <Link to="/basics" className="text-sm text-muted-foreground">
        {copy.back[locale]}
      </Link>
      <h1 className="mt-4 font-display text-4xl font-medium">{copy.basicsWeather[locale]}</h1>
      <p className="mt-3 max-w-xl text-muted-foreground">{copy.basicsWeatherLead[locale]}</p>
      <ul className="mt-8 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {sky.map((item) => (
          <li key={item.jp}>
            <button
              type="button"
              onClick={() => speakJapanese(item.kana)}
              className="press flex aspect-square w-full flex-col items-center justify-center rounded-lg border border-border bg-card px-2 text-center"
            >
              <span lang="ja" className="font-display text-3xl leading-none">
                {item.jp}
              </span>
              <span lang="ja" className="mt-2 text-xs text-muted-foreground">
                {item.kana}
              </span>
              <span className="text-xs text-muted-foreground">{item.zh}</span>
            </button>
          </li>
        ))}
      </ul>
      <h2 className="mt-10 font-display text-2xl">{copy.weatherFeel[locale]}</h2>
      <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {feel.map((item) => (
          <li key={item.jp}>
            <button
              type="button"
              onClick={() => speakJapanese(item.kana)}
              className="press flex w-full flex-col items-center justify-center rounded-lg border border-border bg-card px-2 py-5 text-center"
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

      <h2 className="mt-10 font-display text-2xl">{copy.weatherTemp[locale]}</h2>
      <p className="mt-2 max-w-xl text-sm text-muted-foreground">{copy.weatherTempLead[locale]}</p>
      <ul className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
        {tempWords.map((item) => (
          <li key={item.jp}>
            <button
              type="button"
              onClick={() => speakJapanese(item.kana)}
              className="press flex w-full flex-col items-center justify-center rounded-lg border border-border bg-card px-2 py-5 text-center"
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
      <ul className="mt-6 max-w-xl divide-y divide-border border-y border-border">
        {temps.map((item) => (
          <li key={item.kana}>
            <button
              type="button"
              onClick={() => speakJapanese(item.kana)}
              className="flex w-full items-baseline gap-4 py-4 text-left"
            >
              <span className="w-20 shrink-0 font-display text-2xl tabular-nums">{item.mark}</span>
              <span className="min-w-0">
                <span lang="ja" className="block font-display text-2xl leading-none">
                  {item.jp}
                </span>
                <span lang="ja" className="mt-1 block text-sm text-muted-foreground">
                  {item.kana}
                  {item.also ? ` · ${item.also}` : ""}
                </span>
                <span className="mt-1 block text-sm text-muted-foreground">
                  {item.zh}
                  {item.hint ? ` · ${item.hint[locale]}` : ""}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
