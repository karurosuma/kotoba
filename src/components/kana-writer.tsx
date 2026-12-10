import { useEffect, useState } from "react";
import { kanaStrokes } from "@/lib/kana-strokes";

const STEP = 0.62;
const DRAW = 0.55;

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReduced(media.matches);
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, []);
  return reduced;
}

function Square({
  char,
  start,
  run,
  reduced,
}: {
  char: string;
  start: number;
  run: number;
  reduced: boolean;
}) {
  const strokes = kanaStrokes[char];
  if (!strokes) {
    return (
      <span lang="ja" className="block text-center font-display text-8xl leading-none">
        {char}
      </span>
    );
  }
  return (
    <svg key={run} viewBox="0 0 109 109" className="block h-auto w-full" aria-hidden="true">
      <rect x="3" y="3" width="103" height="103" fill="none" stroke="currentColor" strokeOpacity="0.16" />
      <path d="M54.5 3V106M3 54.5H106" fill="none" stroke="currentColor" strokeOpacity="0.12" />
      {strokes.map((stroke, index) => (
        <path
          key={`guide-${index}`}
          d={stroke.d}
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.14"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
      {strokes.map((stroke, index) => {
        const delay = start + index * STEP;
        return (
          <path
            key={index}
            d={stroke.d}
            pathLength={1}
            fill="none"
            stroke="currentColor"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={1}
            strokeDashoffset={reduced ? 0 : 1}
            style={
              reduced
                ? undefined
                : { animation: `kana-draw ${DRAW}s cubic-bezier(0.45, 0, 0.2, 1) ${delay}s forwards` }
            }
          />
        );
      })}
      {strokes.map((stroke, index) => {
        const delay = start + index * STEP;
        return (
          <text
            key={`n-${index}`}
            x={stroke.x}
            y={stroke.y}
            fontSize="8"
            fill="currentColor"
            opacity={reduced ? 0.55 : 0}
            style={reduced ? undefined : { animation: `kana-num 0.15s ease ${delay}s forwards` }}
          >
            {index + 1}
          </text>
        );
      })}
    </svg>
  );
}

export function KanaWriter({ glyph, run }: { glyph: string; run: number }) {
  const reduced = useReducedMotion();
  const chars = Array.from(glyph);
  let cursor = 0.2;
  const pieces = chars.map((char) => {
    const start = cursor;
    cursor += (kanaStrokes[char]?.length ?? 1) * STEP + 0.25;
    return { char, start };
  });
  return (
    <div className={chars.length > 1 ? "grid grid-cols-2 gap-3" : undefined}>
      {pieces.map((piece) => (
        <Square key={`${piece.char}-${run}`} char={piece.char} start={piece.start} run={run} reduced={reduced} />
      ))}
    </div>
  );
}
