import { Link, createFileRoute } from "@tanstack/react-router";
import { copy } from "@/lib/copy";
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
    </div>
  );
}
