import { Link, createFileRoute } from "@tanstack/react-router";
import { copy } from "@/lib/copy";
import { L, type Localized } from "@/lib/content/types";
import { speakJapanese } from "@/lib/speak";
import { useProgress } from "@/lib/store";

export const Route = createFileRoute("/basics/verbs")({
  component: VerbsPage,
});

type Form = { jp: string; kana: string };

const heads: Form[] = [
  { jp: "飲む", kana: "のむ" },
  { jp: "食べる", kana: "たべる" },
  { jp: "する", kana: "する" },
  { jp: "来る", kana: "くる" },
];

const classes: { name: Localized; sample: Form; rule: Localized }[] = [
  {
    name: L("五段", "五段"),
    sample: { jp: "飲む", kana: "のむ" },
    rule: L("語尾がう段から、あ・い・え・おへ動く。", "詞尾從う段變到あ、い、え、お。"),
  },
  {
    name: L("一段", "一段"),
    sample: { jp: "食べる", kana: "たべる" },
    rule: L("「る」を取り、残りに足す。", "去掉「る」，再接後面的部分。"),
  },
  {
    name: L("不規則", "不規則"),
    sample: { jp: "する・来る", kana: "する・くる" },
    rule: L("この二つだけ、形ごと覚える。", "只有這兩個要整組記住。"),
  },
];

const stem: { step: string; form: Form; use: Localized }[] = [
  { step: "あ", form: { jp: "飲ま", kana: "のま" }, use: L("ない・受身・使役", "ない、被動、使役") },
  { step: "い", form: { jp: "飲み", kana: "のみ" }, use: L("ます・て形の手前", "ます，以及て形之前") },
  { step: "う", form: { jp: "飲む", kana: "のむ" }, use: L("辞書形", "辭書形") },
  { step: "え", form: { jp: "飲め", kana: "のめ" }, use: L("ば・可能・命令", "ば、可能、命令") },
  { step: "お", form: { jp: "飲も", kana: "のも" }, use: L("意向", "意向") },
];

const present: { label: Localized; forms: Form[] }[] = [
  {
    label: L("辞書形", "辭書形"),
    forms: [
      { jp: "飲む", kana: "のむ" },
      { jp: "食べる", kana: "たべる" },
      { jp: "する", kana: "する" },
      { jp: "来る", kana: "くる" },
    ],
  },
  {
    label: L("ます形", "ます形"),
    forms: [
      { jp: "飲みます", kana: "のみます" },
      { jp: "食べます", kana: "たべます" },
      { jp: "します", kana: "します" },
      { jp: "来ます", kana: "きます" },
    ],
  },
  {
    label: L("ない形", "ない形"),
    forms: [
      { jp: "飲まない", kana: "のまない" },
      { jp: "食べない", kana: "たべない" },
      { jp: "しない", kana: "しない" },
      { jp: "来ない", kana: "こない" },
    ],
  },
  {
    label: L("ません", "ません"),
    forms: [
      { jp: "飲みません", kana: "のみません" },
      { jp: "食べません", kana: "たべません" },
      { jp: "しません", kana: "しません" },
      { jp: "来ません", kana: "きません" },
    ],
  },
];

const past: { label: Localized; forms: Form[] }[] = [
  {
    label: L("た形", "た形"),
    forms: [
      { jp: "飲んだ", kana: "のんだ" },
      { jp: "食べた", kana: "たべた" },
      { jp: "した", kana: "した" },
      { jp: "来た", kana: "きた" },
    ],
  },
  {
    label: L("ました", "ました"),
    forms: [
      { jp: "飲みました", kana: "のみました" },
      { jp: "食べました", kana: "たべました" },
      { jp: "しました", kana: "しました" },
      { jp: "来ました", kana: "きました" },
    ],
  },
  {
    label: L("なかった", "なかった"),
    forms: [
      { jp: "飲まなかった", kana: "のまなかった" },
      { jp: "食べなかった", kana: "たべなかった" },
      { jp: "しなかった", kana: "しなかった" },
      { jp: "来なかった", kana: "こなかった" },
    ],
  },
  {
    label: L("ませんでした", "ませんでした"),
    forms: [
      { jp: "飲みませんでした", kana: "のみませんでした" },
      { jp: "食べませんでした", kana: "たべませんでした" },
      { jp: "しませんでした", kana: "しませんでした" },
      { jp: "来ませんでした", kana: "きませんでした" },
    ],
  },
];

const continuous: { label: Localized; forms: Form[] }[] = [
  {
    label: L("ている", "ている"),
    forms: [
      { jp: "飲んでいる", kana: "のんでいる" },
      { jp: "食べている", kana: "たべている" },
      { jp: "している", kana: "している" },
      { jp: "来ている", kana: "きている" },
    ],
  },
  {
    label: L("ています", "ています"),
    forms: [
      { jp: "飲んでいます", kana: "のんでいます" },
      { jp: "食べています", kana: "たべています" },
      { jp: "しています", kana: "しています" },
      { jp: "来ています", kana: "きています" },
    ],
  },
  {
    label: L("ていた", "ていた"),
    forms: [
      { jp: "飲んでいた", kana: "のんでいた" },
      { jp: "食べていた", kana: "たべていた" },
      { jp: "していた", kana: "していた" },
      { jp: "来ていた", kana: "きていた" },
    ],
  },
  {
    label: L("ていました", "ていました"),
    forms: [
      { jp: "飲んでいました", kana: "のんでいました" },
      { jp: "食べていました", kana: "たべていました" },
      { jp: "していました", kana: "していました" },
      { jp: "来ていました", kana: "きていました" },
    ],
  },
];

const sounds: { jp: string; kana: string; te: string; teKana: string; rule: Localized }[] = [
  { jp: "買う", kana: "かう", te: "買って", teKana: "かって", rule: L("う", "う") },
  { jp: "待つ", kana: "まつ", te: "待って", teKana: "まって", rule: L("つ", "つ") },
  { jp: "取る", kana: "とる", te: "取って", teKana: "とって", rule: L("る", "る") },
  { jp: "書く", kana: "かく", te: "書いて", teKana: "かいて", rule: L("く", "く") },
  { jp: "行く", kana: "いく", te: "行って", teKana: "いって", rule: L("行くだけ", "只有行く") },
  { jp: "泳ぐ", kana: "およぐ", te: "泳いで", teKana: "およいで", rule: L("ぐ", "ぐ") },
  { jp: "話す", kana: "はなす", te: "話して", teKana: "はなして", rule: L("す", "す") },
  { jp: "死ぬ", kana: "しぬ", te: "死んで", teKana: "しんで", rule: L("ぬ", "ぬ") },
  { jp: "遊ぶ", kana: "あそぶ", te: "遊んで", teKana: "あそんで", rule: L("ぶ", "ぶ") },
  { jp: "飲む", kana: "のむ", te: "飲んで", teKana: "のんで", rule: L("む", "む") },
];

const chart: { label: keyof typeof copy; forms: Form[] }[] = [
  {
    label: "formTe",
    forms: [
      { jp: "飲んで", kana: "のんで" },
      { jp: "食べて", kana: "たべて" },
      { jp: "して", kana: "して" },
      { jp: "来て", kana: "きて" },
    ],
  },
  {
    label: "formBa",
    forms: [
      { jp: "飲めば", kana: "のめば" },
      { jp: "食べれば", kana: "たべれば" },
      { jp: "すれば", kana: "すれば" },
      { jp: "来れば", kana: "くれば" },
    ],
  },
  {
    label: "formVolitional",
    forms: [
      { jp: "飲もう", kana: "のもう" },
      { jp: "食べよう", kana: "たべよう" },
      { jp: "しよう", kana: "しよう" },
      { jp: "来よう", kana: "こよう" },
    ],
  },
  {
    label: "formPotential",
    forms: [
      { jp: "飲める", kana: "のめる" },
      { jp: "食べられる", kana: "たべられる" },
      { jp: "できる", kana: "できる" },
      { jp: "来られる", kana: "こられる" },
    ],
  },
  {
    label: "formImperative",
    forms: [
      { jp: "飲め", kana: "のめ" },
      { jp: "食べろ", kana: "たべろ" },
      { jp: "しろ", kana: "しろ" },
      { jp: "来い", kana: "こい" },
    ],
  },
  {
    label: "formPassive",
    forms: [
      { jp: "飲まれる", kana: "のまれる" },
      { jp: "食べられる", kana: "たべられる" },
      { jp: "される", kana: "される" },
      { jp: "来られる", kana: "こられる" },
    ],
  },
  {
    label: "formCausative",
    forms: [
      { jp: "飲ませる", kana: "のませる" },
      { jp: "食べさせる", kana: "たべさせる" },
      { jp: "させる", kana: "させる" },
      { jp: "来させる", kana: "こさせる" },
    ],
  },
  {
    label: "formProhibitive",
    forms: [
      { jp: "飲むな", kana: "のむな" },
      { jp: "食べるな", kana: "たべるな" },
      { jp: "するな", kana: "するな" },
      { jp: "来るな", kana: "くるな" },
    ],
  },
  {
    label: "formPassiveCausative",
    forms: [
      { jp: "飲ませられる", kana: "のませられる" },
      { jp: "食べさせられる", kana: "たべさせられる" },
      { jp: "させられる", kana: "させられる" },
      { jp: "来させられる", kana: "こさせられる" },
    ],
  },
];

const predHeads: Form[] = [
  { jp: "高い", kana: "たかい" },
  { jp: "静か", kana: "しずか" },
  { jp: "学生", kana: "がくせい" },
];

const predicates: { label: Localized; forms: Form[] }[] = [
  {
    label: L("現在・普通", "現在・口語"),
    forms: [
      { jp: "高い", kana: "たかい" },
      { jp: "静かだ", kana: "しずかだ" },
      { jp: "学生だ", kana: "がくせいだ" },
    ],
  },
  {
    label: L("現在・丁寧", "現在・禮貌"),
    forms: [
      { jp: "高いです", kana: "たかいです" },
      { jp: "静かです", kana: "しずかです" },
      { jp: "学生です", kana: "がくせいです" },
    ],
  },
  {
    label: L("否定・普通", "否定・口語"),
    forms: [
      { jp: "高くない", kana: "たかくない" },
      { jp: "静かじゃない", kana: "しずかじゃない" },
      { jp: "学生じゃない", kana: "がくせいじゃない" },
    ],
  },
  {
    label: L("否定・丁寧", "否定・禮貌"),
    forms: [
      { jp: "高くありません", kana: "たかくありません" },
      { jp: "静かではありません", kana: "しずかではありません" },
      { jp: "学生ではありません", kana: "がくせいではありません" },
    ],
  },
  {
    label: L("過去・普通", "過去・口語"),
    forms: [
      { jp: "高かった", kana: "たかかった" },
      { jp: "静かだった", kana: "しずかだった" },
      { jp: "学生だった", kana: "がくせいだった" },
    ],
  },
  {
    label: L("過去・丁寧", "過去・禮貌"),
    forms: [
      { jp: "高かったです", kana: "たかかったです" },
      { jp: "静かでした", kana: "しずかでした" },
      { jp: "学生でした", kana: "がくせいでした" },
    ],
  },
  {
    label: L("否定過去", "否定過去"),
    forms: [
      { jp: "高くなかった", kana: "たかくなかった" },
      { jp: "静かじゃなかった", kana: "しずかじゃなかった" },
      { jp: "学生じゃなかった", kana: "がくせいじゃなかった" },
    ],
  },
  {
    label: L("否定過去・丁寧", "否定過去・禮貌"),
    forms: [
      { jp: "高くありませんでした", kana: "たかくありませんでした" },
      { jp: "静かではありませんでした", kana: "しずかではありませんでした" },
      { jp: "学生ではありませんでした", kana: "がくせいではありませんでした" },
    ],
  },
  {
    label: L("て・で", "て・で"),
    forms: [
      { jp: "高くて", kana: "たかくて" },
      { jp: "静かで", kana: "しずかで" },
      { jp: "学生で", kana: "がくせいで" },
    ],
  },
];

const notes = {
  classes: L("例は五段の「飲む」、一段の「食べる」、そして「する」「来る」。", "例子是五段的「飲む」、一段的「食べる」，以及「する」和「来る」。"),
  present: L(
    "辞書形はくだけた言い方、ます形は丁寧です。否定も同じ時を指します。",
    "辭書形是口語，ます形是禮貌說法。否定也指同一個時候。",
  ),
  past: L(
    "五段のた形は、て形と同じ音です。「飲む」は「飲んだ」。一段は「た」を足すだけです。",
    "五段的た形和て形是同一組音。「飲む」變成「飲んだ」。一段只是加上「た」。",
  ),
  continuous: L(
    "今していることにも、結果が残っていることにも使います。窓が開いている、は後者です。",
    "正在做的事，和結果還留著的事，都用這個形。窗開著，是後者。",
  ),
  sounds: L(
    "五段だけの音です。一段は「食べて」、するは「して」、来るは「来て」。た形もこの音に「た・だ」を乗せます。",
    "只有五段會變音。一段是「食べて」，する是「して」，来る是「来て」。た形是同一組音，再接「た」或「だ」。",
  ),
  chart: L(
    "一段の可能と受身はどちらも「られる」。口語の可能は「食べれる」とも言います。五段の使役受身は「飲まされる」とも言います。",
    "一段的可能和被動都是「られる」。口語的可能也說「食べれる」。五段的被役也說「飲まされる」。",
  ),
  pred: L(
    "い形容詞は「い」が動きます。な形容詞と名詞は「だ・です」が動きます。進行形はありません。名詞の前は「高い本」「静かなへや」。口語の否定は「高くないです」「静かじゃないです」とも言います。",
    "い形容詞是「い」在變。な形容詞和名詞是「だ・です」在變。沒有進行形。名詞前面是「高い本」「静かなへや」。口語的否定也說「高くないです」「静かじゃないです」。",
  ),
};

function FormButton({ form, large = false }: { form: Form; large?: boolean }) {
  return (
    <button type="button" onClick={() => speakJapanese(form.kana)} className="min-h-11 text-left">
      <span lang="ja" className={large ? "block font-display text-2xl leading-none" : "block font-display text-xl leading-none"}>
        {form.jp}
      </span>
      <span lang="ja" className="mt-1 block text-xs text-muted-foreground">
        {form.kana}
      </span>
    </button>
  );
}

function Grid({
  rows,
  locale,
  columns = heads,
}: {
  rows: { label: Localized | string; forms: Form[] }[];
  locale: "ja" | "zh";
  columns?: Form[];
}) {
  return (
    <div className="mt-4 overflow-x-auto border-y border-border">
      <table className="w-full min-w-[40rem] border-collapse text-left">
        <thead>
          <tr>
            <th className="w-28 py-3 pr-3" />
            {columns.map((head) => (
              <th key={head.kana} className="py-3 pr-4 font-normal">
                <span lang="ja" className="block font-display text-lg">
                  {head.jp}
                </span>
                <span lang="ja" className="text-xs text-muted-foreground">
                  {head.kana}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={typeof row.label === "string" ? row.label : row.label.ja} className="border-t border-border">
              <th className="py-3 pr-3 text-sm font-medium text-muted-foreground">
                {typeof row.label === "string" ? copy[row.label as keyof typeof copy][locale] : row.label[locale]}
              </th>
              {row.forms.map((form) => (
                <td key={form.kana + form.jp} className="py-3 pr-4 align-top">
                  <FormButton form={form} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function VerbsPage() {
  const locale = useProgress((state) => state.locale);
  return (
    <div>
      <Link to="/basics" className="text-sm text-muted-foreground">
        {copy.back[locale]}
      </Link>
      <h1 className="mt-4 font-display text-4xl font-medium">{copy.basicsVerbs[locale]}</h1>
      <p className="mt-3 max-w-xl text-muted-foreground">{copy.basicsVerbsLead[locale]}</p>

      <section className="mt-10 max-w-xl">
        <h2 className="font-display text-2xl">{L("三つの種類", "三種動詞")[locale]}</h2>
        <p className="mt-2 text-sm text-muted-foreground">{notes.classes[locale]}</p>
        <ul className="mt-3 divide-y divide-border border-y border-border">
          {classes.map((item) => (
            <li key={item.name.ja} className="flex items-start justify-between gap-4 py-4">
              <div>
                <p className="text-sm text-muted-foreground">{item.name[locale]}</p>
                <p className="mt-1 text-sm">{item.rule[locale]}</p>
              </div>
              <FormButton form={item.sample} large />
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-10 max-w-xl">
        <h2 className="font-display text-2xl">{L("五段の段", "五段的段")[locale]}</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          {L("「飲む」の語尾だけが動きます。一段は「食べ」が残り、「る」が外れます。", "只有「飲む」的詞尾在動。一段留下「食べ」，去掉「る」。")[locale]}
        </p>
        <ul className="mt-3 divide-y divide-border border-y border-border">
          {stem.map((item) => (
            <li key={item.step} className="flex items-center justify-between gap-4 py-3">
              <div>
                <p lang="ja" className="text-sm text-muted-foreground">
                  {item.step}
                </p>
                <p className="text-sm">{item.use[locale]}</p>
              </div>
              <FormButton form={item.form} large />
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-10">
        <h2 className="font-display text-2xl">{L("現在", "現在")[locale]}</h2>
        <p className="mt-2 max-w-xl text-sm text-muted-foreground">{notes.present[locale]}</p>
        <Grid rows={present} locale={locale} />
      </section>

      <section className="mt-10">
        <h2 className="font-display text-2xl">{L("過去", "過去")[locale]}</h2>
        <p className="mt-2 max-w-xl text-sm text-muted-foreground">{notes.past[locale]}</p>
        <Grid rows={past} locale={locale} />
      </section>

      <section className="mt-10">
        <h2 className="font-display text-2xl">{L("進行", "進行")[locale]}</h2>
        <p className="mt-2 max-w-xl text-sm text-muted-foreground">{notes.continuous[locale]}</p>
        <Grid rows={continuous} locale={locale} />
      </section>

      <section className="mt-10 max-w-xl">
        <h2 className="font-display text-2xl">{L("て形の音", "て形的音")[locale]}</h2>
        <p className="mt-2 text-sm text-muted-foreground">{notes.sounds[locale]}</p>
        <ul className="mt-3 divide-y divide-border border-y border-border">
          {sounds.map((item) => (
            <li key={item.kana}>
              <button
                type="button"
                onClick={() => speakJapanese(item.teKana)}
                className="flex w-full min-h-11 items-baseline justify-between gap-4 py-4 text-left"
              >
                <span>
                  <span lang="ja" className="font-display text-2xl leading-none">
                    {item.jp}
                  </span>
                  <span lang="ja" className="mt-1 block text-xs text-muted-foreground">
                    {item.kana}
                  </span>
                </span>
                <span className="text-right">
                  <span lang="ja" className="block font-display text-2xl leading-none">
                    {item.te}
                  </span>
                  <span className="mt-1 block text-xs text-muted-foreground">
                    <span lang="ja">{item.teKana}</span>
                    {` · ${item.rule[locale]}`}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-10">
        <h2 className="font-display text-2xl">{L("変化の一覧", "變化一覽")[locale]}</h2>
        <p className="mt-2 max-w-xl text-sm text-muted-foreground">{notes.chart[locale]}</p>
        <Grid rows={chart} locale={locale} />
      </section>

      <section className="mt-10">
        <h2 className="font-display text-2xl">{L("い形容詞・な形容詞・名詞", "い形容詞、な形容詞、名詞")[locale]}</h2>
        <p className="mt-2 max-w-xl text-sm text-muted-foreground">{notes.pred[locale]}</p>
        <Grid rows={predicates} locale={locale} columns={predHeads} />
      </section>
    </div>
  );
}
