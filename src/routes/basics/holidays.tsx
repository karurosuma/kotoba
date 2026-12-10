import { Link, createFileRoute } from "@tanstack/react-router";
import { copy } from "@/lib/copy";
import { L, type Localized, type Locale } from "@/lib/content/types";
import { speakJapanese } from "@/lib/speak";
import { useProgress } from "@/lib/store";

export const Route = createFileRoute("/basics/holidays")({
  component: HolidaysPage,
});

type Holiday = {
  jp: string;
  kana: string;
  when: string;
  zh: string;
  about: Localized;
};

const national: Holiday[] = [
  { jp: "元日", kana: "がんじつ", when: "1月1日", zh: "元旦", about: L("一年の最初の日です。", "一年的第一天。") },
  { jp: "成人の日", kana: "せいじんのひ", when: "1月の第2月曜日", zh: "成人之日", about: L("新しく成人した人を祝う日です。", "祝賀剛成年的人。") },
  { jp: "建国記念の日", kana: "けんこくきねんのひ", when: "2月11日", zh: "建國紀念日", about: L("国の始まりを思い出す日です。", "紀念國家的建立。") },
  { jp: "天皇誕生日", kana: "てんのうたんじょうび", when: "2月23日", zh: "天皇誕辰", about: L("今の天皇の誕生日です。", "現任天皇的生日。") },
  { jp: "春分の日", kana: "しゅんぶんのひ", when: "3月20日ごろ", zh: "春分", about: L("昼と夜の長さがほぼ同じになる日です。", "晝夜差不多一樣長。") },
  { jp: "昭和の日", kana: "しょうわのひ", when: "4月29日", zh: "昭和之日", about: L("昭和の時代を振り返る日です。", "回顧昭和時代。") },
  { jp: "憲法記念日", kana: "けんぽうきねんび", when: "5月3日", zh: "憲法紀念日", about: L("日本国憲法が始まった日です。", "日本國憲法開始施行的日子。") },
  { jp: "みどりの日", kana: "みどりのひ", when: "5月4日", zh: "綠之日", about: L("自然に親しむ日です。", "親近自然的日子。") },
  { jp: "こどもの日", kana: "こどものひ", when: "5月5日", zh: "兒童節", about: L("子どもの成長を祝います。鯉のぼりを飾ります。", "祝賀孩子成長。會掛鯉魚旗。") },
  { jp: "海の日", kana: "うみのひ", when: "7月の第3月曜日", zh: "海之日", about: L("海の恵みに感謝する日です。", "感謝海洋的恩惠。") },
  { jp: "山の日", kana: "やまのひ", when: "8月11日", zh: "山之日", about: L("山に親しむ日です。", "親近山的日子。") },
  { jp: "敬老の日", kana: "けいろうのひ", when: "9月の第3月曜日", zh: "敬老之日", about: L("長く生きてきた人をうやまう日です。", "尊敬長輩。") },
  { jp: "秋分の日", kana: "しゅうぶんのひ", when: "9月23日ごろ", zh: "秋分", about: L("昼と夜の長さが、再びほぼ同じになる日です。", "晝夜再次差不多一樣長。") },
  { jp: "スポーツの日", kana: "スポーツのひ", when: "10月の第2月曜日", zh: "體育之日", about: L("スポーツを楽しむ日です。", "享受運動的日子。") },
  { jp: "文化の日", kana: "ぶんかのひ", when: "11月3日", zh: "文化之日", about: L("文化を大切にする日です。", "重視文化的日子。") },
  { jp: "勤労感謝の日", kana: "きんろうかんしゃのひ", when: "11月23日", zh: "勤勞感謝日", about: L("働いている人に感謝する日です。", "感謝勞動的人。") },
];

const observances: Holiday[] = [
  { jp: "正月", kana: "しょうがつ", when: "1月1日–3日", zh: "正月", about: L("年の始めの三日間です。おせちを食べます。", "年初的三天。吃御節料理。") },
  { jp: "節分", kana: "せつぶん", when: "2月3日ごろ", zh: "節分", about: L("春の前日です。豆をまいて鬼を追い出します。", "立春前一天。撒豆子把鬼趕出去。") },
  { jp: "ひな祭り", kana: "ひなまつり", when: "3月3日", zh: "女兒節", about: L("女の子の成長を願う日です。ひな人形を飾ります。", "祈求女孩平安成長。會擺雛人形。") },
  { jp: "七夕", kana: "たなばた", when: "7月7日", zh: "七夕", about: L("願いを短冊に書いて、笹に飾る日です。", "把願望寫在紙條上，掛在竹子上。") },
  { jp: "お盆", kana: "おぼん", when: "8月13日–16日", zh: "盂蘭盆", about: L("先祖の霊を家に迎える期間です。", "迎接祖先的靈魂回家。") },
  { jp: "七五三", kana: "しちごさん", when: "11月15日", zh: "七五三", about: L("三歳、五歳、七歳の子どもの成長を祝います。", "祝賀三歲、五歲和七歲孩子的成長。") },
  { jp: "大晦日", kana: "おおみそか", when: "12月31日", zh: "除夕", about: L("一年の最後の日です。そばを食べます。", "一年的最後一天。吃過年蕎麥麵。") },
];

function HolidayList({ items, locale }: { items: Holiday[]; locale: Locale }) {
  return (
    <ul className="mt-3 divide-y divide-border border-y border-border">
      {items.map((item) => (
        <li key={item.jp}>
          <button
            type="button"
            onClick={() => speakJapanese(item.kana)}
            className="flex w-full items-start justify-between gap-4 py-4 text-left"
          >
            <span className="min-w-0">
              <span lang="ja" className="font-display text-2xl">
                {item.jp}
              </span>
              <span lang="ja" className="mt-1 block text-sm text-muted-foreground">
                {item.kana}
              </span>
              <span className="mt-2 block text-sm text-muted-foreground">{item.about[locale]}</span>
            </span>
            <span className="shrink-0 text-right text-sm text-muted-foreground">
              <span lang="ja" className="block">
                {item.when}
              </span>
              <span className="mt-1 block">{item.zh}</span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

function HolidaysPage() {
  const locale = useProgress((state) => state.locale);
  return (
    <div>
      <Link to="/basics" className="text-sm text-muted-foreground">
        {copy.back[locale]}
      </Link>
      <h1 className="mt-4 font-display text-4xl font-medium">{copy.basicsHolidays[locale]}</h1>
      <p className="mt-3 max-w-xl text-muted-foreground">{copy.basicsHolidaysLead[locale]}</p>
      <section className="mt-10">
        <h2 className="font-display text-2xl">{copy.holidayNational[locale]}</h2>
        <HolidayList items={national} locale={locale} />
      </section>
      <section className="mt-12">
        <h2 className="font-display text-2xl">{copy.holidaySeasonal[locale]}</h2>
        <HolidayList items={observances} locale={locale} />
      </section>
    </div>
  );
}
