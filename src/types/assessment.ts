import type {
  AttemptStatus,
  ContentStatus,
  DataSource,
  DifficultyLevel,
  PracticeEvaluationType,
  PracticeSubmissionStatus,
  PracticeTrack,
} from "@prisma/client";
import type { UnlockedAchievementNoticeDto } from "./engagement";

export interface QuizOptionPublicDto {
  id: string;
  label: string;
  sortOrder: number;
}

export interface QuizQuestionPublicDto {
  id: string;
  prompt: string;
  points: number;
  sortOrder: number;
  options: QuizOptionPublicDto[];
}

export interface QuizSummaryDto {
  id: string;
  lessonId: string;
  lessonSlug: string;
  lessonTitle: string;
  subjectSlug: string;
  subjectTitle: string;
  subjectShortTitle: string;
  subjectAccentColor: string;
  title: string;
  description: string | null;
  passingScorePct: number;
  maxAttempts: number | null;
  timeLimitSeconds: number | null;
  status: ContentStatus;
  questionCount: number;
  maxScore: number;
  bestAttempt?: {
    id: string;
    score: number;
    maxScore: number;
    percentage: number;
    passed: boolean;
    submittedAt: string | null;
  } | null;
  attemptsUsed?: number;
}

/**
 * Quiz detail returned before submission: intentionally excludes
 * `isCorrect` and `explanation` so answer keys are never exposed client-side.
 */
export interface QuizDetailPublicDto extends QuizSummaryDto {
  instructions: string | null;
  questions: QuizQuestionPublicDto[];
  activeAttemptId?: string | null;
}

export interface QuizAttemptStartDto {
  id: string;
  quizId: string;
  quizTitle: string;
  attemptNumber: number;
  status: AttemptStatus;
  passingScorePct: number;
  maxAttempts: number | null;
  timeLimitSeconds: number | null;
  startedAt: string;
  expiresAt: string | null;
  maxScore: number;
  questions: QuizQuestionPublicDto[];
  reusedActiveAttempt: boolean;
}

export interface QuizResponseReviewDto {
  questionId: string;
  prompt: string;
  points: number;
  earnedPoints: number;
  selectedOptionId: string | null;
  selectedOptionLabel: string | null;
  correctOptionId: string | null;
  correctOptionLabel: string | null;
  isCorrect: boolean;
  isUnanswered: boolean;
  explanation: string;
  options: {
    id: string;
    label: string;
    isCorrect: boolean;
  }[];
}

export interface QuizAttemptSummaryDto {
  id: string;
  quizId: string;
  quizTitle: string;
  lessonId: string;
  lessonSlug: string;
  lessonTitle: string;
  subjectSlug: string;
  subjectTitle: string;
  attemptNumber: number;
  status: AttemptStatus;
  score: number;
  maxScore: number;
  totalQuestions: number;
  correctCount: number;
  incorrectCount: number;
  unansweredCount: number;
  percentage: number;
  passed: boolean;
  passingScorePct: number;
  source: DataSource;
  startedAt: string;
  expiresAt: string | null;
  submittedAt: string | null;
}

export interface QuizAttemptDetailDto extends QuizAttemptSummaryDto {
  responses: QuizResponseReviewDto[];
  alreadySubmitted?: boolean;
  newlyUnlockedAchievements?: UnlockedAchievementNoticeDto[];
}

export interface PracticeSampleTableDto {
  headers: string[];
  rows: (string | number)[][];
}

/**
 * Practice challenge returned to learners: excludes `acceptedAnswers` and
 * hides `solutionCode` / `explanation` until solved or submitted.
 */
export interface PracticeChallengePublicDto {
  id: string;
  slug: string;
  track: PracticeTrack;
  trackLabel: string;
  level: DifficultyLevel;
  title: string;
  scenario: string;
  sampleTable: PracticeSampleTableDto | null;
  prompt: string;
  evaluationType: PracticeEvaluationType;
  placeholder: string;
  hint: string;
  maxAttempts: number | null;
  status: ContentStatus;
  sortOrder: number;
  solvedByCurrentUser?: boolean;
  attemptsCount?: number;
  solutionCode?: string | null;
  explanation?: string | null;
}

export interface PracticeSubmissionDto {
  id: string;
  challengeId: string;
  challengeSlug: string;
  challengeTitle: string;
  track: PracticeTrack;
  trackLabel: string;
  level: DifficultyLevel;
  attemptNumber: number;
  submittedAnswer: string;
  isCorrect: boolean;
  evaluationStatus: PracticeSubmissionStatus;
  score: number;
  feedback: string | null;
  usedHint: boolean;
  source: DataSource;
  submittedAt: string;
  solutionCode?: string | null;
  explanation?: string | null;
}

export interface AdminPracticeChallengeDto extends PracticeChallengePublicDto {
  acceptedAnswers: string[];
  solutionCode: string;
  explanation: string;
  createdAt: string;
  updatedAt: string;
}

export interface AdminQuizDto extends QuizSummaryDto {
  instructions: string | null;
  createdAt: string;
  updatedAt: string;
  questions: {
    id: string;
    sourceId: string;
    prompt: string;
    explanation: string;
    points: number;
    sortOrder: number;
    options: {
      id: string;
      label: string;
      isCorrect: boolean;
      sortOrder: number;
    }[];
  }[];
}
