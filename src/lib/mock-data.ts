import { AnalyticsSummary, PastInterview } from "@/types/interview";

export const mockAnalytics: AnalyticsSummary = {
  totalInterviews: 24,
  averageScore: 82,
  confidenceTrend: 14,
  hoursPracticed: 18.5,
};

export const mockPastInterviews: PastInterview[] = [
  {
    id: "1",
    type: "hr",
    title: "Senior PM Behavioral Round",
    score: 88,
    date: "May 24, 2026",
    duration: "32 min",
    confidence: 79,
  },
  {
    id: "2",
    type: "dsa",
    title: "Graph Algorithms Deep Dive",
    score: 76,
    date: "May 22, 2026",
    duration: "45 min",
    confidence: 71,
  },
  {
    id: "3",
    type: "system-design",
    title: "Distributed Cache Design",
    score: 84,
    date: "May 20, 2026",
    duration: "38 min",
    confidence: 82,
  },
  {
    id: "4",
    type: "resume",
    title: "Full-Stack Engineer Profile",
    score: 91,
    date: "May 18, 2026",
    duration: "28 min",
    confidence: 86,
  },
  {
    id: "5",
    type: "hr",
    title: "Leadership & Conflict Round",
    score: 80,
    date: "May 15, 2026",
    duration: "30 min",
    confidence: 74,
  },
];

export const interviewTypeMeta = {
  hr: {
    label: "HR Interview",
    icon: "Users",
    color: "from-emerald-500 to-teal-600",
    description: "Behavioral depth, communication, and role-fit assessment.",
  },
  dsa: {
    label: "DSA Interview",
    icon: "Code2",
    color: "from-blue-500 to-indigo-600",
    description: "Problem-solving, complexity analysis, and coding clarity.",
  },
  "system-design": {
    label: "System Design",
    icon: "Network",
    color: "from-purple-500 to-violet-600",
    description: "Architecture, trade-offs, scalability, and reliability.",
  },
  resume: {
    label: "Resume-Based",
    icon: "FileText",
    color: "from-amber-500 to-orange-600",
    description: "Project-driven probing from your professional profile.",
  },
  vsat: {
    label: "VSAT Interview",
    icon: "GraduationCap",
    color: "from-rose-500 to-pink-600",
    description: "Vedam admissions flow with Class 12 maths, logical reasoning, and fit.",
  },
} as const;

export const landingFeatures = [
  {
    title: "Voice-Native Interviews",
    description: "Real-time speech recognition with natural AI interviewer responses via TTS.",
    icon: "Mic",
  },
  {
    title: "Adaptive Questioning",
    description: "Context-aware follow-ups that increase difficulty based on your performance.",
    icon: "Brain",
  },
  {
    title: "Live Evaluation",
    description: "Instant scoring across communication, clarity, confidence, and completeness.",
    icon: "BarChart3",
  },
  {
    title: "Filler Word Analytics",
    description: "Track um, uh, like, and more with timeline visualization.",
    icon: "Activity",
  },
  {
    title: "Multi-Round Support",
    description: "HR, DSA, System Design, Resume-based, and VSAT interview modes.",
    icon: "Layers",
  },
  {
    title: "Portfolio Ready",
    description: "Premium UI designed for demos, hackathons, and startup pitches.",
    icon: "Sparkles",
  },
];

export const aiCapabilities = [
  "Hugging Face Inference API with Qwen2.5 fallback",
  "Transformers.js ready for local Whisper STT",
  "Modular prompt strategies per interview type",
  "Conversation memory with adaptive difficulty",
  "Heuristic confidence analysis in real time",
  "Browser-native Web Speech API integration",
];
