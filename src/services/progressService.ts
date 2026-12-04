import { LearnerProgress } from "@/utils/types";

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

/**
 * Storage service abstraction.
 * Stores guest/offline progress in localStorage and provides safe backup &
 * migration-marker helpers for PostgreSQL synchronization when signed in.
 */
export const progressService = {
  load(): LearnerProgress {
    if (typeof window === "undefined") return DEFAULT_PROGRESS;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return DEFAULT_PROGRESS;
      const parsed = JSON.parse(raw) as Partial<LearnerProgress>;
      return {
        ...DEFAULT_PROGRESS,
        ...parsed,
        completedLessons: Array.isArray(parsed.completedLessons)
          ? parsed.completedLessons
          : [],
        inProgressLessons: Array.isArray(parsed.inProgressLessons)
          ? parsed.inProgressLessons
          : [],
        savedLessons: Array.isArray(parsed.savedLessons)
          ? parsed.savedLessons
          : [],
        recentLessons: Array.isArray(parsed.recentLessons)
          ? parsed.recentLessons
          : [],
        practicedInterviews: Array.isArray(parsed.practicedInterviews)
          ? parsed.practicedInterviews
          : [],
      };
    } catch {
      return DEFAULT_PROGRESS;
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
      window.localStorage.removeItem(STORAGE_KEY);
    }
    return DEFAULT_PROGRESS;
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
    try {
      const existingRaw = window.localStorage.getItem(BACKUP_STORAGE_KEY);
      if (!existingRaw) {
        const snapshot: LocalProgressBackup = {
          backedUpAt: new Date().toISOString(),
          progress,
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
