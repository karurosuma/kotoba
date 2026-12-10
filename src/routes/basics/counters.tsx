import { Link, createFileRoute } from "@tanstack/react-router";
import { copy } from "@/lib/copy";
import type { Localized } from "@/lib/content/types";
import { L } from "@/lib/content/types";
import { speakJapanese } from "@/lib/speak";
import { useProgress } from "@/lib/store";

export const Route = createFileRoute("/basics/counters")({
  component: CountersPage,
});

const digits: { n: string; kana: string; alt?: string }[] = [
  { n: "0", kana: "ゼロ", alt: "れい" },
  { n: "1", kana: "いち" },
  { n: "2", kana: "に" },
  { n: "3", kana: "さん" },
  { n: "4", kana: "よん", alt: "し" },
  { n: "5", kana: "ご" },
  { n: "6", kana: "ろく" },
  { n: "7", kana: "なな", alt: "しち" },
  { n: "8", kana: "はち" },
  { n: "9", kana: "きゅう", alt: "く" },
];

const places = [
  { label: "百", kana: "ひゃく", note: L("三百はさんびゃく。六百はろっぴゃく。八百ははっぴゃく。", "三百讀さんびゃく。六百讀ろっぴゃく。八百讀はっぴゃく。") },
  { label: "千", kana: "せん", note: L("三千はさんぜん。八千ははっせん。", "三千讀さんぜん。八千讀はっせん。") },
  { label: "万", kana: "まん", note: L("カードは「まん」。一万はいちまん。十万はじゅうまん。", "卡片上是「まん」。一萬讀いちまん。十萬讀じゅうまん。") },
  { label: "百万", kana: "ひゃくまん", note: L("百万はひゃくまん。百の万です。", "百萬讀ひゃくまん。是一百個萬。") },
  { label: "千万", kana: "せんまん", note: L("千万はせんまん。千の万です。", "千萬讀せんまん。是一千個萬。") },
  { label: "億", kana: "おく", note: L("カードは「おく」。一億はいちおく。", "卡片上是「おく」。一億讀いちおく。") },
  { label: "兆", kana: "ちょう", note: L("一兆はいっちょう。", "一兆讀いっちょう。") },
];

const columns: { title: string; when: Localized; rows: { jp: string; kana: string }[] }[] = [
  {
    title: "つ",
    when: L("形を問わない小さい物。十まで。歳には使いません。", "形狀不限的小東西，用到十。不用來數歲數。"),
    rows: [
      { jp: "一つ", kana: "ひとつ" },
      { jp: "二つ", kana: "ふたつ" },
      { jp: "三つ", kana: "みっつ" },
      { jp: "四つ", kana: "よっつ" },
      { jp: "五つ", kana: "いつつ" },
      { jp: "六つ", kana: "むっつ" },
      { jp: "七つ", kana: "ななつ" },
      { jp: "八つ", kana: "やっつ" },
      { jp: "九つ", kana: "ここのつ" },
      { jp: "十", kana: "とお" },
    ],
  },
  {
    title: "人・名",
    when: L("人は会話の人数。名は名簿や案内の正式な言い方。一名はひとり、ではありません。", "人是口語的人數。名用在名冊和正式場合。一名不是ひとり。"),
    rows: [
      { jp: "一人", kana: "ひとり" },
      { jp: "二人", kana: "ふたり" },
      { jp: "一名", kana: "いちめい" },
      { jp: "三人", kana: "さんにん" },
      { jp: "三名", kana: "さんめい" },
      { jp: "四人", kana: "よにん" },
      { jp: "五人", kana: "ごにん" },
    ],
  },
  {
    title: "個",
    when: L("小さい物の一般的な数え方。一個はいっこ。いちこ、とは言いません。", "較小物品的一般數法。一個讀いっこ。不說いちこ。"),
    rows: [{ jp: "一個", kana: "いっこ" }],
  },
  {
    title: "本",
    when: L("細長い物。ペン、瓶、傘、木。一・六・八・十は「ぽん」、三は「ぼん」。", "細長的東西。筆、瓶子、傘、樹。一、六、八、十用「ぽん」，三用「ぼん」。"),
    rows: [
      { jp: "一本", kana: "いっぽん" },
      { jp: "二本", kana: "にほん" },
      { jp: "三本", kana: "さんぼん" },
      { jp: "四本", kana: "よんほん" },
      { jp: "五本", kana: "ごほん" },
      { jp: "六本", kana: "ろっぽん" },
      { jp: "八本", kana: "はっぽん" },
      { jp: "十本", kana: "じゅっぽん" },
    ],
  },
];

const which: { mark: string; kana: string; when: Localized }[] = [
  { mark: "枚", kana: "まい", when: L("平たい物。紙、皿、シャツ。", "扁平的東西。紙、盤子、襯衫。") },
  { mark: "冊", kana: "さつ", when: L("本。一冊はいっさつ。", "書。一冊讀いっさつ。") },
  { mark: "匹", kana: "ひき", when: L("小さい動物。一匹はいっぴき。三匹はさんびき。", "小動物。一隻讀いっぴき。三隻讀さんびき。") },
  { mark: "台", kana: "だい", when: L("機械と車。", "機器和車輛。") },
  { mark: "階", kana: "かい", when: L("建物の階。", "建築物的樓層。") },
  { mark: "回", kana: "かい", when: L("回数。一回はいっかい。", "次數。一次讀いっかい。") },
  { mark: "歳", kana: "さい", when: L("年齢。一つ、とは言いません。一歳はいっさい。", "年齡。不說ひとつ。一歲讀いっさい。") },
];

function Square({ main, sub, alt, onClick }: { main: string; sub: string; alt?: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="press flex aspect-square flex-col items-center justify-center rounded-lg border border-border bg-card px-1"
    >
      <span lang="ja" className="font-display text-xl leading-none">
        {main}
      </span>
      <span lang="ja" className="mt-1 text-center text-[10px] leading-tight text-muted-foreground">
        {sub}
      </span>
      {alt ? <span lang="ja" className="text-[10px] text-muted-foreground">{alt}</span> : null}
    </button>
  );
}

function CountersPage() {
  const locale = useProgress((state) => state.locale);
  return (
    <div>
      <Link to="/basics" className="text-sm text-muted-foreground">
        {copy.back[locale]}
      </Link>
      <h1 className="mt-4 font-display text-4xl font-medium">{copy.basicsCounters[locale]}</h1>
      <p className="mt-3 max-w-xl text-muted-foreground">{copy.countersLead[locale]}</p>

      <section className="mt-10">
        <h2 className="font-display text-2xl">{copy.countersDigits[locale]}</h2>
        <div className="mt-3 grid max-w-lg grid-cols-5 gap-2">
          {digits.map((item) => (
            <Square
              key={item.n}
              main={item.n}
              sub={item.kana}
              alt={item.alt}
              onClick={() => speakJapanese(item.kana)}
            />
          ))}
        </div>
      </section>

      <section className="mt-10">
        <h2 className="font-display text-2xl">{copy.countersPlaces[locale]}</h2>
        <div className="mt-3 grid max-w-3xl grid-cols-2 gap-2 sm:grid-cols-4">
          {places.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => speakJapanese(item.kana)}
              className="press flex aspect-square flex-col items-center justify-center rounded-lg border border-border bg-card px-2 text-center"
            >
              <span lang="ja" className={item.label.length > 1 ? "font-display text-2xl leading-none" : "font-display text-3xl leading-none"}>
                {item.label}
              </span>
              <span lang="ja" className="mt-2 text-xs text-muted-foreground">
                {item.kana}
              </span>
            </button>
          ))}
        </div>
        <ul className="mt-3 max-w-xl space-y-1 text-sm text-muted-foreground">
          {places.map((item) => (
            <li key={item.label}>{item.note[locale]}</li>
          ))}
        </ul>
      </section>

      <section className="mt-10">
        <div className="grid gap-8 lg:grid-cols-4">
          {columns.map((column) => (
            <div key={column.title}>
              <h2 lang="ja" className="font-display text-2xl">
                {column.title}
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">{column.when[locale]}</p>
              <ul className="mt-3 grid grid-cols-2 gap-2">
                {column.rows.map((row) => (
                  <li key={row.jp}>
                    <button
                      type="button"
                      onClick={() => speakJapanese(row.kana)}
                      className="press flex aspect-square w-full flex-col items-center justify-center rounded-lg border border-border bg-card"
                    >
                      <span lang="ja" className="font-display text-2xl leading-none">
                        {row.jp}
                      </span>
                      <span lang="ja" className="mt-1 text-xs text-muted-foreground">
                        {row.kana}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-12">
        <h2 className="font-display text-2xl">{copy.countersWhich[locale]}</h2>
        <ul className="mt-3 divide-y divide-border border-y border-border">
          {which.map((item) => (
            <li key={item.mark}>
              <button
                type="button"
                onClick={() => speakJapanese(item.kana)}
                className="flex w-full items-baseline justify-between gap-4 py-3 text-left"
              >
                <span>
                  <span lang="ja" className="font-display text-2xl">
                    {item.mark}
                  </span>
                  <span lang="ja" className="ml-3 text-sm text-muted-foreground">
                    {item.kana}
                  </span>
                </span>
                <span className="max-w-[16rem] text-right text-sm text-muted-foreground">{item.when[locale]}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
