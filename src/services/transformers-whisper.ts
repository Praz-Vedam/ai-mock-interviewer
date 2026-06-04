/**
 * Optional local STT via Transformers.js (Xenova Whisper).
 * Lazy-loaded to keep initial bundle small. Falls back to Web Speech API in stt-service.
 */

let pipelinePromise: Promise<
  (audio: Float32Array, options?: { language?: string }) => Promise<{ text: string }>
> | null = null;

export async function transcribeWithWhisper(
  audioSamples: Float32Array
): Promise<string | null> {
  if (typeof window === "undefined") return null;

  try {
    if (!pipelinePromise) {
      pipelinePromise = import("@xenova/transformers").then(async ({ pipeline }) => {
        const transcriber = await pipeline(
          "automatic-speech-recognition",
          "Xenova/whisper-tiny.en",
          { quantized: true }
        );
        return async (audio: Float32Array) => {
          const result = await transcriber(audio, { language: "english" });
          const text =
            typeof result === "object" && result !== null && "text" in result
              ? String((result as { text: string }).text)
              : "";
          return { text: text.trim() };
        };
      });
    }

    const run = await pipelinePromise;
    const { text } = await run(audioSamples);
    return text || null;
  } catch {
    return null;
  }
}
