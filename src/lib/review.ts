import type { Pos, Word } from "./content/types";
import { words as bundledWords } from "./content/words";
import { isDue, masteryLevel, type WordStat } from "./store";

export function summarize(stats: Record<string, WordStat>, words: Word[] = bundledWords) {
  let correct = 0;
  let incorrect = 0;
  let seen = 0;
  let steady = 0;
  let due = 0;
  let fresh = 0;
  for (const word of words) {
    const stat = stats[word.id];
    if (!stat || stat.seen === 0) {
      fresh += 1;
      continue;
    }
    seen += 1;
    correct += stat.correct;
    incorrect += stat.incorrect;
    if (masteryLevel(stat) >= 3) steady += 1;
    if (isDue(stat)) due += 1;
  }
  const graded = correct + incorrect;
  return {
    correct,
    incorrect,
    seen,
    steady,
    due,
    fresh,
    accuracy: graded === 0 ? null : correct / graded,
  };
}

export function buildQueue(pos: Pos | "all", stats: Record<string, WordStat>, words: Word[] = bundledWords) {
  const pool = words.filter((word) => pos === "all" || word.pos === pos);
  const now = Date.now();
  const due = pool.filter((word) => isDue(stats[word.id], now));
  const fresh = pool.filter((word) => !stats[word.id]?.seen);
  const rest = pool.filter((word) => !due.includes(word) && !fresh.includes(word));
  return [...due, ...fresh, ...rest].slice(0, 12);
}

export function weakWords(stats: Record<string, WordStat>, words: Word[] = bundledWords) {
  return words
    .filter((word) => {
      const stat = stats[word.id];
      if (!stat || stat.seen === 0) return false;
      return stat.interval === 0 || stat.incorrect > stat.correct;
    })
    .sort((a, b) => (stats[b.id]?.incorrect ?? 0) - (stats[a.id]?.incorrect ?? 0))
    .slice(0, 6);
}

export function percent(value: number | null) {
  if (value === null) return "—";
  return `${Math.round(value * 100)}%`;
}
