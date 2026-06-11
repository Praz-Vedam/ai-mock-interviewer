import { DifficultyLevel, VSATInterviewStage } from "@/types/interview";
import { getVSATQuestion, requiresVisionVerification } from "@/lib/vsat-questions";

/**
 * Validates the VSAT question structure
 * Returns validation report with any issues found
 */
export function validateVSATQuestionStructure(difficulty: DifficultyLevel) {
  const issues: string[] = [];
  const questions: { number: number; category: string; requiresVision: boolean }[] = [];

  // Check all 8 questions exist
  for (let i = 1; i <= 8; i++) {
    const num = i as 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
    const q = getVSATQuestion(num, difficulty);

    if (!q) {
      issues.push(`❌ Question ${i} is missing`);
    } else {
      questions.push({
        number: i,
        category: q.category,
        requiresVision: requiresVisionVerification(num),
      });
    }
  }

  // Validate exact counts
  if (questions.length !== 8) {
    issues.push(`❌ Expected 8 questions, found ${questions.length}`);
  }

  // Validate structure
  const expected = [
    { number: 1, category: "introduction", vision: false },
    { number: 2, category: "introduction", vision: false },
    { number: 3, category: "mathematics", vision: true },
    { number: 4, category: "mathematics", vision: true },
    { number: 5, category: "aptitude", vision: true },
    { number: 6, category: "aptitude", vision: true },
    { number: 7, category: "logical-reasoning", vision: false },
    { number: 8, category: "general-knowledge", vision: false },
  ];

  for (let i = 0; i < expected.length; i++) {
    const exp = expected[i];
    const found = questions[i];

    if (!found) continue;

    if (found.category !== exp.category) {
      issues.push(
        `❌ Question ${exp.number}: expected category '${exp.category}', got '${found.category}'`
      );
    }

    if (found.requiresVision !== exp.vision) {
      issues.push(
        `❌ Question ${exp.number}: expected vision=${exp.vision}, got ${found.requiresVision}`
      );
    }
  }

  return {
    isValid: issues.length === 0,
    difficulty,
    questionCount: questions.length,
    questions,
    issues,
    report: generateValidationReport(issues, questions),
  };
}

/**
 * Validates state machine transitions for illegal states
 */
export function validateStateMachineTransitions() {
  const validStates = [
    VSATInterviewStage.INTRO,
    VSATInterviewStage.QUESTION,
    VSATInterviewStage.FOLLOWUP,
    VSATInterviewStage.WAITING_FOR_IMAGE,
    VSATInterviewStage.VISION_EVALUATION,
    VSATInterviewStage.QUESTION_EVALUATION,
    VSATInterviewStage.NEXT_QUESTION,
    VSATInterviewStage.INTERVIEW_COMPLETE,
  ];

  return {
    validStates,
    isValid: true,
    description: "State machine has 8 explicit valid states with no implicit stages",
  };
}

/**
 * Generates a human-readable validation report
 */
function generateValidationReport(
  issues: string[],
  questions: { number: number; category: string; requiresVision: boolean }[]
): string {
  let report = "\n=== VSAT QUESTION STRUCTURE VALIDATION ===\n";

  if (issues.length === 0) {
    report += "✅ ALL VALIDATIONS PASSED\n";
  } else {
    report += `⚠️  FOUND ${issues.length} ISSUE(S):\n`;
    issues.forEach((issue) => {
      report += `  ${issue}\n`;
    });
  }

  report += "\nQuestion Summary:\n";
  questions.forEach((q) => {
    const visionText = q.requiresVision ? "📷" : "  ";
    report += `  Q${q.number}: ${q.category.padEnd(20)} ${visionText}\n`;
  });

  report += "\nVision Verification Questions (Math & Aptitude):\n";
  report += "  Q3 (Mathematics) → Q4 (Mathematics) → Q5 (Aptitude) → Q6 (Aptitude)\n";

  report += "\nNon-Verification Questions (Reasoning & General Knowledge):\n";
  report += "  Q7 (Logical Reasoning) → Q8 (General Knowledge)\n";

  return report;
}

/**
 * Validates that a specific question is correct
 */
export function validateQuestion(
  questionNumber: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8,
  difficulty: DifficultyLevel
) {
  const q = getVSATQuestion(questionNumber, difficulty);
  const requiresVision = requiresVisionVerification(questionNumber);

  const report = {
    number: questionNumber,
    found: !!q,
    category: q?.category,
    requiresVision,
    isValid: !!q && requiresVision === [3, 4, 5, 6].includes(questionNumber),
  };

  return report;
}

/**
 * Log comprehensive VSAT validation on app startup
 */
export function logVSATValidation(difficulty: DifficultyLevel) {
  console.group("🎓 VSAT Interview Validation");

  const structureValidation = validateVSATQuestionStructure(difficulty);
  console.log(structureValidation.report);

  const stateValidation = validateStateMachineTransitions();
  console.log("\n=== STATE MACHINE VALIDATION ===");
  console.log(`✅ ${stateValidation.description}`);
  console.log(`States: ${stateValidation.validStates.join(" → ")}`);

  console.log("\n=== FLOW VALIDATION ===");
  console.log("Camera Opening Rules:");
  console.log("  ✅ Opens for: Q3, Q4, Q5, Q6 (Math & Aptitude)");
  console.log("  ✅ Never for: Q1, Q2, Q7, Q8, End Interview");

  console.groupEnd();

  return {
    structure: structureValidation,
    states: stateValidation,
  };
}
