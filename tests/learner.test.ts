import test from "node:test";
import assert from "node:assert/strict";
import type {
  ContentStatus,
  DataSource,
  DifficultyLevel,
  LearningActivityType,
  LessonProgressStatus,
  Role,
} from "@prisma/client";
import { UpdateProfileSchema } from "../src/lib/validations/profile.schema";
import {
  ActivityQuerySchema,
  CreateBookmarkSchema,
  MigrateLocalProgressSchema,
  UpdateLessonProgressSchema,
} from "../src/lib/validations/progress.schema";
import {
  ACTIVE_TIME_MAX_GAP_MS,
  ACTIVE_TIME_MIN_GAP_MS,
  RESUME_ACTIVITY_COOLDOWN_MS,
  type ActivityQueryRepoInput,
  type CurriculumLessonForStats,
  type CurriculumSubjectForStats,
  type LearnerRepository,
} from "../src/repositories/learner.repository";
import { createProfileService } from "../src/services/profile.service";
import { createProgressService } from "../src/services/progress.service";
import { createBookmarkService } from "../src/services/bookmark.service";
import { createActivityService } from "../src/services/activity.service";
import { createDashboardService } from "../src/services/dashboard.service";
import {
  calculateStreaksFromDates,
  formatDateInTimezone,
  formatHumanDateInTimezone,
} from "../src/services/streakCalculator";
import { AppError } from "../src/server/errors/AppError";
import type {
  BookmarkDto,
  LearnerProfileDto,
  LessonProgressRecordDto,
  PublishedLessonRef,
} from "../src/types/learning";

interface StoredUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  bio: string | null;
  targetRole: string | null;
  experienceLevel: DifficultyLevel | null;
  avatarUrl: string | null;
  timezone: string;
  dailyGoalMinutes: number;
  preferredSqlDialect: string | null;
  preferredTrack: string | null;
  createdAt: Date;
}

interface StoredProgress {
  id: string;
  userId: string;
  lessonId: string;
  status: LessonProgressStatus;
  readingProgressPct: number;
  lastSectionKey: string | null;
  timeSpentSeconds: number;
  source: DataSource;
  startedAt: Date;
  lastVisitedAt: Date;
  lastActivePingAt: Date | null;
  completedAt: Date | null;
}

interface StoredBookmark {
  id: string;
  userId: string;
  lessonId: string;
  createdAt: Date;
}

interface StoredActivityEvent {
  id: string;
  userId: string;
  lessonId: string | null;
  type: LearningActivityType;
  activityDate: string;
  metadata: Record<string, unknown> | null;
  createdAt: Date;
}

function createInMemoryLearnerEnv() {
  let now = new Date("2026-12-04T12:00:00.000Z");
  let seq = 1;
  const nextId = (prefix: string) => `${prefix}_${seq++}`;

  const users: StoredUser[] = [
    {
      id: "user_1",
      name: "Alice Analyst",
      email: "alice@example.com",
      role: "LEARNER",
      bio: "Learning SQL and Power BI",
      targetRole: "Data Analyst",
      experienceLevel: "Beginner",
      avatarUrl: null,
      timezone: "UTC",
      dailyGoalMinutes: 20,
      preferredSqlDialect: "PostgreSQL",
      preferredTrack: "SQL",
      createdAt: new Date("2026-11-01T00:00:00.000Z"),
    },
    {
      id: "user_2",
      name: "Bob BI",
      email: "bob@example.com",
      role: "LEARNER",
      bio: null,
      targetRole: null,
      experienceLevel: null,
      avatarUrl: null,
      timezone: "Asia/Kolkata",
      dailyGoalMinutes: 30,
      preferredSqlDialect: null,
      preferredTrack: null,
      createdAt: new Date("2026-11-05T00:00:00.000Z"),
    },
  ];

  const subjects: (CurriculumSubjectForStats & { status: ContentStatus })[] = [
    {
      id: "subj_sql",
      slug: "sql",
      title: "SQL Analytics",
      shortTitle: "SQL",
      description: "Query databases cleanly",
      levelRange: "Beginner -> Advanced",
      accentColor: "#2563EB",
      bgTint: "#EFF6FF",
      iconName: "Database",
      sortOrder: 1,
      status: "PUBLISHED",
    },
    {
      id: "subj_excel",
      slug: "excel",
      title: "Excel Analytics",
      shortTitle: "Excel",
      description: "Master spreadsheets and PivotTables",
      levelRange: "Beginner -> Intermediate",
      accentColor: "#10B981",
      bgTint: "#ECFDF5",
      iconName: "Table",
      sortOrder: 2,
      status: "PUBLISHED",
    },
  ];

  const lessons: PublishedLessonRef[] = [
    {
      id: "les_1",
      slug: "select-basics",
      title: "SELECT Basics",
      level: "Beginner",
      estimatedMinutes: 10,
      sortOrder: 1,
      status: "PUBLISHED",
      subjectId: "subj_sql",
      subjectSlug: "sql",
      subjectTitle: "SQL Analytics",
      subjectShortTitle: "SQL",
      subjectAccentColor: "#2563EB",
      subjectBgTint: "#EFF6FF",
      subjectStatus: "PUBLISHED",
    },
    {
      id: "les_2",
      slug: "joins-guide",
      title: "SQL Joins",
      level: "Intermediate",
      estimatedMinutes: 20,
      sortOrder: 2,
      status: "PUBLISHED",
      subjectId: "subj_sql",
      subjectSlug: "sql",
      subjectTitle: "SQL Analytics",
      subjectShortTitle: "SQL",
      subjectAccentColor: "#2563EB",
      subjectBgTint: "#EFF6FF",
      subjectStatus: "PUBLISHED",
    },
    {
      id: "les_3",
      slug: "xlookup",
      title: "XLOOKUP Mastery",
      level: "Intermediate",
      estimatedMinutes: 15,
      sortOrder: 1,
      status: "PUBLISHED",
      subjectId: "subj_excel",
      subjectSlug: "excel",
      subjectTitle: "Excel Analytics",
      subjectShortTitle: "Excel",
      subjectAccentColor: "#10B981",
      subjectBgTint: "#ECFDF5",
      subjectStatus: "PUBLISHED",
    },
    {
      id: "les_draft",
      slug: "draft-topic",
      title: "Draft Lesson",
      level: "Advanced",
      estimatedMinutes: 25,
      sortOrder: 3,
      status: "DRAFT",
      subjectId: "subj_sql",
      subjectSlug: "sql",
      subjectTitle: "SQL Analytics",
      subjectShortTitle: "SQL",
      subjectAccentColor: "#2563EB",
      subjectBgTint: "#EFF6FF",
      subjectStatus: "PUBLISHED",
    },
  ];

  const progressRows: StoredProgress[] = [];
  const bookmarkRows: StoredBookmark[] = [];
  const activityEvents: StoredActivityEvent[] = [];
  const dailyActivityRows: {
    userId: string;
    activityDate: string;
    lessonsVisited: number;
    lessonsCompleted: number;
    minutesSpent: number;
  }[] = [];

  const isPublicRef = (l: PublishedLessonRef) =>
    l.status === "PUBLISHED" && l.subjectStatus === "PUBLISHED";

  const toProgressDto = (p: StoredProgress): LessonProgressRecordDto => {
    const l = lessons.find((x) => x.id === p.lessonId)!;
    return {
      id: p.id,
      lessonId: l.id,
      lessonKey: `${l.subjectSlug}/${l.slug}`,
      lessonSlug: l.slug,
      lessonTitle: l.title,
      level: l.level,
      estimatedMinutes: l.estimatedMinutes,
      subjectId: l.subjectId,
      subjectSlug: l.subjectSlug,
      subjectTitle: l.subjectTitle,
      subjectShortTitle: l.subjectShortTitle,
      subjectAccentColor: l.subjectAccentColor,
      subjectBgTint: l.subjectBgTint,
      status: p.status,
      readingProgressPct: p.readingProgressPct,
      lastSectionKey: p.lastSectionKey,
      timeSpentSeconds: p.timeSpentSeconds,
      source: p.source,
      startedAt: p.startedAt.toISOString(),
      lastVisitedAt: p.lastVisitedAt.toISOString(),
      completedAt: p.completedAt ? p.completedAt.toISOString() : null,
    };
  };

  const toBookmarkDto = (b: StoredBookmark): BookmarkDto => {
    const l = lessons.find((x) => x.id === b.lessonId)!;
    return {
      id: b.id,
      lessonId: l.id,
      lessonKey: `${l.subjectSlug}/${l.slug}`,
      lessonSlug: l.slug,
      lessonTitle: l.title,
      level: l.level,
      estimatedMinutes: l.estimatedMinutes,
      subjectSlug: l.subjectSlug,
      subjectTitle: l.subjectTitle,
      subjectShortTitle: l.subjectShortTitle,
      subjectAccentColor: l.subjectAccentColor,
      subjectBgTint: l.subjectBgTint,
      createdAt: b.createdAt.toISOString(),
    };
  };

  const toProfileDto = (u: StoredUser): LearnerProfileDto => ({
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    emailVerifiedAt: null,
    createdAt: u.createdAt.toISOString(),
    profile: {
      bio: u.bio,
      targetRole: u.targetRole,
      experienceLevel: u.experienceLevel,
      avatarUrl: u.avatarUrl,
      timezone: u.timezone,
    },
    preference: {
      dailyGoalMinutes: u.dailyGoalMinutes,
      preferredSqlDialect: u.preferredSqlDialect,
      preferredTrack: u.preferredTrack,
      emailAchievementAlerts: true,
      emailWeeklyDigest: false,
      inAppToasts: true,
    },
  });

  const bumpDailyActivity = (
    userId: string,
    activityDate: string,
    delta: { visited?: number; completed?: number; minutes?: number }
  ) => {
    let row = dailyActivityRows.find(
      (d) => d.userId === userId && d.activityDate === activityDate
    );
    if (!row) {
      row = {
        userId,
        activityDate,
        lessonsVisited: 0,
        lessonsCompleted: 0,
        minutesSpent: 0,
      };
      dailyActivityRows.push(row);
    }
    row.lessonsVisited += delta.visited ?? 0;
    row.lessonsCompleted += delta.completed ?? 0;
    row.minutesSpent += delta.minutes ?? 0;
  };

  const repo: LearnerRepository = {
    async getProfile(userId) {
      const u = users.find((x) => x.id === userId);
      return u ? toProfileDto(u) : null;
    },

    async updateProfile(userId, input) {
      const u = users.find((x) => x.id === userId)!;
      if (input.name !== undefined) u.name = input.name;
      if (input.bio !== undefined) u.bio = input.bio;
      if (input.targetRole !== undefined) u.targetRole = input.targetRole;
      if (input.experienceLevel !== undefined) u.experienceLevel = input.experienceLevel;
      if (input.avatarUrl !== undefined) {
        u.avatarUrl = input.avatarUrl === "" ? null : input.avatarUrl;
      }
      if (input.timezone !== undefined) u.timezone = input.timezone;
      if (input.dailyGoalMinutes !== undefined) {
        u.dailyGoalMinutes = input.dailyGoalMinutes;
      }
      if (input.preferredSqlDialect !== undefined) {
        u.preferredSqlDialect = input.preferredSqlDialect;
      }
      if (input.preferredTrack !== undefined) {
        u.preferredTrack = input.preferredTrack;
      }
      return toProfileDto(u);
    },

    async findPublishedLessonById(lessonId) {
      const l = lessons.find((x) => x.id === lessonId);
      if (!l || !isPublicRef(l)) return null;
      return l;
    },

    async findPublishedLessonsByKeys(keys) {
      const map = new Map<string, PublishedLessonRef>();
      for (const k of keys) {
        const l = lessons.find(
          (x) => isPublicRef(x) && `${x.subjectSlug}/${x.slug}` === k
        );
        if (l) map.set(k, l);
      }
      return map;
    },

    async listPublishedCurriculumForStats() {
      const pubSubjects = subjects.filter((s) => s.status === "PUBLISHED");
      const pubLessons: CurriculumLessonForStats[] = lessons
        .filter(isPublicRef)
        .map((l) => ({
          id: l.id,
          subjectId: l.subjectId,
          subjectSlug: l.subjectSlug,
          subjectTitle: l.subjectTitle,
          subjectAccentColor: l.subjectAccentColor,
          subjectBgTint: l.subjectBgTint,
          slug: l.slug,
          title: l.title,
          level: l.level,
          estimatedMinutes: l.estimatedMinutes,
          sortOrder: l.sortOrder,
        }));
      return { subjects: pubSubjects, lessons: pubLessons };
    },

    async listLessonProgress(userId) {
      return progressRows
        .filter((p) => {
          const l = lessons.find((x) => x.id === p.lessonId);
          return p.userId === userId && l && isPublicRef(l);
        })
        .sort((a, b) => b.lastVisitedAt.getTime() - a.lastVisitedAt.getTime())
        .map(toProgressDto);
    },

    async findLessonProgress(userId, lessonId) {
      const p = progressRows.find(
        (x) => x.userId === userId && x.lessonId === lessonId
      );
      return p ? toProgressDto(p) : null;
    },

    async recordLessonVisit({
      userId,
      lesson,
      timezone,
      now: visitNow,
      readingProgressPct,
      lastSectionKey,
    }) {
      const activityDate = formatDateInTimezone(visitNow, timezone);
      let existing = progressRows.find(
        (p) => p.userId === userId && p.lessonId === lesson.id
      );
      let eventLogged: LearningActivityType | null = null;

      if (!existing) {
        existing = {
          id: nextId("prog"),
          userId,
          lessonId: lesson.id,
          status: "IN_PROGRESS",
          readingProgressPct: readingProgressPct ?? 0,
          lastSectionKey: lastSectionKey ?? "intro",
          timeSpentSeconds: 0,
          source: "WEB",
          startedAt: visitNow,
          lastVisitedAt: visitNow,
          lastActivePingAt: visitNow,
          completedAt: null,
        };
        progressRows.push(existing);
        eventLogged = "LESSON_STARTED";
      } else {
        const prevDate = formatDateInTimezone(existing.lastVisitedAt, timezone);
        const msGap = visitNow.getTime() - existing.lastVisitedAt.getTime();
        if (prevDate !== activityDate || msGap >= RESUME_ACTIVITY_COOLDOWN_MS) {
          eventLogged = "LESSON_RESUMED";
        }
        existing.lastVisitedAt = visitNow;
        existing.lastActivePingAt = visitNow;
        existing.readingProgressPct =
          existing.status === "COMPLETED"
            ? 100
            : Math.max(existing.readingProgressPct, readingProgressPct ?? 0);
        if (lastSectionKey !== undefined) {
          existing.lastSectionKey = lastSectionKey;
        }
      }

      if (eventLogged) {
        activityEvents.push({
          id: nextId("evt"),
          userId,
          lessonId: lesson.id,
          type: eventLogged,
          activityDate,
          metadata: { lessonTitle: lesson.title, subjectSlug: lesson.subjectSlug },
          createdAt: visitNow,
        });
        bumpDailyActivity(userId, activityDate, { visited: 1 });
      }

      return { record: toProgressDto(existing), eventLogged };
    },

    async updateLessonProgress({
      userId,
      lesson,
      timezone,
      now: updateNow,
      completed,
      readingProgressPct,
      lastSectionKey,
      activeHeartbeat,
    }) {
      const activityDate = formatDateInTimezone(updateNow, timezone);
      let existing = progressRows.find(
        (p) => p.userId === userId && p.lessonId === lesson.id
      );

      let alreadyCompleted = false;
      let newlyCompleted = false;
      let startedNew = false;
      let secondsAdded = 0;

      if (!existing) {
        startedNew = true;
        existing = {
          id: nextId("prog"),
          userId,
          lessonId: lesson.id,
          status: completed === true ? "COMPLETED" : "IN_PROGRESS",
          readingProgressPct:
            completed === true ? 100 : (readingProgressPct ?? 0),
          lastSectionKey: lastSectionKey ?? "intro",
          timeSpentSeconds: 0,
          source: "WEB",
          startedAt: updateNow,
          lastVisitedAt: updateNow,
          lastActivePingAt: updateNow,
          completedAt: completed === true ? updateNow : null,
        };
        if (completed === true) newlyCompleted = true;
        progressRows.push(existing);
      } else {
        if (completed === true) {
          if (existing.status === "COMPLETED") {
            alreadyCompleted = true;
          } else {
            existing.status = "COMPLETED";
            existing.completedAt = existing.completedAt ?? updateNow;
            newlyCompleted = true;
          }
          existing.readingProgressPct = 100;
        } else if (completed === false) {
          existing.status = "IN_PROGRESS";
          existing.completedAt = null;
          if (readingProgressPct !== undefined) {
            existing.readingProgressPct = readingProgressPct;
          }
        } else if (readingProgressPct !== undefined && existing.status !== "COMPLETED") {
          existing.readingProgressPct = Math.max(
            existing.readingProgressPct,
            readingProgressPct
          );
        }

        if (activeHeartbeat) {
          const anchor = existing.lastActivePingAt ?? existing.lastVisitedAt;
          const elapsed = updateNow.getTime() - anchor.getTime();
          if (
            elapsed >= ACTIVE_TIME_MIN_GAP_MS &&
            elapsed <= ACTIVE_TIME_MAX_GAP_MS
          ) {
            secondsAdded = Math.round(elapsed / 1000);
            existing.timeSpentSeconds += secondsAdded;
          }
          existing.lastActivePingAt = updateNow;
        }

        existing.lastVisitedAt = updateNow;
        if (lastSectionKey !== undefined) {
          existing.lastSectionKey = lastSectionKey;
        }
      }

      if (newlyCompleted) {
        activityEvents.push({
          id: nextId("evt"),
          userId,
          lessonId: lesson.id,
          type: "LESSON_COMPLETED",
          activityDate,
          metadata: { lessonTitle: lesson.title, subjectSlug: lesson.subjectSlug },
          createdAt: updateNow,
        });
        bumpDailyActivity(userId, activityDate, {
          visited: startedNew ? 1 : 0,
          completed: 1,
        });
      } else if (startedNew) {
        activityEvents.push({
          id: nextId("evt"),
          userId,
          lessonId: lesson.id,
          type: "LESSON_STARTED",
          activityDate,
          metadata: { lessonTitle: lesson.title, subjectSlug: lesson.subjectSlug },
          createdAt: updateNow,
        });
        bumpDailyActivity(userId, activityDate, { visited: 1 });
      }

      return {
        record: toProgressDto(existing),
        alreadyCompleted,
        secondsAdded,
      };
    },

    async listBookmarks(userId) {
      return bookmarkRows
        .filter((b) => b.userId === userId)
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
        .map(toBookmarkDto);
    },

    async findBookmarkByUserAndLesson(userId, lessonId) {
      const b = bookmarkRows.find(
        (x) => x.userId === userId && x.lessonId === lessonId
      );
      return b ? toBookmarkDto(b) : null;
    },

    async findBookmarkById(bookmarkId) {
      const b = bookmarkRows.find((x) => x.id === bookmarkId);
      return b ? { id: b.id, userId: b.userId, lessonId: b.lessonId } : null;
    },

    async createBookmark({ userId, lesson, timezone, now: bmNow }) {
      const b: StoredBookmark = {
        id: nextId("bm"),
        userId,
        lessonId: lesson.id,
        createdAt: bmNow,
      };
      bookmarkRows.push(b);
      activityEvents.push({
        id: nextId("evt"),
        userId,
        lessonId: lesson.id,
        type: "BOOKMARK_ADDED",
        activityDate: formatDateInTimezone(bmNow, timezone),
        metadata: { lessonTitle: lesson.title, subjectSlug: lesson.subjectSlug },
        createdAt: bmNow,
      });
      return toBookmarkDto(b);
    },

    async deleteBookmark({ bookmarkId, userId, lessonId, timezone, now: bmNow }) {
      const idx = bookmarkRows.findIndex((x) => x.id === bookmarkId);
      if (idx !== -1) bookmarkRows.splice(idx, 1);
      activityEvents.push({
        id: nextId("evt"),
        userId,
        lessonId,
        type: "BOOKMARK_REMOVED",
        activityDate: formatDateInTimezone(bmNow, timezone),
        metadata: null,
        createdAt: bmNow,
      });
    },

    async listActivityEvents(
      userId: string,
      query: ActivityQueryRepoInput,
      timezone: string
    ) {
      const filtered = activityEvents
        .filter((ev) => ev.userId === userId && (!query.type || ev.type === query.type))
        .sort((a, b) =>
          query.sort === "asc"
            ? a.createdAt.getTime() - b.createdAt.getTime()
            : b.createdAt.getTime() - a.createdAt.getTime()
        );
      const total = filtered.length;
      const start = (query.page - 1) * query.limit;
      const paged = filtered.slice(start, start + query.limit);
      return {
        items: paged.map((ev) => {
          const l = ev.lessonId ? lessons.find((x) => x.id === ev.lessonId) : null;
          return {
            id: ev.id,
            type: ev.type,
            lessonId: ev.lessonId,
            lessonKey: l ? `${l.subjectSlug}/${l.slug}` : null,
            lessonTitle: l?.title ?? null,
            subjectSlug: l?.subjectSlug ?? null,
            activityDate: formatDateInTimezone(ev.createdAt, timezone),
            formattedDate: formatHumanDateInTimezone(ev.createdAt, timezone),
            metadata: ev.metadata,
            createdAt: ev.createdAt.toISOString(),
          };
        }),
        total,
      };
    },

    async listDailyActivities(userId, limitDays = 90) {
      return dailyActivityRows
        .filter((d) => d.userId === userId)
        .sort((a, b) => b.activityDate.localeCompare(a.activityDate))
        .slice(0, limitDays)
        .map((d) => ({
          activityDate: d.activityDate,
          lessonsVisited: d.lessonsVisited,
          lessonsCompleted: d.lessonsCompleted,
          quizzesSubmitted: 0,
          practiceSubmitted: 0,
          interviewsPracticed: 0,
          minutesSpent: d.minutesSpent,
        }));
    },

    async getQualifyingActivityDates(userId, timezone) {
      const set = new Set<string>();
      for (const ev of activityEvents) {
        if (
          ev.userId === userId &&
          (ev.type === "LESSON_STARTED" ||
            ev.type === "LESSON_RESUMED" ||
            ev.type === "LESSON_COMPLETED")
        ) {
          set.add(formatDateInTimezone(ev.createdAt, timezone));
        }
      }
      for (const d of dailyActivityRows) {
        if (d.userId === userId && (d.lessonsVisited > 0 || d.lessonsCompleted > 0)) {
          set.add(d.activityDate);
        }
      }
      return Array.from(set);
    },

    async migrateLocalProgress({
      userId,
      timezone,
      now: migNow,
      completedLessonIds,
      inProgressLessonIds,
      bookmarkedLessonIds,
      visitedAtByLessonId,
    }) {
      let importedCompleted = 0;
      let importedInProgress = 0;
      let importedBookmarks = 0;
      let updatedExisting = 0;
      let skippedAlreadySynced = 0;

      for (const lessonId of completedLessonIds) {
        const visitDate = visitedAtByLessonId[lessonId] ?? migNow;
        const existing = progressRows.find(
          (p) => p.userId === userId && p.lessonId === lessonId
        );
        if (!existing) {
          progressRows.push({
            id: nextId("prog"),
            userId,
            lessonId,
            status: "COMPLETED",
            readingProgressPct: 100,
            lastSectionKey: null,
            timeSpentSeconds: 0,
            source: "LOCAL_MIGRATION",
            startedAt: visitDate,
            lastVisitedAt: visitDate,
            lastActivePingAt: null,
            completedAt: visitDate,
          });
          importedCompleted += 1;
        } else if (existing.status !== "COMPLETED") {
          existing.status = "COMPLETED";
          existing.readingProgressPct = 100;
          existing.completedAt = existing.completedAt ?? visitDate;
          if (visitDate < existing.startedAt) existing.startedAt = visitDate;
          if (visitDate > existing.lastVisitedAt) existing.lastVisitedAt = visitDate;
          updatedExisting += 1;
        } else {
          skippedAlreadySynced += 1;
        }
      }

      const completedSet = new Set(completedLessonIds);
      for (const lessonId of inProgressLessonIds) {
        if (completedSet.has(lessonId)) continue;
        const visitDate = visitedAtByLessonId[lessonId] ?? migNow;
        const existing = progressRows.find(
          (p) => p.userId === userId && p.lessonId === lessonId
        );
        if (!existing) {
          progressRows.push({
            id: nextId("prog"),
            userId,
            lessonId,
            status: "IN_PROGRESS",
            readingProgressPct: 10,
            lastSectionKey: null,
            timeSpentSeconds: 0,
            source: "LOCAL_MIGRATION",
            startedAt: visitDate,
            lastVisitedAt: visitDate,
            lastActivePingAt: null,
            completedAt: null,
          });
          importedInProgress += 1;
        } else if (visitDate > existing.lastVisitedAt) {
          existing.lastVisitedAt = visitDate;
          updatedExisting += 1;
        } else {
          skippedAlreadySynced += 1;
        }
      }

      for (const lessonId of bookmarkedLessonIds) {
        const exists = bookmarkRows.some(
          (b) => b.userId === userId && b.lessonId === lessonId
        );
        if (exists) {
          skippedAlreadySynced += 1;
        } else {
          bookmarkRows.push({
            id: nextId("bm"),
            userId,
            lessonId,
            createdAt: migNow,
          });
          importedBookmarks += 1;
        }
      }

      if (importedCompleted > 0 || importedInProgress > 0 || updatedExisting > 0) {
        bumpDailyActivity(userId, formatDateInTimezone(migNow, timezone), {
          visited: importedCompleted + importedInProgress,
          completed: importedCompleted,
        });
      }

      return {
        importedCompleted,
        importedInProgress,
        importedBookmarks,
        updatedExisting,
        skippedAlreadySynced,
      };
    },
  };

  return {
    repo,
    activityEvents,
    progressRows,
    getNow: () => now,
    advanceSeconds: (sec: number) => {
      now = new Date(now.getTime() + sec * 1000);
    },
    setNow: (nextDate: Date) => {
      now = nextDate;
    },
  };
}

// ============================================================================
// 1. Zod Validation Security & Mass-Assignment Tests
// ============================================================================

test("Phase 5 Zod schemas enforce strict inputs and block role/time/userId injection", () => {
  // Reject role/status/permissions tampering on profile update
  assert.equal(
    UpdateProfileSchema.safeParse({ name: "Hacker", role: "ADMIN" }).success,
    false
  );
  assert.equal(
    UpdateProfileSchema.safeParse({ avatarUrl: "javascript:alert(1)" }).success,
    false
  );
  assert.equal(
    UpdateProfileSchema.safeParse({ timezone: "Mars/Olympus_Mons" }).success,
    false
  );
  assert.equal(UpdateProfileSchema.safeParse({}).success, false);

  const validProfile = UpdateProfileSchema.parse({
    name: "Alice Updated",
    timezone: "Asia/Kolkata",
    avatarUrl: "/images/avatar.png",
  });
  assert.equal(validProfile.timezone, "Asia/Kolkata");

  // Reject client-supplied timeSpentSeconds or out-of-range percentages
  assert.equal(
    UpdateLessonProgressSchema.safeParse({ timeSpentSeconds: 99999 }).success,
    false
  );
  assert.equal(
    UpdateLessonProgressSchema.safeParse({ readingProgressPct: 120 }).success,
    false
  );
  assert.equal(
    UpdateLessonProgressSchema.safeParse({
      completed: true,
      readingProgressPct: 100,
    }).success,
    true
  );

  // Reject client userId injection on bookmark & localStorage migration
  assert.equal(
    CreateBookmarkSchema.safeParse({ lessonId: "les_1", userId: "victim" })
      .success,
    false
  );
  assert.equal(
    MigrateLocalProgressSchema.safeParse({
      completedLessons: ["sql/select-basics"],
      userId: "other_user",
    }).success,
    false
  );

  const actQuery = ActivityQuerySchema.parse({ page: "2", limit: "10" });
  assert.equal(actQuery.page, 2);
  assert.equal(actQuery.limit, 10);
});

// ============================================================================
// 2. Profile Tests
// ============================================================================

test("Profile service reads authenticated profile, preserves omitted fields, and returns 404 for missing user", async () => {
  const { repo } = createInMemoryLearnerEnv();
  const profileService = createProfileService({ repo });

  const initial = await profileService.getProfile("user_1");
  assert.equal(initial.email, "alice@example.com");
  assert.equal(initial.profile.targetRole, "Data Analyst");

  const updated = await profileService.updateProfile("user_1", {
    bio: "Updated bio text",
  });
  assert.equal(updated.profile.bio, "Updated bio text");
  assert.equal(updated.profile.targetRole, "Data Analyst"); // Preserved
  assert.equal(updated.preference.dailyGoalMinutes, 20); // Preserved

  await assert.rejects(
    () => profileService.getProfile("missing_user"),
    (err: unknown) => err instanceof AppError && err.statusCode === 404
  );
});

// ============================================================================
// 3. Lesson Progress, Idempotency, Bounded Active Time & Multi-User Isolation
// ============================================================================

test("Progress service manages start/resume/complete idempotently, rejects drafts, and bounds active time", async () => {
  const env = createInMemoryLearnerEnv();
  const progressService = createProgressService({
    repo: env.repo,
    nowProvider: env.getNow,
  });

  // Draft/unpublished lesson is blocked (404)
  await assert.rejects(
    () => progressService.startOrVisitLesson("user_1", "les_draft", {}),
    (err: unknown) => err instanceof AppError && err.statusCode === 404
  );

  // Start les_1 -> IN_PROGRESS + LESSON_STARTED activity
  const startRes = await progressService.startOrVisitLesson("user_1", "les_1", {
    readingProgressPct: 25,
    lastSectionKey: "why",
  });
  assert.equal(startRes.record.status, "IN_PROGRESS");
  assert.equal(startRes.record.readingProgressPct, 25);
  assert.equal(startRes.eventLogged, "LESSON_STARTED");

  // Refreshing within 5s does NOT create duplicate resume activity
  env.advanceSeconds(5);
  const refreshRes = await progressService.startOrVisitLesson("user_1", "les_1", {
    readingProgressPct: 10, // older client value must NOT decrease 25 -> 10
  });
  assert.equal(refreshRes.eventLogged, null);
  assert.equal(refreshRes.record.readingProgressPct, 25);

  // Active reading heartbeat after 45s adds 45s
  env.advanceSeconds(45);
  const hb1 = await progressService.updateLessonProgress("user_1", "les_1", {
    readingProgressPct: 60,
    lastSectionKey: "example",
    activeHeartbeat: true,
  });
  assert.equal(hb1.secondsAdded, 45);
  assert.equal(hb1.record.timeSpentSeconds, 45);

  // Idle tab for 10 minutes adds 0s
  env.advanceSeconds(600);
  const hbIdle = await progressService.updateLessonProgress("user_1", "les_1", {
    activeHeartbeat: true,
  });
  assert.equal(hbIdle.secondsAdded, 0);
  assert.equal(hbIdle.record.timeSpentSeconds, 45);

  // Mark lesson complete -> COMPLETED + LESSON_COMPLETED event
  env.advanceSeconds(20);
  const completed1 = await progressService.updateLessonProgress(
    "user_1",
    "les_1",
    { completed: true }
  );
  assert.equal(completed1.record.status, "COMPLETED");
  assert.equal(completed1.record.readingProgressPct, 100);
  assert.equal(completed1.alreadyCompleted, false);

  // Duplicate completion request is idempotent (no second LESSON_COMPLETED event)
  const completed2 = await progressService.updateLessonProgress(
    "user_1",
    "les_1",
    { completed: true }
  );
  assert.equal(completed2.alreadyCompleted, true);
  assert.equal(
    completed2.record.completedAt,
    completed1.record.completedAt
  );
  assert.equal(
    env.activityEvents.filter(
      (e) => e.userId === "user_1" && e.type === "LESSON_COMPLETED"
    ).length,
    1
  );

  // Reopening a completed lesson does NOT reset COMPLETED status
  const reopened = await progressService.startOrVisitLesson("user_1", "les_1", {
    readingProgressPct: 15,
  });
  assert.equal(reopened.record.status, "COMPLETED");
  assert.equal(reopened.record.readingProgressPct, 100);

  // No duplicate progress rows created for user_1 + les_1
  assert.equal(
    env.progressRows.filter(
      (r) => r.userId === "user_1" && r.lessonId === "les_1"
    ).length,
    1
  );

  // User 2 progress is completely isolated from User 1
  const user2Progress = await progressService.getLessonProgress("user_2", "les_1");
  assert.equal(user2Progress.status, "NOT_STARTED");
});

// ============================================================================
// 4. Bookmarks CRUD, Uniqueness & Cross-User Isolation
// ============================================================================

test("Bookmark service adds, lists, prevents duplicates, and blocks cross-user deletion", async () => {
  const env = createInMemoryLearnerEnv();
  const bookmarkService = createBookmarkService({
    repo: env.repo,
    nowProvider: env.getNow,
  });

  const created = await bookmarkService.addBookmark("user_1", "les_1");
  assert.equal(created.lessonKey, "sql/select-basics");

  // Duplicate bookmark rejected with 409 BOOKMARK_EXISTS
  await assert.rejects(
    () => bookmarkService.addBookmark("user_1", "les_1"),
    (err: unknown) =>
      err instanceof AppError &&
      err.statusCode === 409 &&
      err.code === "BOOKMARK_EXISTS"
  );

  // User 2 cannot see or delete User 1's bookmark
  assert.equal((await bookmarkService.listBookmarks("user_2")).length, 0);
  await assert.rejects(
    () => bookmarkService.removeBookmark("user_2", created.id),
    (err: unknown) => err instanceof AppError && err.statusCode === 403
  );

  // Owner removes bookmark cleanly
  await bookmarkService.removeBookmark("user_1", created.id);
  assert.equal((await bookmarkService.listBookmarks("user_1")).length, 0);
});

// ============================================================================
// 5. Streaks, Timezone Boundaries & Activity Pagination
// ============================================================================

test("Streak calculator handles consecutive days, same-day deduplication, missed days, and timezone boundaries", () => {
  // Dec 1, 20:00 UTC is Dec 2, 01:30 in Asia/Kolkata (+05:30)!
  const utcEvening = new Date("2026-12-01T20:00:00.000Z");
  assert.equal(formatDateInTimezone(utcEvening, "UTC"), "2026-12-01");
  assert.equal(formatDateInTimezone(utcEvening, "Asia/Kolkata"), "2026-12-02");

  // Historical streak of 4 days (Nov 10..13), missed Nov 14, then active Dec 3 + Dec 4 (2 days)
  const now = new Date("2026-12-04T15:00:00.000Z");
  const streak = calculateStreaksFromDates(
    [
      "2026-11-10",
      "2026-11-11",
      "2026-11-12",
      "2026-11-13",
      "2026-12-03",
      "2026-12-03", // duplicate same-day entry ignored
      "2026-12-04",
    ],
    now,
    "UTC"
  );
  assert.equal(streak.currentStreak, 2);
  assert.equal(streak.longestStreak, 4);
  assert.equal(streak.activeToday, true);
  assert.equal(streak.lastActiveDate, "2026-12-04");

  // Yesterday only (before midnight tonight) keeps currentStreak alive
  const activeYesterday = calculateStreaksFromDates(
    ["2026-12-02", "2026-12-03"],
    now,
    "UTC"
  );
  assert.equal(activeYesterday.currentStreak, 2);
  assert.equal(activeYesterday.activeToday, false);

  // Missed yesterday -> currentStreak is 0, longestStreak remains 2
  const missedYesterday = calculateStreaksFromDates(
    ["2026-12-01", "2026-12-02"],
    now,
    "UTC"
  );
  assert.equal(missedYesterday.currentStreak, 0);
  assert.equal(missedYesterday.longestStreak, 2);
});

// ============================================================================
// 6. Dashboard Stats & Cross-User Scoping
// ============================================================================

test("Dashboard service computes real counts, subject percentages, and scopes strictly per learner", async () => {
  const env = createInMemoryLearnerEnv();
  const progressService = createProgressService({
    repo: env.repo,
    nowProvider: env.getNow,
  });
  const bookmarkService = createBookmarkService({
    repo: env.repo,
    nowProvider: env.getNow,
  });
  const dashboardService = createDashboardService({
    repo: env.repo,
    nowProvider: env.getNow,
  });
  const activityService = createActivityService({
    repo: env.repo,
    nowProvider: env.getNow,
  });

  // User 1 completes 1 SQL lesson (of 2 published SQL lessons; draft is excluded) and starts 1 Excel lesson
  await progressService.updateLessonProgress("user_1", "les_1", {
    completed: true,
  });
  await progressService.startOrVisitLesson("user_1", "les_3", {});
  await bookmarkService.addBookmark("user_1", "les_2");

  const statsU1 = await dashboardService.getDashboardStats("user_1");
  assert.equal(statsU1.totalSubjects, 2);
  assert.equal(statsU1.totalPublishedLessons, 3); // Draft lesson excluded!
  assert.equal(statsU1.completedLessons, 1);
  assert.equal(statsU1.inProgressLessons, 1);
  assert.equal(statsU1.notStartedLessons, 1);
  assert.equal(statsU1.overallCompletionPct, 33);
  assert.equal(statsU1.bookmarkCount, 1);
  assert.equal(statsU1.subjectProgress[0].slug, "sql");
  assert.equal(statsU1.subjectProgress[0].completionPct, 50);
  assert.equal(statsU1.streak.currentStreak, 1);

  // Paginated activity retrieval with type filter
  const actCompleted = await activityService.listActivity("user_1", {
    page: 1,
    limit: 10,
    sort: "desc",
    type: "LESSON_COMPLETED",
  });
  assert.equal(actCompleted.items.length, 1);
  assert.equal(actCompleted.items[0].lessonKey, "sql/select-basics");

  // User 2 sees 0 progress
  const statsU2 = await dashboardService.getDashboardStats("user_2");
  assert.equal(statsU2.completedLessons, 0);
  assert.equal(statsU2.overallCompletionPct, 0);
  assert.equal(statsU2.bookmarkCount, 0);
});

// ============================================================================
// 7. LocalStorage Migration, Invalid Keys, Merge Precedence & Retry Safety
// ============================================================================

test("LocalStorage migration imports valid progress, preserves server completions, and retries idempotently", async () => {
  const env = createInMemoryLearnerEnv();
  const progressService = createProgressService({
    repo: env.repo,
    nowProvider: env.getNow,
  });

  // Server already has les_1 COMPLETED
  await progressService.updateLessonProgress("user_1", "les_1", {
    completed: true,
  });

  // Local storage has les_1 as stale IN_PROGRESS, les_2 as COMPLETED, bookmark les_3, plus an invalid/draft key
  const mig1 = await progressService.migrateLocalProgress("user_1", {
    completedLessons: ["sql/joins-guide", "sql/draft-topic"],
    inProgressLessons: ["sql/select-basics"],
    savedLessons: ["excel/xlookup", "nonexistent/foo"],
    recentLessons: [
      { key: "sql/joins-guide", visitedAt: "2026-12-03T10:00:00.000Z" },
    ],
    lastVisitedKey: "sql/joins-guide",
  });

  assert.equal(mig1.importedCompleted, 1); // les_2 imported
  assert.equal(mig1.importedInProgress, 0); // les_1 NOT downgraded!
  assert.equal(mig1.importedBookmarks, 1); // les_3 bookmarked
  assert.deepEqual(mig1.skippedInvalidKeys.sort(), [
    "nonexistent/foo",
    "sql/draft-topic",
  ]);

  // Verify server preserved les_1 COMPLETED and imported les_2 COMPLETED
  const overview = await progressService.getOverview("user_1");
  assert.deepEqual(overview.completedLessons.sort(), [
    "sql/joins-guide",
    "sql/select-basics",
  ]);
  assert.deepEqual(overview.savedLessons, ["excel/xlookup"]);

  // Retry migration -> completely idempotent (0 new imports)
  const mig2 = await progressService.migrateLocalProgress("user_1", {
    completedLessons: ["sql/joins-guide"],
    inProgressLessons: ["sql/select-basics"],
    savedLessons: ["excel/xlookup"],
    recentLessons: [],
    lastVisitedKey: "sql/joins-guide",
  });
  assert.equal(mig2.importedCompleted, 0);
  assert.equal(mig2.importedInProgress, 0);
  assert.equal(mig2.importedBookmarks, 0);
});
