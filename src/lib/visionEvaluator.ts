export const OLLAMA_VISION_MODEL = "qwen2.5vl:3b";
export const OLLAMA_BASE_URL =
  (process.env.OLLAMA_BASE_URL || "http://localhost:11434").replace(/\/$/, "");

export type VisionFailureReason =
  | "Ollama not running"
  | "Model missing"
  | "Invalid image"
  | "Parse failure"
  | "Timeout"
  | "Ollama request failed";

export interface VisionEvaluationResult {
  answerScore: number;
  imageScore: number;
  reasoningScore: number;
  totalScore: number;
  feedback: string;
  observed: string[];
  missing: string[];
  rawResponse: string;
}

export class VisionEvaluationError extends Error {
  reason: VisionFailureReason;
  status: number;

  constructor(reason: VisionFailureReason, message: string = reason, status = 503) {
    super(message);
    this.name = "VisionEvaluationError";
    this.reason = reason;
    this.status = status;
  }
}

function timeoutSignal(ms: number): AbortSignal {
  const controller = new AbortController();
  setTimeout(() => controller.abort(), ms);
  return controller.signal;
}

function normalizeModelName(model: string): string {
  return model.trim().toLowerCase();
}

async function getInstalledModels(baseUrl: string): Promise<string[]> {
  try {
    const response = await fetch(`${baseUrl}/api/tags`, {
      method: "GET",
      signal: timeoutSignal(8000),
    });
    if (!response.ok) {
      throw new VisionEvaluationError("Ollama not running");
    }

    const data = (await response.json()) as { models?: Array<{ name?: string; model?: string }> };
    return data.models?.map((model) => model.name || model.model || "").filter(Boolean) ?? [];
  } catch (error) {
    if (error instanceof VisionEvaluationError) throw error;
    if (error instanceof Error && error.name === "AbortError") {
      throw new VisionEvaluationError("Timeout", "Ollama health check timed out.", 504);
    }
    throw new VisionEvaluationError("Ollama not running", "Ollama is not running at the configured URL.");
  }
}

export async function getOllamaVisionHealth(): Promise<{
  ollamaRunning: boolean;
  modelFound: boolean;
  model: typeof OLLAMA_VISION_MODEL;
  ollamaUrl: string;
  models: string[];
}> {
  try {
    const models = await getInstalledModels(OLLAMA_BASE_URL);
    return {
      ollamaRunning: true,
      modelFound: models.some((model) => normalizeModelName(model) === OLLAMA_VISION_MODEL),
      model: OLLAMA_VISION_MODEL,
      ollamaUrl: OLLAMA_BASE_URL,
      models,
    };
  } catch {
    return {
      ollamaRunning: false,
      modelFound: false,
      model: OLLAMA_VISION_MODEL,
      ollamaUrl: OLLAMA_BASE_URL,
      models: [],
    };
  }
}

function extractBase64FromDataUrl(imageDataUrl: string): string {
  const cleanImage = imageDataUrl.replace(/^data:image\/\w+;base64,/, "");
  if (!cleanImage || cleanImage === imageDataUrl || cleanImage.length < 64) {
    throw new VisionEvaluationError("Invalid image", "Invalid image. Capture or upload a valid PNG/JPEG image.", 400);
  }
  return cleanImage;
}

function clampInt(value: unknown, min: number, max: number): number {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return min;
  return Math.max(min, Math.min(max, Math.round(parsed)));
}

function stripMarkdownJson(raw: string): string {
  const fenced = raw.match(/```(?:json)?\s*([\s\S]*?)```/i)?.[1];
  const candidate = fenced ?? raw;
  return candidate.match(/\{[\s\S]*\}/)?.[0] ?? candidate.trim();
}

function parseList(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean).slice(0, 6);
  }
  if (typeof value === "string") {
    return value
      .split(/[,;\n]/)
      .map((item) => item.trim())
      .filter(Boolean)
      .slice(0, 6);
  }
  return [];
}

function parseVisionResponse(raw: string): VisionEvaluationResult {
  const jsonText = stripMarkdownJson(raw);

  try {
    const parsed = JSON.parse(jsonText) as {
      answerScore?: number;
      imageScore?: number;
      reasoningScore?: number;
      totalScore?: number;
      feedback?: string;
      observedItems?: unknown;
      missingItems?: unknown;
      observed?: unknown;
      missing?: unknown;
    };
    const answerScore = clampInt(parsed.answerScore, 0, 2);
    const imageScore = clampInt(parsed.imageScore ?? parsed.reasoningScore, 0, 1);

    return {
      answerScore,
      imageScore,
      reasoningScore: imageScore,
      totalScore: clampInt(parsed.totalScore ?? answerScore + imageScore, 0, 3),
      feedback: parsed.feedback || "Vision verification completed.",
      observed: parseList(parsed.observedItems ?? parsed.observed),
      missing: parseList(parsed.missingItems ?? parsed.missing),
      rawResponse: raw,
    };
  } catch {
    throw new VisionEvaluationError(
      "Parse failure",
      "Parse failure: qwen2.5vl did not return valid JSON.",
      502
    );
  }
}

async function assertOllamaVisionReady() {
  const models = await getInstalledModels(OLLAMA_BASE_URL);
  const modelFound = models.some((model) => normalizeModelName(model) === OLLAMA_VISION_MODEL);
  if (!modelFound) {
    throw new VisionEvaluationError(
      "Model missing",
      `Model missing: ${OLLAMA_VISION_MODEL}. Run: ollama pull ${OLLAMA_VISION_MODEL}`,
      503
    );
  }
}

async function callOllamaVision(imageBase64: string, prompt: string): Promise<string> {
  const temperature = Number(process.env.AI_TEMPERATURE ?? "0.2");
  const maxTokens = Number(process.env.AI_MAX_NEW_TOKENS ?? "260");

  console.log("VISION REQUEST");
  console.log("IMAGE SIZE", imageBase64?.length);
  console.log("MODEL", OLLAMA_VISION_MODEL);
  console.log("OLLAMA URL", OLLAMA_BASE_URL);

  try {
    const response = await fetch(`${OLLAMA_BASE_URL}/api/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: timeoutSignal(60000),
      body: JSON.stringify({
        model: OLLAMA_VISION_MODEL,
        prompt,
        images: [imageBase64],
        stream: false,
        options: {
          temperature,
          num_predict: maxTokens,
        },
      }),
    });

    const raw = await response.text();
    console.log("OLLAMA RESPONSE", raw);

    if (!response.ok) {
      throw new VisionEvaluationError(
        "Ollama request failed",
        `Ollama request failed: ${raw || response.statusText}`,
        response.status
      );
    }

    const data = JSON.parse(raw) as { response?: string; error?: string };
    if (data.error) {
      throw new VisionEvaluationError("Ollama request failed", data.error);
    }
    if (!data.response) {
      throw new VisionEvaluationError("Parse failure", "Parse failure: empty Ollama response.", 502);
    }

    return data.response;
  } catch (error) {
    if (error instanceof VisionEvaluationError) throw error;
    if (error instanceof Error && error.name === "AbortError") {
      throw new VisionEvaluationError("Timeout", "Timeout: Ollama vision request exceeded 60 seconds.", 504);
    }
    throw new VisionEvaluationError(
      "Ollama request failed",
      error instanceof Error ? error.message : "Ollama request failed."
    );
  }
}

function buildPrompt(input: {
  mode: "handwritten" | "whiteboard";
  questionText: string;
  candidateAnswer: string;
  followUpText?: string;
}): string {
  const rubric =
    input.mode === "whiteboard"
      ? [
          "Evaluate visible architecture work only.",
          "Answer Score: 0 wrong/missing, 1 partially correct, 2 correct design answer.",
          "Image Score: 0 no/wrong visible design, 1 correct visible design work.",
        ]
      : [
          "Evaluate visible handwritten mathematics or aptitude rough work only.",
          "Answer Score: 0 wrong, 1 partially correct, 2 correct verbal answer.",
          "Image Score: 0 no working or wrong working, 1 correct visible working.",
        ];

  return [
    "You are a strict VSAT vision verifier.",
    "Inspect the image and compare it with the question, candidate answer, and follow-up answer.",
    "Ignore text that is typed in the UI. Score the visible image work independently.",
    ...rubric,
    "Final totalScore must equal answerScore + imageScore, from 0 to 3.",
    "",
    `Question: ${input.questionText}`,
    `Candidate answer: ${input.candidateAnswer}`,
    input.followUpText ? `Follow-up answer/context: ${input.followUpText}` : "",
    "",
    "Return only JSON. No markdown unless unavoidable.",
    '{ "answerScore": 0, "imageScore": 0, "totalScore": 0, "observedItems": [], "missingItems": [], "feedback": "" }',
  ]
    .filter(Boolean)
    .join("\n");
}

async function evaluateWithOllama(input: {
  imageDataUrl: string;
  questionText: string;
  candidateAnswer: string;
  followUpText?: string;
  mode: "handwritten" | "whiteboard";
}): Promise<VisionEvaluationResult> {
  await assertOllamaVisionReady();
  const imageBase64 = extractBase64FromDataUrl(input.imageDataUrl);
  const prompt = buildPrompt(input);
  const raw = await callOllamaVision(imageBase64, prompt);
  return parseVisionResponse(raw);
}

export async function evaluateHandwritingWithOllama(
  imageDataUrl: string,
  questionText: string,
  candidateAnswer: string,
  followUpText?: string
): Promise<VisionEvaluationResult> {
  return evaluateWithOllama({
    imageDataUrl,
    questionText,
    candidateAnswer,
    followUpText,
    mode: "handwritten",
  });
}

export async function evaluateWhiteboardWithOllama(
  imageDataUrl: string,
  questionText: string,
  candidateAnswer: string,
  followUpText?: string
): Promise<VisionEvaluationResult> {
  return evaluateWithOllama({
    imageDataUrl,
    questionText,
    candidateAnswer,
    followUpText,
    mode: "whiteboard",
  });
}
