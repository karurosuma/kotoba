import { L, choice, order, type Question } from "./types";

export const sentenceDrills: Question[] = [
  order(
    "s-1",
    L("Build: This is a book.", "「これは本です」を組み立ててください。", "組句：這是書。"),
    ["本です", "これは"],
    ["これは", "本です"],
    L("Topic は, then noun + です.", "話題の「は」、名詞＋です。", "話題は，然後名詞加です。"),
  ),
  order(
    "s-2",
    L("Build: I drink water in the morning.", "「朝に水を飲みます」を組み立ててください。", "組句：我早上喝水。"),
    ["飲みます", "水を", "朝に"],
    ["朝に", "水を", "飲みます"],
    L("Time, object, verb.", "時、目的語、動詞。", "時間、賓語、動詞。"),
  ),
  order(
    "s-3",
    L("Build: I go to school by train.", "「電車で学校に行きます」を組み立ててください。", "組句：我坐電車去學校。"),
    ["行きます", "学校に", "電車で"],
    ["電車で", "学校に", "行きます"],
    L("Means で, destination に, then 行きます.", "手段の「で」、行き先の「に」、動詞。", "工具用で，目的地用に，然後動詞。"),
  ),
  order(
    "s-4",
    L("Build: Please wait at the station.", "「駅で待ってください」を組み立ててください。", "組句：請在車站等。"),
    ["待ってください", "駅で"],
    ["駅で", "待ってください"],
    L("待つ → 待ってください.", "待つのて形は「待って」です。", "待つ的て形是待って。"),
  ),
  order(
    "s-5",
    L("Build: I like quiet mornings.", "「静かな朝が好きです」を組み立ててください。", "組句：我喜歡安靜的早晨。"),
    ["好きです", "静かな朝が"],
    ["静かな朝が", "好きです"],
    L("な before the noun. が before 好き.", "名詞の前は「な」。好きの前は「が」。", "名詞前加な，喜歡前用が。"),
  ),
  choice(
    "s-6",
    L("Read the sentence. What is true?", "文を読んで、正しいものを選んでください。", "讀句子，哪項正確？"),
    [
      { id: "busy", text: L("Mornings are always busy.", "朝はいつも忙しい。", "早上總是很忙。") },
      { id: "quiet", text: L("Mornings are quiet.", "朝は静かだ。", "早上很安靜。") },
      { id: "never", text: L("Mornings are never busy.", "朝は忙しくない。", "早上從不忙。") },
    ],
    "busy",
    L("いつも + 忙しいです states a habit.", "いつも＋忙しいですは習慣です。", "いつも加上忙しいです，表示習慣。"),
    "朝はいつも忙しいです。",
  ),
  choice(
    "s-7",
    L("Read the sentence. What is asked?", "何をお願いしていますか。", "這句話在請求什麼？"),
    [
      { id: "slow", text: L("Please eat slowly.", "ゆっくり食べてほしい。", "請慢慢吃。") },
      { id: "buy", text: L("Please buy water.", "水を買ってほしい。", "請買水。") },
      { id: "write", text: L("Please write here.", "ここに書いてほしい。", "請寫在這裡。") },
    ],
    "slow",
    L("ゆっくり modifies 食べてください.", "ゆっくりが「食べてください」を修飾します。", "ゆっくり修飾食べてください。"),
    "ゆっくり食べてください。",
  ),
  choice(
    "s-8",
    L("Read the sentence. Which particle relationship is right?", "助詞の関係として正しいのは？", "關於助詞，哪項正確？"),
    [
      { id: "place", text: L("で = place of studying, に = destination", "で＝勉強する場所、に＝行き先", "で＝學習的地點，に＝目的地") },
      { id: "swap", text: L("で = destination, に = place of studying", "で＝行き先、に＝勉強する場所", "で＝目的地，に＝學習的地點") },
      { id: "both", text: L("Both particles mark the object", "どちらも目的語", "兩個都是賓語") },
    ],
    "place",
    L("学校で勉強します and 学校に行きます use different particles on purpose.", "同じ「学校」でも助詞が違います。", "同樣是學校，助詞不同。"),
    "学校で勉強します。学校に行きます。",
  ),
];
