import { formatISODate, parseISODate, sundayOf } from "@/lib/week";

/** Weekly grid or one day. Remembered in this browser for every manager login. */
export type ScheduleViewMode = "week" | "day";

export const SCHEDULE_VIEW_STORAGE_KEY = "hapoel-schedule-admin-view-v1";

export function parseScheduleViewMode(value: string | null | undefined): ScheduleViewMode | null {
  return value === "week" || value === "day" ? value : null;
}

/**
 * A saved choice wins on every screen size.
 * With nothing saved, a phone opens on the day and a wide screen on the week.
 */
export function resolveScheduleViewMode(stored: string | null | undefined, isMobile: boolean): ScheduleViewMode {
  return parseScheduleViewMode(stored) ?? (isMobile ? "day" : "week");
}

export function readStoredScheduleView(
  storage: { getItem(key: string): string | null } | null,
  isMobile: boolean,
): ScheduleViewMode {
  let stored: string | null = null;
  try {
    stored = storage?.getItem(SCHEDULE_VIEW_STORAGE_KEY) ?? null;
  } catch {
    stored = null;
  }
  return resolveScheduleViewMode(stored, isMobile);
}

export function writeStoredScheduleView(
  storage: { setItem(key: string, value: string): void },
  mode: ScheduleViewMode,
) {
  storage.setItem(SCHEDULE_VIEW_STORAGE_KEY, mode);
}

/** Preferred day when it belongs to this week, otherwise today, otherwise Sunday. */
export function dayInWeek(dates: readonly string[], preferred: string | null | undefined, today: string): string {
  if (preferred && dates.includes(preferred)) return preferred;
  if (dates.includes(today)) return today;
  return dates[0] ?? today;
}

/** Open one day on the manager schedule, including the week that contains it. */
export function managerDayHref(date: string): string {
  const week = formatISODate(sundayOf(parseISODate(date)));
  return `/admin?week=${week}&day=${date}`;
}

export function adminSlotHref(weekStart: string, teamId: number, date: string): string {
  return `/admin?week=${weekStart}&team=${teamId}&date=${date}`;
}
