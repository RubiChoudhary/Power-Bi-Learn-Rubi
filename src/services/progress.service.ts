import { NotFoundError } from "@/server/errors/AppError";
import type { LearnerRepository } from "@/repositories/learner.repository";
import { calculateStreaksFromDates } from "@/services/streakCalculator";
import type {
  LearnerProgressOverviewDto,
  LessonProgressRecordDto,
  MigrationSummaryDto,
} from "@/types/learning";
import type { LearningEngagementEvent } from "@/services/engagementEventHub";
import type { UnlockedAchievementNoticeDto } from "@/types/engagement";
import { z } from "zod";
import { MigrateLocalProgressSchema } from "@/lib/validations/progress.schema";

type MigrateLocalInput = z.infer<typeof MigrateLocalProgressSchema>;

export function createProgressService(deps: {
  repo: LearnerRepository;
  nowProvider?: () => Date;
  onLearningEvent?: (
    event: LearningEngagementEvent
  ) => Promise<UnlockedAchievementNoticeDto[]>;
}) {
  const { repo, nowProvider = () => new Date(), onLearningEvent } = deps;

  async function resolveUserTimezone(userId: string): Promise<string> {
    const profile = await repo.getProfile(userId);
    return profile?.profile.timezone ?? "UTC";
  }

  return {
    async getOverview(userId: string): Promise<LearnerProgressOverviewDto> {
      const timezone = await resolveUserTimezone(userId);
      const now = nowProvider();

      const [records, bookmarks, activeDates] = await Promise.all([
        repo.listLessonProgress(userId),
        repo.listBookmarks(userId),
        repo.getQualifyingActivityDates(userId, timezone),
      ]);

      const completedLessons: string[] = [];
      const inProgressLessons: string[] = [];
      let totalTimeSpentSeconds = 0;

      for (const rec of records) {
        totalTimeSpentSeconds += rec.timeSpentSeconds;
        if (rec.status === "COMPLETED") {
          completedLessons.push(rec.lessonKey);
        } else if (rec.status === "IN_PROGRESS") {
          inProgressLessons.push(rec.lessonKey);
        }
      }

      const recentLessons = records
        .filter((r) => r.lastVisitedAt !== null)
        .slice(0, 12)
        .map((r) => ({
          key: r.lessonKey,
          visitedAt: r.lastVisitedAt as string,
        }));

      const streak = calculateStreaksFromDates(activeDates, now, timezone);

      return {
        records,
        completedLessons,
        inProgressLessons,
        savedLessons: bookmarks.map((b) => b.lessonKey),
        recentLessons,
        lastVisitedKey: recentLessons[0]?.key ?? null,
        bookmarks,
        streak,
        summary: {
          completedCount: completedLessons.length,
          inProgressCount: inProgressLessons.length,
          bookmarkCount: bookmarks.length,
          totalTimeSpentSeconds,
        },
      };
    },

    async getLessonProgress(
      userId: string,
      lessonId: string
    ): Promise<LessonProgressRecordDto> {
      const lesson = await repo.findPublishedLessonById(lessonId);
      if (!lesson) {
        throw new NotFoundError("Lesson not found or is not published.");
      }

      const existing = await repo.findLessonProgress(userId, lesson.id);
      if (existing) return existing;

      return {
        id: "",
        lessonId: lesson.id,
        lessonKey: `${lesson.subjectSlug}/${lesson.slug}`,
        lessonSlug: lesson.slug,
        lessonTitle: lesson.title,
        level: lesson.level,
        estimatedMinutes: lesson.estimatedMinutes,
        subjectId: lesson.subjectId,
        subjectSlug: lesson.subjectSlug,
        subjectTitle: lesson.subjectTitle,
        subjectShortTitle: lesson.subjectShortTitle,
        subjectAccentColor: lesson.subjectAccentColor,
        subjectBgTint: lesson.subjectBgTint,
        status: "NOT_STARTED",
        readingProgressPct: 0,
        lastSectionKey: null,
        timeSpentSeconds: 0,
        source: "WEB",
        startedAt: null,
        lastVisitedAt: null,
        completedAt: null,
      };
    },

    async startOrVisitLesson(
      userId: string,
      lessonId: string,
      input: {
        readingProgressPct?: number;
        lastSectionKey?: string;
      }
    ) {
      const lesson = await repo.findPublishedLessonById(lessonId);
      if (!lesson) {
        throw new NotFoundError("Lesson not found or is not published.");
      }

      const timezone = await resolveUserTimezone(userId);
      const now = nowProvider();

      return repo.recordLessonVisit({
        userId,
        lesson,
        timezone,
        now,
        readingProgressPct: input.readingProgressPct,
        lastSectionKey: input.lastSectionKey,
      });
    },

    async updateLessonProgress(
      userId: string,
      lessonId: string,
      input: {
        completed?: boolean;
        readingProgressPct?: number;
        lastSectionKey?: string;
        activeHeartbeat?: boolean;
        clientUpdatedAt?: string;
      }
    ) {
      const lesson = await repo.findPublishedLessonById(lessonId);
      if (!lesson) {
        throw new NotFoundError("Lesson not found or is not published.");
      }

      const timezone = await resolveUserTimezone(userId);
      const now = nowProvider();

      let safeSectionKey = input.lastSectionKey;
      if (safeSectionKey !== undefined && input.clientUpdatedAt) {
        const existing = await repo.findLessonProgress(userId, lesson.id);
        const clientMs = new Date(input.clientUpdatedAt).getTime();
        const serverMs = existing?.lastVisitedAt
          ? new Date(existing.lastVisitedAt).getTime()
          : 0;
        if (serverMs > clientMs) {
          // Do not let an older offline/multi-device client overwrite newer section position
          safeSectionKey = undefined;
        }
      }

      const updated = await repo.updateLessonProgress({
        userId,
        lesson,
        timezone,
        now,
        completed: input.completed,
        readingProgressPct: input.readingProgressPct,
        lastSectionKey: safeSectionKey,
        activeHeartbeat: input.activeHeartbeat,
      });

      if (input.completed === true && onLearningEvent) {
        const unlocked = await onLearningEvent({
          type: "LESSON_COMPLETED",
          userId,
          lessonId: lesson.id,
          lessonTitle: lesson.title,
          subjectSlug: lesson.subjectSlug,
          lessonSlug: lesson.slug,
          newlyCompleted: !updated.alreadyCompleted,
        });
        return {
          ...updated,
          ...(unlocked.length > 0 ? { newlyUnlockedAchievements: unlocked } : {}),
        };
      }

      return updated;
    },

    async migrateLocalProgress(
      userId: string,
      input: MigrateLocalInput
    ): Promise<MigrationSummaryDto> {
      const timezone = await resolveUserTimezone(userId);
      const now = nowProvider();

      const candidateKeys = Array.from(
        new Set([
          ...input.completedLessons,
          ...input.inProgressLessons,
          ...input.savedLessons,
          ...input.recentLessons.map((r) => r.key),
        ])
      );

      const resolvedMap = await repo.findPublishedLessonsByKeys(candidateKeys);
      const invalidKeySet = new Set<string>();

      const resolveIds = (keys: string[]) => {
        const ids: string[] = [];
        for (const k of keys) {
          const ref = resolvedMap.get(k);
          if (ref) {
            ids.push(ref.id);
          } else {
            invalidKeySet.add(k);
          }
        }
        return Array.from(new Set(ids));
      };

      const completedLessonIds = resolveIds(input.completedLessons);
      const inProgressLessonIds = resolveIds(input.inProgressLessons);
      const bookmarkedLessonIds = resolveIds(input.savedLessons);

      const visitedAtByLessonId: Record<string, Date> = {};
      for (const recent of input.recentLessons) {
        const ref = resolvedMap.get(recent.key);
        if (!ref) {
          invalidKeySet.add(recent.key);
          continue;
        }
        if (recent.visitedAt) {
          const dt = new Date(recent.visitedAt);
          if (!Number.isNaN(dt.getTime()) && dt <= now) {
            visitedAtByLessonId[ref.id] = dt;
          }
        }
      }

      const result = await repo.migrateLocalProgress({
        userId,
        timezone,
        now,
        completedLessonIds,
        inProgressLessonIds,
        bookmarkedLessonIds,
        visitedAtByLessonId,
      });

      const unlocked = onLearningEvent
        ? await onLearningEvent({
            type: "MIGRATION_COMPLETED",
            userId,
          })
        : [];

      return {
        ...result,
        skippedInvalidKeys: Array.from(invalidKeySet),
        verifiedAt: now.toISOString(),
        ...(unlocked.length > 0 ? { newlyUnlockedAchievements: unlocked } : {}),
      };
    },
  };
}
