import type {
  ContentStatus,
  DataSource,
  DifficultyLevel,
  LearningActivityType,
  Role,
} from "@prisma/client";

export type ProgressStatusDto = "NOT_STARTED" | "IN_PROGRESS" | "COMPLETED";

export interface LearnerProfileDto {
  id: string;
  name: string;
  email: string;
  role: Role;
  emailVerifiedAt: string | null;
  createdAt: string;
  profile: {
    bio: string | null;
    targetRole: string | null;
    experienceLevel: DifficultyLevel | null;
    avatarUrl: string | null;
    timezone: string;
  };
  preference: {
    dailyGoalMinutes: number;
    preferredSqlDialect: string | null;
    preferredTrack: string | null;
    emailAchievementAlerts: boolean;
    emailWeeklyDigest: boolean;
    inAppToasts: boolean;
  };
}

export interface LessonProgressRecordDto {
  id: string;
  lessonId: string;
  lessonKey: string;
  lessonSlug: string;
  lessonTitle: string;
  level: DifficultyLevel;
  estimatedMinutes: number;
  subjectId: string;
  subjectSlug: string;
  subjectTitle: string;
  subjectShortTitle: string;
  subjectAccentColor: string;
  subjectBgTint: string;
  status: ProgressStatusDto;
  readingProgressPct: number;
  lastSectionKey: string | null;
  timeSpentSeconds: number;
  source: DataSource;
  startedAt: string | null;
  lastVisitedAt: string | null;
  completedAt: string | null;
}

export interface BookmarkDto {
  id: string;
  lessonId: string;
  lessonKey: string;
  lessonSlug: string;
  lessonTitle: string;
  level: DifficultyLevel;
  estimatedMinutes: number;
  subjectSlug: string;
  subjectTitle: string;
  subjectShortTitle: string;
  subjectAccentColor: string;
  subjectBgTint: string;
  createdAt: string;
}

export interface ActivityEventDto {
  id: string;
  type: LearningActivityType;
  lessonId: string | null;
  lessonKey: string | null;
  lessonTitle: string | null;
  subjectSlug: string | null;
  activityDate: string; // YYYY-MM-DD in user timezone
  formattedDate: string;
  metadata: Record<string, unknown> | null;
  createdAt: string;
}

export interface DailyActivitySummaryDto {
  activityDate: string; // YYYY-MM-DD
  lessonsVisited: number;
  lessonsCompleted: number;
  quizzesSubmitted: number;
  practiceSubmitted: number;
  interviewsPracticed: number;
  minutesSpent: number;
}

export interface StreakDto {
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string | null; // YYYY-MM-DD in user's timezone
  todayDate: string; // YYYY-MM-DD in user's timezone
  activeToday: boolean;
  timezone: string;
  totalActiveDays: number;
}

export interface SubjectProgressStatDto {
  subjectId: string;
  slug: string;
  title: string;
  shortTitle: string;
  description: string;
  levelRange: string;
  accentColor: string;
  bgTint: string;
  iconName: string;
  totalLessons: number;
  completedLessons: number;
  inProgressLessons: number;
  notStartedLessons: number;
  completionPct: number;
}

export interface DashboardStatsDto {
  totalSubjects: number;
  totalPublishedLessons: number;
  completedLessons: number;
  inProgressLessons: number;
  notStartedLessons: number;
  overallCompletionPct: number;
  totalLearningSeconds: number;
  totalLearningMinutes: number;
  bookmarkCount: number;
  dailyGoalMinutes: number;
  todayActivity: DailyActivitySummaryDto;
  streak: StreakDto;
  subjectProgress: SubjectProgressStatDto[];
  levelProgress: {
    level: DifficultyLevel;
    completedLessons: number;
    totalLessons: number;
    pct: number;
  }[];
  lastVisitedLesson: LessonProgressRecordDto | null;
  recentLessons: LessonProgressRecordDto[];
  recommendedLessons: {
    lessonId: string;
    lessonKey: string;
    slug: string;
    title: string;
    level: DifficultyLevel;
    estimatedMinutes: number;
    subjectSlug: string;
    subjectTitle: string;
    subjectAccentColor: string;
    subjectBgTint: string;
  }[];
  recentActivity: ActivityEventDto[];
}

export interface LearnerProgressOverviewDto {
  records: LessonProgressRecordDto[];
  completedLessons: string[]; // `${subjectSlug}/${slug}`
  inProgressLessons: string[];
  savedLessons: string[];
  recentLessons: { key: string; visitedAt: string }[];
  lastVisitedKey: string | null;
  bookmarks: BookmarkDto[];
  streak: StreakDto;
  summary: {
    completedCount: number;
    inProgressCount: number;
    bookmarkCount: number;
    totalTimeSpentSeconds: number;
  };
}

export interface MigrationSummaryDto {
  importedCompleted: number;
  importedInProgress: number;
  importedBookmarks: number;
  updatedExisting: number;
  skippedAlreadySynced: number;
  skippedInvalidKeys: string[];
  verifiedAt: string;
}

export interface PublishedLessonRef {
  id: string;
  slug: string;
  title: string;
  level: DifficultyLevel;
  estimatedMinutes: number;
  sortOrder: number;
  status: ContentStatus;
  subjectId: string;
  subjectSlug: string;
  subjectTitle: string;
  subjectShortTitle: string;
  subjectAccentColor: string;
  subjectBgTint: string;
  subjectStatus: ContentStatus;
}
