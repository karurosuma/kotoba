import { L, choice, order, type Question } from "./types";

export type Assessment = {
  id: string;
  kind: "assignment" | "exam";
  minutes: number;
  timed: boolean;
  title: ReturnType<typeof L>;
  blurb: ReturnType<typeof L>;
  questions: Question[];
};

const opt = (id: string, en: string, ja: string, zh: string) => ({ id, text: L(en, ja, zh) });

export const assessments: Assessment[] = [
  {
    id: "a-words",
    kind: "assignment",
    minutes: 6,
    timed: false,
    title: L("Nouns and verbs", "名詞と動詞", "名詞與動詞"),
    blurb: L(
      "Meanings, readings, and the forms you will actually say.",
      "意味、読み、実際に言う形。",
      "意思、讀音，以及真正會說出口的形式。",
    ),
    questions: [
      choice(
        "aw-1",
        L("What does 水 mean?", "「水」の意味は？", "「水」是什麼意思？"),
        [opt("water", "water", "水", "水"), opt("station", "station", "駅", "車站"), opt("book", "book", "本", "書"), opt("morning", "morning", "朝", "早晨")],
        "water",
        L("水 is water. Reading: みず.", "水は「みず」。意味は水です。", "水讀作みず，意思是水。"),
        "水",
      ),
      choice(
        "aw-2",
        L("Reading of 学校?", "「学校」の読みは？", "「学校」的讀音是？"),
        [opt("gakkou", "がっこう", "がっこう", "がっこう"), opt("gakko", "がこ", "がこ", "がこ"), opt("gakusei", "がくせい", "がくせい", "がくせい")],
        "gakkou",
        L("学校 is がっこう. The small っ doubles the consonant.", "学校は「がっこう」。小さい「っ」で子音を重ねます。", "学校讀がっこう。小「っ」表示後面的子音重疊。"),
        "学校",
      ),
      choice(
        "aw-3",
        L("Meaning of 食べる?", "「食べる」の意味は？", "「食べる」的意思是？"),
        [opt("eat", "to eat", "食べる", "吃"), opt("drink", "to drink", "飲む", "喝"), opt("come", "to come", "来る", "來")],
        "eat",
        L("食べる is to eat. It is an ichidan verb.", "食べるは「食べる」。一段動詞です。", "食べる是“吃”，一段動詞。"),
      ),
      choice(
        "aw-4",
        L("Polite form of 飲む?", "「飲む」のます形は？", "「飲む」的ます形是？"),
        [opt("nomimasu", "飲みます", "飲みます", "飲みます"), opt("nomu", "飲むます", "飲むます", "飲むます"), opt("nonde", "飲んで", "飲んで", "飲んで")],
        "nomimasu",
        L("Godan む → みます.", "五段の「む」は「みます」です。", "五段む變成みます。"),
      ),
      choice(
        "aw-5",
        L("て-form of 行く?", "「行く」のて形は？", "「行く」的て形是？"),
        [opt("itte", "行って", "行って", "行って"), opt("iite", "行いて", "行いて", "行いて"), opt("itta", "行った", "行った", "行った")],
        "itte",
        L("行く is an exception: 行って, 行った.", "行くのて形は例外で「行って」です。", "行く是例外：行って、行った。"),
      ),
      choice(
        "aw-6",
        L("What class is 来る?", "「来る」の種類は？", "「来る」屬於哪一類？"),
        [
          opt("irr", "irregular", "不規則", "不規則"),
          opt("ichi", "ichidan", "一段", "一段"),
          opt("godan", "godan", "五段", "五段"),
        ],
        "irr",
        L("来る and する do not follow godan or ichidan rules.", "来るとするは五段でも一段でもありません。", "来るとする既不是五段也不是一段。"),
      ),
      choice(
        "aw-7",
        L("Meaning of 駅?", "「駅」の意味は？", "「駅」的意思是？"),
        [opt("station", "station", "駅", "車站"), opt("train", "train", "電車", "電車"), opt("school", "school", "学校", "學校")],
        "station",
        L("駅 is a station. Reading: えき.", "駅は「えき」、駅です。", "駅讀えき，是車站。"),
        "駅",
      ),
      order(
        "aw-8",
        L("Build: I go to school.", "「学校に行きます」を組み立ててください。", "組句：我去學校。"),
        ["行きます", "学校に"],
        ["学校に", "行きます"],
        L("Destination takes に, then 行きます.", "行き先は「に」、それから行きます。", "目的地用「に」，然後行きます。"),
      ),
    ],
  },
  {
    id: "a-modifiers",
    kind: "assignment",
    minutes: 5,
    timed: false,
    title: L("Adjectives and adverbs", "形容詞と副詞", "形容詞與副詞"),
    blurb: L(
      "い and な adjectives, plus the adverbs that shade them.",
      "い形容詞・な形容詞と、意味を添える副詞。",
      "い形容詞、な形容詞，以及給句子添色彩的副詞。",
    ),
    questions: [
      choice(
        "am-1",
        L("Negative of 高い?", "「高い」の否定は？", "「高い」的否定是？"),
        [opt("kunai", "高くない", "高くない", "高くない"), opt("takunai", "高いない", "高いない", "高いない"), opt("takakunai", "高かくない", "高かくない", "高かくない")],
        "kunai",
        L("Drop い and add くない.", "「い」を取って「くない」です。", "去掉い，加上くない。"),
      ),
      choice(
        "am-2",
        L("What kind of adjective is 静か?", "「静か」はどの形容詞？", "「静か」是哪種形容詞？"),
        [
          opt("na", "な-adjective", "な形容詞", "な形容詞"),
          opt("i", "い-adjective", "い形容詞", "い形容詞"),
          opt("adv", "adverb", "副詞", "副詞"),
        ],
        "na",
        L("静かです, and 静かな before a noun.", "静かです。名詞の前は静かな。", "静かです；修飾名詞時是静かな。"),
      ),
      choice(
        "am-3",
        L("Meaning of とても?", "「とても」の意味は？", "「とても」的意思是？"),
        [opt("very", "very", "とても", "非常"), opt("always", "always", "いつも", "總是"), opt("slowly", "slowly", "ゆっくり", "慢慢地")],
        "very",
        L("とても strengthens an adjective: とても高い.", "とてもは形容詞を強めます。", "とても用來加強形容詞。"),
      ),
      choice(
        "am-4",
        L("まだ with a negative means…", "否定と一緒の「まだ」は？", "「まだ」和否定一起表示？"),
        [opt("yet", "not yet", "まだ〜ない", "還沒"), opt("already", "already", "もう", "已經"), opt("very", "very", "とても", "非常")],
        "yet",
        L("まだ飲みません = I am not drinking yet.", "まだ飲みません＝まだ飲んでいない。", "まだ飲みません＝還沒喝。"),
      ),
      choice(
        "am-5",
        L("Past of 新しい?", "「新しい」の過去は？", "「新しい」的過去式是？"),
        [opt("past", "新しかった", "新しかった", "新しかった"), opt("katta", "新しいかった", "新しいかった", "新しいかった"), opt("kunai", "新しくない", "新しくない", "新しくない")],
        "past",
        L("Drop い and add かった.", "「い」を取って「かった」。", "去掉い，加上かった。"),
      ),
      choice(
        "am-6",
        L("Which word means slowly?", "「ゆっくり」の意味は？", "哪個詞是“慢慢地”？"),
        [opt("yukkuri", "ゆっくり", "ゆっくり", "ゆっくり"), opt("sukoshi", "少し", "少し", "少し"), opt("yoku", "よく", "よく", "よく")],
        "yukkuri",
        L("ゆっくり食べてください — please eat slowly.", "ゆっくり食べてください。", "ゆっくり食べてください＝請慢慢吃。"),
      ),
      order(
        "am-7",
        L("Build: Mornings are always busy.", "「朝はいつも忙しいです」を組み立ててください。", "組句：早上總是很忙。"),
        ["忙しいです", "いつも", "朝は"],
        ["朝は", "いつも", "忙しいです"],
        L("Topic, then the adverb, then the adjective.", "話題、副詞、形容詞の順です。", "話題，副詞，然後形容詞。"),
      ),
    ],
  },
  {
    id: "a-grammar",
    kind: "assignment",
    minutes: 8,
    timed: false,
    title: L("Grammar patterns", "文法の型", "語法句型"),
    blurb: L(
      "Particles, polite endings, requests, and たい.",
      "助詞、丁寧体、依頼、たい。",
      "助詞、禮貌體、請求，以及たい。",
    ),
    questions: [
      choice(
        "ag-1",
        L("Particle for the topic?", "話題の助詞は？", "話題助詞是？"),
        [opt("wa", "は", "は", "は"), opt("wo", "を", "を", "を"), opt("de", "で", "で", "で")],
        "wa",
        L("は is written は and read わ.", "はは「わ」と読みます。", "は讀作わ。"),
      ),
      choice(
        "ag-2",
        L("Place of an action?", "動作の場所の助詞は？", "動作地點的助詞是？"),
        [opt("de", "で", "で", "で"), opt("ni", "に", "に", "に"), opt("wo", "を", "を", "を")],
        "de",
        L("駅で待ちます — the waiting happens at the station.", "駅で待ちます。待つ場所は駅です。", "駅で待ちます：等這個動作發生在車站。"),
        "駅___待ちます。",
      ),
      choice(
        "ag-3",
        L("Destination of 行く?", "「行く」の行き先の助詞は？", "「行く」的目的地用？"),
        [opt("ni", "に", "に", "に"), opt("de", "で", "で", "で"), opt("wo", "を", "を", "を")],
        "ni",
        L("学校に行きます.", "学校に行きます。", "学校に行きます。"),
        "学校___行きます。",
      ),
      choice(
        "ag-4",
        L("Polite request for 書く?", "「書く」の依頼は？", "「書く」的請求形是？"),
        [opt("kaite", "書いてください", "書いてください", "書いてください"), opt("kakite", "書きてください", "書きてください", "書きてください"), opt("kakimasu", "書きますください", "書きますください", "書きますください")],
        "kaite",
        L("く-verbs: 書いて. Then ください.", "くで終わる動詞は「書いて」。", "く動詞變成書いて，再加ください。"),
      ),
      choice(
        "ag-5",
        L("“I want to drink water.”", "「水が飲みたい」に近いのは？", "哪句是“我想喝水”？"),
        [
          opt("nomitai", "水が飲みたいです", "水が飲みたいです", "水が飲みたいです"),
          opt("nomimasu", "水を飲みますたい", "水を飲みますたい", "水を飲みますたい"),
          opt("nonde", "水を飲んでです", "水を飲んでです", "水を飲んでです"),
        ],
        "nomitai",
        L("Stem + たい. が marks what you want to drink.", "語幹＋たい。対象は「が」。", "詞幹加たい，對象用が。"),
      ),
      choice(
        "ag-6",
        L("Polite noun sentence?", "丁寧な名詞文は？", "禮貌的名詞句是？"),
        [opt("desu", "これは本です", "これは本です", "これは本です"), opt("masu", "これは本ます", "これは本ます", "これは本ます"), opt("da", "これは本だます", "これは本だます", "これは本だます")],
        "desu",
        L("Nouns take です, not ます.", "名詞は「です」で結びます。", "名詞用です結尾，不用ます。"),
      ),
      order(
        "ag-7",
        L("Build: Please come here.", "「ここに来てください」を組み立ててください。", "組句：請到這裡來。"),
        ["来てください", "ここに"],
        ["ここに", "来てください"],
        L("来る → 来て + ください.", "来るのて形は「来て」です。", "来る的て形是来て。"),
      ),
      order(
        "ag-8",
        L("Build: I want to buy a new book.", "「新しい本が買いたいです」を組み立ててください。", "組句：我想買一本新書。"),
        ["買いたいです", "新しい本が"],
        ["新しい本が", "買いたいです"],
        L("が + stemたいです.", "「が」＋語幹たいです。", "が加上詞幹たいです。"),
      ),
    ],
  },
  {
    id: "n5-checkpoint",
    kind: "exam",
    minutes: 10,
    timed: true,
    title: L("N5 checkpoint", "N5 確認試験", "N5 階段考試"),
    blurb: L(
      "A timed mix of words, particles, and full sentences. Answers stay hidden until the end.",
      "単語・助詞・文の時間つき総合。答えは最後まで表示しません。",
      "計時綜合：單詞、助詞和完整句子。答完才公佈答案。",
    ),
    questions: [
      choice(
        "ex-1",
        L("Choose the meaning.", "意味を選んでください。", "選擇意思。"),
        [opt("friend", "friend", "友達", "朋友"), opt("station", "station", "駅", "車站"), opt("cat", "cat", "猫", "貓"), opt("morning", "morning", "朝", "早晨")],
        "friend",
        L("友達 is ともだち, friend.", "友達は「ともだち」です。", "友達讀ともだち，是朋友。"),
        "友達",
      ),
      choice(
        "ex-2",
        L("Choose the meaning.", "意味を選んでください。", "選擇意思。"),
        [opt("busy", "busy", "忙しい", "忙"), opt("quiet", "quiet", "静か", "安靜"), opt("new", "new", "新しい", "新的"), opt("fun", "fun", "楽しい", "有趣")],
        "busy",
        L("忙しい is busy. Reading: いそがしい.", "忙しいは「いそがしい」。", "忙しい讀いそがしい，是忙。"),
        "忙しい",
      ),
      choice(
        "ex-3",
        L("Reading of 電車?", "「電車」の読みは？", "「電車」怎麼讀？"),
        [opt("densha", "でんしゃ", "でんしゃ", "でんしゃ"), opt("denki", "でんき", "でんき", "でんき"), opt("denshi", "でんし", "でんし", "でんし")],
        "densha",
        L("電車 is でんしゃ, train.", "電車は「でんしゃ」、電車です。", "電車讀でんしゃ，是電車。"),
        "電車",
      ),
      choice(
        "ex-4",
        L("て-form of 買う?", "「買う」のて形は？", "「買う」的て形是？"),
        [opt("katte", "買って", "買って", "買って"), opt("kaite", "買いて", "買いて", "買いて"), opt("katta", "買った", "買った", "買った")],
        "katte",
        L("う-verbs take って: 買って, 待って.", "う動詞のて形は「って」です。", "う動詞的て形是って。"),
      ),
      choice(
        "ex-5",
        L("Negative of 静か?", "「静か」の否定は？", "「静か」的否定是？"),
        [opt("janai", "静かじゃない", "静かじゃない", "静かじゃない"), opt("kunai", "静かくない", "静かくない", "静かくない"), opt("shizukanai", "静かない", "静かない", "静かない")],
        "janai",
        L("な-adjectives negate with じゃない.", "な形容詞の否定は「じゃない」。", "な形容詞的否定是じゃない。"),
      ),
      choice(
        "ex-6",
        L("Which adverb means often?", "「しばしば・よく」に近いのは？", "哪個副詞是“經常”？"),
        [opt("yoku", "よく", "よく", "よく"), opt("mada", "まだ", "まだ", "まだ"), opt("totemo", "とても", "とても", "とても"), opt("sukoshi", "少し", "少し", "少し")],
        "yoku",
        L("よく means often, or well.", "よくは「しばしば」または「うまく」。", "よく是經常，或很好地。"),
      ),
      choice(
        "ex-7",
        L("Fill the particle.", "助詞を入れてください。", "填入助詞。"),
        [opt("de", "で", "で", "で"), opt("ni", "に", "に", "に"), opt("wo", "を", "を", "を"), opt("ga", "が", "が", "が")],
        "de",
        L("勉強する happens at school, so で.", "勉強する場所なので「で」。", "學習這個動作發生在學校，用で。"),
        "学校___勉強します。",
      ),
      choice(
        "ex-8",
        L("Fill the particle.", "助詞を入れてください。", "填入助詞。"),
        [opt("wo", "を", "を", "を"), opt("ga", "が", "が", "が"), opt("de", "で", "で", "で"), opt("ni", "に", "に", "に")],
        "wo",
        L("書く takes an object with を.", "書くの対象は「を」です。", "寫的對象用を。"),
        "名前___書きます。",
      ),
      choice(
        "ex-9",
        L("Where does the waiting happen?", "待つ場所はどこですか。", "等待發生在哪裡？"),
        [opt("eki", "at the station", "駅", "車站"), opt("asa", "in the morning, as a place", "朝（場所として）", "早晨（當作地點）"), opt("densha", "inside the word 電車 only", "電車という語の中", "只在“電車”這個詞裡面")],
        "eki",
        L("で marks 駅 as the place of 待ちます. 朝に is when.", "「で」が場所、「に」が時点です。", "で標地點，に標時間。"),
        "朝に駅で電車を待ちます。",
      ),
      choice(
        "ex-10",
        L("What does the speaker want?", "話し手は何をしたいですか。", "說話人想做什麼？"),
        [opt("drink", "drink water", "水を飲む", "喝水"), opt("buy", "buy a book", "本を買う", "買書"), opt("go", "go to school", "学校に行く", "去學校")],
        "drink",
        L("飲みたいです = want to drink. が marks 水.", "飲みたい＝飲みたい。水が対象です。", "飲みたい是想喝，が標出水。"),
        "水が飲みたいです。",
      ),
      order(
        "ex-11",
        L("Build the sentence.", "文を組み立ててください。", "把句子組起來。"),
        ["勉強します", "学校で", "朝に"],
        ["朝に", "学校で", "勉強します"],
        L("Time, place of action, then the verb.", "時、場所、動詞の順が自然です。", "時間、動作地點，然後動詞。"),
      ),
      order(
        "ex-12",
        L("Build: Please speak slowly.", "「ゆっくり話してください」を組み立ててください。", "組句：請慢慢說。"),
        ["話してください", "ゆっくり"],
        ["ゆっくり", "話してください"],
        L("Adverb before the request form.", "副詞は依頼の形の前です。", "副詞放在請求形前面。"),
      ),
    ],
  },
];

export function assessmentById(id: string) {
  return assessments.find((item) => item.id === id);
}

export const assignments = assessments.filter((item) => item.kind === "assignment");
export const exams = assessments.filter((item) => item.kind === "exam");
