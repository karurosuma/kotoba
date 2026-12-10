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
  {
    jp: "元日",
    kana: "がんじつ",
    when: "1月1日",
    zh: "元旦",
    about: L(
      "一年の最初の日です。多くの人が神社や寺へ行き、今年の無事を祈ります。これを初詣と言います。",
      "一年的第一天。很多人去神社或寺院，祈求這一年平安。這叫做初詣。",
    ),
  },
  {
    jp: "成人の日",
    kana: "せいじんのひ",
    when: "1月の第2月曜日",
    zh: "成人之日",
    about: L(
      "新しく成人した人を祝う日です。式では大人の服を着て、これからの自分を考えます。日付は、その年の一月の第二月曜日です。",
      "祝賀剛成年的人。儀式上會穿正式的衣服，想想今後的自己。日期是那年一月的第二個星期一。",
    ),
  },
  {
    jp: "建国記念の日",
    kana: "けんこくきねんのひ",
    when: "2月11日",
    zh: "建國紀念日",
    about: L(
      "日本という国が始まったとされる日を記念します。神話では、初代の天皇が即位した日とされます。国旗を掲げる家もあります。",
      "紀念日本這個國家被認為開始的日子。神話裡，這是第一代天皇即位的日子。有的人家會掛國旗。",
    ),
  },
  {
    jp: "天皇誕生日",
    kana: "てんのうたんじょうび",
    when: "2月23日",
    zh: "天皇誕辰",
    about: L(
      "今の天皇の誕生日です。令和の天皇は二月二十三日です。この日は、一般の人も皇居を訪れて天皇の姿を見ることができます。",
      "現任天皇的生日。令和天皇是二月二十三日。這一天，一般人也可以到皇居看到天皇。",
    ),
  },
  {
    jp: "春分の日",
    kana: "しゅんぶんのひ",
    when: "3月20日ごろ",
    zh: "春分",
    about: L(
      "昼と夜の長さがほぼ同じになる日です。この頃を春の彼岸と言い、先祖のお墓を訪ねる人が多いです。日付は年によって一日前後します。",
      "晝夜差不多一樣長。這段時間叫春分彼岸，很多人會去掃墓。日期每年會差一天左右。",
    ),
  },
  {
    jp: "昭和の日",
    kana: "しょうわのひ",
    when: "4月29日",
    zh: "昭和之日",
    about: L(
      "昭和天皇の誕生日だった四月二十九日です。戦争もあり、その後に大きく変わった昭和という時代を振り返ります。",
      "這一天原本是昭和天皇的生日，四月二十九日。用來回顧既有戰爭、後來又大幅改變的昭和時代。",
    ),
  },
  {
    jp: "憲法記念日",
    kana: "けんぽうきねんび",
    when: "5月3日",
    zh: "憲法紀念日",
    about: L(
      "今の日本国憲法が、昭和二十二年五月三日に始まったことを記念します。国の基本のルールを考える日です。",
      "紀念現在的日本國憲法在昭和二十二年五月三日開始施行。這一天用來想想國家的基本規則。",
    ),
  },
  {
    jp: "みどりの日",
    kana: "みどりのひ",
    when: "5月4日",
    zh: "綠之日",
    about: L(
      "自然に親しみ、その恵みに感謝する日です。もとは、昭和天皇が自然を愛したことに由来します。",
      "親近自然，並感謝自然的恩惠。起源是昭和天皇喜愛自然。",
    ),
  },
  {
    jp: "こどもの日",
    kana: "こどものひ",
    when: "5月5日",
    zh: "兒童節",
    about: L(
      "子どもの健康と成長を願う日です。家の外に鯉のぼりを揚げ、粽や柏餅を食べます。昔は男の子の節句でした。",
      "祈求孩子健康成長。屋外會掛鯉魚旗，吃粽子和柏餅。以前是男孩的節日。",
    ),
  },
  {
    jp: "海の日",
    kana: "うみのひ",
    when: "7月の第3月曜日",
    zh: "海之日",
    about: L(
      "海に囲まれた日本が、海の恵みに感謝する日です。七月の第三月曜日で、海へ出かける人も多いです。",
      "四面環海的日本，在這一天感謝海洋。是七月的第三個星期一，很多人會去海邊。",
    ),
  },
  {
    jp: "山の日",
    kana: "やまのひ",
    when: "8月11日",
    zh: "山之日",
    about: L(
      "山に親しみ、山から受けている恵みに感謝する日です。八月十一日で、比較的新しい祝日です。",
      "親近山，並感謝山帶來的恩惠。八月十一日，是比較新的國定假日。",
    ),
  },
  {
    jp: "敬老の日",
    kana: "けいろうのひ",
    when: "9月の第3月曜日",
    zh: "敬老之日",
    about: L(
      "長く社会を支えてきた年配の人をうやまい、長寿を祝う日です。九月の第三月曜日です。",
      "尊敬長年支撐社會的長輩，並祝賀長壽。是九月的第三個星期一。",
    ),
  },
  {
    jp: "秋分の日",
    kana: "しゅうぶんのひ",
    when: "9月23日ごろ",
    zh: "秋分",
    about: L(
      "昼と夜の長さが、再びほぼ同じになる日です。秋の彼岸にあたり、先祖を敬い、お墓を掃除します。",
      "晝夜再次差不多一樣長。正值秋分彼岸，人們敬奉祖先、整理墳墓。",
    ),
  },
  {
    jp: "スポーツの日",
    kana: "スポーツのひ",
    when: "10月の第2月曜日",
    zh: "體育之日",
    about: L(
      "スポーツに親しみ、健康な体を大切にする日です。十月の第二月曜日です。以前は体育の日という名前でした。",
      "親近運動，珍惜健康的身體。是十月的第二個星期一。以前叫做體育之日。",
    ),
  },
  {
    jp: "文化の日",
    kana: "ぶんかのひ",
    when: "11月3日",
    zh: "文化之日",
    about: L(
      "自由と平和を愛し、文化を推し進める日です。十一月三日は、日本国憲法が公布された日でもあります。",
      "愛好自由與和平，並推展文化。十一月三日也是日本國憲法公布的日子。",
    ),
  },
  {
    jp: "勤労感謝の日",
    kana: "きんろうかんしゃのひ",
    when: "11月23日",
    zh: "勤勞感謝日",
    about: L(
      "働いている人に感謝し、生産を祝う日です。昔の新嘗祭に由来し、収穫への感謝も含みます。",
      "感謝工作的人，並慶祝生產。源自舊時的新嘗祭，也包括對收成的感謝。",
    ),
  },
];

const observances: Holiday[] = [
  {
    jp: "正月",
    kana: "しょうがつ",
    when: "1月1日–3日",
    zh: "正月",
    about: L(
      "一月一日から三日までの、年の始めです。おせち料理を食べ、年賀状を出し、初詣に行きます。",
      "一月一日到三日，一年的開始。吃御節料理、寄賀年卡、去神社參拜。",
    ),
  },
  {
    jp: "節分",
    kana: "せつぶん",
    when: "2月3日ごろ",
    zh: "節分",
    about: L(
      "季節の分かれ目で、今は立春の前日を指します。豆をまいて鬼を追い出し、「鬼は外、福は内」と唱えます。",
      "季節的分界，現在指立春的前一天。撒豆子趕鬼，並喊「鬼在外，福在內」。",
    ),
  },
  {
    jp: "ひな祭り",
    kana: "ひなまつり",
    when: "3月3日",
    zh: "女兒節",
    about: L(
      "三月三日、女の子の成長と幸せを願う日です。ひな人形を飾り、菱餅や白酒を供えます。桃の節句とも言います。",
      "三月三日，祈求女孩成長、幸福。擺上雛人形，供奉菱餅和白酒。也叫桃花節。",
    ),
  },
  {
    jp: "七夕",
    kana: "たなばた",
    when: "7月7日",
    zh: "七夕",
    about: L(
      "七月七日、織姫と彦星が年に一度会うという物語の日です。願いを書いた短冊を、笹の葉に飾ります。",
      "七月七日，織女和牛郎一年見一次面的故事。把寫了願望的紙條掛在竹子上。",
    ),
  },
  {
    jp: "お盆",
    kana: "おぼん",
    when: "8月13日–16日",
    zh: "盂蘭盆",
    about: L(
      "先祖の霊が家に戻ってくるとされる期間です。多くの地域では八月十三日から十六日です。迎え火を焚き、盆踊りをします。",
      "一般認為祖先的靈魂會回家的日子。很多地方是八月十三日到十六日。會點迎火，跳盂蘭盆舞。",
    ),
  },
  {
    jp: "七五三",
    kana: "しちごさん",
    when: "11月15日",
    zh: "七五三",
    about: L(
      "十一月十五日に、三歳、五歳、七歳の子どもの成長を祝います。着物を着て神社へ行き、千歳飴をもらいます。",
      "十一月十五日，祝賀三歲、五歲和七歲孩子的成長。穿和服去神社，會拿到千歲飴。",
    ),
  },
  {
    jp: "大晦日",
    kana: "おおみそか",
    when: "12月31日",
    zh: "除夕",
    about: L(
      "一年の最後の日です。年を越すそばを食べ、寺では百八つの鐘を突きます。これを除夜の鐘と言います。",
      "一年的最後一天。吃跨越新年的蕎麥麵，寺院會敲一百零八下鐘。這叫做除夕鐘。",
    ),
  },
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
              <span className="mt-2 block text-sm leading-relaxed text-muted-foreground">{item.about[locale]}</span>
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
