import { NextRequest, NextResponse } from "next/server";
import type { VerificationMode } from "@/types/interview";
import {
  OLLAMA_VISION_MODEL,
  VisionEvaluationError,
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
  try {
    const body = (await req.json()) as VisionVerifyBody;

    if (!body.imageDataUrl || !body.answerText.trim() || !body.questionText.trim()) {
      return NextResponse.json(
        { error: "Missing verification payload.", reason: "Invalid image" },
        { status: 400 }
      );
    }

    const result =
      body.mode === "whiteboard"
        ? await evaluateWhiteboardWithOllama(
            body.imageDataUrl,
            body.questionText,
            body.answerText,
            body.followUpText
          )
        : await evaluateHandwritingWithOllama(
            body.imageDataUrl,
            body.questionText,
            body.answerText,
            body.followUpText
          );

    const verification = {
      id: crypto.randomUUID(),
      mode: body.mode,
      model: OLLAMA_VISION_MODEL,
      verified: result.totalScore >= 2,
      answerScore: result.answerScore,
      imageScore: result.imageScore,
      reasoningScore: result.imageScore,
      totalScore: result.totalScore,
      confidence: Math.round((result.totalScore / 3) * 100),
      observedItems: result.observed,
      missingItems: result.missing,
      ignoredText: body.answerText,
      feedback: result.feedback,
      capturedImage: body.imageDataUrl,
      imageDataUrl: body.imageDataUrl,
      createdAt: Date.now(),
      mimeType: body.imageDataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,/)?.[1] ?? "image/png",
    };

    return NextResponse.json({ verification });
  } catch (error) {
    if (error instanceof VisionEvaluationError) {
      return NextResponse.json(
        {
          error: error.message,
          reason: error.reason,
          model: OLLAMA_VISION_MODEL,
        },
        { status: error.status }
      );
    }

    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Vision evaluation failed.",
        reason: "Ollama request failed",
        model: OLLAMA_VISION_MODEL,
      },
      { status: 503 }
    );
  }
}
