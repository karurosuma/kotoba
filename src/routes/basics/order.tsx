import { useMemo, useRef, useState, type PointerEvent } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { copy } from "@/lib/copy";
import { cn } from "@/lib/cn";
import { L } from "@/lib/content/types";
import { speakJapanese } from "@/lib/speak";
import { useProgress } from "@/lib/store";
import { Button } from "@/components/ui";

export const Route = createFileRoute("/basics/order")({
  component: OrderPage,
});

type Piece = {
  id: string;
  jp: string;
  kana: string;
  zh: string;
  end?: boolean;
};

type Drill = {
  id: string;
  zh: string;
  note: { ja: string; zh: string };
  pieces: Piece[];
  calm: string[];
};

const rules = [
  {
    n: "01",
    title: L("述語は最後", "述語放最後"),
    body: L(
      "動詞、い形容詞、な形容詞、名詞＋です。文はここで終わります。ここだけが、ほぼ決まりです。",
      "動詞、い形容詞、な形容詞、名詞加です。句子在這裡結束。只有這一點大致是固定的。",
    ),
  },
  {
    n: "02",
    title: L("助詞が役割", "助詞決定角色"),
    body: L(
      "「は」は話題、「が」は主語、「を」は対象、「に」「へ」は着点、「で」は動作の場所。言葉は助詞と一緒に動きます。位置では決まりません。",
      "「は」是話題，「が」是主語，「を」是對象，「に」「へ」是到達點，「で」是動作的場所。詞要連著助詞一起移動。位子本身不決定角色。",
    ),
  },
  {
    n: "03",
    title: L("前は入れ替えられる", "前面可以調換"),
    body: L(
      "話題・時・場所・対象・様子に、決まった席はありません。だれ・いつ・どこ・どう・なには尋ねる言葉で、文の型ではありません。",
      "話題、時間、場所、對象、樣子沒有固定的位子。誰、何時、哪裡、怎麼、什麼是用來發問的詞，不是句子的固定格式。",
    ),
  },
];

const same = [
  "田中さんはきのう駅で切符を買いました。",
  "きのう田中さんは駅で切符を買いました。",
  "駅で田中さんはきのう切符を買いました。",
];

const drills: Drill[] = [
  {
    id: "student",
    zh: "我是學生。",
    note: L("名詞文です。話題のあとに、名詞＋です。", "這是名詞句。話題後面接名詞加です。"),
    calm: ["student-topic", "student-end"],
    pieces: [
      { id: "student-topic", jp: "わたしは", kana: "わたしは", zh: "我" },
      { id: "student-end", jp: "学生です", kana: "がくせいです", zh: "是學生", end: true },
    ],
  },
  {
    id: "cold",
    zh: "今天很冷。",
    note: L("い形容詞も述語になります。", "い形容詞也可以當述語。"),
    calm: ["cold-topic", "cold-end"],
    pieces: [
      { id: "cold-topic", jp: "きょうは", kana: "きょうは", zh: "今天" },
      { id: "cold-end", jp: "さむいです", kana: "さむいです", zh: "很冷", end: true },
    ],
  },
  {
    id: "quiet",
    zh: "這個房間很安靜。",
    note: L("な形容詞は「です」を付けて述語にします。", "な形容詞要加上「です」才成為述語。"),
    calm: ["quiet-topic", "quiet-end"],
    pieces: [
      { id: "quiet-topic", jp: "この部屋は", kana: "このへやは", zh: "這個房間" },
      { id: "quiet-end", jp: "静かです", kana: "しずかです", zh: "很安靜", end: true },
    ],
  },
  {
    id: "go",
    zh: "我明天去東京。",
    note: L(
      "「へ」は着点です。話題・時・着点は、どれを先にしても文です。",
      "「へ」是到達點。話題、時間、到達點，哪個先說都可以。",
    ),
    calm: ["go-who", "go-when", "go-where", "go-end"],
    pieces: [
      { id: "go-who", jp: "わたしは", kana: "わたしは", zh: "我" },
      { id: "go-when", jp: "あした", kana: "あした", zh: "明天" },
      { id: "go-where", jp: "東京へ", kana: "とうきょうへ", zh: "去東京" },
      { id: "go-end", jp: "行きます", kana: "いきます", zh: "去", end: true },
    ],
  },
  {
    id: "exist",
    zh: "桌上有書。",
    note: L(
      "「に」は場所、「が」はあるものです。入れ替えても、ありますは最後です。",
      "「に」是場所，「が」是存在的東西。對調也可以，あります放最後。",
    ),
    calm: ["exist-where", "exist-what", "exist-end"],
    pieces: [
      { id: "exist-where", jp: "机の上に", kana: "つくえのうえに", zh: "在桌上" },
      { id: "exist-what", jp: "本が", kana: "ほんが", zh: "書" },
      { id: "exist-end", jp: "あります", kana: "あります", zh: "有", end: true },
    ],
  },
  {
    id: "ticket",
    zh: "田中昨天在車站買了票。",
    note: L(
      "は・時・で・を。この四つに決まった席はありません。",
      "は、時間、で、を。這四塊沒有固定的位子。",
    ),
    calm: ["ticket-who", "ticket-when", "ticket-where", "ticket-what", "ticket-end"],
    pieces: [
      { id: "ticket-who", jp: "田中さんは", kana: "たなかさんは", zh: "田中" },
      { id: "ticket-when", jp: "きのう", kana: "きのう", zh: "昨天" },
      { id: "ticket-where", jp: "駅で", kana: "えきで", zh: "在車站" },
      { id: "ticket-what", jp: "切符を", kana: "きっぷを", zh: "票" },
      { id: "ticket-end", jp: "買いました", kana: "かいました", zh: "買了", end: true },
    ],
  },
  {
    id: "letter",
    zh: "媽媽給了我一封信。",
    note: L("「に」は受け取る人、「を」は物です。", "「に」是收到的人，「を」是物品。"),
    calm: ["letter-who", "letter-to", "letter-what", "letter-end"],
    pieces: [
      { id: "letter-who", jp: "母は", kana: "ははは", zh: "媽媽" },
      { id: "letter-to", jp: "わたしに", kana: "わたしに", zh: "給我" },
      { id: "letter-what", jp: "手紙を", kana: "てがみを", zh: "信" },
      { id: "letter-end", jp: "くれました", kana: "くれました", zh: "給了", end: true },
    ],
  },
  {
    id: "homework",
    zh: "妹妹一個人在圖書館寫作業。",
    note: L(
      "様子（一人で）も、助詞の塊と同じように動けます。",
      "樣子（一個人）也和帶助詞的詞塊一樣，可以移動。",
    ),
    calm: ["hw-who", "hw-where", "hw-how", "hw-what", "hw-end"],
    pieces: [
      { id: "hw-who", jp: "妹は", kana: "いもうとは", zh: "妹妹" },
      { id: "hw-where", jp: "図書館で", kana: "としょかんで", zh: "在圖書館" },
      { id: "hw-how", jp: "一人で", kana: "ひとりで", zh: "一個人" },
      { id: "hw-what", jp: "宿題を", kana: "しゅくだいを", zh: "作業" },
      { id: "hw-end", jp: "します", kana: "します", zh: "做", end: true },
    ],
  },
];

const predicateLabel = L("述語", "述語");
const here = L("部品を押して、文を作ります。", "點詞塊來造句。");
const bankLabel = L("部品", "詞塊");
const builtLabel = L("できた文", "組成的句子");
const alsoLabel = L("ほかの順も文です", "其他順序也是句子");
const calmLabel = L("読みやすい一例", "比較順的一種");
const sameLead = L(
  "三つとも同じ意味です。買いましたが最後なだけです。",
  "三句意思一樣。只是買いました放在最後。",
);
const okFree = L(
  "述語が最後なので、この順で文です。前は別の順でも構いません。",
  "述語在最後，所以這個順序就是句子。前面換成別的順序也可以。",
);
const okFixed = L("話題のあとに述語が来ます。", "話題後面接述語。");
const badEnd = L(
  "述語が最後ではありません。動詞・形容詞・ですは、文の終わりに置きます。",
  "述語不在最後。動詞、形容詞、です要放在句尾。",
);

function shuffle(ids: string[], seed: number) {
  const rows = [...ids];
  let n = seed + 1;
  for (let i = rows.length - 1; i > 0; i -= 1) {
    n = (n * 16807) % 2147483647;
    const j = n % (i + 1);
    const swap = rows[i];
    rows[i] = rows[j]!;
    rows[j] = swap!;
  }
  return rows;
}

function otherOrders(pieces: Piece[], calm: string[], built: string[]) {
  const end = pieces.find((piece) => piece.end);
  if (!end) return [];
  const front = pieces.filter((piece) => !piece.end).map((piece) => piece.id);
  if (front.length < 2) return [];
  const seen = new Set<string>();
  const rows: string[][] = [];
  const add = (ids: string[]) => {
    const key = ids.join("\0");
    if (seen.has(key) || ids[ids.length - 1] !== end.id) return;
    seen.add(key);
    rows.push(ids);
  };
  add(calm);
  const rotated = [...front.slice(1), front[0]!, end.id];
  add(rotated);
  if (front.length >= 2) {
    const swapped = [...front];
    const last = swapped.length - 1;
    const prev = swapped[last]!;
    swapped[last] = swapped[last - 1]!;
    swapped[last - 1] = prev;
    add([...swapped, end.id]);
  }
  const yours = built.join("\0");
  return rows.filter((ids) => ids.join("\0") !== yours).slice(0, 2);
}

function OrderPage() {
  const locale = useProgress((state) => state.locale);
  const [index, setIndex] = useState(0);
  const [nonce, setNonce] = useState(0);
  const [built, setBuilt] = useState<string[]>([]);
  const [verdict, setVerdict] = useState<"ok" | "bad" | null>(null);
  const [drag, setDrag] = useState<{ id: string; x: number; y: number; moved: boolean } | null>(null);
  const origin = useRef<{ id: string; x: number; y: number } | null>(null);

  const drill = drills[index]!;
  const order = useMemo(
    () => shuffle(drill.pieces.map((piece) => piece.id), index * 97 + nonce * 13 + 3),
    [drill.pieces, index, nonce],
  );
  const byId = useMemo(() => new Map(drill.pieces.map((piece) => [piece.id, piece])), [drill.pieces]);
  const used = new Set(built);
  const bank = order.map((id) => byId.get(id)!).filter((piece) => !used.has(piece.id));
  const sentence = built.map((id) => byId.get(id)!).filter(Boolean);
  const filled = built.length === drill.pieces.length;
  const locked = verdict === "ok";
  const flexible = drill.pieces.filter((piece) => !piece.end).length >= 2;
  const alts = verdict === "ok" ? otherOrders(drill.pieces, drill.calm, built) : [];

  function resetBoard() {
    setBuilt([]);
    setVerdict(null);
    setDrag(null);
  }

  function place(id: string, at: number) {
    setBuilt((prev) => {
      const from = prev.indexOf(id);
      const without = prev.filter((item) => item !== id);
      const index = from >= 0 && from < at ? at - 1 : at;
      const next = [...without];
      next.splice(Math.max(0, Math.min(index, next.length)), 0, id);
      return next;
    });
    setVerdict(null);
  }

  function moveToEnd(id: string) {
    setBuilt((prev) => [...prev.filter((item) => item !== id), id]);
    setVerdict(null);
  }

  function lift(id: string) {
    setBuilt((prev) => prev.filter((item) => item !== id));
    setVerdict(null);
  }

  function check() {
    const last = byId.get(built[built.length - 1] ?? "");
    const ok = filled && last?.end === true;
    setVerdict(ok ? "ok" : "bad");
    if (ok) speakJapanese(sentence.map((piece) => piece.kana).join(""));
  }

  function onPointerDown(event: PointerEvent<HTMLButtonElement>, pieceId: string) {
    if (locked) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    origin.current = { id: pieceId, x: event.clientX, y: event.clientY };
    setDrag({ id: pieceId, x: event.clientX, y: event.clientY, moved: false });
  }

  function onPointerMove(event: PointerEvent<HTMLButtonElement>, pieceId: string) {
    const start = origin.current;
    if (!start || start.id !== pieceId) return;
    const moved = Math.hypot(event.clientX - start.x, event.clientY - start.y) > 8;
    setDrag({ id: pieceId, x: event.clientX, y: event.clientY, moved });
  }

  function onPointerUp(event: PointerEvent<HTMLButtonElement>, pieceId: string) {
    const start = origin.current;
    origin.current = null;
    if (!start || start.id !== pieceId) return;
    const moved = Math.hypot(event.clientX - start.x, event.clientY - start.y) > 8;
    setDrag(null);
    if (locked) return;
    if (!moved) {
      if (built.includes(pieceId)) lift(pieceId);
      else moveToEnd(pieceId);
      return;
    }
    const target = document.elementFromPoint(event.clientX, event.clientY);
    const indexAttr = target?.closest("[data-index]")?.getAttribute("data-index");
    if (indexAttr != null && indexAttr !== "") {
      place(pieceId, Number(indexAttr));
      return;
    }
    if (target?.closest("[data-sentence]")) {
      moveToEnd(pieceId);
      return;
    }
    if (target?.closest("[data-bank]")) lift(pieceId);
  }

  function chip(piece: Piece, quiet: boolean) {
    const ghosted = drag?.id === piece.id && drag.moved;
    return (
      <button
        type="button"
        lang="ja"
        disabled={locked}
        onPointerDown={(event) => onPointerDown(event, piece.id)}
        onPointerMove={(event) => onPointerMove(event, piece.id)}
        onPointerUp={(event) => onPointerUp(event, piece.id)}
        onPointerCancel={() => {
          origin.current = null;
          setDrag(null);
        }}
        className={cn(
          "press touch-none max-w-full rounded-full border border-border bg-background px-3 py-2 text-left select-none",
          "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
          quiet ? "min-h-11" : "min-h-14",
          ghosted && "opacity-30",
        )}
      >
        <span className="block font-display text-lg leading-tight">
          {piece.jp}
          {piece.end ? (
            <span className="ml-2 text-[10px] tracking-widest text-muted-foreground">
              {predicateLabel[locale]}
            </span>
          ) : null}
        </span>
        <span className="block text-[11px] text-muted-foreground">
          {piece.jp !== piece.kana ? (
            <span lang="ja" className="mr-1">
              {piece.kana}
            </span>
          ) : null}
          {piece.zh}
        </span>
      </button>
    );
  }

  const dragging = drag ? byId.get(drag.id) : undefined;

  return (
    <div>
      <Link to="/basics" className="text-sm text-muted-foreground">
        {copy.back[locale]}
      </Link>
      <h1 className="mt-4 font-display text-4xl font-medium">{copy.basicsOrder[locale]}</h1>
      <p className="mt-3 max-w-xl text-muted-foreground">{copy.basicsOrderLead[locale]}</p>

      <ol className="mt-8 divide-y divide-border border-y border-border">
        {rules.map((rule) => (
          <li key={rule.n} className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-3 py-4">
            <span className="pt-1 text-xs tabular-nums text-muted-foreground">{rule.n}</span>
            <span>
              <span className="block font-display text-2xl">{rule.title[locale]}</span>
              <span className="mt-1 block text-sm text-muted-foreground">{rule.body[locale]}</span>
            </span>
          </li>
        ))}
      </ol>

      <div className="mt-8 max-w-xl">
        {same.map((line) => (
          <p key={line} lang="ja" className="font-display text-xl leading-relaxed">
            {line}
          </p>
        ))}
        <p className="mt-2 text-sm text-muted-foreground">{sameLead[locale]}</p>
      </div>

      <div className="mt-10 flex items-baseline justify-between gap-4">
        <h2 className="font-display text-2xl">{builtLabel[locale]}</h2>
        <p className="text-sm tabular-nums text-muted-foreground">
          {index + 1} / {drills.length}
        </p>
      </div>
      <p className="mt-2 text-sm text-muted-foreground">{drill.zh}</p>
      <p className="mt-1 text-sm text-muted-foreground">{drill.note[locale]}</p>

      <div data-sentence className="mt-4 flex min-h-16 flex-wrap gap-2 border-y border-border py-4">
        {sentence.length === 0 ? (
          <p className="self-center text-sm text-muted-foreground">{here[locale]}</p>
        ) : (
          sentence.map((piece, pieceIndex) => (
            <span key={piece.id} data-index={pieceIndex}>
              {chip(piece, false)}
            </span>
          ))
        )}
      </div>

      <p lang="ja" className="mt-4 font-display text-2xl leading-snug">
        {sentence.length ? sentence.map((piece) => piece.jp).join("") : "…"}
      </p>
      {verdict === "ok" ? (
        <p className="mt-1 text-sm text-muted-foreground">
          <span lang="ja">{sentence.map((piece) => piece.kana).join("")}</span>
        </p>
      ) : null}
      {verdict ? (
        <p className={cn("mt-3 text-sm", verdict === "ok" ? "text-ok" : "text-danger")} aria-live="polite">
          {verdict === "ok" ? (flexible ? okFree[locale] : okFixed[locale]) : badEnd[locale]}
        </p>
      ) : null}
      {verdict === "ok" && flexible ? (
        <div className="mt-4 max-w-xl">
          <p className="text-xs tracking-widest text-muted-foreground">{alsoLabel[locale]}</p>
          <ul className="mt-2 divide-y divide-border border-y border-border">
            {alts.map((ids) => {
              const line = ids.map((id) => byId.get(id)!.jp).join("");
              const calmLine = drill.calm.join("\0") === ids.join("\0");
              return (
                <li key={line} className="py-3">
                  <p lang="ja" className="font-display text-lg leading-snug">
                    {line}
                  </p>
                  {calmLine ? (
                    <p className="text-[11px] text-muted-foreground">{calmLabel[locale]}</p>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}

      <div className="mt-4 flex flex-wrap gap-2">
        {verdict !== "ok" ? (
          <Button disabled={!filled} onClick={check}>
            {copy.check[locale]}
          </Button>
        ) : (
          <Button
            onClick={() => {
              setIndex((current) => (current + 1) % drills.length);
              resetBoard();
            }}
          >
            {copy.next[locale]}
          </Button>
        )}
        <Button
          variant="ghost"
          onClick={() => {
            resetBoard();
            setNonce((current) => current + 1);
          }}
        >
          {copy.clear[locale]}
        </Button>
        {verdict === "ok" ? (
          <Button variant="outline" onClick={() => speakJapanese(sentence.map((piece) => piece.kana).join(""))}>
            {copy.listen[locale]}
          </Button>
        ) : null}
      </div>

      <p className="mt-8 text-xs text-muted-foreground">{bankLabel[locale]}</p>
      <div data-bank className="mt-2 flex min-h-16 flex-wrap gap-2">
        {bank.map((piece) => (
          <span key={piece.id}>{chip(piece, true)}</span>
        ))}
      </div>

      {dragging && drag?.moved ? (
        <span
          className="pointer-events-none fixed z-50 rounded-full border border-accent bg-background px-3 py-2"
          style={{ left: drag.x, top: drag.y, transform: "translate(-50%, -120%)" }}
        >
          <span lang="ja" className="font-display text-lg">
            {dragging.jp}
          </span>
        </span>
      ) : null}
    </div>
  );
}
