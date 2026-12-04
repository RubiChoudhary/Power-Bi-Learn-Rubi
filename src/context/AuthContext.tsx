"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import { apiClient, registerUnauthorizedHandler } from "@/lib/apiClient";

export type AuthRole = "LEARNER" | "CONTENT_EDITOR" | "ADMIN";
export type AuthAccountStatus = "ACTIVE" | "SUSPENDED";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: AuthRole;
  status: AuthAccountStatus;
  emailVerifiedAt: string | null;
  createdAt: string;
  profile: {
    bio: string | null;
    targetRole: string | null;
    experienceLevel: "Beginner" | "Intermediate" | "Advanced" | null;
    avatarUrl: string | null;
    timezone: string;
  } | null;
  preference: {
    dailyGoalMinutes: number;
    preferredSqlDialect: string | null;
    preferredTrack: string | null;
    inAppToasts: boolean;
    inAppAchievementAlerts?: boolean;
    emailAchievementAlerts: boolean;
    emailMilestoneAlerts?: boolean;
    emailStreakReminders?: boolean;
    emailWeeklyDigest: boolean;
    emailProductAnnouncements?: boolean;
  } | null;
}

interface SessionResponse {
  authenticated: boolean;
  user: SessionUser | null;
}

interface AuthContextValue {
  user: SessionUser | null;
  isLoading: boolean;
  sessionExpiredNotice: string | null;
  dismissSessionExpiredNotice: () => void;
  refreshSession: () => Promise<SessionUser | null>;
  setUser: React.Dispatch<React.SetStateAction<SessionUser | null>>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  isLoading: true,
  sessionExpiredNotice: null,
  dismissSessionExpiredNotice: () => {},
  refreshSession: async () => null,
  setUser: () => {},
  logout: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [sessionExpiredNotice, setSessionExpiredNotice] = useState<string | null>(
    null
  );
  const userRef = useRef<SessionUser | null>(null);

  useEffect(() => {
    userRef.current = user;
  }, [user]);

  const dismissSessionExpiredNotice = useCallback(() => {
    setSessionExpiredNotice(null);
  }, []);

  const refreshSession = useCallback(async (): Promise<SessionUser | null> => {
    try {
      const data = await apiClient.get<SessionResponse>("/api/auth/session", {
        skipUnauthorizedHandler: true,
      });
      const resolved = data.authenticated ? data.user : null;
      setUser(resolved);
      if (resolved) {
        setSessionExpiredNotice(null);
      }
      return resolved;
    } catch {
      setUser(null);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    apiClient
      .get<SessionResponse>("/api/auth/session", {
        signal: controller.signal,
        skipUnauthorizedHandler: true,
      })
      .then((data) => (data.authenticated ? data.user : null))
      .catch(() => null)
      .then((resolved) => {
        if (!controller.signal.aborted) {
          setUser(resolved);
          setIsLoading(false);
        }
      });

    return () => {
      controller.abort();
    };
  }, []);

  useEffect(() => {
    return registerUnauthorizedHandler(() => {
      if (userRef.current) {
        setUser(null);
        setSessionExpiredNotice(
          "Your session expired. Please sign in again to continue syncing."
        );
      }
    });
  }, []);

  const logout = useCallback(async () => {
    try {
      await apiClient.post("/api/auth/logout", undefined, {
        skipUnauthorizedHandler: true,
      });
    } catch {
      // Clear local session state even if network failed during sign-out
    } finally {
      setUser(null);
      setSessionExpiredNotice(null);
      router.push("/");
      router.refresh();
    }
  }, [router]);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        sessionExpiredNotice,
        dismissSessionExpiredNotice,
        refreshSession,
        setUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
