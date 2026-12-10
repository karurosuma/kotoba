import { useEffect, useRef } from "react";
import { kanaStrokes } from "@/lib/kana-strokes";

const STEP = 850;
const DRAW = 700;

function ease(t: number) {
  return t < 0.5 ? 2 * t * t : 1 - ((-2 * t + 2) ** 2) / 2;
}

function useDraw(delay: number, onFrame: (progress: number) => void) {
  const onFrameRef = useRef(onFrame);
  onFrameRef.current = onFrame;
  useEffect(() => {
    let frame = 0;
    const started = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, Math.max(0, (now - started - delay) / DRAW));
      onFrameRef.current(ease(progress));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [delay]);
}

function Ink({ d, delay }: { d: string; delay: number }) {
  const ref = useRef<SVGPathElement>(null);
  useEffect(() => {
    const path = ref.current;
    if (!path) return;
    path.setAttribute("stroke-dasharray", "1");
    path.setAttribute("stroke-dashoffset", "1");
    path.setAttribute("stroke-opacity", "0");
    let frame = 0;
    const started = performance.now();
    const tick = (now: number) => {
      const progress = ease(Math.min(1, Math.max(0, (now - started - delay) / DRAW)));
      path.setAttribute("stroke-opacity", progress > 0 ? "1" : "0");
      path.setAttribute("stroke-dashoffset", (1 - progress).toFixed(4));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [d, delay]);
  return (
    <path
      ref={ref}
      d={d}
      pathLength={1}
      fill="none"
      stroke="currentColor"
      strokeWidth="4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
}

function StrokeNumber({ x, y, n, delay }: { x: number; y: number; n: number; delay: number }) {
  const ref = useRef<SVGTextElement>(null);
  useDraw(delay, (progress) => {
    ref.current?.setAttribute("opacity", String(0.55 * progress));
  });
  return (
    <text ref={ref} x={x} y={y} fontSize="8" fill="currentColor">
      {n}
    </text>
  );
}

function Square({ char, start }: { char: string; start: number }) {
  const strokes = kanaStrokes[char];
  if (!strokes) {
    return (
      <span lang="ja" className="block text-center font-display text-8xl leading-none">
        {char}
      </span>
    );
  }
  return (
    <svg viewBox="0 0 109 109" className="block h-auto w-full" aria-hidden="true">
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
      {strokes.map((stroke, index) => (
        <Ink key={index} d={stroke.d} delay={start + index * STEP} />
      ))}
      {strokes.map((stroke, index) => (
        <StrokeNumber key={`n-${index}`} x={stroke.x} y={stroke.y} n={index + 1} delay={start + index * STEP} />
      ))}
    </svg>
  );
}

export function KanaWriter({ glyph, run }: { glyph: string; run: number }) {
  const chars = Array.from(glyph);
  let cursor = 150;
  const pieces = chars.map((char) => {
    const start = cursor;
    cursor += (kanaStrokes[char]?.length ?? 1) * STEP + 280;
    return { char, start };
  });
  return (
    <div key={run} className={chars.length > 1 ? "grid grid-cols-2 gap-3" : undefined}>
      {pieces.map((piece) => (
        <Square key={piece.char} char={piece.char} start={piece.start} />
      ))}
    </div>
  );
}
