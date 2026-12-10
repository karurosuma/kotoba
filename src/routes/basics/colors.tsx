import { Link, createFileRoute } from "@tanstack/react-router";
import { copy } from "@/lib/copy";
import { L } from "@/lib/content/types";
import { speakJapanese } from "@/lib/speak";
import { useProgress } from "@/lib/store";

export const Route = createFileRoute("/basics/colors")({
  component: ColorsPage,
});

const colors = [
  { jp: "赤", kana: "あか", also: "あかい", zh: "紅", fill: "#c23b3b" },
  { jp: "青", kana: "あお", also: "あおい", zh: "藍", fill: "#2f5f9e" },
  { jp: "白", kana: "しろ", also: "しろい", zh: "白", fill: "#f4f1ea" },
  { jp: "黒", kana: "くろ", also: "くろい", zh: "黑", fill: "#1c1c1c" },
  { jp: "黄色", kana: "きいろ", also: "きいろい", zh: "黃", fill: "#e2b325" },
  { jp: "緑", kana: "みどり", zh: "綠", fill: "#3d7a45" },
  { jp: "茶色", kana: "ちゃいろ", zh: "棕", fill: "#7a5433" },
  { jp: "紫", kana: "むらさき", zh: "紫", fill: "#6b4c8a" },
  { jp: "灰色", kana: "はいいろ", zh: "灰", fill: "#8a8680" },
  { jp: "ピンク", kana: "ピンク", zh: "粉紅", fill: "#e08aa4" },
  { jp: "水色", kana: "みずいろ", zh: "淺藍", fill: "#7ec8e3" },
  { jp: "紺", kana: "こん", zh: "藏青", fill: "#1e3a6e" },
  { jp: "空色", kana: "そらいろ", zh: "天藍", fill: "#8ec6e6" },
  { jp: "黄緑", kana: "きみどり", zh: "黃綠", fill: "#8fbf4a" },
  { jp: "橙色", kana: "だいだいいろ", also: "オレンジ", zh: "橙", fill: "#e87a2e" },
  { jp: "金色", kana: "きんいろ", zh: "金", fill: "#c6a15b" },
  { jp: "銀色", kana: "ぎんいろ", zh: "銀", fill: "#c5c8cc" },
  { jp: "桜色", kana: "さくらいろ", zh: "櫻粉", fill: "#f4c2d0" },
  { jp: "ベージュ", kana: "ベージュ", zh: "米色", fill: "#d8c3a5" },
  { jp: "朱色", kana: "しゅいろ", zh: "朱", fill: "#d84532" },
  { jp: "クリーム色", kana: "クリーム色", zh: "奶油色", fill: "#f3e6c4" },
];

const note = L(
  "赤・青・白・黒・黄色だけが「〜い」です。ほかの色は「の」をつけます。橙色はオレンジとも言います。",
  "只有赤、青、白、黑、黃色可以加「い」。其他顏色加「の」。橙色也說オレンジ。",
);

function ColorsPage() {
  const locale = useProgress((state) => state.locale);
  return (
    <div>
      <Link to="/basics" className="text-sm text-muted-foreground">
        {copy.back[locale]}
      </Link>
      <h1 className="mt-4 font-display text-4xl font-medium">{copy.basicsColors[locale]}</h1>
      <p className="mt-3 max-w-xl text-muted-foreground">{copy.basicsColorsLead[locale]}</p>
      <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {colors.map((item) => (
          <li key={item.jp}>
            <button
              type="button"
              onClick={() => speakJapanese(item.kana)}
              className="press w-full overflow-hidden rounded-xl border border-border text-left"
            >
              <span className="block h-24" style={{ background: item.fill }} />
              <span className="block px-3 py-3">
                <span lang="ja" className="font-display text-2xl leading-none">
                  {item.jp}
                </span>
                <span lang="ja" className="mt-1 block text-sm text-muted-foreground">
                  {item.kana}
                </span>
                {item.also ? (
                  <span lang="ja" className="block text-xs text-muted-foreground">
                    {item.also}
                  </span>
                ) : null}
                <span className="mt-1 block text-xs text-muted-foreground">{item.zh}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      <p className="mt-6 max-w-xl text-sm text-muted-foreground">{note[locale]}</p>
    </div>
  );
}
