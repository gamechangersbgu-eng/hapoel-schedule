// Which management tabs each login role sees. No server imports, so tests can use it.
import { SCHEDULE_PATH, isManager, type UserRole } from "@/lib/roles";

export type AdminNavItem = { href: string; label: string };

const MANAGER_ITEMS: AdminNavItem[] = [
  { href: SCHEDULE_PATH, label: "ניהול תכנית אימונים" },
  { href: "/admin/pitches", label: "לוח שיבוץ מגרשים" },
  { href: "/admin/games", label: "משחקים" },
  { href: "/admin/coaches", label: "מאמנים" },
  { href: "/admin/players", label: "שחקנים ומאמנים" },
  { href: "/admin/injuries", label: "מעקב פצועים" },
  { href: "/admin/physio", label: "טיפולי פיזיו" },
  { href: "/admin/gym", label: "חדר כושר" },
  { href: "/admin/video", label: "כיתת וידאו" },
  { href: "/admin/banks", label: "חובשים, נהגים וערים" },
  { href: "/admin/history", label: "היסטוריית שינויים" },
  { href: "/admin/maintenance", label: "כיסוח וסימון" },
];

const PHYSIO_ITEMS: AdminNavItem[] = [
  { href: SCHEDULE_PATH, label: "תכנית אימונים" },
  { href: "/admin/physio", label: "טיפולי פיזיו" },
  { href: "/admin/injuries", label: "מעקב פצועים" },
];

const COACH_ITEMS: AdminNavItem[] = [
  { href: SCHEDULE_PATH, label: "תכנית אימונים" },
  { href: "/admin/injuries", label: "הפצועים שלי" },
];

/** Tabs for this role. The weekly schedule is always first. A fitness-coach flag adds the gym. */
export function adminNavItems(role: UserRole, isFitnessCoach: boolean): AdminNavItem[] {
  const base = role === "physio" ? PHYSIO_ITEMS : role === "coach" ? COACH_ITEMS : MANAGER_ITEMS;
  if (isFitnessCoach && !isManager(role) && !base.some((item) => item.href === "/admin/gym")) {
    return [...base, { href: "/admin/gym", label: "חדר כושר" }];
  }
  return base;
}
