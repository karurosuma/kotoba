import { L, choice, order, type Example, type Question } from "./types";

export type GrammarPoint = {
  id: string;
  number: string;
  title: ReturnType<typeof L>;
  pattern: string;
  summary: ReturnType<typeof L>;
  explanation: ReturnType<typeof L>;
  examples: Example[];
  drills: Question[];
};

function ex(jp: string, kana: string, en: string, ja: string, zh: string): Example {
  return { jp, kana, gloss: L(en, ja, zh) };
}

export const grammarPoints: GrammarPoint[] = [
  {
    id: "wa",
    number: "01",
    title: L("Topic with は", "主題の「は」", "主題助詞「は」"),
    pattern: "Noun は …",
    summary: L(
      "は names what the sentence is about. It is written は and read わ.",
      "「は」は文の話題を示します。書くときは「は」、読むときは「わ」です。",
      "「は」標出句子在談什麼。寫作「は」，讀作「わ」。",
    ),
    explanation: L(
      "Put は after the topic, then say something about it. わたしは学生です means “As for me, I am a student.” は is not the same as が. が points at a specific subject, often new information. は sets the frame. In これは本です, これ is the topic and 本です is the comment.",
      "話題のあとに「は」を置き、そのことについて述べます。「わたしは学生です」は「私について言えば、学生です」です。「は」と「が」は違います。「が」は特定の主語や新しい情報を指し、「は」は枠を決めます。「これは本です」では「これ」が話題です。",
      "把「は」放在話題後面，再說明這件事。「わたしは学生です」是「就我而言，我是學生」。「は」不等於「が」。「が」指向具體主語或新資訊，「は」先框定話題。「これは本です」裡，「これ」是話題。",
    ),
    examples: [
      ex("わたしは学生です。", "わたしはがくせいです。", "I am a student.", "私は学生です。", "我是學生。"),
      ex("これは本です。", "これはほんです。", "This is a book.", "これは本です。", "這是書。"),
      ex("猫は静かです。", "ねこはしずかです。", "The cat is quiet.", "猫は静かです。", "貓很安靜。"),
    ],
    drills: [
      choice(
        "wa-1",
        L("Which particle marks the topic?", "話題を示す助詞はどれですか。", "哪個助詞標示話題？"),
        [
          { id: "wa", text: L("は", "は", "は") },
          { id: "wo", text: L("を", "を", "を") },
          { id: "de", text: L("で", "で", "で") },
          { id: "mo", text: L("も", "も", "も") },
        ],
        "wa",
        L("は sets what the sentence is about.", "「は」が話題を立てます。", "「は」用來立話題。"),
      ),
      choice(
        "wa-2",
        L("Choose the reading of the particle は.", "助詞「は」の読みを選んでください。", "選出助詞「は」的讀音。"),
        [
          { id: "wa", text: L("わ", "わ", "わ") },
          { id: "ha", text: L("は (ha)", "は", "は（ha）") },
          { id: "ga", text: L("が", "が", "が") },
        ],
        "wa",
        L("The particle is spelled は and pronounced わ.", "助詞は「は」と書いて「わ」と読みます。", "助詞寫作「は」，讀作「わ」。"),
        "これは本です。",
      ),
      order(
        "wa-3",
        L("Build: I am a student.", "「私は学生です」を組み立ててください。", "組句：我是學生。"),
        ["学生です", "わたしは"],
        ["わたしは", "学生です"],
        L("Topic first, then the polite noun predicate.", "話題が先、丁寧な名詞述語があとです。", "先話題，再接禮貌的名詞謂語。"),
      ),
    ],
  },
  {
    id: "wo",
    number: "02",
    title: L("Object with を", "目的語の「を」", "賓語助詞「を」"),
    pattern: "Noun を Verb",
    summary: L(
      "を marks the thing a verb acts on. The particle is read お.",
      "「を」は動作の対象を示します。読みは「お」です。",
      "「を」標出動作作用的對象，讀作「お」。",
    ),
    explanation: L(
      "Drink, eat, buy, write, and wait-for take an object with を. 水を飲みます — water is what gets drunk. Do not use を with 好き. Likes take が: 猫が好きです。 Destination uses に, not を: 学校に行きます。",
      "飲む・食べる・買う・書く・待つ、は「を」で対象を取ります。「水を飲みます」。好きは「を」ではなく「が」です。行き先は「に」です。",
      "喝、吃、買、寫、等，對象用「を」。「水を飲みます」。喜歡不用「を」，用「が」。目的地用「に」，不用「を」。",
    ),
    examples: [
      ex("水を飲みます。", "みずをのみます。", "I drink water.", "水を飲みます。", "我喝水。"),
      ex("本を買います。", "ほんをかいます。", "I buy a book.", "本を買います。", "我買書。"),
      ex("友達を待ちます。", "ともだちをまちます。", "I wait for a friend.", "友達を待ちます。", "我等朋友。"),
    ],
    drills: [
      choice(
        "wo-1",
        L("Which particle marks the object?", "目的語の助詞はどれですか。", "哪個助詞標示賓語？"),
        [
          { id: "wo", text: L("を", "を", "を") },
          { id: "wa", text: L("は", "は", "は") },
          { id: "ni", text: L("に", "に", "に") },
        ],
        "wo",
        L("を marks what the verb acts on.", "「を」は動詞の対象です。", "「を」是動詞作用的對象。"),
        "水___飲みます。",
      ),
      choice(
        "wo-2",
        L("Why is を wrong in 猫___好きです?", "「猫___好きです」で「を」が不自然な理由は？", "為什麼「猫___好きです」不用「を」？"),
        [
          { id: "ga", text: L("好き takes が", "「好き」は「が」をとる", "「好き」用「が」") },
          { id: "wo", text: L("好き takes を", "「好き」は「を」をとる", "「好き」用「を」") },
          { id: "de", text: L("好き takes で", "「好き」は「で」をとる", "「好き」用「で」") },
        ],
        "ga",
        L("好き is a な-adjective. The thing you like is marked with が.", "「好き」はな形容詞で、対象は「が」です。", "「好き」是な形容詞，對象用「が」。"),
      ),
      order(
        "wo-3",
        L("Build: I buy a book.", "「本を買います」を組み立ててください。", "組句：我買書。"),
        ["買います", "本を"],
        ["本を", "買います"],
        L("Object with を, then the verb.", "「を」の目的語、それから動詞です。", "帶「を」的賓語，然後動詞。"),
      ),
    ],
  },
  {
    id: "ni-de",
    number: "03",
    title: L("に and で", "「に」と「で」", "「に」和「で」"),
    pattern: "Place に go / Place で do",
    summary: L(
      "に marks a destination or a point in time. で marks where an action happens.",
      "「に」は行き先や時点、「で」は動作の場所です。",
      "「に」是目的地或時間點，「で」是動作發生的地點。",
    ),
    explanation: L(
      "行く and 来る aim at a place, so that place takes に: 学校に行きます。 An action that happens at a place takes で: 学校で勉強します、駅で待ちます。 Time of day can take に: 朝に水を飲みます。 A vehicle you use takes で: 電車で行きます。",
      "行く・来るの行き先は「に」です。その場所でする動作は「で」です。時刻の「に」、手段の「で」（電車で）も覚えます。",
      "行く、来る的目的地用「に」。在某地做的動作用「で」。時間點可以用「に」。交通工具用「で」：電車で行きます。",
    ),
    examples: [
      ex("学校に行きます。", "がっこうにいきます。", "I go to school.", "学校に行きます。", "我去學校。"),
      ex("駅で待ちます。", "えきでまちます。", "I wait at the station.", "駅で待ちます。", "我在車站等。"),
      ex("電車で学校に行きます。", "でんしゃでがっこうにいきます。", "I go to school by train.", "電車で学校に行きます。", "我坐電車去學校。"),
    ],
    drills: [
      choice(
        "ni-1",
        L("You go toward school. Which particle?", "学校へ向かうとき、助詞は？", "去學校，用哪個助詞？"),
        [
          { id: "ni", text: L("に", "に", "に") },
          { id: "de", text: L("で", "で", "で") },
          { id: "wo", text: L("を", "を", "を") },
        ],
        "ni",
        L("Destination of 行く takes に.", "「行く」の行き先は「に」です。", "「行く」的目的地用「に」。"),
        "学校___行きます。",
      ),
      choice(
        "ni-2",
        L("You study at school. Which particle?", "学校で勉強するとき、助詞は？", "在學校學習，用哪個助詞？"),
        [
          { id: "de", text: L("で", "で", "で") },
          { id: "ni", text: L("に", "に", "に") },
          { id: "wa", text: L("は", "は", "は") },
        ],
        "de",
        L("で marks the place where the action happens.", "「で」は動作をする場所です。", "「で」是做動作的地點。"),
        "学校___勉強します。",
      ),
      order(
        "ni-3",
        L("Build: I wait at the station.", "「駅で待ちます」を組み立ててください。", "組句：我在車站等。"),
        ["待ちます", "駅で"],
        ["駅で", "待ちます"],
        L("Place of action with で, then the verb.", "動作の場所＋で、それから動詞です。", "動作地點加「で」，然後動詞。"),
      ),
    ],
  },
  {
    id: "desu-masu",
    number: "04",
    title: L("Polite です and ます", "丁寧な「です・ます」", "禮貌形「です・ます」"),
    pattern: "Noun / な-adj です · Verb ます",
    summary: L(
      "です finishes nouns and な-adjectives. ます finishes verbs. Both are polite.",
      "名詞とな形容詞は「です」、動詞は「ます」で丁寧に結びます。",
      "名詞和な形容詞用「です」收尾，動詞用「ます」。兩者都是禮貌形。",
    ),
    explanation: L(
      "Use です after a noun or a な-adjective: 学生です、静かです。 Do not put です after an い-adjective stem incorrectly — 高いです is fine because 高い already includes い, and です only adds politeness. Verbs use the ます form: 飲みます、行きます、来ます、勉強します。 The polite negative of a verb is ません: 行きません。",
      "名詞・な形容詞のあとは「です」。い形容詞は「高いです」のように「です」で丁寧さを足します。動詞はます形。否定は「ません」。",
      "名詞、な形容詞後面用「です」。い形容詞可以說「高いです」，「です」只增加禮貌。動詞用ます形。否定是「ません」。",
    ),
    examples: [
      ex("友達は学生です。", "ともだちはがくせいです。", "My friend is a student.", "友達は学生です。", "朋友是學生。"),
      ex("この駅は静かです。", "このえきはしずかです。", "This station is quiet.", "この駅は静かです。", "這個車站很安靜。"),
      ex("まだ行きません。", "まだいきません。", "I am not going yet.", "まだ行きません。", "還沒去。"),
    ],
    drills: [
      choice(
        "dm-1",
        L("Polite ending for 飲む?", "「飲む」の丁寧な結びは？", "「飲む」的禮貌結尾是？"),
        [
          { id: "masu", text: L("飲みます", "飲みます", "飲みます") },
          { id: "desu", text: L("飲むです", "飲むです", "飲むです") },
          { id: "nai", text: L("飲まないですます", "飲まないですます", "飲まないですます") },
        ],
        "masu",
        L("Verbs take ます, not です glued to the dictionary form.", "動詞はます形です。辞書形に「です」は付けません。", "動詞用ます形，不要把「です」貼在辭書形後面。"),
      ),
      choice(
        "dm-2",
        L("Polite negative of 行く?", "「行く」の丁寧な否定は？", "「行く」的禮貌否定是？"),
        [
          { id: "masen", text: L("行きません", "行きません", "行きません") },
          { id: "ikunai", text: L("行くないです", "行くないです", "行くないです") },
          { id: "ikanai", text: L("行かないます", "行かないます", "行かないます") },
        ],
        "masen",
        L("Polite verb negative replaces ます with ません.", "丁寧な否定は「ます」を「ません」にします。", "禮貌否定把「ます」換成「ません」。"),
      ),
      order(
        "dm-3",
        L("Build: This station is quiet.", "「この駅は静かです」を組み立ててください。", "組句：這個車站很安靜。"),
        ["静かです", "この駅は"],
        ["この駅は", "静かです"],
        L("な-adjectives take です in polite speech. No な before です.", "丁寧体のな形容詞は「です」。ですの前に「な」は要りません。", "禮貌句裡な形容詞直接接「です」，前面不加「な」。"),
      ),
    ],
  },
  {
    id: "te-kudasai",
    number: "05",
    title: L("Requests with てください", "「てください」の依頼", "「てください」請求"),
    pattern: "Verb て-form + ください",
    summary: L(
      "The て-form plus ください is a polite request: please do this.",
      "て形＋くださいは丁寧な依頼です。",
      "て形加上「ください」是禮貌的請求。",
    ),
    explanation: L(
      "Make the て-form, then add ください. 飲んでください、食べてください、来てください、勉強してください。 Remember the 行く exception: 行ってください, not 行いてください。 買う, 待つ also use って: 買ってください。 This is a request, not a plain statement. 飲みます states what you do. 飲んでください asks someone else to do it.",
      "て形を作って「ください」を足します。「行く」は「行ってください」。買って・待っても「って」です。「飲みます」は自分の動作、「飲んでください」は相手への依頼です。",
      "先做成て形，再加「ください」。「行く」是「行ってください」。買う、待つ也用「って」。「飲みます」是陳述自己的動作，「飲んでください」是請對方做。",
    ),
    examples: [
      ex("水を飲んでください。", "みずをのんでください。", "Please drink water.", "水を飲んでください。", "請喝水。"),
      ex("駅に行ってください。", "えきにいってください。", "Please go to the station.", "駅に行ってください。", "請去車站。"),
      ex("ゆっくり話してください。", "ゆっくりはなしてください。", "Please speak slowly.", "ゆっくり話してください。", "請說慢一點。"),
    ],
    drills: [
      choice(
        "te-1",
        L("Please go. Which form?", "「行ってください」になる形は？", "“請去”用哪種形式？"),
        [
          { id: "itte", text: L("行ってください", "行ってください", "行ってください") },
          { id: "iite", text: L("行いてください", "行いてください", "行いてください") },
          { id: "ikimasu", text: L("行きますください", "行きますください", "行きますください") },
        ],
        "itte",
        L("行く → 行って. Then add ください.", "行く → 行って、そしてください。", "行く變成行って，再加ください。"),
      ),
      choice(
        "te-2",
        L("て-form of 飲む?", "「飲む」のて形は？", "「飲む」的て形是？"),
        [
          { id: "nonde", text: L("飲んで", "飲んで", "飲んで") },
          { id: "nomite", text: L("飲みて", "飲みて", "飲みて") },
          { id: "nonda", text: L("飲んだ", "飲んだ", "飲んだ") },
        ],
        "nonde",
        L("む-verbs change to んで in the て-form.", "むで終わる動詞のて形は「んで」です。", "以む結尾的動詞，て形變成んで。"),
      ),
      order(
        "te-3",
        L("Build: Please buy water.", "「水を買ってください」を組み立ててください。", "組句：請買水。"),
        ["買ってください", "水を"],
        ["水を", "買ってください"],
        L("Object, then the request form of the verb.", "目的語、それから依頼の形です。", "賓語，然後動詞的請求形。"),
      ),
    ],
  },
  {
    id: "tai",
    number: "06",
    title: L("Wanting with たい", "希望の「たい」", "願望「たい」"),
    pattern: "Verb stem + たいです",
    summary: L(
      "たい turns a verb into “want to”. It behaves like an い-adjective.",
      "「たい」は「〜したい」です。い形容詞のように扱います。",
      "「たい」表示“想做”，用法類似い形容詞。",
    ),
    explanation: L(
      "Drop ます and add たい: 飲みます → 飲みたい、行きます → 行きたい、来ます → 来たい、勉強します → 勉強したい。 Polite speech adds です: 食べたいです。 The thing you want to eat or drink is often marked with が: 水が飲みたいです。 Negative: 行きたくないです。",
      "ますを取って「たい」を足します。丁寧には「です」。食べたいもの・飲みたいものは「が」が多いです。否定は「〜たくないです」。",
      "去掉ます，加上たい。禮貌句再加です。想吃、想喝的東西常用「が」。否定是「〜たくないです」。",
    ),
    examples: [
      ex("水が飲みたいです。", "みずがのみたいです。", "I want to drink water.", "水が飲みたいです。", "我想喝水。"),
      ex("日本に行きたいです。", "にほんにいきたいです。", "I want to go to Japan.", "日本に行きたいです。", "我想去日本。"),
      ex("新しい本が買いたいです。", "あたらしいほんがかいたいです。", "I want to buy a new book.", "新しい本が買いたいです。", "我想買新書。"),
    ],
    drills: [
      choice(
        "tai-1",
        L("“I want to eat.” Which form?", "「食べたい」になる形は？", "“我想吃”是哪種形式？"),
        [
          { id: "tabetai", text: L("食べたいです", "食べたいです", "食べたいです") },
          { id: "taberutai", text: L("食べるたいです", "食べるたいです", "食べるたいです") },
          { id: "tabemasutai", text: L("食べますたい", "食べますたい", "食べますたい") },
        ],
        "tabetai",
        L("Attach たい to the stem, the same stem as ます.", "ますと同じ語幹に「たい」を付けます。", "把たい接在和ます相同的詞幹上。"),
      ),
      choice(
        "tai-2",
        L("Particle most natural before 飲みたい?", "「飲みたい」の前で自然な助詞は？", "「飲みたい」前面最自然的助詞是？"),
        [
          { id: "ga", text: L("が", "が", "が") },
          { id: "de", text: L("で", "で", "で") },
          { id: "mo", text: L("も", "も", "も") },
        ],
        "ga",
        L("With たい, が is the textbook marker for the thing you want.", "「たい」では、欲しい対象に「が」を使います。", "「たい」句裡，想要的東西用「が」。"),
        "水___飲みたいです。",
      ),
      order(
        "tai-3",
        L("Build: I want to go to the station.", "「駅に行きたいです」を組み立ててください。", "組句：我想去車站。"),
        ["行きたいです", "駅に"],
        ["駅に", "行きたいです"],
        L("Destination with に, then the たい form.", "行き先の「に」、それからたい形です。", "目的地加「に」，然後たい形。"),
      ),
    ],
  },
];

export function grammarById(id: string) {
  return grammarPoints.find((point) => point.id === id);
}
