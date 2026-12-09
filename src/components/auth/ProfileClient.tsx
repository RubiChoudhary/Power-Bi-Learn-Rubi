"use client";

import React, { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { LevelBadge } from "@/components/common/LevelBadge";
import { apiClient, getApiErrorMessage } from "@/lib/apiClient";
import type { NotificationPreferencesDto } from "@/types/engagement";

interface InitialProfileUser {
  id: string;
  name: string;
  email: string;
  role: "LEARNER" | "CONTENT_EDITOR" | "ADMIN";
  status: "ACTIVE" | "SUSPENDED";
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
  } | null;
}

export function ProfileClient({
  initialUser,
}: {
  initialUser: InitialProfileUser;
}) {
  const { refreshSession, logout } = useAuth();

  const [name, setName] = useState(initialUser.name);
  const [bio, setBio] = useState(initialUser.profile?.bio || "");
  const [targetRole, setTargetRole] = useState(
    initialUser.profile?.targetRole || ""
  );
  const [experienceLevel, setExperienceLevel] = useState<
    "Beginner" | "Intermediate" | "Advanced" | ""
  >(initialUser.profile?.experienceLevel || "");
  const [avatarUrl, setAvatarUrl] = useState(
    initialUser.profile?.avatarUrl || ""
  );
  const [timezone, setTimezone] = useState(
    initialUser.profile?.timezone || "UTC"
  );
  const [dailyGoalMinutes, setDailyGoalMinutes] = useState(
    initialUser.preference?.dailyGoalMinutes ?? 20
  );
  const [preferredTrack, setPreferredTrack] = useState(
    initialUser.preference?.preferredTrack || ""
  );

  const [profileMsg, setProfileMsg] = useState<string | null>(null);
  const [profileErr, setProfileErr] = useState<string | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);

  // Change password state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);
  const [pwMsg, setPwMsg] = useState<string | null>(null);
  const [pwErr, setPwErr] = useState<string | null>(null);
  const [savingPw, setSavingPw] = useState(false);

  // Verification resend state
  const [verifyMsg, setVerifyMsg] = useState<string | null>(null);

  // Notification preferences state
  const [notifPrefs, setNotifPrefs] =
    useState<NotificationPreferencesDto | null>(null);
  const [loadingPrefs, setLoadingPrefs] = useState(true);
  const [savingPrefs, setSavingPrefs] = useState(false);
  const [prefsMsg, setPrefsMsg] = useState<string | null>(null);
  const [prefsErr, setPrefsErr] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    apiClient
      .get<NotificationPreferencesDto>("/api/notification-preferences", {
        signal: controller.signal,
      })
      .then((data) => {
        if (controller.signal.aborted) return;
        setNotifPrefs(data);
        setPrefsErr(null);
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          setPrefsErr(
            getApiErrorMessage(err, "Unable to load notification preferences.")
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadingPrefs(false);
      });

    return () => {
      controller.abort();
    };
  }, []);

  const handleSaveNotifPrefs = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!notifPrefs || savingPrefs) return;
    setSavingPrefs(true);
    setPrefsMsg(null);
    setPrefsErr(null);

    try {
      const res = await apiClient.request<NotificationPreferencesDto>(
        "PATCH",
        "/api/notification-preferences",
        {
          body: {
            inAppToasts: notifPrefs.inAppToasts,
            inAppAchievementAlerts: notifPrefs.inAppAchievementAlerts,
            emailAchievementAlerts: notifPrefs.emailAchievementAlerts,
            emailMilestoneAlerts: notifPrefs.emailMilestoneAlerts,
            emailStreakReminders: notifPrefs.emailStreakReminders,
            emailWeeklyDigest: notifPrefs.emailWeeklyDigest,
            emailProductAnnouncements: notifPrefs.emailProductAnnouncements,
          },
        }
      );
      setNotifPrefs(res.data);
      setPrefsMsg(res.message || "Notification preferences updated.");
    } catch (err) {
      setPrefsErr(
        getApiErrorMessage(err, "Unable to save notification preferences.")
      );
    } finally {
      setSavingPrefs(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (savingProfile) return;
    setProfileMsg(null);
    setProfileErr(null);
    setSavingProfile(true);

    try {
      const res = await apiClient.request<unknown>("PATCH", "/api/profile", {
        body: {
          name,
          bio: bio.trim() === "" ? null : bio,
          targetRole: targetRole.trim() === "" ? null : targetRole,
          experienceLevel: experienceLevel || null,
          avatarUrl: avatarUrl.trim() === "" ? null : avatarUrl.trim(),
          timezone: timezone.trim() || "UTC",
          dailyGoalMinutes: Number(dailyGoalMinutes),
          preferredTrack: preferredTrack.trim() === "" ? null : preferredTrack,
        },
      });
      setProfileMsg(res.message || "Profile and preferences saved.");
      await refreshSession();
    } catch (err) {
      setProfileErr(getApiErrorMessage(err, "Failed to update profile."));
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (savingPw) return;
    setPwMsg(null);
    setPwErr(null);
    setSavingPw(true);

    try {
      await apiClient.post("/api/auth/change-password", {
        currentPassword,
        newPassword,
        confirmPassword,
      });
      setPwMsg("Password updated. Other active sessions were signed out.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setPwErr(getApiErrorMessage(err, "Failed to update password."));
    } finally {
      setSavingPw(false);
    }
  };

  const handleResendVerify = async () => {
    setVerifyMsg(null);
    try {
      const data = await apiClient.post<{ message?: string }>(
        "/api/auth/resend-verification",
        { email: initialUser.email }
      );
      setVerifyMsg(data?.message || "Verification link requested.");
    } catch (err) {
      setVerifyMsg(
        getApiErrorMessage(err, "Unable to request verification email.")
      );
    }
  };

  return (
    <div className="max-w-8xl mx-auto space-y-6 animate-fade-in pb-10">
      <div className="card-surface p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
              Account & Profile
            </span>
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-[#0B1F3A]">
              {initialUser.role}
            </span>
            {initialUser.profile?.experienceLevel && (
              <LevelBadge level={initialUser.profile.experienceLevel} />
            )}
          </div>
          <h1 className="text-2xl font-bold text-[#0B1F3A] mt-1">{name}</h1>
          <p className="text-xs text-slate-600 mt-0.5">
            {initialUser.email} •{" "}
            {initialUser.emailVerifiedAt ? (
              <span className="text-emerald-700 font-semibold">Email Verified</span>
            ) : (
              <span className="text-amber-700 font-semibold">
                Email Not Verified
              </span>
            )}
            {" "}• Member since{" "}
            {new Date(initialUser.createdAt).toLocaleDateString("en-US", {
              month: "short",
              year: "numeric",
            })}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {!initialUser.emailVerifiedAt && (
            <button
              type="button"
              onClick={handleResendVerify}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold border border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100"
            >
              Resend Verification
            </button>
          )}
          <button
            type="button"
            onClick={() => void logout()}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-[#0B1F3A] text-white hover:bg-[#132B4C]"
          >
            Sign Out
          </button>
        </div>
      </div>

      {verifyMsg && (
        <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
          {verifyMsg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Profile Form */}
        <form onSubmit={handleSaveProfile} className="card-surface p-6 space-y-4">
          <h2 className="text-lg font-bold text-[#0B1F3A]">
            Profile & Learning Preferences
          </h2>

          {profileErr && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800">
              {profileErr}
            </div>
          )}
          {profileMsg && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
              {profileMsg}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#0B1F3A] mb-1">
              Full Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2 text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-emerald-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0B1F3A] mb-1">
              Target Role
            </label>
            <input
              type="text"
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              placeholder="e.g. Junior Data Analyst, Power BI Developer"
              className="w-full px-3.5 py-2 text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-emerald-500 outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#0B1F3A] mb-1">
                Experience Level
              </label>
              <select
                value={experienceLevel}
                onChange={(e) =>
                  setExperienceLevel(
                    e.target.value as
                      | "Beginner"
                      | "Intermediate"
                      | "Advanced"
                      | ""
                  )
                }
                className="w-full px-3 py-2 text-sm rounded-xl bg-slate-50 border border-slate-200 outline-none"
              >
                <option value="">Not specified</option>
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0B1F3A] mb-1">
                Daily Goal (min)
              </label>
              <input
                type="number"
                min={5}
                max={240}
                value={dailyGoalMinutes}
                onChange={(e) => setDailyGoalMinutes(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm rounded-xl bg-slate-50 border border-slate-200 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0B1F3A] mb-1">
              Preferred Focus Track
            </label>
            <input
              type="text"
              value={preferredTrack}
              onChange={(e) => setPreferredTrack(e.target.value)}
              placeholder="e.g. SQL, Power BI, DAX, Python"
              className="w-full px-3.5 py-2 text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-emerald-500 outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#0B1F3A] mb-1">
                Avatar URL
              </label>
              <input
                type="text"
                value={avatarUrl}
                onChange={(e) => setAvatarUrl(e.target.value)}
                placeholder="https://... or /icons/..."
                className="w-full px-3 py-2 text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-emerald-500 outline-none"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-semibold text-[#0B1F3A]">
                  Timezone
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setTimezone(
                      Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC"
                    )
                  }
                  className="text-[11px] font-semibold text-emerald-600 hover:underline"
                >
                  Auto-detect
                </button>
              </div>
              <input
                type="text"
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                placeholder="UTC, Asia/Kolkata, America/New_York"
                className="w-full px-3 py-2 text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-emerald-500 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0B1F3A] mb-1">
              Bio
            </label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Share your learning goals..."
              className="w-full px-3.5 py-2 text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-emerald-500 outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={savingProfile}
            className="px-5 py-2.5 rounded-xl text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50"
          >
            {savingProfile ? "Saving..." : "Save Profile"}
          </button>
        </form>

        {/* Change Password Form */}
        <form
          onSubmit={handleChangePassword}
          className="card-surface p-6 space-y-4 self-start"
        >
          <h2 className="text-lg font-bold text-[#0B1F3A]">Change Password</h2>
          <p className="text-xs text-slate-600">
            Changing your password automatically signs out all other active sessions.
          </p>

          {pwErr && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800">
              {pwErr}
            </div>
          )}
          {pwMsg && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
              {pwMsg}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#0B1F3A] mb-1">
              Current Password
            </label>
            <div className="relative">
              <input
                type={showCurrentPw ? "text" : "password"}
                required
                autoComplete="current-password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full px-3.5 py-2 pr-14 text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-emerald-500 outline-none"
              />
              <button
                type="button"
                onClick={() => setShowCurrentPw((v) => !v)}
                aria-label={showCurrentPw ? "Hide current password" : "Show current password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-500 hover:text-[#0B1F3A]"
              >
                {showCurrentPw ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0B1F3A] mb-1">
              New Password
            </label>
            <div className="relative">
              <input
                type={showNewPw ? "text" : "password"}
                required
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Min 8 chars, upper, lower, number, symbol"
                className="w-full px-3.5 py-2 pr-14 text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-emerald-500 outline-none"
              />
              <button
                type="button"
                onClick={() => setShowNewPw((v) => !v)}
                aria-label={showNewPw ? "Hide new password" : "Show new password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-500 hover:text-[#0B1F3A]"
              >
                {showNewPw ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0B1F3A] mb-1">
              Confirm New Password
            </label>
            <div className="relative">
              <input
                type={showConfirmPw ? "text" : "password"}
                required
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-3.5 py-2 pr-14 text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-emerald-500 outline-none"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPw((v) => !v)}
                aria-label={showConfirmPw ? "Hide confirm password" : "Show confirm password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-500 hover:text-[#0B1F3A]"
              >
                {showConfirmPw ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={savingPw}
            className="px-5 py-2.5 rounded-xl text-xs font-bold bg-[#0B1F3A] text-white hover:bg-[#132B4C] disabled:opacity-50"
          >
            {savingPw ? "Updating..." : "Update Password"}
          </button>
        </form>
      </div>

      {/* Notification Preferences */}
      <form
        id="notifications"
        onSubmit={handleSaveNotifPrefs}
        className="card-surface p-6 space-y-4"
      >
        <div>
          <h2 className="text-lg font-bold text-[#0B1F3A]">
            Notification & Email Preferences
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Control in-app achievement popups and optional learning emails separately.
          </p>
        </div>

        {prefsErr && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800">
            {prefsErr}
          </div>
        )}
        {prefsMsg && (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
            {prefsMsg}
          </div>
        )}

        {loadingPrefs || !notifPrefs ? (
          <p className="text-xs text-slate-500">
            Loading notification preferences...
          </p>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2.5 p-4 rounded-xl bg-slate-50 border border-slate-200">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  In-App Notifications
                </p>
                <label className="flex items-start gap-2.5 text-xs text-[#0B1F3A] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={notifPrefs.inAppToasts}
                    onChange={(e) =>
                      setNotifPrefs({
                        ...notifPrefs,
                        inAppToasts: e.target.checked,
                      })
                    }
                    className="mt-0.5 rounded border-slate-300 text-emerald-600"
                  />
                  <span>
                    <strong>Achievement unlock popups</strong>
                    <span className="block text-[11px] text-slate-500">
                      Show non-intrusive toast banners when you unlock a badge
                    </span>
                  </span>
                </label>
                <label className="flex items-start gap-2.5 text-xs text-[#0B1F3A] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={notifPrefs.inAppAchievementAlerts}
                    onChange={(e) =>
                      setNotifPrefs({
                        ...notifPrefs,
                        inAppAchievementAlerts: e.target.checked,
                      })
                    }
                    className="mt-0.5 rounded border-slate-300 text-emerald-600"
                  />
                  <span>
                    <strong>Achievement feed alerts</strong>
                    <span className="block text-[11px] text-slate-500">
                      Record achievement badges in your header notifications inbox
                    </span>
                  </span>
                </label>
              </div>

              <div className="space-y-2.5 p-4 rounded-xl bg-slate-50 border border-slate-200">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Email Notifications
                </p>
                {(
                  [
                    [
                      "emailAchievementAlerts",
                      "Achievement unlocked emails",
                      "Receive an email when a new milestone badge unlocks",
                    ],
                    [
                      "emailMilestoneAlerts",
                      "Learning & streak milestone emails",
                      "Celebrate 3-day, 7-day, and 30-day learning streaks",
                    ],
                    [
                      "emailStreakReminders",
                      "Streak reminder emails",
                      "Optional reminders when a streak milestone approaches",
                    ],
                    [
                      "emailWeeklyDigest",
                      "Weekly progress digest",
                      "Summary of completed topics and portfolio milestones",
                    ],
                    [
                      "emailProductAnnouncements",
                      "Curriculum & product announcements",
                      "New subjects, interview questions, or portfolio projects",
                    ],
                  ] as const
                ).map(([key, label, hint]) => (
                  <label
                    key={key}
                    className="flex items-start gap-2.5 text-xs text-[#0B1F3A] cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={notifPrefs[key]}
                      onChange={(e) =>
                        setNotifPrefs({
                          ...notifPrefs,
                          [key]: e.target.checked,
                        })
                      }
                      className="mt-0.5 rounded border-slate-300 text-emerald-600"
                    />
                    <span>
                      <strong>{label}</strong>
                      <span className="block text-[11px] text-slate-500">
                        {hint}
                      </span>
                    </span>
                  </label>
                ))}
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-between gap-3 text-xs text-slate-700">
              <span>
                <strong>Essential account &amp; security emails</strong> (email
                verification, password resets, and security alerts) are always
                enabled.
              </span>
              <span className="text-[11px] font-bold text-slate-500 shrink-0">
                Required
              </span>
            </div>

            <button
              type="submit"
              disabled={savingPrefs}
              className="px-5 py-2.5 rounded-xl text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              {savingPrefs ? "Saving preferences..." : "Save Notification Preferences"}
            </button>
          </>
        )}
      </form>
    </div>
  );
}
