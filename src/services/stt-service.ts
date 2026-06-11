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
    console.log("[STT] Result received", { isFinal, text, resultIndex: event.resultIndex, resultsLength: event.results.length });
    if (isFinal) {
      console.log("[STT] Final text:", text);
      callbacks.onFinal(text);
    }
    else {
      console.log("[STT] Interim text:", text);
      callbacks.onInterim(text);
    }
  };

  recognition.onerror = (event) => {
    console.log("[STT] Speech recognition error:", event.error);
    callbacks.onError?.("Speech recognition error");
  };
  recognition.onend = () => {
    console.log("[STT] Recognition ended");
    callbacks.onEnd?.();
  };

  return recognition;
}

export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === "undefined") return false;
  return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
}
