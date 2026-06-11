import { NextResponse } from "next/server";
import { getOllamaVisionHealth } from "@/lib/visionEvaluator";

export async function GET() {
  const health = await getOllamaVisionHealth();

  return NextResponse.json({
    ollamaRunning: health.ollamaRunning,
    modelFound: health.modelFound,
    model: health.model,
    ollamaUrl: health.ollamaUrl,
  });
}
