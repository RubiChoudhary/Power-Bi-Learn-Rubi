import type { StreakDto } from "@/types/learning";

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function normalizeTimezone(timezone?: string | null): string {
  const candidate = timezone?.trim();
  if (!candidate) return "UTC";
  try {
    Intl.DateTimeFormat(undefined, { timeZone: candidate });
    return candidate;
  } catch {
    return "UTC";
  }
}

/**
 * Formats a Date into YYYY-MM-DD in the supplied IANA timezone.
 */
export function formatDateInTimezone(date: Date, timezone?: string | null): string {
  const tz = normalizeTimezone(timezone);
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: tz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  const year = parts.find((p) => p.type === "year")?.value ?? "1970";
  const month = parts.find((p) => p.type === "month")?.value ?? "01";
  const day = parts.find((p) => p.type === "day")?.value ?? "01";
  return `${year}-${month}-${day}`;
}

export function formatHumanDateInTimezone(
  date: Date,
  timezone?: string | null
): string {
  const tz = normalizeTimezone(timezone);
  return new Intl.DateTimeFormat("en-US", {
    timeZone: tz,
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

/**
 * Converts YYYY-MM-DD into a UTC midnight Date object for Prisma `@db.Date`.
 */
export function parseIsoDateToUtcMidnight(yyyyMmDd: string): Date {
  if (!ISO_DATE_RE.test(yyyyMmDd)) {
    throw new Error(`Invalid ISO date string: ${yyyyMmDd}`);
  }
  return new Date(`${yyyyMmDd}T00:00:00.000Z`);
}

/**
 * Adds signed calendar days to a YYYY-MM-DD date using pure UTC math (immune to DST jumps).
 */
export function addDaysToIsoDate(yyyyMmDd: string, deltaDays: number): string {
  const base = parseIsoDateToUtcMidnight(yyyyMmDd);
  base.setUTCDate(base.getUTCDate() + deltaDays);
  return base.toISOString().slice(0, 10);
}

export function diffDaysBetweenIsoDates(later: string, earlier: string): number {
  const msA = parseIsoDateToUtcMidnight(later).getTime();
  const msB = parseIsoDateToUtcMidnight(earlier).getTime();
  return Math.round((msA - msB) / 86_400_000);
}

/**
 * Computes currentStreak, longestStreak, lastActiveDate, and activeToday
 * from qualifying YYYY-MM-DD learning activity dates in the learner's timezone.
 *
 * Rules:
 * - Multiple events on the same date count as 1 day.
 * - Streak stays active if last active date is today OR yesterday (in user timezone).
 * - If yesterday was missed (gap >= 2 days from today), currentStreak is 0.
 * - Viewing the dashboard never modifies or resets streaks.
 */
export function calculateStreaksFromDates(
  activeDatesInput: Iterable<string>,
  now: Date = new Date(),
  timezone?: string | null
): StreakDto {
  const safeTz = normalizeTimezone(timezone);
  const todayDate = formatDateInTimezone(now, safeTz);
  const yesterdayDate = addDaysToIsoDate(todayDate, -1);

  const uniqueDates = Array.from(
    new Set(
      Array.from(activeDatesInput).filter(
        (d) => ISO_DATE_RE.test(d) && d <= todayDate
      )
    )
  ).sort();

  if (uniqueDates.length === 0) {
    return {
      currentStreak: 0,
      longestStreak: 0,
      lastActiveDate: null,
      todayDate,
      activeToday: false,
      timezone: safeTz,
      totalActiveDays: 0,
    };
  }

  let longestStreak = 1;
  let running = 1;
  for (let i = 1; i < uniqueDates.length; i++) {
    const gap = diffDaysBetweenIsoDates(uniqueDates[i], uniqueDates[i - 1]);
    if (gap === 1) {
      running += 1;
      if (running > longestStreak) {
        longestStreak = running;
      }
    } else {
      running = 1;
    }
  }

  const lastActiveDate = uniqueDates[uniqueDates.length - 1];
  const activeToday = lastActiveDate === todayDate;

  let currentStreak = 0;
  if (lastActiveDate === todayDate || lastActiveDate === yesterdayDate) {
    currentStreak = 1;
    for (let i = uniqueDates.length - 2; i >= 0; i--) {
      const gap = diffDaysBetweenIsoDates(uniqueDates[i + 1], uniqueDates[i]);
      if (gap === 1) {
        currentStreak += 1;
      } else {
        break;
      }
    }
  }

  return {
    currentStreak,
    longestStreak,
    lastActiveDate,
    todayDate,
    activeToday,
    timezone: safeTz,
    totalActiveDays: uniqueDates.length,
  };
}
