import type {
  ContentStatus,
  DataSource,
  DifficultyLevel,
  LearningActivityType,
  LessonProgressStatus,
  Prisma,
  PrismaClient,
} from "@prisma/client";
import type {
  ActivityEventDto,
  BookmarkDto,
  DailyActivitySummaryDto,
  LearnerProfileDto,
  LessonProgressRecordDto,
  PublishedLessonRef,
} from "@/types/learning";
import type { UpdateProfileInput } from "@/lib/validations/profile.schema";
import {
  calculateStreaksFromDates,
  formatDateInTimezone,
  formatHumanDateInTimezone,
  parseIsoDateToUtcMidnight,
} from "@/services/streakCalculator";

export const RESUME_ACTIVITY_COOLDOWN_MS = 30 * 60 * 1000; // 30 minutes
export const ACTIVE_TIME_MIN_GAP_MS = 15 * 1000; // 15 seconds (ignores retries/double pings)
export const ACTIVE_TIME_MAX_GAP_MS = 120 * 1000; // 2 minutes (ignores idle tabs)

export interface CurriculumSubjectForStats {
  id: string;
  slug: string;
  title: string;
  shortTitle: string;
  description: string;
  levelRange: string;
  accentColor: string;
  bgTint: string;
  iconName: string;
  sortOrder: number;
}

export interface CurriculumLessonForStats {
  id: string;
  subjectId: string;
  subjectSlug: string;
  subjectTitle: string;
  subjectAccentColor: string;
  subjectBgTint: string;
  slug: string;
  title: string;
  level: DifficultyLevel;
  estimatedMinutes: number;
  sortOrder: number;
}

export interface ActivityQueryRepoInput {
  page: number;
  limit: number;
  sort: "asc" | "desc";
  type?: LearningActivityType;
}

export interface VisitLessonRepoInput {
  userId: string;
  lesson: PublishedLessonRef;
  timezone: string;
  now: Date;
  readingProgressPct?: number;
  lastSectionKey?: string;
}

export interface UpdateProgressRepoInput {
  userId: string;
  lesson: PublishedLessonRef;
  timezone: string;
  now: Date;
  completed?: boolean;
  readingProgressPct?: number;
  lastSectionKey?: string;
  activeHeartbeat?: boolean;
}

export interface LocalProgressMigrationRepoInput {
  userId: string;
  timezone: string;
  now: Date;
  completedLessonIds: string[];
  inProgressLessonIds: string[];
  bookmarkedLessonIds: string[];
  visitedAtByLessonId: Record<string, Date>;
}

export interface LearnerRepository {
  getProfile(userId: string): Promise<LearnerProfileDto | null>;
  updateProfile(
    userId: string,
    input: UpdateProfileInput
  ): Promise<LearnerProfileDto>;

  findPublishedLessonById(lessonId: string): Promise<PublishedLessonRef | null>;
  findPublishedLessonsByKeys(
    keys: string[]
  ): Promise<Map<string, PublishedLessonRef>>;
  listPublishedCurriculumForStats(): Promise<{
    subjects: CurriculumSubjectForStats[];
    lessons: CurriculumLessonForStats[];
  }>;

  listLessonProgress(userId: string): Promise<LessonProgressRecordDto[]>;
  findLessonProgress(
    userId: string,
    lessonId: string
  ): Promise<LessonProgressRecordDto | null>;
  recordLessonVisit(input: VisitLessonRepoInput): Promise<{
    record: LessonProgressRecordDto;
    eventLogged: LearningActivityType | null;
  }>;
  updateLessonProgress(input: UpdateProgressRepoInput): Promise<{
    record: LessonProgressRecordDto;
    alreadyCompleted: boolean;
    secondsAdded: number;
  }>;

  listBookmarks(userId: string): Promise<BookmarkDto[]>;
  findBookmarkByUserAndLesson(
    userId: string,
    lessonId: string
  ): Promise<BookmarkDto | null>;
  findBookmarkById(
    bookmarkId: string
  ): Promise<{ id: string; userId: string; lessonId: string } | null>;
  createBookmark(input: {
    userId: string;
    lesson: PublishedLessonRef;
    timezone: string;
    now: Date;
  }): Promise<BookmarkDto>;
  deleteBookmark(input: {
    bookmarkId: string;
    userId: string;
    lessonId: string;
    timezone: string;
    now: Date;
  }): Promise<void>;

  listActivityEvents(
    userId: string,
    query: ActivityQueryRepoInput,
    timezone: string
  ): Promise<{ items: ActivityEventDto[]; total: number }>;
  listDailyActivities(
    userId: string,
    limitDays?: number
  ): Promise<DailyActivitySummaryDto[]>;
  getQualifyingActivityDates(
    userId: string,
    timezone: string
  ): Promise<string[]>;

  migrateLocalProgress(input: LocalProgressMigrationRepoInput): Promise<{
    importedCompleted: number;
    importedInProgress: number;
    importedBookmarks: number;
    updatedExisting: number;
    skippedAlreadySynced: number;
  }>;
}

const PROGRESS_INCLUDE = {
  lesson: {
    select: {
      id: true,
      slug: true,
      title: true,
      level: true,
      estimatedMinutes: true,
      status: true,
      deletedAt: true,
      subjectId: true,
      subject: {
        select: {
          slug: true,
          title: true,
          shortTitle: true,
          accentColor: true,
          bgTint: true,
          status: true,
        },
      },
    },
  },
} satisfies Prisma.LessonProgressInclude;

type ProgressWithLesson = Prisma.LessonProgressGetPayload<{
  include: typeof PROGRESS_INCLUDE;
}>;

const BOOKMARK_INCLUDE = {
  lesson: {
    select: {
      id: true,
      slug: true,
      title: true,
      level: true,
      estimatedMinutes: true,
      status: true,
      deletedAt: true,
      subject: {
        select: {
          slug: true,
          title: true,
          shortTitle: true,
          accentColor: true,
          bgTint: true,
          status: true,
        },
      },
    },
  },
} satisfies Prisma.BookmarkInclude;

type BookmarkWithLesson = Prisma.BookmarkGetPayload<{
  include: typeof BOOKMARK_INCLUDE;
}>;

function isLessonPublic(lesson: {
  status: ContentStatus;
  deletedAt: Date | null;
  subject: { status: ContentStatus };
}): boolean {
  return (
    lesson.deletedAt === null &&
    lesson.status === "PUBLISHED" &&
    lesson.subject.status === "PUBLISHED"
  );
}

function mapProgressRow(row: ProgressWithLesson): LessonProgressRecordDto {
  return {
    id: row.id,
    lessonId: row.lessonId,
    lessonKey: `${row.lesson.subject.slug}/${row.lesson.slug}`,
    lessonSlug: row.lesson.slug,
    lessonTitle: row.lesson.title,
    level: row.lesson.level,
    estimatedMinutes: row.lesson.estimatedMinutes,
    subjectId: row.lesson.subjectId,
    subjectSlug: row.lesson.subject.slug,
    subjectTitle: row.lesson.subject.title,
    subjectShortTitle: row.lesson.subject.shortTitle,
    subjectAccentColor: row.lesson.subject.accentColor,
    subjectBgTint: row.lesson.subject.bgTint,
    status: row.status,
    readingProgressPct: row.readingProgressPct,
    lastSectionKey: row.lastSectionKey,
    timeSpentSeconds: row.timeSpentSeconds,
    source: row.source,
    startedAt: row.startedAt.toISOString(),
    lastVisitedAt: row.lastVisitedAt.toISOString(),
    completedAt: row.completedAt ? row.completedAt.toISOString() : null,
  };
}

function mapBookmarkRow(row: BookmarkWithLesson): BookmarkDto {
  return {
    id: row.id,
    lessonId: row.lessonId,
    lessonKey: `${row.lesson.subject.slug}/${row.lesson.slug}`,
    lessonSlug: row.lesson.slug,
    lessonTitle: row.lesson.title,
    level: row.lesson.level,
    estimatedMinutes: row.lesson.estimatedMinutes,
    subjectSlug: row.lesson.subject.slug,
    subjectTitle: row.lesson.subject.title,
    subjectShortTitle: row.lesson.subject.shortTitle,
    subjectAccentColor: row.lesson.subject.accentColor,
    subjectBgTint: row.lesson.subject.bgTint,
    createdAt: row.createdAt.toISOString(),
  };
}

function mapProfileRow(row: {
  id: string;
  name: string;
  email: string;
  role: LearnerProfileDto["role"];
  emailVerifiedAt: Date | null;
  createdAt: Date;
  profile: {
    bio: string | null;
    targetRole: string | null;
    experienceLevel: DifficultyLevel | null;
    avatarUrl: string | null;
    timezone: string;
  } | null;
  preference: {
    dailyGoalMinutes: number;
    preferredSqlDialect: string | null;
    preferredTrack: string | null;
    emailAchievementAlerts: boolean;
    emailWeeklyDigest: boolean;
    inAppToasts: boolean;
  } | null;
}): LearnerProfileDto {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    emailVerifiedAt: row.emailVerifiedAt
      ? row.emailVerifiedAt.toISOString()
      : null,
    createdAt: row.createdAt.toISOString(),
    profile: {
      bio: row.profile?.bio ?? null,
      targetRole: row.profile?.targetRole ?? null,
      experienceLevel: row.profile?.experienceLevel ?? null,
      avatarUrl: row.profile?.avatarUrl ?? null,
      timezone: row.profile?.timezone ?? "UTC",
    },
    preference: {
      dailyGoalMinutes: row.preference?.dailyGoalMinutes ?? 20,
      preferredSqlDialect: row.preference?.preferredSqlDialect ?? null,
      preferredTrack: row.preference?.preferredTrack ?? null,
      emailAchievementAlerts: row.preference?.emailAchievementAlerts ?? true,
      emailWeeklyDigest: row.preference?.emailWeeklyDigest ?? false,
      inAppToasts: row.preference?.inAppToasts ?? true,
    },
  };
}

async function collectQualifyingDatesInTx(
  tx: Prisma.TransactionClient,
  userId: string,
  timezone: string
): Promise<string[]> {
  const [events, rollups] = await Promise.all([
    tx.learningActivityEvent.findMany({
      where: {
        userId,
        type: {
          in: [
            "LESSON_STARTED",
            "LESSON_RESUMED",
            "LESSON_COMPLETED",
            "QUIZ_SUBMITTED",
            "PRACTICE_SUBMITTED",
            "INTERVIEW_PRACTICED",
            "INTERVIEW_SUBMITTED",
            "PROJECT_COMPLETED",
            "PROJECT_SUBMITTED",
          ],
        },
      },
      select: { createdAt: true },
    }),
    tx.learningActivity.findMany({
      where: {
        userId,
        OR: [
          { lessonsVisited: { gt: 0 } },
          { lessonsCompleted: { gt: 0 } },
          { quizzesSubmitted: { gt: 0 } },
          { practiceSubmitted: { gt: 0 } },
          { interviewsPracticed: { gt: 0 } },
        ],
      },
      select: { activityDate: true },
    }),
  ]);

  const dates = new Set<string>();
  for (const ev of events) {
    dates.add(formatDateInTimezone(ev.createdAt, timezone));
  }
  for (const r of rollups) {
    dates.add(r.activityDate.toISOString().slice(0, 10));
  }
  return Array.from(dates);
}

async function syncStreakRowInTx(
  tx: Prisma.TransactionClient,
  userId: string,
  timezone: string,
  now: Date
) {
  const dates = await collectQualifyingDatesInTx(tx, userId, timezone);
  const streak = calculateStreaksFromDates(dates, now, timezone);
  const lastActivityDate = streak.lastActiveDate
    ? parseIsoDateToUtcMidnight(streak.lastActiveDate)
    : null;

  await tx.learningStreak.upsert({
    where: { userId },
    create: {
      userId,
      currentStreak: streak.currentStreak,
      longestStreak: streak.longestStreak,
      lastActivityDate,
    },
    update: {
      currentStreak: streak.currentStreak,
      longestStreak: streak.longestStreak,
      lastActivityDate,
    },
  });
}

export function createPrismaLearnerRepository(
  prisma: PrismaClient
): LearnerRepository {
  return {
    async getProfile(userId: string) {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          deletedAt: true,
          emailVerifiedAt: true,
          createdAt: true,
          profile: {
            select: {
              bio: true,
              targetRole: true,
              experienceLevel: true,
              avatarUrl: true,
              timezone: true,
            },
          },
          preference: {
            select: {
              dailyGoalMinutes: true,
              preferredSqlDialect: true,
              preferredTrack: true,
              emailAchievementAlerts: true,
              emailWeeklyDigest: true,
              inAppToasts: true,
            },
          },
        },
      });
      if (!user || user.deletedAt !== null) return null;
      return mapProfileRow(user);
    },

    async updateProfile(userId: string, input: UpdateProfileInput) {
      const updated = await prisma.user.update({
        where: { id: userId },
        data: {
          ...(input.name !== undefined ? { name: input.name } : {}),
          profile: {
            upsert: {
              create: {
                bio: input.bio ?? null,
                targetRole: input.targetRole ?? null,
                experienceLevel: input.experienceLevel ?? null,
                avatarUrl:
                  input.avatarUrl !== undefined && input.avatarUrl !== ""
                    ? input.avatarUrl
                    : null,
                timezone: input.timezone ?? "UTC",
              },
              update: {
                ...(input.bio !== undefined ? { bio: input.bio } : {}),
                ...(input.targetRole !== undefined
                  ? { targetRole: input.targetRole }
                  : {}),
                ...(input.experienceLevel !== undefined
                  ? { experienceLevel: input.experienceLevel }
                  : {}),
                ...(input.avatarUrl !== undefined
                  ? {
                      avatarUrl:
                        input.avatarUrl === "" ? null : input.avatarUrl,
                    }
                  : {}),
                ...(input.timezone !== undefined
                  ? { timezone: input.timezone }
                  : {}),
              },
            },
          },
          preference: {
            upsert: {
              create: {
                dailyGoalMinutes: input.dailyGoalMinutes ?? 20,
                preferredSqlDialect: input.preferredSqlDialect ?? null,
                preferredTrack: input.preferredTrack ?? null,
              },
              update: {
                ...(input.dailyGoalMinutes !== undefined
                  ? { dailyGoalMinutes: input.dailyGoalMinutes }
                  : {}),
                ...(input.preferredSqlDialect !== undefined
                  ? { preferredSqlDialect: input.preferredSqlDialect }
                  : {}),
                ...(input.preferredTrack !== undefined
                  ? { preferredTrack: input.preferredTrack }
                  : {}),
              },
            },
          },
        },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          emailVerifiedAt: true,
          createdAt: true,
          profile: {
            select: {
              bio: true,
              targetRole: true,
              experienceLevel: true,
              avatarUrl: true,
              timezone: true,
            },
          },
          preference: {
            select: {
              dailyGoalMinutes: true,
              preferredSqlDialect: true,
              preferredTrack: true,
              emailAchievementAlerts: true,
              emailWeeklyDigest: true,
              inAppToasts: true,
            },
          },
        },
      });
      return mapProfileRow(updated);
    },

    async findPublishedLessonById(lessonId: string) {
      const row = await prisma.lesson.findFirst({
        where: {
          id: lessonId,
          deletedAt: null,
          status: "PUBLISHED",
          subject: { status: "PUBLISHED" },
        },
        select: {
          id: true,
          slug: true,
          title: true,
          level: true,
          estimatedMinutes: true,
          sortOrder: true,
          status: true,
          subjectId: true,
          subject: {
            select: {
              slug: true,
              title: true,
              shortTitle: true,
              accentColor: true,
              bgTint: true,
              status: true,
            },
          },
        },
      });
      if (!row) return null;
      return {
        id: row.id,
        slug: row.slug,
        title: row.title,
        level: row.level,
        estimatedMinutes: row.estimatedMinutes,
        sortOrder: row.sortOrder,
        status: row.status,
        subjectId: row.subjectId,
        subjectSlug: row.subject.slug,
        subjectTitle: row.subject.title,
        subjectShortTitle: row.subject.shortTitle,
        subjectAccentColor: row.subject.accentColor,
        subjectBgTint: row.subject.bgTint,
        subjectStatus: row.subject.status,
      };
    },

    async findPublishedLessonsByKeys(keys: string[]) {
      const validPairs = keys
        .map((k) => {
          const parts = k.split("/");
          return parts.length === 2 ? { key: k, subjectSlug: parts[0], slug: parts[1] } : null;
        })
        .filter((x): x is { key: string; subjectSlug: string; slug: string } => x !== null);

      const map = new Map<string, PublishedLessonRef>();
      if (validPairs.length === 0) return map;

      const rows = await prisma.lesson.findMany({
        where: {
          deletedAt: null,
          status: "PUBLISHED",
          subject: { status: "PUBLISHED" },
          slug: { in: Array.from(new Set(validPairs.map((p) => p.slug))) },
        },
        select: {
          id: true,
          slug: true,
          title: true,
          level: true,
          estimatedMinutes: true,
          sortOrder: true,
          status: true,
          subjectId: true,
          subject: {
            select: {
              slug: true,
              title: true,
              shortTitle: true,
              accentColor: true,
              bgTint: true,
              status: true,
            },
          },
        },
      });

      for (const row of rows) {
        const key = `${row.subject.slug}/${row.slug}`;
        map.set(key, {
          id: row.id,
          slug: row.slug,
          title: row.title,
          level: row.level,
          estimatedMinutes: row.estimatedMinutes,
          sortOrder: row.sortOrder,
          status: row.status,
          subjectId: row.subjectId,
          subjectSlug: row.subject.slug,
          subjectTitle: row.subject.title,
          subjectShortTitle: row.subject.shortTitle,
          subjectAccentColor: row.subject.accentColor,
          subjectBgTint: row.subject.bgTint,
          subjectStatus: row.subject.status,
        });
      }
      return map;
    },

    async listPublishedCurriculumForStats() {
      const [subjects, lessons] = await Promise.all([
        prisma.subject.findMany({
          where: { status: "PUBLISHED" },
          orderBy: { sortOrder: "asc" },
          select: {
            id: true,
            slug: true,
            title: true,
            shortTitle: true,
            description: true,
            levelRange: true,
            accentColor: true,
            bgTint: true,
            iconName: true,
            sortOrder: true,
          },
        }),
        prisma.lesson.findMany({
          where: {
            deletedAt: null,
            status: "PUBLISHED",
            subject: { status: "PUBLISHED" },
          },
          orderBy: [{ subject: { sortOrder: "asc" } }, { sortOrder: "asc" }],
          select: {
            id: true,
            subjectId: true,
            slug: true,
            title: true,
            level: true,
            estimatedMinutes: true,
            sortOrder: true,
            subject: {
              select: {
                slug: true,
                title: true,
                accentColor: true,
                bgTint: true,
              },
            },
          },
        }),
      ]);

      return {
        subjects,
        lessons: lessons.map((l) => ({
          id: l.id,
          subjectId: l.subjectId,
          subjectSlug: l.subject.slug,
          subjectTitle: l.subject.title,
          subjectAccentColor: l.subject.accentColor,
          subjectBgTint: l.subject.bgTint,
          slug: l.slug,
          title: l.title,
          level: l.level,
          estimatedMinutes: l.estimatedMinutes,
          sortOrder: l.sortOrder,
        })),
      };
    },

    async listLessonProgress(userId: string) {
      const rows = await prisma.lessonProgress.findMany({
        where: {
          userId,
          lesson: {
            deletedAt: null,
            status: "PUBLISHED",
            subject: { status: "PUBLISHED" },
          },
        },
        orderBy: { lastVisitedAt: "desc" },
        include: PROGRESS_INCLUDE,
      });

      return rows.filter((r) => isLessonPublic(r.lesson)).map(mapProgressRow);
    },

    async findLessonProgress(userId: string, lessonId: string) {
      const row = await prisma.lessonProgress.findUnique({
        where: { userId_lessonId: { userId, lessonId } },
        include: PROGRESS_INCLUDE,
      });
      if (!row || !isLessonPublic(row.lesson)) return null;
      return mapProgressRow(row);
    },

    async recordLessonVisit(input: VisitLessonRepoInput) {
      const { userId, lesson, timezone, now, readingProgressPct, lastSectionKey } =
        input;
      const activityDateStr = formatDateInTimezone(now, timezone);
      const activityDate = parseIsoDateToUtcMidnight(activityDateStr);

      return prisma.$transaction(async (tx) => {
        const existing = await tx.lessonProgress.findUnique({
          where: { userId_lessonId: { userId, lessonId: lesson.id } },
        });

        let saved: ProgressWithLesson;
        let eventLogged: LearningActivityType | null = null;

        if (!existing) {
          saved = await tx.lessonProgress.create({
            data: {
              userId,
              lessonId: lesson.id,
              status: "IN_PROGRESS",
              readingProgressPct: readingProgressPct ?? 0,
              lastSectionKey: lastSectionKey ?? "intro",
              timeSpentSeconds: 0,
              source: "WEB",
              startedAt: now,
              lastVisitedAt: now,
              lastActivePingAt: now,
            },
            include: PROGRESS_INCLUDE,
          });
          eventLogged = "LESSON_STARTED";
        } else {
          const nextPct = Math.max(
            existing.readingProgressPct,
            readingProgressPct ?? 0
          );
          const prevDateStr = formatDateInTimezone(
            existing.lastVisitedAt,
            timezone
          );
          const msSinceLastVisit =
            now.getTime() - existing.lastVisitedAt.getTime();
          const shouldLogResume =
            prevDateStr !== activityDateStr ||
            msSinceLastVisit >= RESUME_ACTIVITY_COOLDOWN_MS;

          saved = await tx.lessonProgress.update({
            where: { id: existing.id },
            data: {
              // Never downgrade COMPLETED to IN_PROGRESS
              lastVisitedAt: now,
              lastActivePingAt: now,
              readingProgressPct:
                existing.status === "COMPLETED" ? 100 : nextPct,
              ...(lastSectionKey !== undefined ? { lastSectionKey } : {}),
            },
            include: PROGRESS_INCLUDE,
          });
          if (shouldLogResume) {
            eventLogged = "LESSON_RESUMED";
          }
        }

        if (eventLogged) {
          await tx.learningActivityEvent.create({
            data: {
              userId,
              lessonId: lesson.id,
              type: eventLogged,
              activityDate,
              metadata: {
                lessonTitle: lesson.title,
                subjectSlug: lesson.subjectSlug,
              },
            },
          });

          await tx.learningActivity.upsert({
            where: { userId_activityDate: { userId, activityDate } },
            create: {
              userId,
              activityDate,
              lessonsVisited: 1,
            },
            update: {
              lessonsVisited: { increment: 1 },
            },
          });

          await syncStreakRowInTx(tx, userId, timezone, now);
        }

        return {
          record: mapProgressRow(saved),
          eventLogged,
        };
      });
    },

    async updateLessonProgress(input: UpdateProgressRepoInput) {
      const {
        userId,
        lesson,
        timezone,
        now,
        completed,
        readingProgressPct,
        lastSectionKey,
        activeHeartbeat,
      } = input;

      const activityDateStr = formatDateInTimezone(now, timezone);
      const activityDate = parseIsoDateToUtcMidnight(activityDateStr);

      return prisma.$transaction(async (tx) => {
        const existing = await tx.lessonProgress.findUnique({
          where: { userId_lessonId: { userId, lessonId: lesson.id } },
        });

        let alreadyCompleted = false;
        let secondsAdded = 0;
        let newlyCompleted = false;
        let startedNew = false;

        let targetStatus: LessonProgressStatus =
          existing?.status ?? "IN_PROGRESS";
        let targetCompletedAt: Date | null = existing?.completedAt ?? null;
        let targetPct = existing?.readingProgressPct ?? 0;

        if (completed === true) {
          if (existing?.status === "COMPLETED") {
            alreadyCompleted = true;
            targetPct = 100;
          } else {
            targetStatus = "COMPLETED";
            targetCompletedAt = existing?.completedAt ?? now;
            targetPct = 100;
            newlyCompleted = true;
            if (!existing) startedNew = true;
          }
        } else if (completed === false) {
          targetStatus = "IN_PROGRESS";
          targetCompletedAt = null;
          if (readingProgressPct !== undefined) {
            targetPct = readingProgressPct;
          }
        } else {
          // Pure reading progress / heartbeat update
          if (!existing) startedNew = true;
          if (readingProgressPct !== undefined) {
            targetPct = Math.max(targetPct, readingProgressPct);
          }
          if (targetStatus === "COMPLETED") {
            targetPct = 100;
          }
        }

        // Server-validated active time delta (prevents idle inflation & client tampering)
        if (activeHeartbeat && existing) {
          const anchor = existing.lastActivePingAt ?? existing.lastVisitedAt;
          const elapsedMs = now.getTime() - anchor.getTime();
          if (
            elapsedMs >= ACTIVE_TIME_MIN_GAP_MS &&
            elapsedMs <= ACTIVE_TIME_MAX_GAP_MS
          ) {
            secondsAdded = Math.round(elapsedMs / 1000);
          }
        }

        const saved = existing
          ? await tx.lessonProgress.update({
              where: { id: existing.id },
              data: {
                status: targetStatus,
                readingProgressPct: targetPct,
                completedAt: targetCompletedAt,
                lastVisitedAt: now,
                ...(activeHeartbeat ? { lastActivePingAt: now } : {}),
                ...(secondsAdded > 0
                  ? { timeSpentSeconds: { increment: secondsAdded } }
                  : {}),
                ...(lastSectionKey !== undefined ? { lastSectionKey } : {}),
              },
              include: PROGRESS_INCLUDE,
            })
          : await tx.lessonProgress.create({
              data: {
                userId,
                lessonId: lesson.id,
                status: targetStatus,
                readingProgressPct: targetPct,
                lastSectionKey: lastSectionKey ?? "intro",
                timeSpentSeconds: 0,
                source: "WEB",
                startedAt: now,
                lastVisitedAt: now,
                lastActivePingAt: now,
                completedAt: targetCompletedAt,
              },
              include: PROGRESS_INCLUDE,
            });

        if (newlyCompleted) {
          await tx.learningActivityEvent.create({
            data: {
              userId,
              lessonId: lesson.id,
              type: "LESSON_COMPLETED",
              activityDate,
              metadata: {
                lessonTitle: lesson.title,
                subjectSlug: lesson.subjectSlug,
              },
            },
          });

          await tx.learningActivity.upsert({
            where: { userId_activityDate: { userId, activityDate } },
            create: {
              userId,
              activityDate,
              lessonsVisited: startedNew ? 1 : 0,
              lessonsCompleted: 1,
            },
            update: {
              ...(startedNew ? { lessonsVisited: { increment: 1 } } : {}),
              lessonsCompleted: { increment: 1 },
            },
          });

          await syncStreakRowInTx(tx, userId, timezone, now);
        } else if (startedNew) {
          await tx.learningActivityEvent.create({
            data: {
              userId,
              lessonId: lesson.id,
              type: "LESSON_STARTED",
              activityDate,
              metadata: {
                lessonTitle: lesson.title,
                subjectSlug: lesson.subjectSlug,
              },
            },
          });

          await tx.learningActivity.upsert({
            where: { userId_activityDate: { userId, activityDate } },
            create: {
              userId,
              activityDate,
              lessonsVisited: 1,
            },
            update: {
              lessonsVisited: { increment: 1 },
            },
          });

          await syncStreakRowInTx(tx, userId, timezone, now);
        } else if (secondsAdded >= 60) {
          const addedMins = Math.floor(secondsAdded / 60);
          if (addedMins > 0) {
            await tx.learningActivity.upsert({
              where: { userId_activityDate: { userId, activityDate } },
              create: {
                userId,
                activityDate,
                minutesSpent: addedMins,
              },
              update: {
                minutesSpent: { increment: addedMins },
              },
            });
          }
        }

        return {
          record: mapProgressRow(saved),
          alreadyCompleted,
          secondsAdded,
        };
      });
    },

    async listBookmarks(userId: string) {
      const rows = await prisma.bookmark.findMany({
        where: {
          userId,
          lesson: {
            deletedAt: null,
            status: "PUBLISHED",
            subject: { status: "PUBLISHED" },
          },
        },
        orderBy: { createdAt: "desc" },
        include: BOOKMARK_INCLUDE,
      });

      return rows.filter((r) => isLessonPublic(r.lesson)).map(mapBookmarkRow);
    },

    async findBookmarkByUserAndLesson(userId: string, lessonId: string) {
      const row = await prisma.bookmark.findUnique({
        where: { userId_lessonId: { userId, lessonId } },
        include: BOOKMARK_INCLUDE,
      });
      if (!row || !isLessonPublic(row.lesson)) return null;
      return mapBookmarkRow(row);
    },

    async findBookmarkById(bookmarkId: string) {
      return prisma.bookmark.findUnique({
        where: { id: bookmarkId },
        select: { id: true, userId: true, lessonId: true },
      });
    },

    async createBookmark({ userId, lesson, timezone, now }) {
      const activityDateStr = formatDateInTimezone(now, timezone);
      const activityDate = parseIsoDateToUtcMidnight(activityDateStr);

      return prisma.$transaction(async (tx) => {
        const created = await tx.bookmark.create({
          data: {
            userId,
            lessonId: lesson.id,
          },
          include: BOOKMARK_INCLUDE,
        });

        await tx.learningActivityEvent.create({
          data: {
            userId,
            lessonId: lesson.id,
            type: "BOOKMARK_ADDED",
            activityDate,
            metadata: {
              lessonTitle: lesson.title,
              subjectSlug: lesson.subjectSlug,
            },
          },
        });

        return mapBookmarkRow(created);
      });
    },

    async deleteBookmark({ bookmarkId, userId, lessonId, timezone, now }) {
      const activityDateStr = formatDateInTimezone(now, timezone);
      const activityDate = parseIsoDateToUtcMidnight(activityDateStr);

      await prisma.$transaction(async (tx) => {
        await tx.bookmark.delete({
          where: { id: bookmarkId },
        });

        await tx.learningActivityEvent.create({
          data: {
            userId,
            lessonId,
            type: "BOOKMARK_REMOVED",
            activityDate,
          },
        });
      });
    },

    async listActivityEvents(userId, query, timezone) {
      const where: Prisma.LearningActivityEventWhereInput = {
        userId,
        ...(query.type ? { type: query.type } : {}),
      };

      const skip = (query.page - 1) * query.limit;
      const [rows, total] = await Promise.all([
        prisma.learningActivityEvent.findMany({
          where,
          orderBy: { createdAt: query.sort },
          skip,
          take: query.limit,
          select: {
            id: true,
            type: true,
            lessonId: true,
            metadata: true,
            createdAt: true,
            lesson: {
              select: {
                slug: true,
                title: true,
                subject: { select: { slug: true } },
              },
            },
          },
        }),
        prisma.learningActivityEvent.count({ where }),
      ]);

      return {
        items: rows.map((row) => ({
          id: row.id,
          type: row.type,
          lessonId: row.lessonId,
          lessonKey: row.lesson
            ? `${row.lesson.subject.slug}/${row.lesson.slug}`
            : null,
          lessonTitle:
            row.lesson?.title ??
            (typeof (row.metadata as Record<string, unknown> | null)
              ?.lessonTitle === "string"
              ? ((row.metadata as Record<string, unknown>).lessonTitle as string)
              : null),
          subjectSlug: row.lesson?.subject.slug ?? null,
          activityDate: formatDateInTimezone(row.createdAt, timezone),
          formattedDate: formatHumanDateInTimezone(row.createdAt, timezone),
          metadata:
            row.metadata && typeof row.metadata === "object"
              ? (row.metadata as Record<string, unknown>)
              : null,
          createdAt: row.createdAt.toISOString(),
        })),
        total,
      };
    },

    async listDailyActivities(userId, limitDays = 90) {
      const rows = await prisma.learningActivity.findMany({
        where: { userId },
        orderBy: { activityDate: "desc" },
        take: limitDays,
      });

      return rows.map((r) => ({
        activityDate: r.activityDate.toISOString().slice(0, 10),
        lessonsVisited: r.lessonsVisited,
        lessonsCompleted: r.lessonsCompleted,
        quizzesSubmitted: r.quizzesSubmitted,
        practiceSubmitted: r.practiceSubmitted,
        interviewsPracticed: r.interviewsPracticed,
        minutesSpent: r.minutesSpent,
      }));
    },

    async getQualifyingActivityDates(userId, timezone) {
      return prisma.$transaction((tx) =>
        collectQualifyingDatesInTx(tx, userId, timezone)
      );
    },

    async migrateLocalProgress(input) {
      const {
        userId,
        timezone,
        now,
        completedLessonIds,
        inProgressLessonIds,
        bookmarkedLessonIds,
        visitedAtByLessonId,
      } = input;

      return prisma.$transaction(async (tx) => {
        const allTargetIds = Array.from(
          new Set([...completedLessonIds, ...inProgressLessonIds])
        );
        const existingProgressRows = allTargetIds.length
          ? await tx.lessonProgress.findMany({
              where: { userId, lessonId: { in: allTargetIds } },
            })
          : [];
        const existingMap = new Map(
          existingProgressRows.map((r) => [r.lessonId, r])
        );

        let importedCompleted = 0;
        let importedInProgress = 0;
        let updatedExisting = 0;
        let skippedAlreadySynced = 0;

        for (const lessonId of completedLessonIds) {
          const visitDate = visitedAtByLessonId[lessonId] ?? now;
          const existing = existingMap.get(lessonId);

          if (!existing) {
            await tx.lessonProgress.create({
              data: {
                userId,
                lessonId,
                status: "COMPLETED",
                readingProgressPct: 100,
                source: "LOCAL_MIGRATION" as DataSource,
                startedAt: visitDate,
                lastVisitedAt: visitDate,
                completedAt: visitDate,
              },
            });
            importedCompleted += 1;
          } else if (existing.status !== "COMPLETED") {
            const earlierStart =
              visitDate < existing.startedAt ? visitDate : existing.startedAt;
            const laterVisit =
              visitDate > existing.lastVisitedAt
                ? visitDate
                : existing.lastVisitedAt;
            await tx.lessonProgress.update({
              where: { id: existing.id },
              data: {
                status: "COMPLETED",
                readingProgressPct: 100,
                startedAt: earlierStart,
                lastVisitedAt: laterVisit,
                completedAt: existing.completedAt ?? visitDate,
              },
            });
            updatedExisting += 1;
          } else {
            skippedAlreadySynced += 1;
          }
        }

        const completedSet = new Set(completedLessonIds);
        for (const lessonId of inProgressLessonIds) {
          if (completedSet.has(lessonId)) continue;
          const visitDate = visitedAtByLessonId[lessonId] ?? now;
          const existing = existingMap.get(lessonId);

          if (!existing) {
            await tx.lessonProgress.create({
              data: {
                userId,
                lessonId,
                status: "IN_PROGRESS",
                readingProgressPct: 10,
                source: "LOCAL_MIGRATION" as DataSource,
                startedAt: visitDate,
                lastVisitedAt: visitDate,
              },
            });
            importedInProgress += 1;
          } else {
            // Never downgrade COMPLETED or overwrite newer server visit timestamp
            if (visitDate > existing.lastVisitedAt) {
              await tx.lessonProgress.update({
                where: { id: existing.id },
                data: { lastVisitedAt: visitDate },
              });
              updatedExisting += 1;
            } else {
              skippedAlreadySynced += 1;
            }
          }
        }

        // Idempotent bookmarks import
        let importedBookmarks = 0;
        if (bookmarkedLessonIds.length > 0) {
          const existingBookmarks = await tx.bookmark.findMany({
            where: { userId, lessonId: { in: bookmarkedLessonIds } },
            select: { lessonId: true },
          });
          const existingBookmarkSet = new Set(
            existingBookmarks.map((b) => b.lessonId)
          );
          for (const lessonId of bookmarkedLessonIds) {
            if (existingBookmarkSet.has(lessonId)) {
              skippedAlreadySynced += 1;
              continue;
            }
            await tx.bookmark.create({
              data: { userId, lessonId },
            });
            importedBookmarks += 1;
          }
        }

        // Only update daily rollup if new completion/visit items were imported
        if (importedCompleted > 0 || importedInProgress > 0 || updatedExisting > 0) {
          const activityDateStr = formatDateInTimezone(now, timezone);
          const activityDate = parseIsoDateToUtcMidnight(activityDateStr);
          await tx.learningActivity.upsert({
            where: { userId_activityDate: { userId, activityDate } },
            create: {
              userId,
              activityDate,
              lessonsVisited: importedInProgress + importedCompleted,
              lessonsCompleted: importedCompleted,
            },
            update: {
              lessonsVisited: {
                increment: importedInProgress + importedCompleted,
              },
              lessonsCompleted: { increment: importedCompleted },
            },
          });
          await syncStreakRowInTx(tx, userId, timezone, now);
        }

        return {
          importedCompleted,
          importedInProgress,
          importedBookmarks,
          updatedExisting,
          skippedAlreadySynced,
        };
      });
    },
  };
}
