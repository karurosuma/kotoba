const rate = 0.5;

function utterance(text: string) {
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = "ja-JP";
  utter.rate = rate;
  return utter;
}

export function stopJapanese() {
  if (typeof window === "undefined" || !window.speechSynthesis) return;
  window.speechSynthesis.cancel();
}

export function speakJapanese(text: string) {
  if (typeof window === "undefined" || !window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  if (!text) return;
  window.speechSynthesis.speak(utterance(text));
}

/** Speak each part in order. The last part calls onEnd when it finishes. */
export function speakJapaneseParts(parts: string[], onEnd?: () => void) {
  if (typeof window === "undefined" || !window.speechSynthesis) return;
  const lines = parts.map((part) => part.trim()).filter(Boolean);
  window.speechSynthesis.cancel();
  if (lines.length === 0) return;
  lines.forEach((text, index) => {
    const utter = utterance(text);
    if (index === lines.length - 1 && onEnd) utter.onend = onEnd;
    window.speechSynthesis.speak(utter);
  });
}
