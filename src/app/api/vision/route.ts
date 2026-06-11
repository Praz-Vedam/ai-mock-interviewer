import { NextRequest, NextResponse } from "next/server";
import type { VerificationMode } from "@/types/interview";
import {
  evaluateHandwritingWithOllama,
  evaluateWhiteboardWithOllama,
} from "@/lib/visionEvaluator";

interface VisionVerifyBody {
  interviewType: string;
  mode: VerificationMode;
  questionText: string;
  answerText: string;
  followUpText?: string;
  imageDataUrl: string;
  useOllama?: boolean;
}

export async function POST(req: NextRequest) {
  const body = (await req.json()) as VisionVerifyBody;

  if (!body.imageDataUrl || !body.answerText.trim() || !body.questionText.trim()) {
    return NextResponse.json(
      { error: "Missing verification payload." },
      { status: 400 }
    );
  }

  let result = null;

  if (body.useOllama || process.env.OLLAMA_BASE_URL) {
    if (body.mode === "whiteboard") {
      result = await evaluateWhiteboardWithOllama(
        body.imageDataUrl,
        body.questionText,
        body.answerText,
        body.followUpText
      );
    } else {
      result = await evaluateHandwritingWithOllama(
        body.imageDataUrl,
        body.questionText,
        body.answerText,
        body.followUpText
      );
    }
  }

  if (!result) {
    return NextResponse.json(
      { error: "Vision evaluation failed. Ensure Ollama is running with qwen2.5vl:3b." },
      { status: 503 }
    );
  }

  const verification = {
    id: crypto.randomUUID(),
    mode: body.mode,
    model: "qwen2.5vl:3b",
    verified: result.totalScore >= 2,
    answerScore: result.answerScore,
    reasoningScore: result.reasoningScore,
    totalScore: result.totalScore,
    confidence: Math.round((result.totalScore / 3) * 100),
    observedItems: result.observed,
    missingItems: result.missing,
    ignoredText: body.answerText,
    feedback: result.feedback,
    imageDataUrl: body.imageDataUrl,
    createdAt: Date.now(),
    mimeType: "image/png",
  };

  return NextResponse.json({ verification });
}
