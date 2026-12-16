export type Locale = "ja" | "zh";

export type Localized = Record<Locale, string>;

export function L(ja: string, zh: string): Localized {
  return { ja, zh };
}

export type Pos = "noun" | "verb" | "adjective" | "adverb";

export type ChoiceQuestion = {
  id: string;
  kind: "choice";
  prompt: Localized;
  stimulus?: string;
  choices: { id: string; text: Localized }[];
  answer: string;
  explain: Localized;
};

export type OrderQuestion = {
  id: string;
  kind: "order";
  prompt: Localized;
  bank: string[];
  answer: string[];
  explain: Localized;
};

export type WriteQuestion = {
  id: string;
  kind: "dictate" | "furigana" | "translate";
  prompt: Localized;
  stimulus?: string;
  cue?: Localized;
  speak?: string;
  answer: string;
  accept?: string[];
  explain: Localized;
};

export type BooleanQuestion = {
  id: string;
  kind: "boolean";
  prompt: Localized;
  stimulus?: string;
  statement: Localized;
  answer: "true" | "false";
  explain: Localized;
};

export type Question = ChoiceQuestion | OrderQuestion | WriteQuestion | BooleanQuestion;

export function choice(
  id: string,
  prompt: Localized,
  options: { id: string; text: Localized }[],
  answer: string,
  explain: Localized,
  stimulus?: string,
): ChoiceQuestion {
  return { id, kind: "choice", prompt, stimulus, choices: options, answer, explain };
}

export function order(
  id: string,
  prompt: Localized,
  bank: string[],
  answer: string[],
  explain: Localized,
): OrderQuestion {
  return { id, kind: "order", prompt, bank, answer, explain };
}

export type Example = {
  jp: string;
  kana: string;
  gloss: Localized;
};

export type WordForm = {
  id:
    | "dictionary"
    | "masu"
    | "te"
    | "nai"
    | "ta"
    | "ba"
    | "volitional"
    | "potential"
    | "imperative"
    | "passive"
    | "causative"
    | "prohibitive"
    | "passiveCausative"
    | "plain"
    | "negative"
    | "past"
    | "connective";
  jp: string;
  kana: string;
};

export type Word = {
  id: string;
  pos: Pos;
  kanji: string;
  kana: string;
  romaji: string;
  meaning: Localized;
  note?: Localized;
  forms?: WordForm[];
  verbClass?: "godan" | "ichidan" | "irregular";
  transitivity?: "intransitive" | "transitive" | "both";
  adjKind?: "i" | "na";
  examples: Example[];
};
