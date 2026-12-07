"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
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
  const { user, isLoading: authLoading } = useAuth();
  const toast = useToast();

  const [studyTrack, setStudyTrack] = useState<StudyTrackId | null>(null);
  const [isLoadingTrack, setIsLoadingTrack] = useState(false);
  const [hasLoadedProfile, setHasLoadedProfile] = useState(false);
  const [isSavingTrack, setIsSavingTrack] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      setStudyTrack(null);
      setHasLoadedProfile(false);
      setIsLoadingTrack(false);
      return;
    }

    const controller = new AbortController();
    setIsLoadingTrack(true);
    setHasLoadedProfile(false);

    apiClient
      .get<{ preferredTrack?: string | null }>("/api/profile", {
        signal: controller.signal,
        skipUnauthorizedHandler: true,
      })
      .then((profile) => {
        if (controller.signal.aborted) return;
        setStudyTrack(normalizeStudyTrack(profile?.preferredTrack));
        setHasLoadedProfile(true);
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setHasLoadedProfile(false);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoadingTrack(false);
        }
      });

    return () => {
      controller.abort();
    };
  }, [user, authLoading]);

  const selectStudyTrack = useCallback(
    async (track: StudyTrackId) => {
      if (!user || isSavingTrack) return;
      setIsSavingTrack(true);
      try {
        await apiClient.patch("/api/profile", { preferredTrack: track });
        setStudyTrack(track);
        setHasLoadedProfile(true);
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
    [user, isSavingTrack, toast]
  );

  const needsSelection = Boolean(
    user && !authLoading && !isLoadingTrack && hasLoadedProfile && !studyTrack
  );

  const value = useMemo<StudyTrackContextValue>(
    () => ({
      studyTrack,
      isLoadingTrack,
      needsSelection,
      isSavingTrack,
      selectStudyTrack,
    }),
    [studyTrack, isLoadingTrack, needsSelection, isSavingTrack, selectStudyTrack]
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
