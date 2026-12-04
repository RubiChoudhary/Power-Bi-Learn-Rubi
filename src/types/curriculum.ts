import type {
  ContentStatus,
  DifficultyLevel,
  InterviewCategory,
  ResourceType,
} from "@prisma/client";
import type {
  InteractiveActivity,
  PracticalExample,
  VisualDiagramSpec,
} from "@/utils/types";

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
  meta?: PaginationMeta;
}

export interface ApiErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: Record<string, string[]> | unknown[];
  };
}

export interface SubjectSummaryDto {
  id: string;
  slug: string;
  title: string;
  shortTitle: string;
  description: string;
  levelRange: string;
  accentColor: string;
  bgTint: string;
  iconName: string;
  outcomes: string[];
  sortOrder: number;
  status: ContentStatus;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
  lessonCount: number;
}

export interface LessonSummaryDto {
  id: string;
  sourceId: string | null;
  subjectId: string;
  subjectSlug: string;
  subjectTitle: string;
  subjectShortTitle: string;
  subjectAccentColor: string;
  subjectBgTint: string;
  slug: string;
  title: string;
  level: DifficultyLevel;
  estimatedMinutes: number;
  sortOrder: number;
  simpleIntro: string;
  status: ContentStatus;
  version: number;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface LessonSectionDto {
  key: string;
  title: string;
  type:
    | "introduction"
    | "explanation"
    | "business-scenario"
    | "diagram"
    | "step-by-step"
    | "code-example"
    | "common-mistakes"
    | "practice-exercise"
    | "activity"
    | "key-takeaways";
  sortOrder: number;
  content: unknown;
}

export interface LessonResourceDto {
  id: string;
  lessonId: string;
  title: string;
  resourceType: ResourceType;
  url: string;
  sortOrder: number;
  createdAt: string;
}

export interface LessonInterviewQuestionDto {
  id: string;
  question: string;
  difficulty: DifficultyLevel;
  category: InterviewCategory;
  whatInterviewerLooksFor: string;
  sampleAnswer: string;
  keyPoints: string[];
  followUpTip?: string;
  quickCheck?: {
    prompt: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  };
}

export interface LessonQuizOptionPublicDto {
  id: string;
  label: string;
}

export interface LessonQuizQuestionPublicDto {
  id: string;
  prompt: string;
  points: number;
  options: LessonQuizOptionPublicDto[];
}

export interface LessonQuizPublicDto {
  id: string;
  title: string;
  description: string | null;
  instructions: string | null;
  passingScorePct: number;
  maxAttempts: number | null;
  timeLimitSeconds: number | null;
  questionCount: number;
  questions: LessonQuizQuestionPublicDto[];
}

export interface LessonDetailDto extends LessonSummaryDto {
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
  keyTakeaways: string[];
  relatedSlugs: { subjectId: string; slug: string; title: string }[];
  quiz: LessonQuizPublicDto | null;
  interviewQuestions: LessonInterviewQuestionDto[];
  resources: LessonResourceDto[];
  sections: LessonSectionDto[];
  adjacent: {
    prev: { subjectSlug: string; slug: string; title: string } | null;
    next: { subjectSlug: string; slug: string; title: string } | null;
  };
}
