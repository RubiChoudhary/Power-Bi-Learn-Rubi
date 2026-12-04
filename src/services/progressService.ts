import { LearnerProgress } from "@/utils/types";

const STORAGE_KEY = "datapath_learner_progress_v1";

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

/**
 * Storage service abstraction.
 * Currently backed by localStorage; structured as async-compatible
 * so a future backend API / database adapter can drop in cleanly.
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
};
