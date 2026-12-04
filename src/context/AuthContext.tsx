"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { useRouter } from "next/navigation";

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
    emailAchievementAlerts: boolean;
    emailWeeklyDigest: boolean;
    inAppToasts: boolean;
  } | null;
}

interface AuthContextValue {
  user: SessionUser | null;
  isLoading: boolean;
  refreshSession: () => Promise<SessionUser | null>;
  setUser: React.Dispatch<React.SetStateAction<SessionUser | null>>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  isLoading: true,
  refreshSession: async () => null,
  setUser: () => {},
  logout: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshSession = useCallback(async (): Promise<SessionUser | null> => {
    try {
      const res = await fetch("/api/auth/session", {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      });
      if (!res.ok) {
        setUser(null);
        return null;
      }
      const data = (await res.json()) as {
        authenticated: boolean;
        user: SessionUser | null;
      };
      const resolved = data.authenticated ? data.user : null;
      setUser(resolved);
      return resolved;
    } catch {
      setUser(null);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    fetch("/api/auth/session", {
      method: "GET",
      credentials: "include",
      cache: "no-store",
    })
      .then(async (res) => {
        if (!res.ok) return null;
        const data = (await res.json()) as {
          authenticated: boolean;
          user: SessionUser | null;
        };
        return data.authenticated ? data.user : null;
      })
      .catch(() => null)
      .then((resolved) => {
        if (!cancelled) {
          setUser(resolved);
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const logout = useCallback(async () => {
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });
    } finally {
      setUser(null);
      router.push("/");
      router.refresh();
    }
  }, [router]);

  return (
    <AuthContext.Provider
      value={{ user, isLoading, refreshSession, setUser, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
