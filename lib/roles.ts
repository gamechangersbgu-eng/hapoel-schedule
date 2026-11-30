// Who can sign in and what each role may open. No server imports, so tests can use it.
//
// owner / admin: club managers (as before) — the whole management area.
//   Trainings (pitch sessions, off-site, camps) stay owner-only.
// physio: the weekly schedule (view only), the injury list (full details), and the physio
//   treatment schedule. No schedule editing.
// coach: the weekly schedule (view only), and the injury status of the players assigned
//   to them (players.coach_staff_id). No injury details, no schedule editing.
// Fitness coach (מאמן כושר) is a flag on the user, not a login role. See isFitnessCoach.

export const USER_ROLES = ["owner", "admin", "physio", "coach"] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const ROLE_LABELS: Record<UserRole, string> = {
  owner: "מנהל ראשי",
  admin: "מנהל",
  physio: "פיזיותרפיסט",
  coach: "מאמן",
};

export function isUserRole(value: unknown): value is UserRole {
  return (USER_ROLES as readonly unknown[]).includes(value);
}

/** Stored role → role. Rows created before the new roles hold "owner" or "admin". */
export function normalizeRole(value: unknown): UserRole {
  return isUserRole(value) ? value : "admin";
}

export function isManager(role: UserRole) {
  return role === "owner" || role === "admin";
}

/**
 * Who may approve gym and video-room requests, and book those rooms directly.
 * The owner role (מנהל ראשי) is the approver. Change this list to grant the
 * capability to another role. Do not hardcode a person's name.
 */
export const APPROVER_ROLES = ["owner"] as const satisfies readonly UserRole[];

export function hasApproverCapability(role: UserRole) {
  return (APPROVER_ROLES as readonly UserRole[]).includes(role);
}

/**
 * Who may create, edit, or delete trainings (pitch sessions, off-site "אחר", camps).
 * The owner role (מנהל ראשי) is the only scheduler. Change this list to grant it
 * to another role. Do not hardcode a person's name.
 */
export const TRAINING_SCHEDULER_ROLES = ["owner"] as const satisfies readonly UserRole[];

export const TRAINING_SCHEDULE_DENIED = "רק המנהל הראשי יכול לשבץ, לערוך או למחוק אימונים";

export function canScheduleTrainings(role: UserRole) {
  return (TRAINING_SCHEDULER_ROLES as readonly UserRole[]).includes(role);
}

/** Label for the fitness-coach flag on an admin user (not a separate login role). */
export const FITNESS_COACH_LABEL = "מאמן כושר";

/** Body part, notes, history and treatments: managers and the physio. Coaches see the status only. */
export function canSeeInjuryDetails(role: UserRole) {
  return isManager(role) || role === "physio";
}

/** Add injuries, change their status, schedule treatments. */
export function canEditInjuries(role: UserRole) {
  return isManager(role) || role === "physio";
}

/** Weekly schedule in the management area. Default page after כניסת מנהל. */
export const SCHEDULE_PATH = "/admin";

/**
 * First screen after sign-in, and where a page sends a role it does not serve.
 * Every manager-login role lands on the weekly schedule. Role screens stay in the nav.
 */
export function homePathForRole(role: UserRole) {
  switch (role) {
    case "owner":
    case "admin":
    case "physio":
    case "coach":
      return SCHEDULE_PATH;
  }
}

/**
 * Destination after a successful manager login.
 * A forced password change wins. An explicit /admin deep link is kept.
 * With no deep link, every role opens the weekly schedule.
 */
export function pathAfterLogin(
  role: UserRole,
  options?: { next?: string | null; mustChangePassword?: boolean },
) {
  if (options?.mustChangePassword) return "/admin/account?first=1";
  const next = options?.next ?? "";
  if (next.startsWith("/admin")) return next;
  return homePathForRole(role);
}

/** Every manager-login role may open the weekly schedule. Editing is separate. */
export function canViewSchedule(role: UserRole) {
  switch (role) {
    case "owner":
    case "admin":
    case "physio":
    case "coach":
      return true;
  }
}

/**
 * Edit controls on the weekly schedule (games, days off, notes).
 * Physio and coach are view-only. Trainings stay behind canScheduleTrainings.
 */
export function canEditSchedule(role: UserRole) {
  return isManager(role);
}
