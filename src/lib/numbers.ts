const digit = ["", "いち", "に", "さん", "よん", "ご", "ろく", "なな", "はち", "きゅう"];

function belowTenThousand(n: number, yearOnes: boolean) {
  const thousands = Math.floor(n / 1000);
  const hundreds = Math.floor((n % 1000) / 100);
  const tens = Math.floor((n % 100) / 10);
  const ones = n % 10;
  let out = "";
  if (thousands === 1) out += "せん";
  else if (thousands === 3) out += "さんぜん";
  else if (thousands === 8) out += "はっせん";
  else if (thousands > 0) out += digit[thousands] + "せん";
  if (hundreds === 1) out += "ひゃく";
  else if (hundreds === 3) out += "さんびゃく";
  else if (hundreds === 6) out += "ろっぴゃく";
  else if (hundreds === 8) out += "はっぴゃく";
  else if (hundreds > 0) out += digit[hundreds] + "ひゃく";
  if (tens === 1) out += "じゅう";
  else if (tens > 0) out += digit[tens] + "じゅう";
  if (ones === 4 && yearOnes) out += "よ";
  else if (ones > 0) out += digit[ones];
  return out;
}

export function readNumber(n: number, year = false) {
  if (n === 0) return "ゼロ";
  const oku = Math.floor(n / 100000000);
  const man = Math.floor((n % 100000000) / 10000);
  const rest = n % 10000;
  let out = "";
  if (oku > 0) out += (oku === 1 ? "いち" : belowTenThousand(oku, false)) + "おく";
  if (man > 0) out += (man === 1 ? "いち" : belowTenThousand(man, false)) + "まん";
  out += belowTenThousand(rest, year);
  return out;
}

const hourUnit: Record<number, string> = { 0: "れい", 4: "よ", 7: "しち", 9: "く" };

export function readHour(hour: number) {
  if (hourUnit[hour]) return hourUnit[hour];
  if (hour < 10) return digit[hour];
  const tens = Math.floor(hour / 10);
  const ones = hour % 10;
  const head = tens === 1 ? "じゅう" : digit[tens] + "じゅう";
  if (ones === 0) return head;
  return head + (hourUnit[ones] ?? digit[ones]);
}
