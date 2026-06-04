export interface STTCallbacks {
  onInterim: (text: string) => void;
  onFinal: (text: string) => void;
  onError?: (error: string) => void;
  onEnd?: () => void;
}

export function createSpeechRecognizer(callbacks: STTCallbacks): SpeechRecognition | null {
  if (typeof window === "undefined") return null;

  const Api = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Api) {
    callbacks.onError?.("Speech recognition is not supported in this browser.");
    return null;
  }

  const recognition = new Api();
  recognition.lang = "en-US";
  recognition.interimResults = true;
  recognition.continuous = true;

  recognition.onresult = (event) => {
    const results = Array.from(event.results).slice(event.resultIndex);
    const text = results.map((r) => r[0].transcript).join(" ").trim();
    if (!text) return;

    const isFinal = results[results.length - 1]?.isFinal;
    if (isFinal) callbacks.onFinal(text);
    else callbacks.onInterim(text);
  };

  recognition.onerror = () => callbacks.onError?.("Speech recognition error");
  recognition.onend = () => callbacks.onEnd?.();

  return recognition;
}

export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === "undefined") return false;
  return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
}
