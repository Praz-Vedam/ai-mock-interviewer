async function callOllamaVision(
  baseUrl: string,
  imageBase64: string,
  prompt: string
): Promise<string | null> {
  const temperature = Number(process.env.AI_TEMPERATURE ?? "0.2");
  const maxTokens = Number(process.env.AI_MAX_NEW_TOKENS ?? "200");

  try {
    const response = await fetch(`${baseUrl}/api/generate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "qwen2.5vl:3b",
        prompt,
        images: [imageBase64],
        stream: false,
        options: {
          temperature,
          num_predict: maxTokens,
        },
      }),
    });

    if (!response.ok) return null;

    const data = (await response.json()) as {
      response?: string;
      error?: string;
    };

    if (data.error) return null;
    return data.response ?? null;
  } catch {
    return null;
  }
}

function extractBase64FromDataUrl(dataUrl: string): string {
  const match = dataUrl.match(/^data:image\/[a-zA-Z0-9.+-]+;base64,(.+)$/);
  return match ? match[1] : "";
}

function parseVisionResponse(raw: string): {
  answerScore: number;
  reasoningScore: number;
  feedback: string;
  observed: string[];
  missing: string[];
} {
  const answerScoreMatch = raw.match(/answer[_\s]*score[:\s]*(\d)/i);
  const reasoningScoreMatch = raw.match(/reasoning[_\s]*score[:\s]*(\d)/i);

  const answerScore = answerScoreMatch ? Math.min(2, Number(answerScoreMatch[1])) : 1;
  const reasoningScore = reasoningScoreMatch ? Math.min(1, Number(reasoningScoreMatch[1])) : 0;

  const observedMatch = raw.match(/observed[:\s]*([^\n]+)/i);
  const missingMatch = raw.match(/missing[:\s]*([^\n]+)/i);

  const parseList = (text: string): string[] =>
    text
      .split(/[,;]/)
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 5);

  return {
    answerScore,
    reasoningScore,
    feedback: raw.slice(0, 300),
    observed: observedMatch ? parseList(observedMatch[1]) : [],
    missing: missingMatch ? parseList(missingMatch[1]) : [],
  };
}

export async function evaluateHandwritingWithOllama(
  imageDataUrl: string,
  questionText: string,
  candidateAnswer: string,
  followUpText?: string
): Promise<{
  answerScore: number;
  reasoningScore: number;
  totalScore: number;
  feedback: string;
  observed: string[];
  missing: string[];
} | null> {
  const baseUrl = process.env.OLLAMA_BASE_URL;
  if (!baseUrl) return null;

  const base64 = extractBase64FromDataUrl(imageDataUrl);
  if (!base64) return null;

  const prompt = [
    "You are verifying handwritten mathematical or logical solution work.",
    "Carefully examine the image and evaluate the visible reasoning, calculations, and steps.",
    "Ignore typed answers — focus only on what is handwritten.",
    "",
    "Scoring:",
    "- Answer Score (0-2): 2 = correct solution, 1 = partial/method visible, 0 = no/wrong solution",
    "- Reasoning Score (0-1): 1 = clear steps shown, 0 = unclear/missing steps",
    "",
    `Question: ${questionText}`,
    `Candidate typed answer: ${candidateAnswer}`,
    followUpText ? `Follow-up context: ${followUpText}` : "",
    "",
    "Return format:",
    "Observed: [visible work elements]",
    "Missing: [missing reasoning steps]",
    "Answer Score: [0-2]",
    "Reasoning Score: [0-1]",
    "Feedback: [brief assessment]",
  ]
    .filter(Boolean)
    .join("\n");

  const response = await callOllamaVision(baseUrl, base64, prompt);
  if (!response) return null;

  const parsed = parseVisionResponse(response);
  return {
    ...parsed,
    totalScore: parsed.answerScore + parsed.reasoningScore,
  };
}

export async function evaluateWhiteboardWithOllama(
  imageDataUrl: string,
  questionText: string,
  candidateAnswer: string,
  followUpText?: string
): Promise<{
  answerScore: number;
  reasoningScore: number;
  totalScore: number;
  feedback: string;
  observed: string[];
  missing: string[];
} | null> {
  const baseUrl = process.env.OLLAMA_BASE_URL;
  if (!baseUrl) return null;

  const base64 = extractBase64FromDataUrl(imageDataUrl);
  if (!base64) return null;

  const prompt = [
    "You are verifying a system design whiteboard sketch.",
    "Carefully examine the image for architecture components and design decisions.",
    "Ignore typed answers — focus only on visible whiteboard content.",
    "",
    "Scoring:",
    "- Answer Score (0-2): 2 = complete design, 1 = partial components, 0 = missing/invalid",
    "- Reasoning Score (0-1): 1 = clear trade-offs/reasoning visible, 0 = unclear",
    "",
    `Question: ${questionText}`,
    `Candidate typed answer: ${candidateAnswer}`,
    followUpText ? `Follow-up context: ${followUpText}` : "",
    "",
    "Look for: load balancer, API layer, database, cache, scalability features",
    "",
    "Return format:",
    "Observed: [architecture elements visible]",
    "Missing: [missing components]",
    "Answer Score: [0-2]",
    "Reasoning Score: [0-1]",
    "Feedback: [brief assessment]",
  ]
    .filter(Boolean)
    .join("\n");

  const response = await callOllamaVision(baseUrl, base64, prompt);
  if (!response) return null;

  const parsed = parseVisionResponse(response);
  return {
    ...parsed,
    totalScore: parsed.answerScore + parsed.reasoningScore,
  };
}
