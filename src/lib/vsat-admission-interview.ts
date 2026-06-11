import { DifficultyLevel } from "@/types/interview";

export interface AdmissionQuestion {
  questionNumber: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
  category: "introduction" | "mathematics" | "aptitude" | "logical-reasoning" | "general-knowledge";
  question: string;
  followUpProbe: string;
  requiresVision: boolean;
  visionTriggerPhrase?: string;
  expectedKeywords: string[];
  difficulty: DifficultyLevel;
}

const admissionQuestionsByDifficulty: Record<DifficultyLevel, AdmissionQuestion[]> = {
  easy: [
    {
      questionNumber: 1,
      category: "introduction",
      question: "Please introduce yourself and tell us about your academic background.",
      followUpProbe: "Tell me about a project or achievement you're proud of.",
      requiresVision: false,
      expectedKeywords: ["school", "college", "class", "academic", "interested", "passionate"],
      difficulty: "easy",
    },
    {
      questionNumber: 2,
      category: "mathematics",
      question: "Solve: x² - 7x + 12 = 0. Please show your working.",
      followUpProbe: "How would you verify that your answer is correct?",
      requiresVision: true,
      visionTriggerPhrase: "Please show your rough work to the camera for verification.",
      expectedKeywords: ["factor", "quadratic", "solution", "equation", "equals", "zero"],
      difficulty: "easy",
    },
    {
      questionNumber: 3,
      category: "mathematics",
      question: "What is 25% of 80? Show your calculation.",
      followUpProbe: "Can you explain the method you used?",
      requiresVision: true,
      visionTriggerPhrase: "Please show your rough work to the camera for verification.",
      expectedKeywords: ["percent", "calculation", "multiply", "divide", "result", "twenty"],
      difficulty: "easy",
    },
    {
      questionNumber: 4,
      category: "aptitude",
      question: "If a book costs Rs. 100 and is on a 20% discount, what is the final price?",
      followUpProbe: "Walk me through your calculation step by step.",
      requiresVision: true,
      visionTriggerPhrase: "Please show your rough work to the camera for verification.",
      expectedKeywords: ["discount", "price", "percent", "reduce", "calculation", "rupees"],
      difficulty: "easy",
    },
    {
      questionNumber: 5,
      category: "aptitude",
      question: "A car travels 60 km in 1 hour. How far will it travel in 3 hours at the same speed?",
      followUpProbe: "What formula did you use to solve this?",
      requiresVision: true,
      visionTriggerPhrase: "Please show your rough work to the camera for verification.",
      expectedKeywords: ["speed", "distance", "time", "travel", "hour", "kilometer"],
      difficulty: "easy",
    },
    {
      questionNumber: 6,
      category: "logical-reasoning",
      question: "What is the next number in this sequence: 2, 4, 6, 8, ___?",
      followUpProbe: "What pattern did you identify?",
      requiresVision: false,
      expectedKeywords: ["pattern", "sequence", "even", "number", "add", "increment"],
      difficulty: "easy",
    },
    {
      questionNumber: 7,
      category: "logical-reasoning",
      question: "If APPLE is coded as BQQMF, how would TIGER be coded?",
      followUpProbe: "What rule did you apply to decode this?",
      requiresVision: false,
      expectedKeywords: ["code", "shift", "letter", "pattern", "alphabet", "rule"],
      difficulty: "easy",
    },
    {
      questionNumber: 8,
      category: "general-knowledge",
      question: "Tell me about a recent development in Artificial Intelligence or Technology that interests you.",
      followUpProbe: "Why does this development interest you, and how could it impact your studies?",
      requiresVision: false,
      expectedKeywords: ["technology", "artificial", "intelligence", "ai", "development", "interest", "impact"],
      difficulty: "easy",
    },
  ],
  medium: [
    {
      questionNumber: 1,
      category: "introduction",
      question: "Introduce yourself and discuss how your academic interests have evolved.",
      followUpProbe: "What subjects have you excelled in, and why?",
      requiresVision: false,
      expectedKeywords: ["background", "school", "interests", "subjects", "excel", "evolved"],
      difficulty: "medium",
    },
    {
      questionNumber: 2,
      category: "mathematics",
      question: "If sin(θ) = 3/5 and θ is in the first quadrant, find cos(θ) and tan(θ).",
      followUpProbe: "How did you determine which trigonometric identity to use?",
      requiresVision: true,
      visionTriggerPhrase: "Please show your rough work and calculations to the camera for verification.",
      expectedKeywords: ["sine", "cosine", "tangent", "trigonometry", "identity", "quadrant", "first"],
      difficulty: "medium",
    },
    {
      questionNumber: 3,
      category: "mathematics",
      question: "Solve the quadratic equation using the quadratic formula: 2x² + 5x + 3 = 0",
      followUpProbe: "Can you derive the quadratic formula and explain why it works?",
      requiresVision: true,
      visionTriggerPhrase: "Please show your rough work and formula application to the camera for verification.",
      expectedKeywords: ["quadratic", "formula", "discriminant", "solution", "coefficient", "derive"],
      difficulty: "medium",
    },
    {
      questionNumber: 4,
      category: "aptitude",
      question: "A shop owner bought an item for Rs. 500 and sold it for Rs. 650. What is the profit percentage?",
      followUpProbe: "How would you calculate the profit if the selling price was different?",
      requiresVision: true,
      visionTriggerPhrase: "Please show your rough work and calculations to the camera for verification.",
      expectedKeywords: ["profit", "cost", "selling", "percentage", "gain", "rupees", "calculation"],
      difficulty: "medium",
    },
    {
      questionNumber: 5,
      category: "aptitude",
      question: "Two workers can complete a job in 6 days. How long will it take 3 workers to complete the same job?",
      followUpProbe: "Explain your reasoning for the time reduction.",
      requiresVision: true,
      visionTriggerPhrase: "Please show your rough work and logic to the camera for verification.",
      expectedKeywords: ["workers", "job", "days", "work", "rate", "proportional", "time"],
      difficulty: "medium",
    },
    {
      questionNumber: 6,
      category: "logical-reasoning",
      question: "Complete the series: 1, 1, 2, 3, 5, 8, 13, ___",
      followUpProbe: "What pattern or mathematical sequence is this?",
      requiresVision: false,
      expectedKeywords: ["fibonacci", "sequence", "pattern", "sum", "series", "number"],
      difficulty: "medium",
    },
    {
      questionNumber: 7,
      category: "logical-reasoning",
      question: "In a family, if A is the brother of B, B is the sister of C, what is C's relation to A?",
      followUpProbe: "Can you work through the family relationships step by step?",
      requiresVision: false,
      expectedKeywords: ["family", "brother", "sister", "relation", "parent", "relationship"],
      difficulty: "medium",
    },
    {
      questionNumber: 8,
      category: "general-knowledge",
      question: "Discuss how machine learning is being used to solve real-world problems in healthcare or education.",
      followUpProbe: "What are the challenges and opportunities in applying such technology?",
      requiresVision: false,
      expectedKeywords: ["machine", "learning", "healthcare", "education", "application", "challenge", "opportunity"],
      difficulty: "medium",
    },
  ],
  hard: [
    {
      questionNumber: 1,
      category: "introduction",
      question: "Integrate your academic achievements, extracurricular activities, and technical interests. How do they shape your vision for the future?",
      followUpProbe: "What unique perspective do you bring to problem-solving?",
      requiresVision: false,
      expectedKeywords: ["integrate", "achievement", "perspective", "vision", "future", "technical", "solving"],
      difficulty: "hard",
    },
    {
      questionNumber: 2,
      category: "mathematics",
      question: "Prove that the sum of the first n odd numbers equals n². Verify your proof with examples.",
      followUpProbe: "Can you derive this using summation formulas or mathematical induction?",
      requiresVision: true,
      visionTriggerPhrase: "Please show your proof and mathematical derivation to the camera for verification.",
      expectedKeywords: ["proof", "induction", "sum", "odd", "derivative", "summation", "formula", "verify"],
      difficulty: "hard",
    },
    {
      questionNumber: 3,
      category: "mathematics",
      question: "Integrate the function f(x) = x² + 2x + 1 from 0 to 3. Show all steps.",
      followUpProbe: "How would you verify that your integration is correct?",
      requiresVision: true,
      visionTriggerPhrase: "Please show your complete integration work and verification to the camera.",
      expectedKeywords: ["integrate", "function", "calculus", "limit", "derivative", "antiderivative", "verify"],
      difficulty: "hard",
    },
    {
      questionNumber: 4,
      category: "aptitude",
      question: "A container has 3 red balls and 5 blue balls. If you draw 2 balls simultaneously, what is the probability that both are blue?",
      followUpProbe: "Explain the combinatorics approach you used to solve this.",
      requiresVision: true,
      visionTriggerPhrase: "Please show your probability calculation and reasoning to the camera for verification.",
      expectedKeywords: ["probability", "combination", "permutation", "likelihood", "ratio", "ball", "draw"],
      difficulty: "hard",
    },
    {
      questionNumber: 5,
      category: "aptitude",
      question: "A train and a car start from the same point. The train travels at 80 km/h and the car at 100 km/h. If the car starts 30 minutes later, when will the car catch up with the train?",
      followUpProbe: "Set up and solve this as a system of equations.",
      requiresVision: true,
      visionTriggerPhrase: "Please show your equation setup and solution working to the camera for verification.",
      expectedKeywords: ["train", "car", "speed", "catch", "equation", "time", "distance", "system"],
      difficulty: "hard",
    },
    {
      questionNumber: 6,
      category: "logical-reasoning",
      question: "In a town, there are 100 prisoners and 100 hats (50 red, 50 blue). Each prisoner wears a random hat. What strategy maximizes the number of correct guesses?",
      followUpProbe: "Why does this strategy work mathematically?",
      requiresVision: false,
      expectedKeywords: ["strategy", "prisoner", "hat", "parity", "logic", "optimal", "guess"],
      difficulty: "hard",
    },
    {
      questionNumber: 7,
      category: "logical-reasoning",
      question: "Five people sit in a row. Alice is to the left of Bob. Carol is between Bob and David. Eve is to the right of all. Arrange them.",
      followUpProbe: "Are there multiple valid arrangements? If yes, explain all possibilities.",
      requiresVision: false,
      expectedKeywords: ["arrangement", "position", "left", "right", "between", "order", "logic"],
      difficulty: "hard",
    },
    {
      questionNumber: 8,
      category: "general-knowledge",
      question: "How is AI transforming the field of education? Discuss both opportunities and ethical concerns.",
      followUpProbe: "What role do you see yourself playing in this evolving landscape?",
      requiresVision: false,
      expectedKeywords: ["artificial", "intelligence", "education", "transform", "opportunity", "ethics", "role"],
      difficulty: "hard",
    },
  ],
};

export function getAdmissionQuestion(
  questionNumber: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8,
  difficulty: DifficultyLevel
): AdmissionQuestion | null {
  const questions = admissionQuestionsByDifficulty[difficulty];
  return questions.find((q) => q.questionNumber === questionNumber) ?? null;
}

export function shouldTriggerVision(questionNumber: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8): boolean {
  return [2, 3, 4, 5].includes(questionNumber);
}

export function getFollowUpForQuestion(
  questionNumber: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8,
  difficulty: DifficultyLevel
): string {
  const question = getAdmissionQuestion(questionNumber, difficulty);
  return question?.followUpProbe ?? "Can you elaborate on your answer?";
}

export function getVisionTriggerPhrase(
  questionNumber: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8,
  difficulty: DifficultyLevel
): string {
  const question = getAdmissionQuestion(questionNumber, difficulty);
  return question?.visionTriggerPhrase ?? "Please show your working to the camera for verification.";
}

export function getAllAdmissionQuestions(difficulty: DifficultyLevel): AdmissionQuestion[] {
  return admissionQuestionsByDifficulty[difficulty] || [];
}
