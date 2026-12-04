import type {
  AccountStatus,
  ContentStatus,
  DifficultyLevel,
  EmailDeliveryStatus,
  NotificationType,
  ProjectProgressStatus,
  Role,
} from "@prisma/client";

export interface AdminUserListItemDto {
  id: string;
  name: string;
  email: string;
  role: Role;
  status: AccountStatus;
  emailVerifiedAt: string | null;
  lastLoginAt: string | null;
  createdAt: string;
  activitySummary: {
    completedLessonsCount: number;
    quizAttemptsCount: number;
    completedProjectsCount: number;
    unlockedAchievementsCount: number;
    currentStreak: number;
  };
}

export interface AdminUserDetailDto {
  id: string;
  name: string;
  email: string;
  role: Role;
  status: AccountStatus;
  emailVerifiedAt: string | null;
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
  profile: {
    bio: string | null;
    targetRole: string | null;
    experienceLevel: DifficultyLevel | null;
    timezone: string;
  } | null;
  lessonProgressSummary: {
    completedCount: number;
    inProgressCount: number;
    totalTimeSpentSeconds: number;
    completedLessons: {
      lessonId: string;
      lessonTitle: string;
      subjectSlug: string;
      completedAt: string | null;
    }[];
  };
  quizSummary: {
    attemptsCount: number;
    passedCount: number;
    averagePercentage: number;
  };
  practiceSummary: {
    submissionsCount: number;
    solvedChallengesCount: number;
  };
  interviewSummary: {
    practicedQuestionsCount: number;
    mockAttemptsCount: number;
    averageMockPercentage: number;
  };
  projectSummary: {
    startedCount: number;
    completedCount: number;
    submissionsCount: number;
    projects: {
      projectId: string;
      slug: string;
      title: string;
      status: ProjectProgressStatus;
      completionPct: number;
    }[];
  };
  achievementSummary: {
    unlockedCount: number;
    recentUnlockedTitles: string[];
  };
  recentActivity: {
    id: string;
    type: string;
    activityDate: string;
    lessonTitle: string | null;
    createdAt: string;
  }[];
}

export interface AdminDashboardStatsDto {
  generatedAt: string;
  users: {
    total: number;
    active: number;
    suspended: number;
    newLast30Days: number;
    byRole: {
      LEARNER: number;
      CONTENT_EDITOR: number;
      ADMIN: number;
    };
  };
  learning: {
    publishedSubjects: number;
    publishedLessons: number;
    lessonCompletions: number;
    lessonsInProgress: number;
    averageReadingProgressPct: number;
    bookmarksCount: number;
  };
  quizzesAndPractice: {
    quizAttempts: number;
    averageQuizScorePct: number;
    quizPassCount: number;
    practiceSubmissions: number;
    practiceCorrectCount: number;
  };
  interviews: {
    totalAttempts: number;
    mcqAttempts: number;
    mockAttempts: number;
    averageScorePct: number;
    practicedMarkersCount: number;
  };
  projects: {
    publishedProjects: number;
    totalStarts: number;
    inProgress: number;
    completed: number;
    submissionsCount: number;
  };
  achievements: {
    activeDefinitions: number;
    totalUnlocked: number;
    topUnlocked: {
      id: string;
      slug: string;
      title: string;
      unlocksCount: number;
    }[];
  };
  notifications: {
    totalCreated: number;
    unreadCount: number;
    emailSent: number;
    emailFailed: number;
    emailSkipped: number;
  };
}

export interface AdminAuditLogDto {
  id: string;
  action: string;
  entityType: string;
  entityId: string;
  metadata: Record<string, unknown> | null;
  ipAddress: string | null;
  createdAt: string;
  actor: {
    id: string;
    name: string;
    email: string;
    role: Role;
  } | null;
}

export interface PlatformSettingsDto {
  platformName: string;
  platformDescription: string;
  supportEmail: string;
  maintenanceMode: boolean;
  publicRegistrationEnabled: boolean;
  defaultDailyGoalMinutes: number;
  defaultQuizPassPct: number;
  defaultInAppToasts: boolean;
  defaultEmailAchievementAlerts: boolean;
  updatedAt: string | null;
}

export interface AdminNotificationRecordDto {
  id: string;
  userId: string;
  userName: string;
  userRole: Role;
  type: NotificationType;
  title: string;
  linkUrl: string | null;
  entityType: string | null;
  entityId: string | null;
  read: boolean;
  createdAt: string;
}

export interface AdminEmailDeliveryRecordDto {
  id: string;
  userId: string | null;
  templateKey: string;
  dedupeKey: string | null;
  status: EmailDeliveryStatus;
  attempts: number;
  provider: string;
  lastError: string | null;
  sentAt: string | null;
  createdAt: string;
}

export interface AnnouncementDispatchResultDto {
  announcementKey: string;
  targetCount: number;
  notificationsCreated: number;
  emailsSent: number;
  emailsSkipped: number;
  emailsFailed: number;
  emailDispatchSkippedInTestOrUnconfigured: boolean;
}

export interface AdminAnalyticsSeriesPoint {
  date: string;
  count: number;
}

export interface AdminQuizAnalyticsRow {
  quizId: string;
  title: string;
  subjectSlug: string;
  lessonTitle: string;
  attempts: number;
  passRatePct: number;
  averageScorePct: number;
}

export interface AdminPracticeAnalyticsRow {
  challengeId: string;
  slug: string;
  title: string;
  track: string;
  submissions: number;
  solveRatePct: number;
}

export interface AdminProjectAnalyticsRow {
  projectId: string;
  slug: string;
  title: string;
  level: DifficultyLevel;
  startedCount: number;
  completedCount: number;
  submissionsCount: number;
}

export interface AdminInterviewAnalyticsRow {
  category: string;
  questionCount: number;
  practicedEventsCount: number;
}

export interface AdminContentStatusCounts {
  status: ContentStatus;
  count: number;
}
