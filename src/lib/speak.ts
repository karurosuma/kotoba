/** Slower than conversation speed, for a single kana or a word. */
export const studyRate = 0.7;

export function speakJapanese(text: string, rate = 0.92) {
  if (typeof window === "undefined" || !window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = "ja-JP";
  utter.rate = rate;
  window.speechSynthesis.speak(utter);
}
