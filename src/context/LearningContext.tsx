"use client";

import React, { createContext, useCallback, useEffect, useState } from "react";
import { LearnerProgress } from "@/utils/types";
import { DEFAULT_PROGRESS, progressService } from "@/services/progressService";

interface LearningContextValue {
  progress: LearnerProgress;
  isHydrated: boolean;
  markVisited: (lessonKey: string) => void;
  toggleComplete: (lessonKey: string) => void;
  toggleSaved: (lessonKey: string) => void;
  recordQuizScore: (lessonKey: string, score: number, total: number) => void;
  markChallengeSolved: (challengeId: string) => void;
  toggleProjectComplete: (slug: string) => void;
  toggleInterviewPracticed: (questionId: string) => void;
  resetProgress: () => void;
}

export const LearningContext = createContext<LearningContextValue>({
  progress: DEFAULT_PROGRESS,
  isHydrated: false,
  markVisited: () => {},
  toggleComplete: () => {},
  toggleSaved: () => {},
  recordQuizScore: () => {},
  markChallengeSolved: () => {},
  toggleProjectComplete: () => {},
  toggleInterviewPracticed: () => {},
  resetProgress: () => {},
});

export function LearningProvider({ children }: { children: React.ReactNode }) {
  const [progress, setProgress] = useState<LearnerProgress>(DEFAULT_PROGRESS);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    const loaded = progressService.load();
    setProgress(loaded);
    setIsHydrated(true);
  }, []);

  const updateAndPersist = useCallback(
    (updater: (prev: LearnerProgress) => LearnerProgress) => {
      setProgress((prev) => {
        const next = updater(prev);
        progressService.save(next);
        return next;
      });
    },
    []
  );

  const markVisited = useCallback(
    (lessonKey: string) => {
      updateAndPersist((prev) => {
        const filteredRecent = prev.recentLessons.filter((item) => item.key !== lessonKey);
        const recentLessons = [
          { key: lessonKey, visitedAt: new Date().toISOString() },
          ...filteredRecent,
        ].slice(0, 8);

        const isCompleted = prev.completedLessons.includes(lessonKey);
        const inProgressLessons =
          isCompleted || prev.inProgressLessons.includes(lessonKey)
            ? prev.inProgressLessons
            : [lessonKey, ...prev.inProgressLessons];

        return {
          ...prev,
          lastVisitedKey: lessonKey,
          recentLessons,
          inProgressLessons,
        };
      });
    },
    [updateAndPersist]
  );

  const toggleComplete = useCallback(
    (lessonKey: string) => {
      updateAndPersist((prev) => {
        const exists = prev.completedLessons.includes(lessonKey);
        const completedLessons = exists
          ? prev.completedLessons.filter((k) => k !== lessonKey)
          : [...prev.completedLessons, lessonKey];
        const inProgressLessons = exists
          ? prev.inProgressLessons
          : prev.inProgressLessons.filter((k) => k !== lessonKey);

        return {
          ...prev,
          completedLessons,
          inProgressLessons,
        };
      });
    },
    [updateAndPersist]
  );

  const toggleSaved = useCallback(
    (lessonKey: string) => {
      updateAndPersist((prev) => {
        const exists = prev.savedLessons.includes(lessonKey);
        const savedLessons = exists
          ? prev.savedLessons.filter((k) => k !== lessonKey)
          : [...prev.savedLessons, lessonKey];
        return {
          ...prev,
          savedLessons,
        };
      });
    },
    [updateAndPersist]
  );

  const recordQuizScore = useCallback(
    (lessonKey: string, score: number, total: number) => {
      updateAndPersist((prev) => ({
        ...prev,
        quizScores: {
          ...prev.quizScores,
          [lessonKey]: {
            score,
            total,
            passed: total > 0 && score / total >= 0.6,
          },
        },
      }));
    },
    [updateAndPersist]
  );

  const markChallengeSolved = useCallback(
    (challengeId: string) => {
      updateAndPersist((prev) => {
        if (prev.solvedChallenges.includes(challengeId)) return prev;
        return {
          ...prev,
          solvedChallenges: [...prev.solvedChallenges, challengeId],
        };
      });
    },
    [updateAndPersist]
  );

  const toggleProjectComplete = useCallback(
    (slug: string) => {
      updateAndPersist((prev) => {
        const exists = prev.completedProjects.includes(slug);
        const completedProjects = exists
          ? prev.completedProjects.filter((s) => s !== slug)
          : [...prev.completedProjects, slug];
        return {
          ...prev,
          completedProjects,
        };
      });
    },
    [updateAndPersist]
  );

  const toggleInterviewPracticed = useCallback(
    (questionId: string) => {
      updateAndPersist((prev) => {
        const list = prev.practicedInterviews || [];
        const exists = list.includes(questionId);
        const practicedInterviews = exists
          ? list.filter((id) => id !== questionId)
          : [...list, questionId];
        return {
          ...prev,
          practicedInterviews,
        };
      });
    },
    [updateAndPersist]
  );

  const resetProgress = useCallback(() => {
    const fresh = progressService.reset();
    setProgress(fresh);
  }, []);

  return (
    <LearningContext.Provider
      value={{
        progress,
        isHydrated,
        markVisited,
        toggleComplete,
        toggleSaved,
        recordQuizScore,
        markChallengeSolved,
        toggleProjectComplete,
        toggleInterviewPracticed,
        resetProgress,
      }}
    >
      {children}
    </LearningContext.Provider>
  );
}
