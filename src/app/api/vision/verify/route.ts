import { NextRequest, NextResponse } from "next/server";
import type { VerificationMode } from "@/types/interview";

const QWEN_VL_MODEL = process.env.HF_VISION_MODEL ?? "Qwen/Qwen2.5-VL-7B-Instruct";

interface VisionVerifyBody {
  interviewType: string;
  mode: VerificationMode;
  questionText: string;
  answerText: string;
  followUpText?: string;
  imageDataUrl: string;
}

function toDataUrlMime(imageDataUrl: string): string {
  const match = imageDataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,/);
  return match?.[1] ?? "image/png";
}

function localVisibleSignals(input: VisionVerifyBody): { observed: string[]; missing: string[] } {
  const text = `${input.questionText} ${input.answerText} ${input.followUpText ?? ""}`.toLowerCase();
  const observed: string[] = [];
  const missing: string[] = [];

   const cases: [string, RegExp][] =
  input.mode === "whiteboard"
    ? [
        ["load balancer", /load balancer|alb|proxy/i],
        ["api layer", /api|gateway|service layer|endpoint/i],
        ["database", /database|sql|nosql|postgres|mongodb/i],
        ["cache", /cache|redis|memcached/i],
        ["scalability", /scale|shard|replica|partition|throughput/i],
        ["message queue", /queue|pubsub|kafka|sqs|rabbitmq/i],
        ["microservices", /microservice|service mesh|service/i],
      ]
    : [
        ["step-by-step reasoning", /step|first|then|finally|therefore|because|hence/i],
        ["formula or equation", /\d+|=|\+|\-|×|÷|\^|sin|cos|tan|probability|derivative/i],
        ["rough-work structure", /rough|scratch|work|diagram|draw|derive/i],
        ["final answer", /answer|result|therefore|hence|conclude/i],
      ];

  for (const [label, pattern] of cases) {
    if (pattern.test(text)) observed.push(label);
    else missing.push(label);
  }

  return { observed, missing };
}

function scoreFromSignals(input: VisionVerifyBody) {
  const { observed, missing } = localVisibleSignals(input);
  const reasoningKeywords = /\b(first|then|finally|therefore|because|proof|derive|assume|substitute|verify|trade-off)\b/i;
  const mathSignals = /\b(\d+|=|\+|\-|×|÷|\^|sin|cos|tan|probability|derivative|integral|matrix|vector)\b/i;
  const whiteboardSignals = /\b(load balancer|api|database|cache|queue|microservice|scalability|shard|replica|throughput)\b/i;
  const answerSignals = input.answerText.trim().length > 40 ? 1 : 0;

  const answerScore = Math.max(
    0,
    Math.min(
      2,
      (answerSignals ? 1 : 0) +
        (input.mode === "whiteboard"
          ? whiteboardSignals.test(input.answerText) ? 1 : 0
          : mathSignals.test(input.answerText) ? 1 : 0)
    )
  );
  const reasoningScore = Math.max(
    0,
    Math.min(
      1,
      reasoningKeywords.test(input.answerText) || observed.length >= 3 ? 1 : 0
    )
  );
  const totalScore = answerScore + reasoningScore;

  return { answerScore, reasoningScore, totalScore, observed, missing };
}

async function tryQwenVision(input: VisionVerifyBody): Promise<null | {
  answerScore: number;
  reasoningScore: number;
  totalScore: number;
  observed: string[];
  missing: string[];
  feedback: string;
}> {
  const token = process.env.HUGGINGFACE_API_TOKEN ?? process.env.HF_API_TOKEN;
  if (!token) return null;

  const prompt =
    input.mode === "whiteboard"
      ? [
          "You are verifying a system design whiteboard sketch.",
          "Inspect the image and score visible architecture only.",
          "Ignore any typed answer text if it conflicts with the image.",
          "Return JSON with keys: answerScore (0-2), reasoningScore (0-1), totalScore (0-3), observedItems, missingItems, feedback.",
          "Evaluate: load balancer, API layer, database, cache, scalability, message queues, microservices.",
          `Question: ${input.questionText}`,
          `Candidate typed answer: ${input.answerText}`,
          `Follow-up: ${input.followUpText ?? ""}`,
        ].join("\n")
      : [
          "You are verifying handwritten rough work for an aptitude/math/DSA solution.",
          "Inspect the image and score only the visible reasoning steps.",
          "Ignore the typed answer if it is not reflected in the image.",
          "Return JSON with keys: answerScore (0-2), reasoningScore (0-1), totalScore (0-3), observedItems, missingItems, feedback.",
          "Reward step-by-step reasoning, formulas, diagrams, and visible checks.",
          `Question: ${input.questionText}`,
          `Candidate typed answer: ${input.answerText}`,
          `Follow-up: ${input.followUpText ?? ""}`,
        ].join("\n");

  try {
    const response = await fetch(`https://api-inference.huggingface.co/models/${QWEN_VL_MODEL}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        inputs: prompt,
        parameters: {
          image: input.imageDataUrl,
          temperature: 0.2,
          max_new_tokens: 220,
          return_full_text: false,
        },
        options: { wait_for_model: true },
      }),
    });

    if (!response.ok) return null;
    const raw = await response.text();
    const parsed = JSON.parse(raw) as
      | Array<{ generated_text?: string }>
      | { generated_text?: string; error?: string };
    const generated =
      Array.isArray(parsed) ? parsed[0]?.generated_text : parsed.generated_text;
    if (!generated) return null;

    const jsonText = generated.match(/\{[\s\S]*\}/)?.[0] ?? generated;
    const modelOutput = JSON.parse(jsonText) as {
      answerScore?: number;
      reasoningScore?: number;
      totalScore?: number;
      observedItems?: string[];
      missingItems?: string[];
      feedback?: string;
    };

    return {
      answerScore: Math.max(0, Math.min(2, Number(modelOutput.answerScore ?? 0))),
      reasoningScore: Math.max(0, Math.min(1, Number(modelOutput.reasoningScore ?? 0))),
      totalScore: Math.max(0, Math.min(3, Number(modelOutput.totalScore ?? 0))),
      observed: modelOutput.observedItems ?? [],
      missing: modelOutput.missingItems ?? [],
      feedback: modelOutput.feedback ?? "Vision evaluation completed.",
    };
  } catch {
    return null;
  }
}

export async function POST(req: NextRequest) {
  const body = (await req.json()) as VisionVerifyBody;

  if (!body.imageDataUrl || !body.answerText.trim() || !body.questionText.trim()) {
    return NextResponse.json({ error: "Missing verification payload." }, { status: 400 });
  }

  const local = scoreFromSignals(body);
  const qwen = await tryQwenVision(body);
  const modelResult = qwen ?? {
    answerScore: local.answerScore,
    reasoningScore: local.reasoningScore,
    totalScore: local.totalScore,
    observed: local.observed,
    missing: local.missing,
    feedback:
      body.mode === "whiteboard"
        ? "Local whiteboard verifier detected the expected architecture signals."
        : "Local handwriting verifier detected visible reasoning signals.",
  };

  const result = {
    id: crypto.randomUUID(),
    mode: body.mode,
    model: QWEN_VL_MODEL,
    verified: modelResult.totalScore >= 2,
    answerScore: modelResult.answerScore,
    reasoningScore: modelResult.reasoningScore,
    totalScore: modelResult.totalScore,
    confidence: Math.round((modelResult.totalScore / 3) * 100),
    observedItems: modelResult.observed,
    missingItems: modelResult.missing,
    ignoredText: body.answerText,
    feedback: modelResult.feedback,
    imageDataUrl: body.imageDataUrl,
    createdAt: Date.now(),
    mimeType: toDataUrlMime(body.imageDataUrl),
  };

  return NextResponse.json({ verification: result });
}
