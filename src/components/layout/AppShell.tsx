"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  IconAward,
  IconBook,
  IconBriefcase,
  IconHome,
  IconInterview,
  IconSearch,
  IconTerminal,
} from "@/components/common/Icons";
import { useLearningProgress } from "@/hooks/useLearningProgress";
import { useAuth } from "@/context/AuthContext";
import { useStudyTrack } from "@/context/StudyTrackContext";
import { apiClient, getApiErrorMessage } from "@/lib/apiClient";
import {
  STUDY_TRACKS,
  partitionSubjectsByTrack,
  type StudyTrackId,
} from "@/lib/studyTracks";
import { LevelBadge } from "@/components/common/LevelBadge";
import { NotificationBell } from "@/components/layout/NotificationBell";
import type { LessonSummaryDto, SubjectSummaryDto } from "@/types/curriculum";
import { isPublicPagePath } from "@/lib/publicRoutes";

const NAV_ITEMS = [
  { href: "/", label: "Dashboard", icon: IconHome },
  { href: "/library", label: "Learning Library", icon: IconBook },
  { href: "/practice", label: "Practice Zone", icon: IconTerminal },
  { href: "/interviews", label: "Interview Prep", icon: IconInterview },
  { href: "/projects", label: "Portfolio Projects", icon: IconBriefcase },
  { href: "/achievements", label: "Achievements", icon: IconAward },
];

function DesktopNavLinks({
  subjects,
  studyTrack,
  jsLessons,
}: {
  subjects: SubjectSummaryDto[];
  studyTrack: StudyTrackId | null;
  jsLessons: LessonSummaryDto[];
}) {
  const pathname = usePathname();
  const { primaryLabel, secondaryLabel, primary, secondary } = useMemo(
    () => partitionSubjectsByTrack(subjects, studyTrack),
    [subjects, studyTrack]
  );

  const renderJsTopicsGroup = () => {
    if (jsLessons.length === 0) return null;
    return (
      <div className="pt-5 px-2">
        <p className="text-[11px] uppercase tracking-wider text-amber-300 font-semibold mb-2">
          JavaScript Topics ({jsLessons.length})
        </p>
        <div className="space-y-0.5">
          {jsLessons.map((lesson) => {
            const href = `/library/javascript/${lesson.slug}`;
            const active = pathname === href;
            return (
              <Link
                key={lesson.id}
                href={href}
                className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs transition-colors ${
                  active
                    ? "bg-white/15 text-white font-semibold"
                    : "text-slate-300 hover:bg-white/5 hover:text-white"
                }`}
              >
                <span className="truncate">{lesson.title}</span>
                <span className="w-2 h-2 rounded-full shrink-0 bg-amber-400" />
              </Link>
            );
          })}
        </div>
      </div>
    );
  };

  const renderSubjectGroup = (title: string, items: SubjectSummaryDto[]) => {
    if (items.length === 0) return null;
    return (
      <div className="pt-5 px-2">
        <p className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold mb-2">
          {title}
        </p>
        <div className="space-y-0.5">
          {items.map((sub) => {
            const active = pathname.startsWith(`/library/${sub.slug}`);
            return (
              <Link
                key={sub.id}
                href={`/library/${sub.slug}`}
                className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs transition-colors ${
                  active
                    ? "bg-white/15 text-white font-semibold"
                    : "text-slate-300 hover:bg-white/5 hover:text-white"
                }`}
              >
                <span className="truncate">{sub.shortTitle}</span>
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: sub.accentColor }}
                />
              </Link>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const active =
          item.href === "/"
            ? pathname === "/"
            : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
              active
                ? "bg-emerald-500 text-white shadow-sm"
                : "text-slate-300 hover:bg-white/10 hover:text-white"
            }`}
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span>{item.label}</span>
          </Link>
        );
      })}

      {studyTrack === "javascript" && jsLessons.length > 0
        ? renderJsTopicsGroup()
        : renderSubjectGroup(primaryLabel, primary)}
      {renderSubjectGroup(secondaryLabel, secondary)}
    </nav>
  );
}

function MobileNavLinks({ onNavigate }: { onNavigate: () => void }) {
  const pathname = usePathname();
  return (
    <nav className="mt-4 space-y-1">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const active =
          item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium ${
              active
                ? "bg-emerald-500 text-white"
                : "text-slate-300 hover:bg-white/10"
            }`}
          >
            <Icon className="w-4 h-4" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const isPublicRoute = isPublicPagePath(pathname);
  const {
    progress,
    streak,
    syncNotice,
    syncError,
    migrationFailed,
    isSyncing,
    achievementToasts,
    dismissSyncNotice,
    dismissAchievementToast,
    retryMigration,
  } = useLearningProgress();
  const {
    user,
    isLoading: authLoading,
    sessionExpiredNotice,
    dismissSessionExpiredNotice,
    logout,
  } = useAuth();
  const { studyTrack, needsSelection, isSavingTrack, selectStudyTrack } =
    useStudyTrack();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [showTrackPicker, setShowTrackPicker] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    setMounted(true);
  }, []);
  const [searchFocused, setSearchFocused] = useState(false);

  const [subjects, setSubjects] = useState<SubjectSummaryDto[]>([]);
  const [jsLessons, setJsLessons] = useState<LessonSummaryDto[]>([]);
  const [searchResults, setSearchResults] = useState<LessonSummaryDto[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !user && !isPublicRoute) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    }
  }, [authLoading, user, isPublicRoute, pathname, router]);

  useEffect(() => {
    if (!user) return;

    const controller = new AbortController();
    apiClient
      .get<SubjectSummaryDto[]>("/api/subjects?limit=50&sort=order&order=asc", {
        signal: controller.signal,
        skipUnauthorizedHandler: true,
      })
      .then((data) => {
        if (!controller.signal.aborted && Array.isArray(data)) {
          setSubjects(data);
        }
      })
      .catch(() => {});
    return () => {
      controller.abort();
    };
  }, [user]);

  useEffect(() => {
    if (!user || studyTrack !== "javascript") {
      setJsLessons([]);
      return;
    }

    const controller = new AbortController();
    apiClient
      .get<{ lessons: LessonSummaryDto[] }>(
        "/api/subjects/javascript/lessons?limit=50&sort=order&order=asc",
        { signal: controller.signal, skipUnauthorizedHandler: true }
      )
      .then((data) => {
        if (!controller.signal.aborted && Array.isArray(data?.lessons)) {
          setJsLessons(data.lessons);
        }
      })
      .catch(() => {});
    return () => {
      controller.abort();
    };
  }, [user, studyTrack]);

  useEffect(() => {
    const q = searchQuery.trim();
    if (!user || !q) return;

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const data = await apiClient.get<LessonSummaryDto[]>(
          `/api/lessons?search=${encodeURIComponent(q)}&limit=7&sort=order&order=asc`,
          { signal: controller.signal, skipUnauthorizedHandler: true }
        );
        if (controller.signal.aborted) return;
        setSearchResults(Array.isArray(data) ? data : []);
        setSearchError(null);
      } catch (err) {
        if (!controller.signal.aborted) {
          setSearchError(getApiErrorMessage(err, "Search failed."));
          setSearchResults([]);
        }
      } finally {
        if (!controller.signal.aborted) setSearchLoading(false);
      }
    }, 220);

    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [searchQuery, user]);

  const initials = user?.name
    ? user.name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? "")
        .join("")
    : "";

  const visibleSubjects = useMemo(
    () => (user ? subjects : []),
    [user, subjects]
  );
  const completedCount = progress.completedLessons.length;
  const totalCount = useMemo(
    () => visibleSubjects.reduce((sum, s) => sum + s.lessonCount, 0),
    [visibleSubjects]
  );
  const pct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-[#0B1F3A] text-white border-r border-slate-800 z-30">
        <div className="flex items-center gap-3 px-6 h-16 border-b border-white/10">
          <img src="/icons/datapath-logo.svg" alt="Skill Bloom" className="w-9 h-9 rounded-lg" />
          <div>
            <span className="font-bold text-lg tracking-tight text-white">Skill Bloom</span>
            <p className="text-[11px] text-emerald-300 font-medium leading-none">
              Learn, Practice &amp; Grow
            </p>
          </div>
        </div>

        <Suspense fallback={<div className="flex-1" />}>
          <DesktopNavLinks
            subjects={visibleSubjects}
            studyTrack={studyTrack}
            jsLessons={jsLessons}
          />
        </Suspense>

        <div className="p-4 m-3 rounded-xl bg-white/5 border border-white/10">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="text-slate-300 font-medium">Overall Progress</span>
            <span className="text-emerald-400 font-bold">{pct}%</span>
          </div>
          <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-400 rounded-full transition-all duration-500"
              style={{ width: `${pct}%` }}
            />
          </div>
          <p className="text-[11px] text-slate-400 mt-2">
            {completedCount} of {totalCount} topics mastered
          </p>
          {mounted && user && streak && (
            <div className="mt-2.5 pt-2.5 border-t border-white/10 flex items-center justify-between text-[11px]">
              <span className="text-slate-300">Learning Streak</span>
              <span className="font-bold text-amber-300">
                {streak.currentStreak} day{streak.currentStreak === 1 ? "" : "s"}
              </span>
            </div>
          )}
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-[#0B1F3A] text-white flex flex-col h-full z-10 p-4 overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <img src="/icons/datapath-logo.svg" alt="Skill Bloom" className="w-8 h-8 rounded-lg" />
                <div>
                  <span className="font-bold text-base block leading-tight">Skill Bloom</span>
                  <span className="text-[10px] text-emerald-300 font-medium block leading-none">Learn, Practice &amp; Grow</span>
                </div>
              </div>
              <button
                onClick={() => setMobileOpen(false)}
                className="p-1.5 rounded-lg text-slate-300 hover:bg-white/10"
                aria-label="Close menu"
              >
                ✕
              </button>
            </div>
            <Suspense fallback={null}>
              <MobileNavLinks onNavigate={() => setMobileOpen(false)} />
            </Suspense>

            <div className="mt-6 pt-4 border-t border-white/10 space-y-2">
              {user ? (
                <>
                  <Link
                    href="/profile"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-white/10 text-xs font-semibold text-white"
                  >
                    <span className="w-7 h-7 rounded-full bg-emerald-500 text-[#061326] font-bold flex items-center justify-center shrink-0">
                      {initials || "U"}
                    </span>
                    <span className="truncate">{user.name}</span>
                  </Link>
                  {(user.role === "CONTENT_EDITOR" || user.role === "ADMIN") && (
                    <Link
                      href="/editor"
                      onClick={() => setMobileOpen(false)}
                      className="block px-3 py-2 rounded-xl text-xs font-semibold text-slate-200 hover:bg-white/10"
                    >
                      Editor Workspace
                    </Link>
                  )}
                  {user.role === "ADMIN" && (
                    <Link
                      href="/admin"
                      onClick={() => setMobileOpen(false)}
                      className="block px-3 py-2 rounded-xl text-xs font-semibold text-emerald-300 hover:bg-white/10"
                    >
                      Admin Console
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      void logout();
                    }}
                    className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold text-rose-300 hover:bg-white/10"
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <div className="flex flex-col gap-2">
                  <Link
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className="px-3 py-2 rounded-xl text-xs font-semibold text-center bg-white/10 text-white hover:bg-white/15"
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setMobileOpen(false)}
                    className="px-3 py-2 rounded-xl text-xs font-semibold text-center bg-emerald-500 text-[#061326] hover:bg-emerald-400"
                  >
                    Create Account
                  </Link>
                </div>
              )}
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Column */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-20 bg-white/90 backdrop-blur-md border-b border-slate-200 h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50"
              aria-label="Open menu"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            </button>
            <div className="hidden sm:block">
              <span className="text-xs font-semibold uppercase tracking-wider text-emerald-600">
                Self-Paced Mastery
              </span>
            </div>
          </div>

          {/* Global Search */}
          <div className="relative flex-1 max-w-md">
            <div className="relative">
              <IconSearch className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  const val = e.target.value;
                  setSearchQuery(val);
                  if (val.trim()) {
                    setSearchLoading(true);
                    setSearchError(null);
                  } else {
                    setSearchLoading(false);
                    setSearchResults([]);
                  }
                }}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
                placeholder="Search topics (e.g. XLOOKUP, DAX, Star Schema, SQL)..."
                className="w-full pl-10 pr-4 py-2 text-sm bg-slate-100 border border-transparent focus:bg-white focus:border-emerald-500 rounded-xl outline-none transition-all"
              />
            </div>

            {searchFocused && searchQuery.trim().length > 0 && (
              <div className="absolute left-0 right-0 mt-2 bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden z-40">
                {searchLoading ? (
                  <div className="p-4 text-xs text-slate-500 text-center">
                    Searching curriculum...
                  </div>
                ) : searchError ? (
                  <div className="p-4 text-xs text-rose-700 text-center">
                    {searchError}
                  </div>
                ) : searchResults.length === 0 ? (
                  <div className="p-4 text-sm text-slate-500 text-center">
                    No topics found for &ldquo;{searchQuery}&rdquo;
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
                    {searchResults.map((res) => (
                      <button
                        key={res.id}
                        type="button"
                        onMouseDown={() => {
                          setSearchQuery("");
                          router.push(`/library/${res.subjectSlug}/${res.slug}`);
                        }}
                        className="w-full text-left px-4 py-3 hover:bg-slate-50 flex items-center justify-between gap-3 transition-colors"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#0B1F3A] truncate">
                            {res.title}
                          </p>
                          <p className="text-xs text-slate-500 truncate">
                            {res.subjectTitle}
                          </p>
                        </div>
                        <LevelBadge level={res.level} />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {mounted && user && (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowTrackPicker((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 transition-colors"
                  title="Choose which course you want to focus on"
                  aria-expanded={showTrackPicker}
                >
                  <span>
                    {studyTrack
                      ? `Course: ${STUDY_TRACKS[studyTrack].label}`
                      : "Choose Course"}
                  </span>
                  <span aria-hidden="true" className="text-[10px]">
                    ▾
                  </span>
                </button>

                {showTrackPicker && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setShowTrackPicker(false)}
                    />
                    <div className="absolute right-0 mt-2 w-64 bg-white border border-slate-200 rounded-2xl shadow-xl p-2 z-50 space-y-1">
                      <p className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Choose Course Focus
                      </p>
                      {(["data-analyst", "power-bi", "javascript"] as const).map((trackId) => {
                        const track = STUDY_TRACKS[trackId];
                        const isSelected = studyTrack === track.id;
                        return (
                          <button
                            key={track.id}
                            type="button"
                            disabled={isSavingTrack}
                            onClick={async () => {
                              await selectStudyTrack(track.id);
                              setShowTrackPicker(false);
                            }}
                            className={`w-full text-left px-3 py-2.5 rounded-xl transition-colors flex items-center justify-between gap-2 ${
                              isSelected
                                ? "bg-emerald-50 text-emerald-800"
                                : "hover:bg-slate-50 text-[#0B1F3A]"
                            }`}
                          >
                            <div>
                              <p className="text-xs font-bold">{track.label}</p>
                              <p className="text-[11px] text-slate-500 line-clamp-1">
                                {track.shortLabel}
                              </p>
                            </div>
                            {isSelected && (
                              <span className="text-xs font-bold text-emerald-600">
                                ✓
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </>
                )}
              </div>
            )}

            <Link
              href="/practice"
              className="hidden lg:inline-flex px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#0B1F3A] text-white hover:bg-[#132B4C] transition-colors"
            >
              Practice Zone
            </Link>

            {!mounted || authLoading ? (
              <div className="w-24 h-8 rounded-xl bg-slate-100 animate-pulse" />
            ) : user ? (
              <div className="flex items-center gap-2">
                <NotificationBell />
                {(user.role === "CONTENT_EDITOR" || user.role === "ADMIN") && (
                  <Link
                    href="/editor"
                    className="hidden sm:inline-flex px-3 py-1.5 rounded-xl text-xs font-semibold border border-slate-200 text-[#0B1F3A] hover:bg-slate-50"
                  >
                    Editor
                  </Link>
                )}
                {user.role === "ADMIN" && (
                  <Link
                    href="/admin"
                    className="hidden sm:inline-flex px-3 py-1.5 rounded-xl text-xs font-semibold bg-violet-50 text-violet-700 border border-violet-200 hover:bg-violet-100"
                  >
                    Admin
                  </Link>
                )}
                <Link
                  href="/profile"
                  className="inline-flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 transition-colors"
                  title={`${user.name} (${user.role})`}
                >
                  <span className="w-7 h-7 rounded-lg bg-emerald-500 text-[#061326] text-xs font-bold flex items-center justify-center">
                    {initials || "U"}
                  </span>
                  <span className="hidden sm:inline text-xs font-semibold text-[#0B1F3A] max-w-[110px] truncate">
                    {user.name}
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={() => void logout()}
                  className="hidden sm:inline-flex px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-600 border border-slate-200 hover:bg-slate-50"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/login"
                  className="px-3 py-1.5 rounded-xl text-xs font-semibold border border-slate-200 text-[#0B1F3A] hover:bg-slate-50 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  className="hidden sm:inline-flex px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 transition-colors"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-7xl w-full mx-auto">
          {sessionExpiredNotice && (
            <div
              className="mb-4 px-4 py-2.5 rounded-xl border bg-amber-50 border-amber-200 text-amber-900 text-xs font-medium flex items-center justify-between gap-3"
              role="alert"
            >
              <span>{sessionExpiredNotice}</span>
              <div className="flex items-center gap-3 shrink-0">
                <Link
                  href="/login"
                  className="text-[11px] font-bold text-[#0B1F3A] underline"
                >
                  Sign In
                </Link>
                <button
                  type="button"
                  onClick={dismissSessionExpiredNotice}
                  className="text-[11px] font-bold underline"
                >
                  Dismiss
                </button>
              </div>
            </div>
          )}
          {(syncNotice || syncError) && (
            <div
              className={`mb-4 px-4 py-2.5 rounded-xl border text-xs font-medium flex items-center justify-between gap-3 ${
                syncError
                  ? "bg-rose-50 border-rose-200 text-rose-800"
                  : "bg-emerald-50 border-emerald-200 text-emerald-900"
              }`}
              role="status"
            >
              <span>{syncError ?? syncNotice}</span>
              <div className="flex items-center gap-3 shrink-0">
                {migrationFailed && (
                  <button
                    type="button"
                    disabled={isSyncing}
                    onClick={() => void retryMigration()}
                    className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-[#0B1F3A] text-white disabled:opacity-50"
                  >
                    {isSyncing ? "Retrying..." : "Retry Sync"}
                  </button>
                )}
                <button
                  type="button"
                  onClick={dismissSyncNotice}
                  className="text-[11px] font-bold underline shrink-0"
                >
                  Dismiss
                </button>
              </div>
            </div>
          )}
          {achievementToasts.length > 0 && (
            <div className="mb-4 space-y-2" role="status" aria-live="polite">
              {achievementToasts.map((ach) => (
                <div
                  key={ach.id}
                  className="px-4 py-3 rounded-2xl border border-emerald-300 bg-emerald-50/95 shadow-sm flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className="w-8 h-8 rounded-xl flex items-center justify-center text-white text-xs font-bold shrink-0"
                      style={{ backgroundColor: ach.badgeColor || "#10B981" }}
                    >
                      ★
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#0B1F3A] truncate">
                        Achievement Unlocked: {ach.title}
                      </p>
                      <p className="text-[11px] text-emerald-800 truncate">
                        {ach.criteriaText} (+{ach.points} pts)
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <Link
                      href={`/achievements?highlight=${encodeURIComponent(ach.slug)}`}
                      className="text-xs font-bold text-emerald-700 hover:underline"
                    >
                      View
                    </Link>
                    <button
                      type="button"
                      onClick={() => dismissAchievementToast(ach.id)}
                      className="text-[11px] font-semibold text-slate-500 hover:text-slate-700"
                    >
                      Dismiss
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
          {!user && !isPublicRoute ? (
            <div className="max-w-md mx-auto mt-16 card-surface p-8 text-center space-y-3">
              <p className="text-sm font-semibold text-[#0B1F3A]">
                {authLoading ? "Checking your session..." : "Sign in required"}
              </p>
              {!authLoading && (
                <Link
                  href={`/login?next=${encodeURIComponent(pathname)}`}
                  className="inline-flex px-4 py-2 rounded-xl text-xs font-bold bg-[#0B1F3A] text-white"
                >
                  Go to Sign In
                </Link>
              )}
            </div>
          ) : (
            children
          )}
        </main>
      </div>

      {mounted && needsSelection && !isPublicRoute && (
        <div
          className="fixed inset-0 z-50 bg-[#0B1F3A]/60 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="study-track-modal-title"
        >
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-2xl w-full p-6 sm:p-8 space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="inline-block px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold uppercase tracking-wider">
                  {needsSelection ? "One-Time Setup" : "Switch Course"}
                </span>
                <h2
                  id="study-track-modal-title"
                  className="text-xl font-extrabold text-[#0B1F3A] mt-2"
                >
                  What would you like to study?
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Choose your primary focus so we can organize Data Analyst and
                  Power BI into separate sections for you. We&rsquo;ll remember
                  this choice for your account.
                </p>
              </div>
              {!needsSelection && (
                <button
                  type="button"
                  onClick={() => setShowTrackPicker(false)}
                  aria-label="Close course selector"
                  className="rounded-lg px-2 py-1 text-sm font-bold text-slate-400 hover:text-slate-700"
                >
                  ×
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {(["data-analyst", "power-bi", "javascript"] as const).map((trackId) => {
                const track = STUDY_TRACKS[trackId];
                const isSelected = studyTrack === track.id;
                return (
                  <button
                    key={track.id}
                    type="button"
                    disabled={isSavingTrack}
                    onClick={async () => {
                      await selectStudyTrack(track.id);
                      setShowTrackPicker(false);
                    }}
                    className={`text-left p-5 rounded-2xl border-2 transition-all space-y-2 disabled:opacity-60 ${
                      isSelected
                        ? "border-emerald-500 bg-emerald-50/50"
                        : "border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/40"
                    }`}
                  >
                    <p className="text-base font-extrabold text-[#0B1F3A]">
                      {track.label}
                    </p>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {track.description}
                    </p>
                    <span className="inline-block text-xs font-bold text-emerald-700 pt-1">
                      {isSavingTrack
                        ? "Saving..."
                        : isSelected
                        ? "Currently Active ✓"
                        : `Choose ${track.label} →`}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
