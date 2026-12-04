import { LearnerProgress } from "@/utils/types";
import type { LearnerProgressOverviewDto } from "@/types/learning";

const STORAGE_KEY = "datapath_learner_progress_v1";
const BACKUP_STORAGE_KEY = "datapath_learner_progress_backup_v1";
const MIGRATION_MARKER_PREFIX = "datapath_learner_progress_migrated_v1:";

export const DEFAULT_PROGRESS: LearnerProgress = {
  completedLessons: [],
  inProgressLessons: [],
  savedLessons: [],
  recentLessons: [],
  quizScores: {},
  solvedChallenges: [],
  completedProjects: [],
  practicedInterviews: [],
  lastVisitedKey: null,
};

export interface LocalProgressBackup {
  backedUpAt: string;
  progress: LearnerProgress;
}

export interface ServerAssessmentExtras {
  quizScores?: Record<
    string,
    { score: number; total: number; passed: boolean }
  >;
  solvedChallenges?: string[];
  completedProjects?: string[];
  practicedInterviews?: string[];
}

export function sanitizeLearnerProgress(
  raw: Partial<LearnerProgress> | null | undefined
): LearnerProgress {
  if (!raw || typeof raw !== "object") {
    return { ...DEFAULT_PROGRESS };
  }

  const sanitizeStringArray = (val: unknown): string[] =>
    Array.isArray(val)
      ? Array.from(
          new Set(val.filter((item): item is string => typeof item === "string"))
        )
      : [];

  const quizScores: LearnerProgress["quizScores"] = {};
  if (raw.quizScores && typeof raw.quizScores === "object") {
    for (const [k, entry] of Object.entries(raw.quizScores)) {
      if (
        entry &&
        typeof entry === "object" &&
        typeof entry.score === "number" &&
        typeof entry.total === "number" &&
        typeof entry.passed === "boolean"
      ) {
        quizScores[k] = {
          score: entry.score,
          total: entry.total,
          passed: entry.passed,
        };
      }
    }
  }

  return {
    completedLessons: sanitizeStringArray(raw.completedLessons),
    inProgressLessons: sanitizeStringArray(raw.inProgressLessons),
    savedLessons: sanitizeStringArray(raw.savedLessons),
    recentLessons: Array.isArray(raw.recentLessons)
      ? raw.recentLessons.filter(
          (item): item is { key: string; visitedAt: string } =>
            Boolean(
              item &&
                typeof item === "object" &&
                typeof item.key === "string" &&
                typeof item.visitedAt === "string"
            )
        )
      : [],
    quizScores,
    solvedChallenges: sanitizeStringArray(raw.solvedChallenges),
    completedProjects: sanitizeStringArray(raw.completedProjects),
    practicedInterviews: sanitizeStringArray(raw.practicedInterviews),
    lastVisitedKey:
      typeof raw.lastVisitedKey === "string" ? raw.lastVisitedKey : null,
  };
}

/**
 * Pure helper mapping backend progress overview + engagement extras onto LearnerProgress.
 * Starts strictly from DEFAULT_PROGRESS so signed-in sessions NEVER inherit another
 * user's or guest's stale localStorage state.
 */
export function mergeServerOverviewState(
  overview: LearnerProgressOverviewDto,
  extras?: ServerAssessmentExtras
): LearnerProgress {
  return {
    ...DEFAULT_PROGRESS,
    completedLessons: [...overview.completedLessons],
    inProgressLessons: [...overview.inProgressLessons],
    savedLessons: [...overview.savedLessons],
    recentLessons: [...overview.recentLessons],
    lastVisitedKey: overview.lastVisitedKey,
    quizScores: extras?.quizScores ? { ...extras.quizScores } : {},
    solvedChallenges: extras?.solvedChallenges
      ? [...extras.solvedChallenges]
      : [],
    completedProjects: extras?.completedProjects
      ? [...extras.completedProjects]
      : [],
    practicedInterviews: extras?.practicedInterviews
      ? [...extras.practicedInterviews]
      : [],
  };
}

export function buildMigrationPayload(progress: LearnerProgress) {
  return {
    completedLessons: progress.completedLessons,
    inProgressLessons: progress.inProgressLessons,
    savedLessons: progress.savedLessons,
    recentLessons: progress.recentLessons,
    lastVisitedKey: progress.lastVisitedKey,
  };
}

/**
 * Storage service abstraction.
 * Stores guest/offline progress in localStorage and provides safe backup &
 * migration-marker helpers for PostgreSQL synchronization when signed in.
 */
export const progressService = {
  load(): LearnerProgress {
    if (typeof window === "undefined") return { ...DEFAULT_PROGRESS };
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...DEFAULT_PROGRESS };
      const parsed = JSON.parse(raw) as Partial<LearnerProgress>;
      return sanitizeLearnerProgress(parsed);
    } catch {
      return { ...DEFAULT_PROGRESS };
    }
  },

  save(progress: LearnerProgress): void {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore quota errors gracefully
    }
  },

  reset(): LearnerProgress {
    if (typeof window !== "undefined") {
      try {
        window.localStorage.removeItem(STORAGE_KEY);
      } catch {
        // Ignore storage errors
      }
    }
    return { ...DEFAULT_PROGRESS };
  },

  hasMeaningfulLocalProgress(progress: LearnerProgress): boolean {
    return (
      progress.completedLessons.length > 0 ||
      progress.inProgressLessons.length > 0 ||
      progress.savedLessons.length > 0 ||
      progress.recentLessons.length > 0 ||
      progress.lastVisitedKey !== null
    );
  },

  backupLocalProgress(progress: LearnerProgress): void {
    if (typeof window === "undefined") return;
    if (!this.hasMeaningfulLocalProgress(progress)) return;
    try {
      const existingRaw = window.localStorage.getItem(BACKUP_STORAGE_KEY);
      if (!existingRaw) {
        const snapshot: LocalProgressBackup = {
          backedUpAt: new Date().toISOString(),
          progress: sanitizeLearnerProgress(progress),
        };
        window.localStorage.setItem(
          BACKUP_STORAGE_KEY,
          JSON.stringify(snapshot)
        );
      }
    } catch {
      // Ignore storage quota errors
    }
  },

  loadBackup(): LocalProgressBackup | null {
    if (typeof window === "undefined") return null;
    try {
      const raw = window.localStorage.getItem(BACKUP_STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as Partial<LocalProgressBackup>;
      if (!parsed || !parsed.progress) return null;
      return {
        backedUpAt:
          typeof parsed.backedUpAt === "string"
            ? parsed.backedUpAt
            : new Date().toISOString(),
        progress: sanitizeLearnerProgress(parsed.progress),
      };
    } catch {
      return null;
    }
  },

  hasCompletedMigration(userId: string): boolean {
    if (typeof window === "undefined" || !userId) return false;
    try {
      return Boolean(
        window.localStorage.getItem(`${MIGRATION_MARKER_PREFIX}${userId}`)
      );
    } catch {
      return false;
    }
  },

  markMigrationVerified(userId: string): void {
    if (typeof window === "undefined" || !userId) return;
    try {
      window.localStorage.setItem(
        `${MIGRATION_MARKER_PREFIX}${userId}`,
        new Date().toISOString()
      );
    } catch {
      // Ignore storage quota errors
    }
  },
};
