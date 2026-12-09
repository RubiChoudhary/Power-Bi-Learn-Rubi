import type { DifficultyLevel } from "@prisma/client";
import type { LearnerRepository } from "@/repositories/learner.repository";
import { calculateStreaksFromDates } from "@/services/streakCalculator";
import type {
  DashboardStatsDto,
  SubjectProgressStatDto,
} from "@/types/learning";

export function createDashboardService(deps: {
  repo: LearnerRepository;
  nowProvider?: () => Date;
  getCurriculumForStats?: LearnerRepository["listPublishedCurriculumForStats"];
}) {
  const {
    repo,
    nowProvider = () => new Date(),
    getCurriculumForStats = () => repo.listPublishedCurriculumForStats(),
  } = deps;

  return {
    async getDashboardStats(userId: string): Promise<DashboardStatsDto> {
      const now = nowProvider();
      const profile = await repo.getProfile(userId);
      const timezone = profile?.profile.timezone ?? "UTC";

      const [
        curriculum,
        progressRows,
        bookmarks,
        activityResult,
        activeDates,
        dailyActivities,
      ] = await Promise.all([
        getCurriculumForStats(),
        repo.listLessonProgress(userId),
        repo.listBookmarks(userId),
        repo.listActivityEvents(
          userId,
          { page: 1, limit: 8, sort: "desc" },
          timezone
        ),
        repo.getQualifyingActivityDates(userId, timezone),
        repo.listDailyActivities(userId, 7),
      ]);

      const publishedLessonMap = new Map(
        curriculum.lessons.map((l) => [l.id, l])
      );

      // Deduplicate progress rows strictly to existing published lessons
      const progressByLessonId = new Map<
        string,
        (typeof progressRows)[number]
      >();
      for (const row of progressRows) {
        if (publishedLessonMap.has(row.lessonId) && !progressByLessonId.has(row.lessonId)) {
          progressByLessonId.set(row.lessonId, row);
        }
      }

      let completedCount = 0;
      let inProgressCount = 0;
      let totalLearningSeconds = 0;

      for (const row of progressByLessonId.values()) {
        totalLearningSeconds += row.timeSpentSeconds;
        if (row.status === "COMPLETED") completedCount += 1;
        else if (row.status === "IN_PROGRESS") inProgressCount += 1;
      }

      const totalPublishedLessons = curriculum.lessons.length;
      const notStartedLessons = Math.max(
        0,
        totalPublishedLessons - completedCount - inProgressCount
      );
      const overallCompletionPct =
        totalPublishedLessons > 0
          ? Math.round((completedCount / totalPublishedLessons) * 100)
          : 0;

      // Per-subject stats
      const subjectStatsMap = new Map<
        string,
        { total: number; completed: number; inProgress: number }
      >();
      for (const subj of curriculum.subjects) {
        subjectStatsMap.set(subj.id, {
          total: 0,
          completed: 0,
          inProgress: 0,
        });
      }

      // Per-difficulty level stats
      const levels: DifficultyLevel[] = [
        "Beginner",
        "Intermediate",
        "Advanced",
      ];
      const levelCounts: Record<
        DifficultyLevel,
        { total: number; completed: number }
      > = {
        Beginner: { total: 0, completed: 0 },
        Intermediate: { total: 0, completed: 0 },
        Advanced: { total: 0, completed: 0 },
      };

      const recommendedLessons: DashboardStatsDto["recommendedLessons"] = [];

      for (const lesson of curriculum.lessons) {
        const sStat = subjectStatsMap.get(lesson.subjectId);
        const prog = progressByLessonId.get(lesson.id);

        if (sStat) sStat.total += 1;
        levelCounts[lesson.level].total += 1;

        if (prog?.status === "COMPLETED") {
          if (sStat) sStat.completed += 1;
          levelCounts[lesson.level].completed += 1;
        } else {
          if (prog?.status === "IN_PROGRESS" && sStat) {
            sStat.inProgress += 1;
          }
          if (recommendedLessons.length < 4) {
            recommendedLessons.push({
              lessonId: lesson.id,
              lessonKey: `${lesson.subjectSlug}/${lesson.slug}`,
              slug: lesson.slug,
              title: lesson.title,
              level: lesson.level,
              estimatedMinutes: lesson.estimatedMinutes,
              subjectSlug: lesson.subjectSlug,
              subjectTitle: lesson.subjectTitle,
              subjectAccentColor: lesson.subjectAccentColor,
              subjectBgTint: lesson.subjectBgTint,
            });
          }
        }
      }

      const subjectProgress: SubjectProgressStatDto[] = curriculum.subjects.map(
        (subj) => {
          const counts = subjectStatsMap.get(subj.id) ?? {
            total: 0,
            completed: 0,
            inProgress: 0,
          };
          const notStarted = Math.max(
            0,
            counts.total - counts.completed - counts.inProgress
          );
          return {
            subjectId: subj.id,
            slug: subj.slug,
            title: subj.title,
            shortTitle: subj.shortTitle,
            description: subj.description,
            levelRange: subj.levelRange,
            accentColor: subj.accentColor,
            bgTint: subj.bgTint,
            iconName: subj.iconName,
            totalLessons: counts.total,
            completedLessons: counts.completed,
            inProgressLessons: counts.inProgress,
            notStartedLessons: notStarted,
            completionPct:
              counts.total > 0
                ? Math.round((counts.completed / counts.total) * 100)
                : 0,
          };
        }
      );

      const levelProgress = levels.map((lvl) => {
        const c = levelCounts[lvl];
        return {
          level: lvl,
          completedLessons: c.completed,
          totalLessons: c.total,
          pct: c.total > 0 ? Math.round((c.completed / c.total) * 100) : 0,
        };
      });

      const recentLessons = Array.from(progressByLessonId.values())
        .sort((a, b) => {
          const ta = a.lastVisitedAt ? new Date(a.lastVisitedAt).getTime() : 0;
          const tb = b.lastVisitedAt ? new Date(b.lastVisitedAt).getTime() : 0;
          return tb - ta;
        })
        .slice(0, 6);

      const streak = calculateStreaksFromDates(activeDates, now, timezone);
      const dailyGoalMinutes = profile?.preference.dailyGoalMinutes ?? 20;
      const todayActivity = dailyActivities.find(
        (d) => d.activityDate === streak.todayDate
      ) ?? {
        activityDate: streak.todayDate,
        lessonsVisited: 0,
        lessonsCompleted: 0,
        quizzesSubmitted: 0,
        practiceSubmitted: 0,
        interviewsPracticed: 0,
        minutesSpent: 0,
      };

      return {
        totalSubjects: curriculum.subjects.length,
        totalPublishedLessons,
        completedLessons: completedCount,
        inProgressLessons: inProgressCount,
        notStartedLessons,
        overallCompletionPct,
        totalLearningSeconds,
        totalLearningMinutes: Math.floor(totalLearningSeconds / 60),
        bookmarkCount: bookmarks.length,
        dailyGoalMinutes,
        todayActivity,
        streak,
        subjectProgress,
        levelProgress,
        lastVisitedLesson: recentLessons[0] ?? null,
        recentLessons,
        recommendedLessons,
        recentActivity: activityResult.items,
      };
    },
  };
}
