import type { Word } from "./types";

const naDespiteI = new Set(["きれい", "ゆうめい", "きらい", "ていねい", "すてき", "とくい", "ざんねん"]);

/** Fallback when a course verb has no transitivity field. Keyed by dictionary kana. */
const voiceByKana: Record<string, "intransitive" | "transitive"> = {
  あう: "intransitive",
  あく: "intransitive",
  あける: "transitive",
  あげる: "transitive",
  あそぶ: "intransitive",
  あびる: "transitive",
  あらう: "transitive",
  ある: "intransitive",
  あるく: "intransitive",
  いう: "transitive",
  いく: "intransitive",
  いそぐ: "intransitive",
  いる: "intransitive",
  いれる: "transitive",
  うたう: "transitive",
  うまれる: "intransitive",
  うる: "transitive",
  おきる: "intransitive",
  おく: "transitive",
  おくる: "transitive",
  おしえる: "transitive",
  おす: "transitive",
  おぼえる: "transitive",
  およぐ: "intransitive",
  おりる: "intransitive",
  おわる: "intransitive",
  かう: "transitive",
  かえす: "transitive",
  かかる: "intransitive",
  かく: "transitive",
  かりる: "transitive",
  きえる: "intransitive",
  きる: "transitive",
  くる: "intransitive",
  こたえる: "transitive",
  こまる: "intransitive",
  しぬ: "intransitive",
  しまる: "intransitive",
  しめる: "transitive",
  しる: "transitive",
  すう: "transitive",
  すむ: "intransitive",
  すわる: "intransitive",
  だす: "transitive",
  たつ: "intransitive",
  たのむ: "transitive",
  たべる: "transitive",
  ちがう: "intransitive",
  つかう: "transitive",
  つかれる: "intransitive",
  つく: "intransitive",
  つくる: "transitive",
  つとめる: "transitive",
  でる: "intransitive",
  できる: "intransitive",
  でかける: "intransitive",
  とまる: "intransitive",
  とめる: "transitive",
  とる: "transitive",
  なく: "intransitive",
  ならぶ: "intransitive",
  ならべる: "transitive",
  なる: "intransitive",
  ぬぐ: "transitive",
  ねる: "intransitive",
  のぼる: "intransitive",
  のむ: "transitive",
  のる: "intransitive",
  はいる: "intransitive",
  はじまる: "intransitive",
  はじめる: "transitive",
  はしる: "intransitive",
  はたらく: "intransitive",
  はなす: "transitive",
  はらう: "transitive",
  ひく: "transitive",
  ふる: "intransitive",
  まがる: "intransitive",
  みがく: "transitive",
  みせる: "transitive",
  みる: "transitive",
  むかえる: "transitive",
  もつ: "transitive",
  やすむ: "intransitive",
  やる: "transitive",
  よぶ: "transitive",
  よむ: "transitive",
  わかる: "intransitive",
  わすれる: "transitive",
  わたす: "transitive",
  わたる: "intransitive",
  べんきょうする: "transitive",
  けす: "transitive",
};

export function adjectiveKind(word: Word): "i" | "na" | undefined {
  if (word.pos !== "adjective") return undefined;
  if (word.adjKind) return word.adjKind;
  const kana = word.kana.trim();
  if (naDespiteI.has(kana)) return "na";
  if (kana.endsWith("い")) return "i";
  if (kana.length > 0) return "na";
  return undefined;
}

export function verbVoice(word: Word): "intransitive" | "transitive" | "both" | undefined {
  if (word.pos !== "verb") return undefined;
  if (word.transitivity) return word.transitivity;
  return voiceByKana[word.kana.trim()];
}
