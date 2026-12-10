import { Link, createFileRoute } from "@tanstack/react-router";
import { copy } from "@/lib/copy";
import { speakJapanese } from "@/lib/speak";
import { useProgress } from "@/lib/store";

export const Route = createFileRoute("/basics/holidays")({
  component: HolidaysPage,
});

const national = [
  { jp: "元日", kana: "がんじつ", when: "1月1日", zh: "元旦" },
  { jp: "成人の日", kana: "せいじんのひ", when: "1月の第2月曜日", zh: "成人之日" },
  { jp: "建国記念の日", kana: "けんこくきねんのひ", when: "2月11日", zh: "建國紀念日" },
  { jp: "天皇誕生日", kana: "てんのうたんじょうび", when: "2月23日", zh: "天皇誕辰" },
  { jp: "春分の日", kana: "しゅんぶんのひ", when: "3月20日ごろ", zh: "春分" },
  { jp: "昭和の日", kana: "しょうわのひ", when: "4月29日", zh: "昭和之日" },
  { jp: "憲法記念日", kana: "けんぽうきねんび", when: "5月3日", zh: "憲法紀念日" },
  { jp: "みどりの日", kana: "みどりのひ", when: "5月4日", zh: "綠之日" },
  { jp: "こどもの日", kana: "こどものひ", when: "5月5日", zh: "兒童節" },
  { jp: "海の日", kana: "うみのひ", when: "7月の第3月曜日", zh: "海之日" },
  { jp: "山の日", kana: "やまのひ", when: "8月11日", zh: "山之日" },
  { jp: "敬老の日", kana: "けいろうのひ", when: "9月の第3月曜日", zh: "敬老之日" },
  { jp: "秋分の日", kana: "しゅうぶんのひ", when: "9月23日ごろ", zh: "秋分" },
  { jp: "スポーツの日", kana: "スポーツのひ", when: "10月の第2月曜日", zh: "體育之日" },
  { jp: "文化の日", kana: "ぶんかのひ", when: "11月3日", zh: "文化之日" },
  { jp: "勤労感謝の日", kana: "きんろうかんしゃのひ", when: "11月23日", zh: "勤勞感謝日" },
];

const observances = [
  { jp: "正月", kana: "しょうがつ", when: "1月1日–3日", zh: "正月" },
  { jp: "節分", kana: "せつぶん", when: "2月3日ごろ", zh: "節分" },
  { jp: "ひな祭り", kana: "ひなまつり", when: "3月3日", zh: "女兒節" },
  { jp: "七夕", kana: "たなばた", when: "7月7日", zh: "七夕" },
  { jp: "お盆", kana: "おぼん", when: "8月13日–16日", zh: "盂蘭盆" },
  { jp: "七五三", kana: "しちごさん", when: "11月15日", zh: "七五三" },
  { jp: "大晦日", kana: "おおみそか", when: "12月31日", zh: "除夕" },
];

function HolidayList({ items }: { items: typeof national }) {
  return (
    <ul className="mt-3 divide-y divide-border border-y border-border">
      {items.map((item) => (
        <li key={item.jp}>
          <button
            type="button"
            onClick={() => speakJapanese(item.kana)}
            className="flex w-full items-baseline justify-between gap-4 py-3 text-left"
          >
            <span className="min-w-0">
              <span lang="ja" className="font-display text-2xl">
                {item.jp}
              </span>
              <span lang="ja" className="mt-1 block text-sm text-muted-foreground">
                {item.kana}
              </span>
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
        <HolidayList items={national} />
      </section>
      <section className="mt-12">
        <h2 className="font-display text-2xl">{copy.holidaySeasonal[locale]}</h2>
        <HolidayList items={observances} />
      </section>
    </div>
  );
}
