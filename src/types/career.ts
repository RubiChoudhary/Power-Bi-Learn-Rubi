import type {
  AttemptStatus,
  ChecklistSection,
  ContentStatus,
  DifficultyLevel,
  InterviewAttemptMode,
  InterviewCategory,
  ProjectProgressStatus,
  ProjectSubmissionStatus,
} from "@prisma/client";
import type { UnlockedAchievementNoticeDto } from "./engagement";

export interface InterviewOptionPublicDto {
  id: string;
  label: string;
  sortOrder: number;
}

export interface InterviewQuickCheckPublicDto {
  prompt: string;
  options: InterviewOptionPublicDto[];
}

export interface InterviewQuestionPublicDto {
  id: string;
  slug: string;
  subjectId: string;
  subjectSlug: string;
  subjectTitle: string;
  subjectShortTitle: string;
  subjectAccentColor: string;
  subjectBgTint: string;
  lessonId: string;
  lessonSlug: string;
  lessonTitle: string;
  question: string;
  difficulty: DifficultyLevel;
  category: InterviewCategory;
  whatInterviewerLooksFor: string;
  sampleAnswer: string;
  keyPoints: string[];
  followUpTip: string | null;
  quickCheck: InterviewQuickCheckPublicDto | null;
  practiced?: boolean;
}

export interface InterviewCategoryCountDto {
  category: InterviewCategory;
  totalQuestions: number;
  quickCheckCount: number;
}

export interface InterviewHubSummaryDto {
  totalQuestions: number;
  totalQuickChecks: number;
  practicedCount?: number;
  categories: InterviewCategoryCountDto[];
  subjects: {
    subjectId: string;
    slug: string;
    title: string;
    shortTitle: string;
    totalQuestions: number;
  }[];
}

export interface InterviewAttemptQuestionDto {
  id: string;
  slug: string;
  subjectSlug: string;
  subjectTitle: string;
  subjectShortTitle: string;
  subjectAccentColor: string;
  subjectBgTint: string;
  lessonSlug: string;
  lessonTitle: string;
  difficulty: DifficultyLevel;
  category: InterviewCategory;
  prompt: string;
  options: InterviewOptionPublicDto[];
}

export interface InterviewAttemptStartDto {
  id: string;
  mode: InterviewAttemptMode;
  status: AttemptStatus;
  subjectFilter: string | null;
  difficultyFilter: DifficultyLevel | null;
  categoryFilter: InterviewCategory | null;
  total: number;
  startedAt: string;
  savedResponses?: { questionId: string; selectedOptionId: string | null }[];
  questions: InterviewAttemptQuestionDto[];
}

export interface InterviewResponseReviewDto {
  questionId: string;
  questionSlug: string;
  lessonUrl: string;
  prompt: string;
  selectedOptionId: string | null;
  selectedOptionLabel: string | null;
  correctOptionId: string | null;
  correctOptionLabel: string | null;
  isCorrect: boolean;
  explanation: string;
  options: {
    id: string;
    label: string;
    isCorrect: boolean;
  }[];
}

export interface InterviewAttemptDetailDto {
  id: string;
  mode: InterviewAttemptMode;
  status: AttemptStatus;
  subjectFilter: string | null;
  difficultyFilter: DifficultyLevel | null;
  categoryFilter: InterviewCategory | null;
  score: number;
  total: number;
  correctCount: number;
  incorrectCount: number;
  unansweredCount: number;
  percentage: number;
  startedAt: string;
  submittedAt: string | null;
  responses: InterviewResponseReviewDto[];
  alreadySubmitted?: boolean;
  newlyUnlockedAchievements?: UnlockedAchievementNoticeDto[];
}

export interface ProjectChecklistItemDto {
  id: string;
  section: ChecklistSection;
  label: string;
  sortOrder: number;
  completed?: boolean;
  completedAt?: string | null;
}

export interface ProjectProgressDto {
  status: ProjectProgressStatus;
  completionPct: number;
  completedChecklistCount: number;
  totalChecklistCount: number;
  notes: string | null;
  startedAt: string | null;
  lastAccessedAt: string | null;
  completedAt: string | null;
}

export interface ProjectSubmissionDto {
  id: string;
  projectId: string;
  projectSlug: string;
  projectTitle: string;
  githubUrl: string | null;
  liveUrl: string | null;
  attachmentUrl: string | null;
  notes: string | null;
  status: ProjectSubmissionStatus;
  submittedAt: string;
  updatedAt: string;
}

export interface PortfolioProjectSummaryDto {
  id: string;
  slug: string;
  title: string;
  domain: string;
  level: DifficultyLevel;
  duration: string;
  tools: string[];
  businessProblem: string;
  sampleCsvFilename: string;
  sortOrder: number;
  status: ContentStatus;
  checklistCount: number;
  userProgress?: ProjectProgressDto | null;
}

export interface PortfolioProjectDetailDto extends PortfolioProjectSummaryDto {
  objective: string;
  datasetStructure: {
    tableName: string;
    columns: { name: string; type: string; description: string }[];
  }[];
  sampleCsvContent: string;
  cleaningSteps: string[];
  analysisProcess: string[];
  kpis: { name: string; formula: string; meaning: string }[];
  dashboardRequirements: string[];
  expectedInsights: string[];
  presentationTips: string[];
  checklistItems: ProjectChecklistItemDto[];
  submissions?: ProjectSubmissionDto[];
}

export interface AdminInterviewQuestionDto extends InterviewQuestionPublicDto {
  status: ContentStatus;
  sortOrder: number;
  quickCheckExplanation: string | null;
  quickCheckCorrectIndex: number | null;
  createdAt: string;
  updatedAt: string;
}
