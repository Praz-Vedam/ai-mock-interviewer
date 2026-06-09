import { getSebRequestHeaders } from "@/lib/seb/client-headers";
import { DifficultyLevel, InterviewType, ModelProvider, TurnFeedbackContext } from "@/types/interview";

export async function generateInterviewerReply(input: {
  type: InterviewType;
  message: string;
  history: string[];
  difficulty?: DifficultyLevel;
  provider?: ModelProvider;
  strictMode?: boolean;
  resumeText?: string;
  feedbackContext?: TurnFeedbackContext;
  isOpening?: boolean;
}): Promise<string> {
  const sebHeaders = await getSebRequestHeaders();
  const res = await fetch("/api/interview", {
    method: "POST",
    headers: { "Content-Type": "application/json", ...sebHeaders },
    body: JSON.stringify(input),
  });
  if (!res.ok) throw new Error("Failed to get AI response");
  const data = (await res.json()) as { reply: string };
  return data.reply;
}
