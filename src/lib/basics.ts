import { L, type Localized } from "@/lib/content/types";

export type Kana = { hira: string; kata: string; romaji: string };

function k(hira: string, kata: string, romaji: string): Kana {
  return { hira, kata, romaji };
}

export const gojuon: (Kana | null)[][] = [
  [k("あ", "ア", "a"), k("い", "イ", "i"), k("う", "ウ", "u"), k("え", "エ", "e"), k("お", "オ", "o")],
  [k("か", "カ", "ka"), k("き", "キ", "ki"), k("く", "ク", "ku"), k("け", "ケ", "ke"), k("こ", "コ", "ko")],
  [k("さ", "サ", "sa"), k("し", "シ", "shi"), k("す", "ス", "su"), k("せ", "セ", "se"), k("そ", "ソ", "so")],
  [k("た", "タ", "ta"), k("ち", "チ", "chi"), k("つ", "ツ", "tsu"), k("て", "テ", "te"), k("と", "ト", "to")],
  [k("な", "ナ", "na"), k("に", "ニ", "ni"), k("ぬ", "ヌ", "nu"), k("ね", "ネ", "ne"), k("の", "ノ", "no")],
  [k("は", "ハ", "ha"), k("ひ", "ヒ", "hi"), k("ふ", "フ", "fu"), k("へ", "ヘ", "he"), k("ほ", "ホ", "ho")],
  [k("ま", "マ", "ma"), k("み", "ミ", "mi"), k("む", "ム", "mu"), k("め", "メ", "me"), k("も", "モ", "mo")],
  [k("や", "ヤ", "ya"), null, k("ゆ", "ユ", "yu"), null, k("よ", "ヨ", "yo")],
  [k("ら", "ラ", "ra"), k("り", "リ", "ri"), k("る", "ル", "ru"), k("れ", "レ", "re"), k("ろ", "ロ", "ro")],
  [k("わ", "ワ", "wa"), null, null, null, k("を", "ヲ", "o")],
];

export const tsuAndN = k("ん", "ン", "n");

export const dakuten: Kana[][] = [
  [k("が", "ガ", "ga"), k("ぎ", "ギ", "gi"), k("ぐ", "グ", "gu"), k("げ", "ゲ", "ge"), k("ご", "ゴ", "go")],
  [k("ざ", "ザ", "za"), k("じ", "ジ", "ji"), k("ず", "ズ", "zu"), k("ぜ", "ゼ", "ze"), k("ぞ", "ゾ", "zo")],
  [k("だ", "ダ", "da"), k("ぢ", "ヂ", "ji"), k("づ", "ヅ", "zu"), k("で", "デ", "de"), k("ど", "ド", "do")],
  [k("ば", "バ", "ba"), k("び", "ビ", "bi"), k("ぶ", "ブ", "bu"), k("べ", "ベ", "be"), k("ぼ", "ボ", "bo")],
  [k("ぱ", "パ", "pa"), k("ぴ", "ピ", "pi"), k("ぷ", "プ", "pu"), k("ぺ", "ペ", "pe"), k("ぽ", "ポ", "po")],
];

export const yoon: Kana[] = [
  k("きゃ", "キャ", "kya"), k("きゅ", "キュ", "kyu"), k("きょ", "キョ", "kyo"),
  k("しゃ", "シャ", "sha"), k("しゅ", "シュ", "shu"), k("しょ", "ショ", "sho"),
  k("ちゃ", "チャ", "cha"), k("ちゅ", "チュ", "chu"), k("ちょ", "チョ", "cho"),
  k("にゃ", "ニャ", "nya"), k("にゅ", "ニュ", "nyu"), k("にょ", "ニョ", "nyo"),
  k("ひゃ", "ヒャ", "hya"), k("ひゅ", "ヒュ", "hyu"), k("ひょ", "ヒョ", "hyo"),
  k("みゃ", "ミャ", "mya"), k("みゅ", "ミュ", "myu"), k("みょ", "ミョ", "myo"),
  k("りゃ", "リャ", "rya"), k("りゅ", "リュ", "ryu"), k("りょ", "リョ", "ryo"),
  k("ぎゃ", "ギャ", "gya"), k("ぎゅ", "ギュ", "gyu"), k("ぎょ", "ギョ", "gyo"),
  k("じゃ", "ジャ", "ja"), k("じゅ", "ジュ", "ju"), k("じょ", "ジョ", "jo"),
  k("びゃ", "ビャ", "bya"), k("びゅ", "ビュ", "byu"), k("びょ", "ビョ", "byo"),
  k("ぴゃ", "ピャ", "pya"), k("ぴゅ", "ピュ", "pyu"), k("ぴょ", "ピョ", "pyo"),
];

export type Reading = { jp: string; kana: string; gloss: Localized; note?: Localized };

export const monthDays: Reading[] = [
  { jp: "一日", kana: "ついたち", gloss: L("1日", "1日") },
  { jp: "二日", kana: "ふつか", gloss: L("2日", "2日") },
  { jp: "三日", kana: "みっか", gloss: L("3日", "3日") },
  { jp: "四日", kana: "よっか", gloss: L("4日", "4日") },
  { jp: "五日", kana: "いつか", gloss: L("5日", "5日") },
  { jp: "六日", kana: "むいか", gloss: L("6日", "6日") },
  { jp: "七日", kana: "なのか", gloss: L("7日", "7日") },
  { jp: "八日", kana: "ようか", gloss: L("8日", "8日") },
  { jp: "九日", kana: "ここのか", gloss: L("9日", "9日") },
  { jp: "十日", kana: "とおか", gloss: L("10日", "10日") },
  { jp: "十一日", kana: "じゅういちにち", gloss: L("11日", "11日") },
  { jp: "十二日", kana: "じゅうににち", gloss: L("12日", "12日") },
  { jp: "十三日", kana: "じゅうさんにち", gloss: L("13日", "13日") },
  { jp: "十四日", kana: "じゅうよっか", gloss: L("14日", "14日") },
  { jp: "十五日", kana: "じゅうごにち", gloss: L("15日", "15日") },
  { jp: "十六日", kana: "じゅうろくにち", gloss: L("16日", "16日") },
  { jp: "十七日", kana: "じゅうしちにち", gloss: L("17日", "17日") },
  { jp: "十八日", kana: "じゅうはちにち", gloss: L("18日", "18日") },
  { jp: "十九日", kana: "じゅうくにち", gloss: L("19日", "19日") },
  { jp: "二十日", kana: "はつか", gloss: L("20日", "20日") },
  { jp: "二十一日", kana: "にじゅういちにち", gloss: L("21日", "21日") },
  { jp: "二十二日", kana: "にじゅうににち", gloss: L("22日", "22日") },
  { jp: "二十三日", kana: "にじゅうさんにち", gloss: L("23日", "23日") },
  { jp: "二十四日", kana: "にじゅうよっか", gloss: L("24日", "24日") },
  { jp: "二十五日", kana: "にじゅうごにち", gloss: L("25日", "25日") },
  { jp: "二十六日", kana: "にじゅうろくにち", gloss: L("26日", "26日") },
  { jp: "二十七日", kana: "にじゅうしちにち", gloss: L("27日", "27日") },
  { jp: "二十八日", kana: "にじゅうはちにち", gloss: L("28日", "28日") },
  { jp: "二十九日", kana: "にじゅうくにち", gloss: L("29日", "29日") },
  { jp: "三十日", kana: "さんじゅうにち", gloss: L("30日", "30日") },
  { jp: "三十一日", kana: "さんじゅういちにち", gloss: L("31日", "31日") },
];

export const weekdays: Reading[] = [
  { jp: "日曜日", kana: "にちようび", gloss: L("日曜", "星期日") },
  { jp: "月曜日", kana: "げつようび", gloss: L("月曜", "星期一") },
  { jp: "火曜日", kana: "かようび", gloss: L("火曜", "星期二") },
  { jp: "水曜日", kana: "すいようび", gloss: L("水曜", "星期三") },
  { jp: "木曜日", kana: "もくようび", gloss: L("木曜", "星期四") },
  { jp: "金曜日", kana: "きんようび", gloss: L("金曜", "星期五") },
  { jp: "土曜日", kana: "どようび", gloss: L("土曜", "星期六") },
];

export const months: Reading[] = [
  { jp: "一月", kana: "いちがつ", gloss: L("1月", "一月") },
  { jp: "二月", kana: "にがつ", gloss: L("2月", "二月") },
  { jp: "三月", kana: "さんがつ", gloss: L("3月", "三月") },
  { jp: "四月", kana: "しがつ", gloss: L("4月。よんがつとは言わない。", "四月。不讀よんがつ。") },
  { jp: "五月", kana: "ごがつ", gloss: L("5月", "五月") },
  { jp: "六月", kana: "ろくがつ", gloss: L("6月", "六月") },
  { jp: "七月", kana: "しちがつ", gloss: L("7月。なながつとは言わない。", "七月。不讀なながつ。") },
  { jp: "八月", kana: "はちがつ", gloss: L("8月", "八月") },
  { jp: "九月", kana: "くがつ", gloss: L("9月。きゅうがつとは言わない。", "九月。不讀きゅうがつ。") },
  { jp: "十月", kana: "じゅうがつ", gloss: L("10月", "十月") },
  { jp: "十一月", kana: "じゅういちがつ", gloss: L("11月", "十一月") },
  { jp: "十二月", kana: "じゅうにがつ", gloss: L("12月", "十二月") },
];

export const years: Reading[] = [
  { jp: "二〇二六年", kana: "にせんにじゅうろくねん", gloss: L("2026年", "二〇二六年") },
  { jp: "二〇〇〇年", kana: "にせんねん", gloss: L("2000年", "二〇〇〇年") },
  { jp: "一九九八年", kana: "せんきゅうひゃくきゅうじゅうはちねん", gloss: L("1998年", "一九九八年") },
];

export const hours: Reading[] = [
  { jp: "一時", kana: "いちじ", gloss: L("1時", "一點") },
  { jp: "二時", kana: "にじ", gloss: L("2時", "兩點") },
  { jp: "三時", kana: "さんじ", gloss: L("3時", "三點") },
  { jp: "四時", kana: "よじ", gloss: L("4時。よんじとは言わない。", "四點。不讀よんじ。") },
  { jp: "五時", kana: "ごじ", gloss: L("5時", "五點") },
  { jp: "六時", kana: "ろくじ", gloss: L("6時", "六點") },
  { jp: "七時", kana: "しちじ", gloss: L("7時。ななじとは言わない。", "七點。不讀ななじ。") },
  { jp: "八時", kana: "はちじ", gloss: L("8時", "八點") },
  { jp: "九時", kana: "くじ", gloss: L("9時。きゅうじとは言わない。", "九點。不讀きゅうじ。") },
  { jp: "十時", kana: "じゅうじ", gloss: L("10時", "十點") },
  { jp: "十一時", kana: "じゅういちじ", gloss: L("11時", "十一點") },
  { jp: "十二時", kana: "じゅうにじ", gloss: L("12時", "十二點") },
  { jp: "二十一時", kana: "にじゅういちじ", gloss: L("21時", "二十一点") },
  { jp: "二十四時", kana: "にじゅうよじ", gloss: L("24時", "二十四點") },
];

export const minutes: Reading[] = [
  { jp: "一分", kana: "いっぷん", gloss: L("1分", "一分") },
  { jp: "二分", kana: "にふん", gloss: L("2分", "二分") },
  { jp: "三分", kana: "さんぷん", gloss: L("3分", "三分") },
  { jp: "四分", kana: "よんぷん", gloss: L("4分", "四分") },
  { jp: "五分", kana: "ごふん", gloss: L("5分", "五分") },
  { jp: "六分", kana: "ろっぷん", gloss: L("6分", "六分") },
  { jp: "七分", kana: "ななふん", gloss: L("7分", "七分") },
  { jp: "八分", kana: "はっぷん", gloss: L("8分。はちふんとも言う。", "八分。也讀はちふん。") },
  { jp: "九分", kana: "きゅうふん", gloss: L("9分", "九分") },
  { jp: "十分", kana: "じゅっぷん", gloss: L("10分。じっぷんとも言う。", "十分。也讀じっぷん。") },
  { jp: "三十分", kana: "さんじゅっぷん", gloss: L("30分。半は「はん」。", "三十分。半點用「はん」。") },
];

export const timeExamples: Reading[] = [
  { jp: "午前七時", kana: "ごぜんしちじ", gloss: L("朝の7時", "早上七點") },
  { jp: "午後三時半", kana: "ごごさんじはん", gloss: L("午後3時30分", "下午三點半") },
  { jp: "二十一時", kana: "にじゅういちじ", gloss: L("夜の9時", "晚上九點") },
];

export type Prefecture = { region: string; name: string; kana: string; zh: string };

export const regions: { id: string; label: Localized }[] = [
  { id: "hokkaido", label: L("北海道", "北海道") },
  { id: "tohoku", label: L("東北", "東北") },
  { id: "kanto", label: L("関東", "關東") },
  { id: "chubu", label: L("中部", "中部") },
  { id: "kinki", label: L("近畿", "近畿") },
  { id: "chugoku", label: L("中国", "中國") },
  { id: "shikoku", label: L("四国", "四國") },
  { id: "kyushu", label: L("九州・沖縄", "九州・沖繩") },
];

export const prefectures: Prefecture[] = [
  { region: "hokkaido", name: "北海道", kana: "ほっかいどう", zh: "北海道" },
  { region: "tohoku", name: "青森県", kana: "あおもりけん", zh: "青森縣" },
  { region: "tohoku", name: "岩手県", kana: "いわてけん", zh: "岩手縣" },
  { region: "tohoku", name: "宮城県", kana: "みやぎけん", zh: "宮城縣" },
  { region: "tohoku", name: "秋田県", kana: "あきたけん", zh: "秋田縣" },
  { region: "tohoku", name: "山形県", kana: "やまがたけん", zh: "山形縣" },
  { region: "tohoku", name: "福島県", kana: "ふくしまけん", zh: "福島縣" },
  { region: "kanto", name: "茨城県", kana: "いばらきけん", zh: "茨城縣" },
  { region: "kanto", name: "栃木県", kana: "とちぎけん", zh: "栃木縣" },
  { region: "kanto", name: "群馬県", kana: "ぐんまけん", zh: "群馬縣" },
  { region: "kanto", name: "埼玉県", kana: "さいたまけん", zh: "埼玉縣" },
  { region: "kanto", name: "千葉県", kana: "ちばけん", zh: "千葉縣" },
  { region: "kanto", name: "東京都", kana: "とうきょうと", zh: "東京都" },
  { region: "kanto", name: "神奈川県", kana: "かながわけん", zh: "神奈川縣" },
  { region: "chubu", name: "新潟県", kana: "にいがたけん", zh: "新潟縣" },
  { region: "chubu", name: "富山県", kana: "とやまけん", zh: "富山縣" },
  { region: "chubu", name: "石川県", kana: "いしかわけん", zh: "石川縣" },
  { region: "chubu", name: "福井県", kana: "ふくいけん", zh: "福井縣" },
  { region: "chubu", name: "山梨県", kana: "やまなしけん", zh: "山梨縣" },
  { region: "chubu", name: "長野県", kana: "ながのけん", zh: "長野縣" },
  { region: "chubu", name: "岐阜県", kana: "ぎふけん", zh: "岐阜縣" },
  { region: "chubu", name: "静岡県", kana: "しずおかけん", zh: "靜岡縣" },
  { region: "chubu", name: "愛知県", kana: "あいちけん", zh: "愛知縣" },
  { region: "chubu", name: "三重県", kana: "みえけん", zh: "三重縣" },
  { region: "kinki", name: "滋賀県", kana: "しがけん", zh: "滋賀縣" },
  { region: "kinki", name: "京都府", kana: "きょうとふ", zh: "京都府" },
  { region: "kinki", name: "大阪府", kana: "おおさかふ", zh: "大阪府" },
  { region: "kinki", name: "兵庫県", kana: "ひょうごけん", zh: "兵庫縣" },
  { region: "kinki", name: "奈良県", kana: "ならけん", zh: "奈良縣" },
  { region: "kinki", name: "和歌山県", kana: "わかやまけん", zh: "和歌山縣" },
  { region: "chugoku", name: "鳥取県", kana: "とっとりけん", zh: "鳥取縣" },
  { region: "chugoku", name: "島根県", kana: "しまねけん", zh: "島根縣" },
  { region: "chugoku", name: "岡山県", kana: "おかやまけん", zh: "岡山縣" },
  { region: "chugoku", name: "広島県", kana: "ひろしまけん", zh: "廣島縣" },
  { region: "chugoku", name: "山口県", kana: "やまぐちけん", zh: "山口縣" },
  { region: "shikoku", name: "徳島県", kana: "とくしまけん", zh: "德島縣" },
  { region: "shikoku", name: "香川県", kana: "かがわけん", zh: "香川縣" },
  { region: "shikoku", name: "愛媛県", kana: "えひめけん", zh: "愛媛縣" },
  { region: "shikoku", name: "高知県", kana: "こうちけん", zh: "高知縣" },
  { region: "kyushu", name: "福岡県", kana: "ふくおかけん", zh: "福岡縣" },
  { region: "kyushu", name: "佐賀県", kana: "さがけん", zh: "佐賀縣" },
  { region: "kyushu", name: "長崎県", kana: "ながさきけん", zh: "長崎縣" },
  { region: "kyushu", name: "熊本県", kana: "くまもとけん", zh: "熊本縣" },
  { region: "kyushu", name: "大分県", kana: "おおいたけん", zh: "大分縣" },
  { region: "kyushu", name: "宮崎県", kana: "みやざきけん", zh: "宮崎縣" },
  { region: "kyushu", name: "鹿児島県", kana: "かごしまけん", zh: "鹿兒島縣" },
  { region: "kyushu", name: "沖縄県", kana: "おきなわけん", zh: "沖繩縣" },
];
