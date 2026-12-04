import type {
  AchievementRuleType,
  EmailDeliveryStatus,
  NotificationType,
} from "@prisma/client";

export interface AchievementProgressDto {
  current: number;
  target: number;
  percentage: number;
}

export interface AchievementPublicDto {
  id: string;
  slug: string;
  title: string;
  description: string;
  badgeColor: string;
  iconName: string;
  category: string;
  criteriaText: string;
  points: number;
  sortOrder: number;
  unlocked?: boolean;
  unlockedAt?: string | null;
  progress?: AchievementProgressDto;
}

export interface AdminAchievementDto extends AchievementPublicDto {
  ruleType: AchievementRuleType;
  threshold: number;
  subjectSlug: string | null;
  isActive: boolean;
  unlockedCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface UnlockedAchievementNoticeDto {
  id: string;
  slug: string;
  title: string;
  description: string;
  badgeColor: string;
  iconName: string;
  category: string;
  criteriaText: string;
  points: number;
  unlockedAt: string;
}

export interface MyAchievementsSummaryDto {
  unlockedCount: number;
  totalCount: number;
  totalPointsEarned: number;
  totalPointsPossible: number;
  categories: string[];
  achievements: AchievementPublicDto[];
}

export interface NotificationDto {
  id: string;
  type: NotificationType;
  title: string;
  body: string;
  linkUrl: string | null;
  entityType: string | null;
  entityId: string | null;
  read: boolean;
  readAt: string | null;
  createdAt: string;
}

export interface NotificationPreferencesDto {
  emailAchievementAlerts: boolean;
  emailMilestoneAlerts: boolean;
  emailStreakReminders: boolean;
  emailWeeklyDigest: boolean;
  emailProductAnnouncements: boolean;
  inAppToasts: boolean;
  inAppAchievementAlerts: boolean;
  accountSecurityEmailsLocked: true;
  updatedAt: string;
}

export type EmailTemplateKey =
  | "WELCOME"
  | "ACHIEVEMENT_UNLOCKED"
  | "STREAK_MILESTONE"
  | "LEARNING_MILESTONE"
  | "ANNOUNCEMENT"
  | "EMAIL_VERIFICATION"
  | "PASSWORD_RESET"
  | "PASSWORD_CHANGED";

export interface EmailDeliveryLogDto {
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
