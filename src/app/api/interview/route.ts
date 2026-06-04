import { NextRequest, NextResponse } from "next/server";
import { isSebRequestAllowed } from "@/lib/seb/verify-server";
import { isSebEnforcementEnabled } from "@/lib/seb/env";
import {
  buildInterviewTurnPrompt,
  getRoundStage,
  getInterviewSystemPrompt,
  getOpeningQuestion,
  getSmartFallbackQuestion,
} from "@/services/prompt-engine";
import { DifficultyLevel, InterviewType, ModelProvider, TurnFeedbackContext } from "@/types/interview";

const fallbackQuestions: Record<InterviewType, string[]> = {
  hr: [
    "Tell me about a time you handled conflict in a team and what changed after your intervention.",
    "Describe a situation where you had to deliver under a tight deadline.",
  ],
  dsa: [
    "Design an algorithm for top-k frequent elements in a stream and explain time-space trade-offs.",
    "How would you detect a cycle in a linked list and what is the optimal approach?",
  ],
  "system-design": [
    "How would you design a globally distributed URL shortener that handles high write throughput?",
    "Design a real-time chat system supporting millions of concurrent connections.",
  ],
  resume: [
    "Walk me through your most impactful project and the hardest trade-off you made.",
    "Tell me about a technology you learned recently and how you applied it.",
  ],
  vsat: [
    "Why should Vedam accept your application, and what differentiates you from other candidates?",
    "Can you explain your approach to this guesstimate and the assumptions you made?",
  ],
};

function pickFallback(type: InterviewType): string {
  const pool = fallbackQuestions[type];
  return pool[Math.floor(Math.random() * pool.length)];
}

async function queryHfModel(model: string, token: string, prompt: string): Promise<string | null> {
  const temperature = Number(process.env.AI_TEMPERATURE ?? "0.35");
  const maxNewTokens = Number(process.env.AI_MAX_NEW_TOKENS ?? "180");
  const response = await fetch(`https://api-inference.huggingface.co/models/${model}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      inputs: prompt,
      parameters: {
        max_new_tokens: maxNewTokens,
        temperature,
        top_p: 0.9,
        repetition_penalty: 1.08,
        return_full_text: false,
      },
    }),
  });

  if (!response.ok) return null;

  const data = (await response.json()) as
    | Array<{ generated_text?: string }>
    | { generated_text?: string; error?: string };

  if ("error" in data && data.error) return null;
  const generated = Array.isArray(data) ? data[0]?.generated_text : data.generated_text;
  if (!generated) return null;

  const cleaned = generated
    .replace(/^interviewer:\s*/i, "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .join(" ");

  return cleaned.slice(0, 360) || null;
}

async function queryGrokModel(model: string, token: string, prompt: string): Promise<string | null> {
  const temperature = Number(process.env.AI_TEMPERATURE ?? "0.35");
  const maxTokens = Number(process.env.AI_MAX_NEW_TOKENS ?? "180");
  const response = await fetch("https://api.x.ai/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      messages: [{ role: "user", content: prompt }],
      temperature,
      max_tokens: maxTokens,
    }),
  });

  if (!response.ok) return null;
  const data = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  return data.choices?.[0]?.message?.content?.trim()?.slice(0, 360) ?? null;
}

async function queryGroqModel(model: string, token: string, prompt: string): Promise<string | null> {
  const temperature = Number(process.env.AI_TEMPERATURE ?? "0.35");
  const maxTokens = Number(process.env.AI_MAX_NEW_TOKENS ?? "180");
  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      messages: [{ role: "user", content: prompt }],
      temperature,
      max_tokens: maxTokens,
    }),
  });

  if (!response.ok) return null;
  const data = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  return data.choices?.[0]?.message?.content?.trim()?.slice(0, 360) ?? null;
}

export async function POST(req: NextRequest) {
  if (isSebEnforcementEnabled() && !isSebRequestAllowed(req)) {
    return NextResponse.json(
      {
        error: "Safe Exam Browser with the official config is required for this interview.",
        code: "SEB_REQUIRED",
      },
      { status: 403 }
    );
  }

  const body = (await req.json()) as {
    type: InterviewType;
    message: string;
    history: string[];
    difficulty?: DifficultyLevel;
    provider?: ModelProvider;
    strictMode?: boolean;
    resumeText?: string;
    feedbackContext?: TurnFeedbackContext;
    isOpening?: boolean;
  };

  const difficulty = body.difficulty ?? "medium";
  const forcedProvider = process.env.AI_PROVIDER as ModelProvider | undefined;
  const provider = forcedProvider ?? body.provider ?? "auto";

  if (body.isOpening) {
    return NextResponse.json({ reply: getOpeningQuestion(body.type) });
  }

  const systemPrompt = getInterviewSystemPrompt(body.type, difficulty, body.resumeText);
  const hfToken = process.env.HF_API_TOKEN ?? process.env.HUGGINGFACE_API_TOKEN;
  const grokToken = process.env.XAI_API_KEY;
  const groqToken = process.env.GROQ_API_KEY;
  const turnPrompt = buildInterviewTurnPrompt({
    type: body.type,
    difficulty,
    history: body.history,
    candidateMessage: body.message,
    strictMode: body.strictMode,
    resumeText: body.resumeText,
    feedbackContext: body.feedbackContext,
  });
  const turn = Math.max(1, body.history.filter((h) => h.startsWith("candidate:")).length + 1);
  const stage = getRoundStage(turn);
  const fullPrompt = `${systemPrompt}\n\n${turnPrompt}`;

  if (!hfToken && !grokToken && !groqToken) {
    return NextResponse.json({
      reply:
        getSmartFallbackQuestion({
          type: body.type,
          difficulty,
          candidateMessage: body.message,
          history: body.history,
        }) || pickFallback(body.type),
      meta: { mode: "demo" },
    });
  }

  try {
    const preferredOrder: ModelProvider[] =
      provider === "auto" ? ["grok", "groq", "huggingface"] : [provider];

    for (const currentProvider of preferredOrder) {
      if (currentProvider === "grok" && grokToken) {
        const model = process.env.GROK_CHAT_MODEL ?? process.env.GROK_MODEL ?? "grok-2-latest";
        const reply = await queryGrokModel(model, grokToken, fullPrompt);
        if (reply) {
          return NextResponse.json({ reply, meta: { mode: "grok", model, stage } });
        }
      }

      if (currentProvider === "groq" && groqToken) {
        const model =
          process.env.GROQ_CHAT_MODEL ??
          process.env.GROQ_MODEL ??
          "llama-3.3-70b-versatile";
        const reply = await queryGroqModel(model, groqToken, fullPrompt);
        if (reply) {
          return NextResponse.json({ reply, meta: { mode: "groq", model, stage } });
        }
        const fallbackModel = process.env.GROQ_FALLBACK_CHAT_MODEL;
        if (fallbackModel && fallbackModel !== model) {
          const fallbackReply = await queryGroqModel(fallbackModel, groqToken, fullPrompt);
          if (fallbackReply) {
            return NextResponse.json({
              reply: fallbackReply,
              meta: { mode: "groq", model: fallbackModel, stage, fallback: true },
            });
          }
        }
      }

      if (currentProvider === "huggingface" && hfToken) {
        const modelCandidates = [
          process.env.HF_CHAT_MODEL ?? "Qwen/Qwen2.5-1.5B-Instruct",
          "microsoft/Phi-3-mini-4k-instruct",
          "TinyLlama/TinyLlama-1.1B-Chat-v1.0",
        ];

        for (const model of modelCandidates) {
          const reply = await queryHfModel(model, hfToken, fullPrompt);
          if (reply) {
            return NextResponse.json({ reply, meta: { mode: "hf", model, stage } });
          }
        }
      }
    }

    return NextResponse.json({
      reply:
        getSmartFallbackQuestion({
          type: body.type,
          difficulty,
          candidateMessage: body.message,
          history: body.history,
        }) || pickFallback(body.type),
      meta: { mode: "fallback-after-providers", stage },
    });
  } catch {
    return NextResponse.json({
      reply:
        getSmartFallbackQuestion({
          type: body.type,
          difficulty,
          candidateMessage: body.message,
          history: body.history,
        }) || pickFallback(body.type),
      meta: { mode: "fallback-on-error", stage },
    });
  }
}
