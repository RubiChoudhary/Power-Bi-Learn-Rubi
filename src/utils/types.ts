export type DifficultyLevel = "Beginner" | "Intermediate" | "Advanced";

export type SubjectId =
  | "fundamentals"
  | "excel"
  | "sql"
  | "statistics"
  | "python"
  | "data-cleaning"
  | "power-bi"
  | "dax"
  | "storytelling"
  | "advanced-analytics"
  | "javascript";

export interface SubjectMeta {
  id: SubjectId;
  title: string;
  shortTitle: string;
  description: string;
  levelRange: string;
  accentColor: string;
  bgTint: string;
  iconName: string;
  outcomes: string[];
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export type InterviewCategory = "Conceptual" | "Scenario" | "Technical" | "Behavioral";

export interface InterviewQuickCheck {
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface InterviewQuestion {
  id: string;
  question: string;
  difficulty: DifficultyLevel;
  category: InterviewCategory;
  whatInterviewerLooksFor: string;
  sampleAnswer: string;
  keyPoints: string[];
  followUpTip?: string;
  quickCheck?: InterviewQuickCheck;
}

export interface PracticalExample {
  title: string;
  language: "excel" | "sql" | "python" | "dax" | "powerbi" | "javascript" | "concept";
  code: string;
  inputPreview?: {
    headers: string[];
    rows: (string | number)[][];
  };
  outputPreview?: {
    headers: string[];
    rows: (string | number)[][];
  };
  explanation: string;
}

export interface VisualDiagramSpec {
  type: "flow" | "comparison" | "table-transform" | "schema" | "chart-bars" | "pyramid";
  title: string;
  caption: string;
  items?: { label: string; detail: string; highlight?: boolean }[];
  beforeTable?: { headers: string[]; rows: string[][] };
  afterTable?: { headers: string[]; rows: string[][] };
  bars?: { label: string; value: number; color?: string }[];
}

export interface InteractiveActivity {
  type: "guess-result" | "spot-mistake" | "order-steps" | "before-after";
  title: string;
  prompt: string;
  codeOrScenario?: string;
  options?: string[];
  correctIndex?: number;
  steps?: string[];
  revealExplanation: string;
}

export interface Lesson {
  id: string;
  slug: string;
  subjectId: SubjectId;
  title: string;
  level: DifficultyLevel;
  estimatedMinutes: number;
  simpleIntro: string;
  whyItMatters: string;
  realLifeExample: {
    industry: string;
    scenario: string;
  };
  visual: VisualDiagramSpec;
  stepByStep: {
    stepTitle: string;
    detail: string;
  }[];
  practicalExample: PracticalExample;
  commonMistakes: {
    mistake: string;
    fix: string;
  }[];
  practiceExercise: {
    prompt: string;
    hint: string;
    solution: string;
  };
  interactiveActivity: InteractiveActivity;
  knowledgeCheck: QuizQuestion[];
  keyTakeaways: string[];
  relatedSlugs?: { subjectId: SubjectId; slug: string; title: string }[];
}

export interface PracticeChallenge {
  id: string;
  track: "Excel" | "SQL" | "Python" | "Statistics" | "Power BI" | "DAX";
  level: DifficultyLevel;
  title: string;
  scenario: string;
  sampleTable?: {
    headers: string[];
    rows: (string | number)[][];
  };
  prompt: string;
  acceptedAnswers: string[];
  placeholder: string;
  hint: string;
  solutionCode: string;
  explanation: string;
}

export interface PortfolioProject {
  slug: string;
  title: string;
  domain: string;
  level: DifficultyLevel;
  duration: string;
  tools: string[];
  businessProblem: string;
  objective: string;
  datasetStructure: {
    tableName: string;
    columns: { name: string; type: string; description: string }[];
  }[];
  sampleCsvFilename: string;
  sampleCsvContent: string;
  cleaningSteps: string[];
  analysisProcess: string[];
  kpis: { name: string; formula: string; meaning: string }[];
  dashboardRequirements: string[];
  expectedInsights: string[];
  presentationTips: string[];
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  badgeColor: string;
  criteriaText: string;
}

export interface LearnerProgress {
  completedLessons: string[]; // format: `${subjectId}/${slug}`
  inProgressLessons: string[];
  savedLessons: string[];
  recentLessons: { key: string; visitedAt: string }[];
  quizScores: Record<string, { score: number; total: number; passed: boolean }>;
  solvedChallenges: string[];
  completedProjects: string[];
  practicedInterviews: string[];
  lastVisitedKey: string | null;
}
