import { Link, createFileRoute } from "@tanstack/react-router";
import { copy } from "@/lib/copy";
import { L, type Localized } from "@/lib/content/types";
import { speakJapanese } from "@/lib/speak";
import { useProgress } from "@/lib/store";

export const Route = createFileRoute("/basics/greetings")({
  component: GreetingsPage,
});

type Tone = "polite" | "plain";

type Line = {
  jp: string;
  kana: string;
  speak?: string;
  zh: string;
  tone?: Tone;
  hint?: Localized;
};

const toneLabel: Record<Tone, Localized> = {
  polite: L("丁寧", "禮貌"),
  plain: L("くだけた", "口語"),
};

const day: Line[] = [
  { jp: "おはよう", kana: "おはよう", zh: "早安", tone: "plain" },
  { jp: "おはようございます", kana: "おはようございます", zh: "早安", tone: "polite" },
  { jp: "こんにちは", kana: "こんにちは", speak: "こんにちわ", zh: "你好" },
  { jp: "こんばんは", kana: "こんばんは", speak: "こんばんわ", zh: "晚上好" },
  { jp: "おやすみ", kana: "おやすみ", zh: "晚安", tone: "plain" },
  { jp: "おやすみなさい", kana: "おやすみなさい", zh: "晚安", tone: "polite" },
];

const door: Line[] = [
  { jp: "行ってきます", kana: "いってきます", zh: "我出門了" },
  { jp: "行ってらっしゃい", kana: "いってらっしゃい", zh: "去吧，路上小心" },
  { jp: "ただいま", kana: "ただいま", zh: "我回來了" },
  { jp: "おかえり", kana: "おかえり", zh: "回來了", tone: "plain" },
  { jp: "おかえりなさい", kana: "おかえりなさい", zh: "回來了", tone: "polite" },
  { jp: "さようなら", kana: "さようなら", zh: "再見", tone: "polite" },
  { jp: "じゃあね", kana: "じゃあね", zh: "那就再見", tone: "plain" },
  { jp: "またね", kana: "またね", zh: "下次見", tone: "plain" },
  { jp: "お先に失礼します", kana: "おさきにしつれいします", zh: "我先走一步", tone: "polite" },
];

const meet: Line[] = [
  { jp: "はじめまして", kana: "はじめまして", zh: "初次見面", tone: "polite" },
  { jp: "よろしくお願いします", kana: "よろしくおねがいします", zh: "請多指教", tone: "polite" },
  { jp: "どうぞよろしく", kana: "どうぞよろしく", zh: "請多指教", tone: "plain" },
];

const thanks: Line[] = [
  { jp: "ありがとう", kana: "ありがとう", zh: "謝謝", tone: "plain" },
  { jp: "ありがとうございます", kana: "ありがとうございます", zh: "謝謝", tone: "polite" },
  { jp: "すみません", kana: "すみません", zh: "不好意思", tone: "polite" },
  { jp: "ごめんなさい", kana: "ごめんなさい", zh: "對不起", tone: "plain" },
  { jp: "いただきます", kana: "いただきます", zh: "我開動了" },
  { jp: "ごちそうさまでした", kana: "ごちそうさまでした", zh: "我吃好了" },
  {
    jp: "お疲れ様です",
    kana: "おつかれさまです",
    zh: "辛苦了",
    tone: "polite",
    hint: L("仕事のあとで言います。", "用在工作之後。"),
  },
  { jp: "お疲れ", kana: "おつかれ", zh: "辛苦了", tone: "plain" },
];

const groups = [
  { title: "greetDay" as const, note: "greetHa" as const, items: day },
  { title: "greetDoor" as const, note: "greetDoorNote" as const, items: door },
  { title: "greetMeet" as const, items: meet },
  { title: "greetThanks" as const, items: thanks },
];

function GreetingsPage() {
  const locale = useProgress((state) => state.locale);
  return (
    <div>
      <Link to="/basics" className="text-sm text-muted-foreground">
        {copy.back[locale]}
      </Link>
      <h1 className="mt-4 font-display text-4xl font-medium">{copy.basicsGreetings[locale]}</h1>
      <p className="mt-3 max-w-xl text-muted-foreground">{copy.basicsGreetingsLead[locale]}</p>
      {groups.map((group) => (
        <section key={group.title} className="mt-10 max-w-xl">
          <h2 className="font-display text-2xl">{copy[group.title][locale]}</h2>
          {group.note ? <p className="mt-2 text-sm text-muted-foreground">{copy[group.note][locale]}</p> : null}
          <ul className="mt-3 divide-y divide-border border-y border-border">
            {group.items.map((item) => (
              <li key={item.kana}>
                <button
                  type="button"
                  onClick={() => speakJapanese(item.speak ?? item.kana)}
                  className="flex w-full min-h-11 flex-col items-start py-4 text-left"
                >
                  <span lang="ja" className="font-display text-2xl leading-none">
                    {item.jp}
                  </span>
                  <span lang="ja" className="mt-1 text-sm text-muted-foreground">
                    {item.kana}
                  </span>
                  <span className="mt-1 text-sm text-muted-foreground">
                    {item.zh}
                    {item.tone ? ` · ${toneLabel[item.tone][locale]}` : ""}
                    {item.hint ? ` · ${item.hint[locale]}` : ""}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
