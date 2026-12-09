"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { apiClient, getApiErrorMessage } from "@/lib/apiClient";
import {
  STUDY_TRACKS,
  normalizeStudyTrack,
  type StudyTrackId,
} from "@/lib/studyTracks";

interface StudyTrackContextValue {
  studyTrack: StudyTrackId | null;
  isLoadingTrack: boolean;
  needsSelection: boolean;
  isSavingTrack: boolean;
  selectStudyTrack: (track: StudyTrackId) => Promise<void>;
}

const StudyTrackContext = createContext<StudyTrackContextValue>({
  studyTrack: null,
  isLoadingTrack: false,
  needsSelection: false,
  isSavingTrack: false,
  selectStudyTrack: async () => {},
});

export function StudyTrackProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isLoading: authLoading, setUser } = useAuth();
  const toast = useToast();
  const [isSavingTrack, setIsSavingTrack] = useState(false);

  const studyTrack = useMemo(
    () => normalizeStudyTrack(user?.preference?.preferredTrack),
    [user?.preference?.preferredTrack]
  );

  const selectStudyTrack = useCallback(
    async (track: StudyTrackId) => {
      if (!user || isSavingTrack) return;
      setIsSavingTrack(true);
      try {
        await apiClient.patch("/api/profile", { preferredTrack: track });
        setUser((prev) =>
          prev
            ? {
                ...prev,
                preference: prev.preference
                  ? { ...prev.preference, preferredTrack: track }
                  : {
                      dailyGoalMinutes: 20,
                      preferredSqlDialect: null,
                      preferredTrack: track,
                      inAppToasts: true,
                      emailAchievementAlerts: true,
                      emailWeeklyDigest: false,
                    },
              }
            : prev
        );
        toast.success(
          `Your workspace is now tailored for ${STUDY_TRACKS[track].label}. You can switch anytime in Profile.`,
          `${STUDY_TRACKS[track].label} Track Selected`
        );
      } catch (err) {
        toast.error(
          getApiErrorMessage(err, "Could not save your study track."),
          "Save Failed"
        );
      } finally {
        setIsSavingTrack(false);
      }
    },
    [user, isSavingTrack, setUser, toast]
  );

  const needsSelection = Boolean(user && !authLoading && !studyTrack);

  const value = useMemo<StudyTrackContextValue>(
    () => ({
      studyTrack,
      isLoadingTrack: authLoading,
      needsSelection,
      isSavingTrack,
      selectStudyTrack,
    }),
    [studyTrack, authLoading, needsSelection, isSavingTrack, selectStudyTrack]
  );

  return (
    <StudyTrackContext.Provider value={value}>
      {children}
    </StudyTrackContext.Provider>
  );
}

export function useStudyTrack(): StudyTrackContextValue {
  return useContext(StudyTrackContext);
}
