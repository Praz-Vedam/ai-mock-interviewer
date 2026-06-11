import { DifficultyLevel } from "@/types/interview";

export interface VSATQuestionTemplate {
  questionNumber: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
  category: "introduction" | "project" | "mathematics" | "aptitude" | "logical-reasoning" | "general-knowledge";
  questionPrompt: string;
  requiresVision: boolean;
  expectedKeywords: string[];
}

const VSAT_QUESTIONS: Record<DifficultyLevel, VSATQuestionTemplate[]> = {
  easy: [
    {
      questionNumber: 1,
      category: "introduction",
      questionPrompt: "Tell us about yourself, your academic journey so far, and what motivated you to pursue Computer Science.",
      requiresVision: false,
      expectedKeywords: ["background", "school", "college", "motivated", "computer", "science"],
    },
    {
      questionNumber: 2,
      category: "project",
      questionPrompt: "Describe a project, achievement, or learning experience that had the biggest impact on your growth as a student. What challenges did you face and what did you learn from it?",
      requiresVision: false,
      expectedKeywords: ["project", "challenge", "learned", "impact", "growth", "solved"],
    },
    {
      questionNumber: 3,
      category: "mathematics",
      questionPrompt: "Solve: x² - 7x + 12 = 0. Please show your working.",
      requiresVision: true,
      expectedKeywords: ["factor", "quadratic", "solution", "equation", "zero", "3", "4"],
    },
    {
      questionNumber: 4,
      category: "mathematics",
      questionPrompt: "What is 25% of 80? Show your calculation.",
      requiresVision: true,
      expectedKeywords: ["percent", "calculate", "multiply", "20", "result"],
    },
    {
      questionNumber: 5,
      category: "aptitude",
      questionPrompt: "If a book costs Rs. 100 and is on a 20% discount, what is the final price?",
      requiresVision: true,
      expectedKeywords: ["discount", "price", "80", "percent", "final"],
    },
    {
      questionNumber: 6,
      category: "aptitude",
      questionPrompt: "A car travels 60 km in 1 hour. How far will it travel in 3 hours at the same speed?",
      requiresVision: true,
      expectedKeywords: ["speed", "distance", "180", "hour", "km"],
    },
    {
      questionNumber: 7,
      category: "logical-reasoning",
      questionPrompt: "What is the next number in this sequence: 2, 4, 6, 8, ___?",
      requiresVision: false,
      expectedKeywords: ["pattern", "sequence", "even", "10", "increment"],
    },
    {
      questionNumber: 8,
      category: "general-knowledge",
      questionPrompt: "Tell me about a recent development in Artificial Intelligence or Technology that interests you.",
      requiresVision: false,
      expectedKeywords: ["technology", "artificial", "intelligence", "ai", "development"],
    },
  ],
  medium: [
    {
      questionNumber: 1,
      category: "introduction",
      questionPrompt: "Introduce yourself and discuss how your academic interests have evolved. What subjects have you excelled in and why?",
      requiresVision: false,
      expectedKeywords: ["background", "interests", "evolved", "subjects", "excelled", "computer"],
    },
    {
      questionNumber: 2,
      category: "project",
      questionPrompt: "Describe a significant project or learning experience that shaped your understanding of Computer Science. What technical challenges did you overcome?",
      requiresVision: false,
      expectedKeywords: ["project", "technical", "challenge", "overcome", "learned", "impact"],
    },
    {
      questionNumber: 3,
      category: "mathematics",
      questionPrompt: "If sin(θ) = 3/5 and θ is in the first quadrant, find cos(θ) and tan(θ). Show all steps.",
      requiresVision: true,
      expectedKeywords: ["sine", "cosine", "tangent", "quadrant", "identity", "4", "5", "3"],
    },
    {
      questionNumber: 4,
      category: "mathematics",
      questionPrompt: "Solve the quadratic equation using the quadratic formula: 2x² + 5x + 3 = 0",
      requiresVision: true,
      expectedKeywords: ["quadratic", "formula", "discriminant", "solution", "-3", "-0.5"],
    },
    {
      questionNumber: 5,
      category: "aptitude",
      questionPrompt: "A shop owner bought an item for Rs. 500 and sold it for Rs. 650. What is the profit percentage?",
      requiresVision: true,
      expectedKeywords: ["profit", "cost", "selling", "percentage", "30", "150"],
    },
    {
      questionNumber: 6,
      category: "aptitude",
      questionPrompt: "Two workers can complete a job in 6 days. How long will it take 3 workers to complete the same job?",
      requiresVision: true,
      expectedKeywords: ["workers", "job", "days", "4", "proportional"],
    },
    {
      questionNumber: 7,
      category: "logical-reasoning",
      questionPrompt: "Complete the series: 1, 1, 2, 3, 5, 8, 13, ___",
      requiresVision: false,
      expectedKeywords: ["fibonacci", "sequence", "21", "pattern"],
    },
    {
      questionNumber: 8,
      category: "general-knowledge",
      questionPrompt: "Discuss how machine learning is being used to solve real-world problems in healthcare or education.",
      requiresVision: false,
      expectedKeywords: ["machine", "learning", "healthcare", "education", "application"],
    },
  ],
  hard: [
    {
      questionNumber: 1,
      category: "introduction",
      questionPrompt: "Integrate your academic achievements, extracurricular activities, and technical interests. How do they shape your vision for the future?",
      requiresVision: false,
      expectedKeywords: ["integrate", "achievement", "technical", "vision", "future", "perspective"],
    },
    {
      questionNumber: 2,
      category: "project",
      questionPrompt: "Describe a complex project that demonstrates your problem-solving ability. How did you approach the technical challenges and what innovative solutions did you implement?",
      requiresVision: false,
      expectedKeywords: ["complex", "problem-solving", "technical", "innovative", "solution", "approach"],
    },
    {
      questionNumber: 3,
      category: "mathematics",
      questionPrompt: "Prove that the sum of the first n odd numbers equals n². Verify your proof with examples.",
      requiresVision: true,
      expectedKeywords: ["proof", "induction", "sum", "odd", "n²"],
    },
    {
      questionNumber: 4,
      category: "mathematics",
      questionPrompt: "Integrate the function f(x) = x² + 2x + 1 from 0 to 3. Show all steps.",
      requiresVision: true,
      expectedKeywords: ["integrate", "function", "calculus", "limit", "antiderivative", "18"],
    },
    {
      questionNumber: 5,
      category: "aptitude",
      questionPrompt: "A container has 3 red balls and 5 blue balls. If you draw 2 balls simultaneously, what is the probability that both are blue?",
      requiresVision: true,
      expectedKeywords: ["probability", "combination", "blue", "10/28", "5/14"],
    },
    {
      questionNumber: 6,
      category: "aptitude",
      questionPrompt: "A train and a car start from the same point. The train travels at 80 km/h and the car at 100 km/h. If the car starts 30 minutes later, when will the car catch up with the train?",
      requiresVision: true,
      expectedKeywords: ["train", "car", "speed", "equation", "catch", "2 hours"],
    },
    {
      questionNumber: 7,
      category: "logical-reasoning",
      questionPrompt: "In a town, there are 100 prisoners and 100 hats (50 red, 50 blue). Each prisoner wears a random hat. What strategy maximizes the number of correct guesses?",
      requiresVision: false,
      expectedKeywords: ["strategy", "prisoner", "hat", "parity", "logic", "optimal"],
    },
    {
      questionNumber: 8,
      category: "general-knowledge",
      questionPrompt: "How is AI transforming the field of education? Discuss both opportunities and ethical concerns.",
      requiresVision: false,
      expectedKeywords: ["artificial", "intelligence", "education", "transform", "opportunity", "ethics"],
    },
  ],
};

export function getVSATQuestion(
  questionNumber: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8,
  difficulty: DifficultyLevel
): VSATQuestionTemplate | null {
  const questions = VSAT_QUESTIONS[difficulty];
  return questions.find((q) => q.questionNumber === questionNumber) ?? null;
}

export function requiresVisionVerification(
  questionNumber: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8
): boolean {
  return [3, 4, 5, 6].includes(questionNumber);
}

export function getFollowUpPrompt(
  questionNumber: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8,
  difficulty: DifficultyLevel
): string {
  const followUps: Record<number, Record<DifficultyLevel, string>> = {
    1: {
      easy: "Tell me about a project or achievement you're proud of.",
      medium: "What subjects have you excelled in, and why?",
      hard: "What unique perspective do you bring to problem-solving?",
    },
    2: {
      easy: "Can you explain the method you used?",
      medium: "How did you determine the technical approach?",
      hard: "How did you innovate in your solution?",
    },
    3: {
      easy: "How would you verify that your answer is correct?",
      medium: "How did you determine which trigonometric identity to use?",
      hard: "Can you derive this using mathematical induction?",
    },
    4: {
      easy: "Can you explain the method you used?",
      medium: "Can you derive the quadratic formula and explain why it works?",
      hard: "How would you verify that your integration is correct?",
    },
    5: {
      easy: "Walk me through your calculation step by step.",
      medium: "How would you calculate the profit if the selling price was different?",
      hard: "Explain the combinatorics approach you used to solve this.",
    },
    6: {
      easy: "What formula did you use to solve this?",
      medium: "Explain your reasoning for the time reduction.",
      hard: "Set up and solve this as a system of equations.",
    },
    7: {
      easy: "What pattern did you identify?",
      medium: "What pattern or mathematical sequence is this?",
      hard: "Are there multiple valid arrangements? If yes, explain all possibilities.",
    },
    8: {
      easy: "Why does this development interest you, and how could it impact your studies?",
      medium: "What are the challenges and opportunities in applying such technology?",
      hard: "What role do you see yourself playing in this evolving landscape?",
    },
  };

  return followUps[questionNumber]?.[difficulty] ?? "Can you elaborate on that?";
}

export function getVisionTriggerPhrase(
  questionNumber: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8
): string {
  const phrases: Record<number, string> = {
    3: "Please show your rough work to the camera for verification.",
    4: "Please show your rough work to the camera for verification.",
    5: "Please show your calculations to the camera for verification.",
    6: "Please show your calculations to the camera for verification.",
    1: "",
    2: "",
    7: "",
    8: "",
  };
  return phrases[questionNumber] ?? "";
}
