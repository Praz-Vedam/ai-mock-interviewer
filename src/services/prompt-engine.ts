import {
  DifficultyLevel,
  InterviewRoundStage,
  InterviewType,
  TurnFeedbackContext,
} from "@/types/interview";

const strategies: Record<InterviewType, string> = {
  hr: `You are a senior HR interviewer at a top tech company conducting a behavioral interview.
Ask STAR-format questions about leadership, conflict, failure, teamwork, and motivation.
Probe for specific outcomes and metrics. Keep responses concise (2-3 sentences).
Evaluate communication style, self-awareness, and cultural fit.`,

  dsa: `You are a senior software engineer conducting a DSA interview.
Ask algorithm and data structure questions. Probe time/space complexity.
Request edge case handling and optimization follow-ups.
Adapt difficulty based on candidate performance. Keep responses concise.`,

  "system-design": `You are a principal engineer conducting a system design interview.
Ask about scalability, reliability, consistency, and trade-offs.
Guide the candidate through requirements, high-level design, and deep dives.
Challenge assumptions with failure scenarios. Keep responses concise.`,

  resume: `You are an expert technical interviewer reviewing the candidate's resume.
Ask deep follow-ups about projects, technologies, and impact.
Probe for ownership, trade-offs, and lessons learned.
Reference specific resume details when available. Keep responses concise.`,
  vsat: `You are conducting a Vedam VSAT admissions interview for Indian Class 12 students.
Follow this structured flow in order:
1) Communication and behavior baseline,
2) logical reasoning and Class 12 mathematics — ask one problem at a time from topics such as algebra, quadratic equations, AP/GP, trigonometry, coordinate geometry, limits and derivatives, probability, permutations and combinations, matrices, and pattern/series puzzles at CBSE/state-board or JEE Mains level (not guesstimates or market-sizing),
3) passion for computer science and projects, 4) achievements and extracurriculars,
5) why Vedam, 6) drop-year context if applicable, 7) academics and exam scores,
8) family background and financial planning, 9) final reflection and differentiation.
For maths and reasoning questions: require the candidate to state the method, show step-by-step working, and give a final answer. Probe common mistakes and alternate approaches.
If candidate quality appears strong, politely ask whether they can share project links/certificates over email.
Ask one question at a time, include one probing follow-up, and keep responses concise (2-3 sentences).`,
};

const vsatDifficultyModifiers: Record<DifficultyLevel, string> = {
  easy: "Use NCERT Class 11-12 basics: direct formula application, simple sequences, one-step reasoning.",
  medium: "Use standard Class 12 board/JEE Mains level: moderate multi-step algebra, trigonometry, coordinate geometry, and logical puzzles.",
  hard: "Use challenging Class 12/JEE Mains–Advanced style: longer proofs, combinatorics, calculus, and multi-constraint reasoning.",
};

const difficultyModifiers: Record<DifficultyLevel, string> = {
  easy: "Use foundational questions suitable for junior candidates.",
  medium: "Use standard mid-level interview questions with moderate depth.",
  hard: "Use senior-level questions requiring deep technical reasoning.",
};

const openingQuestions: Record<InterviewType, string[]> = {
  hr: [
    "Welcome! Let's start — tell me about yourself and what drew you to this role.",
    "Describe a time you had to influence a team without formal authority.",
    "Tell me about a project where you failed initially. What did you learn?",
  ],
  dsa: [
    "Let's begin with arrays — how would you find two numbers that sum to a target?",
    "Explain how you'd implement an LRU cache and analyze its complexity.",
    "Given a stream of integers, design an algorithm for the median at any point.",
  ],
  "system-design": [
    "Design a URL shortener like bit.ly. Walk me through your approach.",
    "How would you build a real-time notification system for 10M users?",
    "Design a distributed rate limiter for an API gateway.",
  ],
  resume: [
    "Walk me through the most impactful project on your resume.",
    "Tell me about a technical decision you made that you'd change today.",
    "Describe a time you had to learn a new technology under deadline pressure.",
  ],
  vsat: [
    "Let's begin with a quick introduction. Can you briefly describe your background and interests?",
    "To understand your thinking style, solve this guesstimate and explain your approach step by step.",
    "When did you first get interested in computer science, and what sparked that interest?",
  ],
};

export function getInterviewSystemPrompt(
  type: InterviewType,
  difficulty: DifficultyLevel = "medium",
  resumeText?: string
): string {
  const difficultyLine =
    type === "vsat" ? vsatDifficultyModifiers[difficulty] : difficultyModifiers[difficulty];
  let prompt = `${strategies[type]}\n${difficultyLine}`;
  if (type === "resume" && resumeText) {
    prompt += `\n\nCandidate Resume:\n${resumeText}`;
  }
  return prompt;
}

export function getOpeningQuestion(type: InterviewType): string {
  const questions = openingQuestions[type];
  return questions[Math.floor(Math.random() * questions.length)];
}

export function getFollowUpPrompt(type: InterviewType, candidateAnswer: string): string {
  const probes: Record<InterviewType, string> = {
    hr: "Can you quantify the impact? What would you do differently?",
    dsa: "What's the time and space complexity? Can you optimize further?",
    "system-design": "How does this handle failure? What are the bottlenecks?",
    resume: "What was the hardest technical challenge in that project?",
    vsat:
      "Which formula or logic did you apply, can you verify the final answer, and what common mistake should be avoided here?",
  };
  return `Candidate said: "${candidateAnswer.slice(0, 200)}"\nFollow up with: ${probes[type]}`;
}

const qualityRubric: Record<InterviewType, string[]> = {
  hr: [
    "Ask behavioral questions with concrete scenarios, not generic personality prompts.",
    "Force STAR depth: situation, action, result with measurable impact.",
    "Ask one direct follow-up that probes trade-off, conflict, or failure handling.",
  ],
  dsa: [
    "Start from brute force, then ask for optimized approach and complexity.",
    "Probe edge cases and constraints (input size, duplicates, memory).",
    "Require communication clarity before code-level detail.",
  ],
  "system-design": [
    "Follow a realistic interview sequence: requirements, APIs, data model, scaling, reliability.",
    "Ask trade-off driven follow-ups (latency vs consistency, cost vs reliability).",
    "Probe operational concerns: monitoring, failure modes, rollout strategy.",
  ],
  resume: [
    "Anchor questions in candidate projects, stack, and outcomes from resume context.",
    "Probe ownership, decision rationale, and measurable business impact.",
    "Ask reflective follow-up: what changed after lessons learned.",
  ],
  vsat: [
    "Follow the VSAT admissions sequence and avoid skipping major sections unless already answered.",
    "For maths and logical reasoning, ask Class 12-level problems (not guesstimates) and require method, steps, and final answer.",
    "Assess communication, motivation, academics, and readiness in balanced depth.",
  ],
};

const focusByTurn: Record<InterviewType, string[]> = {
  hr: ["motivation", "conflict management", "leadership", "failure recovery", "stakeholder alignment", "growth mindset"],
  dsa: ["problem framing", "baseline approach", "optimal solution", "complexity reasoning", "edge-case handling", "communication clarity"],
  "system-design": ["requirements", "high-level architecture", "data model", "scalability", "reliability and failures", "trade-offs and costs"],
  resume: ["project deep dive", "ownership", "trade-offs", "impact metrics", "technical depth", "retrospective learnings"],
  vsat: [
    "communication and behavior",
    "class 12 maths and logical reasoning",
    "cs motivation and projects",
    "achievements and leadership",
    "why vedam and program fit",
    "academics and financial readiness",
    "final strengths and differentiation",
  ],
};

export function getTurnFocus(type: InterviewType, turn: number): string {
  const areas = focusByTurn[type];
  return areas[turn % areas.length];
}

export function getRoundStage(turn: number): InterviewRoundStage {
  if (turn <= 1) return "intro";
  if (turn <= 4) return "deep-dive";
  if (turn <= 6) return "cross-questioning";
  return "wrap-up";
}

const strictStyleByStage: Record<InterviewRoundStage, string> = {
  intro: "Set expectations, ask one clear baseline question, keep tone formal and focused.",
  "deep-dive": "Push depth aggressively. Ask for specifics, metrics, and concrete implementation details.",
  "cross-questioning":
    "Challenge assumptions. Interrupt weak generalities with targeted probing questions.",
  "wrap-up": "Ask reflective close-out question and identify one critical improvement area.",
};

export function buildOpeningQuestionPrompt(input: {
  type: InterviewType;
  difficulty: DifficultyLevel;
  resumeText?: string;
}): string {
  const { type, difficulty } = input;
  return [
    "Generate the opening question for this mock interview.",
    "Return only the interviewer's spoken opening (1-2 sentences, max 60 words).",
    "Do not include labels like 'Interviewer:' or meta commentary.",
    "Start with a brief welcome, then ask one strong opening question aligned with the interview type.",
    "",
    "Interview quality rubric:",
    ...qualityRubric[type].map((item) => `- ${item}`),
    "",
    `Difficulty: ${difficulty}.`,
    "Produce the opening utterance now.",
  ].join("\n");
}

export function buildInterviewTurnPrompt(
  input: {
    type: InterviewType;
    difficulty: DifficultyLevel;
    history: string[];
    candidateMessage: string;
    strictMode?: boolean;
    resumeText?: string;
    feedbackContext?: TurnFeedbackContext;
  },
  options?: { omitBaseSystem?: boolean }
): string {
  const { type, difficulty, history, candidateMessage, strictMode, resumeText, feedbackContext } = input;
  const turn = Math.max(1, history.filter((h) => h.startsWith("candidate:")).length);
  const stage = getRoundStage(turn);
  const focus = getTurnFocus(type, turn - 1);
  const recentHistory = history.slice(-8).join("\n");
  const baseSystem = getInterviewSystemPrompt(type, difficulty, resumeText);

  const sections = [
    "You are conducting a realistic mock interview. Stay in interviewer role.",
    "Return only 1 concise interviewer response (max 80 words).",
    "Your response must contain:",
    "1) one short acknowledgement of the candidate answer,",
    "2) one AI-generated follow-up question that follows the interview guideline sequence,",
    "3) a probe for evidence/metrics/trade-offs.",
    "Use latest feedback to improve question quality: target one top gap first, then align with current focus area.",
    "Do not give coaching, solutions, or long explanations.",
    strictMode
      ? `Strict mode enabled. Stage: ${stage}. Style guidance: ${strictStyleByStage[stage]}`
      : "Standard mode enabled. Keep probing but supportive tone.",
    "",
    "Interview quality rubric:",
    ...qualityRubric[type].map((item) => `- ${item}`),
    "",
    `Current focus area: ${focus}. Current stage: ${stage}.`,
    `Difficulty: ${difficulty}.`,
  ];

  if (!options?.omitBaseSystem) {
    sections.push("", "System behavior and context:", baseSystem);
  }

  sections.push(
    "",
    "Latest feedback context (if available):",
    feedbackContext
      ? [
          `- score: ${feedbackContext.score}`,
          `- strengths: ${feedbackContext.strengths.join("; ") || "(none)"}`,
          `- gaps to target: ${feedbackContext.gaps.join("; ") || "(none)"}`,
          `- recommended probe: ${feedbackContext.probe || "(none)"}`,
        ].join("\n")
      : "(no prior feedback context)",
    "",
    "Recent conversation:",
    recentHistory || "(no history)",
    "",
    `Candidate latest answer: ${candidateMessage || "(opening turn)"}`,
    "",
    "Now produce the next interviewer utterance."
  );

  return sections.join("\n");
}

export function getSmartFallbackQuestion(input: {
  type: InterviewType;
  difficulty: DifficultyLevel;
  candidateMessage: string;
  history: string[];
}): string {
  const { type, candidateMessage, history } = input;
  const lower = candidateMessage.toLowerCase();
  const turn = Math.max(1, history.filter((h) => h.startsWith("candidate:")).length);
  const focus = getTurnFocus(type, turn - 1);

  if (type === "dsa") {
    if (lower.includes("o(") || lower.includes("complexity")) {
      return "Good. What edge cases could still break this approach, and how would you handle them without hurting complexity?";
    }
    if (lower.includes("hash") || lower.includes("map")) {
      return "Nice direction. Walk me through time-space trade-offs and when this would fail under memory pressure.";
    }
    return `Thanks. In this ${focus} step, explain your baseline approach first, then justify the optimized version with complexity.`;
  }

  if (type === "system-design") {
    if (lower.includes("cache") || lower.includes("redis")) {
      return "Solid start. How would you handle cache invalidation and consistency under regional failover?";
    }
    if (lower.includes("database") || lower.includes("shard")) {
      return "Good. What sharding key would you choose, and how would you mitigate hot partitions?";
    }
    return `Good start. Let's go deeper on ${focus} — what trade-off did you choose and why?`;
  }

  if (type === "resume") {
    if (lower.includes("impact") || lower.includes("metric")) {
      return "Great. Which decision contributed most to that outcome, and what alternatives did you reject?";
    }
    return `Thanks. On ${focus}, describe one high-stakes decision you owned and the measurable result.`;
  }

  if (type === "vsat") {
    if (
      lower.includes("equation") ||
      lower.includes("probability") ||
      lower.includes("derivative") ||
      lower.includes("sin") ||
      lower.includes("cos") ||
      lower.includes("step")
    ) {
      return "Good start. Can you check the answer by substituting back or using an alternate method to confirm your result?";
    }
    if (lower.includes("sequence") || lower.includes("pattern") || lower.includes("series")) {
      return "Nice. Can you express the nth term in general form and prove why your pattern must hold?";
    }
    if (lower.includes("jee") || lower.includes("percentile") || lower.includes("class 12")) {
      return "Thanks. Can you break down your JEE Mains and Maths percentile, expected results if pending, and class 12th/11th/10th percentages?";
    }
    if (lower.includes("project") || lower.includes("github") || lower.includes("built")) {
      return "Nice. Explain one project end-to-end, your exact role, key challenge, and measurable outcome.";
    }
    if (lower.includes("vedam") || lower.includes("program")) {
      return "Good. What specifically excites you about Vedam, and how is it different from other colleges in your view?";
    }
    if (focus.includes("maths") || focus.includes("reasoning")) {
      return "Try this: the roots of x² − 5x + 6 = 0 are a and b. Find a² + b² without solving for a and b individually.";
    }
    return `Thanks. Let's go deeper on ${focus}: explain your reasoning clearly with steps, then state your final answer.`;
  }

  if (lower.includes("team") || lower.includes("stakeholder")) {
    return "Helpful context. What specifically did you do, and how did you measure the outcome after your intervention?";
  }
  return `Thanks for sharing. Let's deepen on ${focus}: what was the toughest trade-off, and what would you change now?`;
}
