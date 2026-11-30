import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ScheduleGrid } from "../components/ScheduleGrid";
import { adminNavItems } from "./admin-nav";
import {
  SCHEDULE_PATH,
  USER_ROLES,
  canEditInjuries,
  canEditSchedule,
  canScheduleTrainings,
  canViewSchedule,
  homePathForRole,
  pathAfterLogin,
  type UserRole,
} from "./roles";
import type { TeamDTO } from "./types";

const team: TeamDTO = { id: 1, name: "נוער א", sortOrder: 1, isComments: false };

function grid(role: UserRole) {
  return renderToStaticMarkup(
    createElement(ScheduleGrid, {
      dates: ["2026-11-29"],
      teams: [team],
      slots: [],
      editable: canEditSchedule(role),
      weekStart: "2026-11-29",
    }),
  );
}

test("every manager-login role lands on the weekly schedule", () => {
  for (const role of USER_ROLES) {
    assert.equal(homePathForRole(role), SCHEDULE_PATH, role);
    assert.equal(pathAfterLogin(role), SCHEDULE_PATH, role);
    assert.equal(pathAfterLogin(role, { next: null }), SCHEDULE_PATH, role);
    assert.equal(pathAfterLogin(role, { next: "" }), SCHEDULE_PATH, role);
    assert.equal(pathAfterLogin(role, { next: "/admin" }), SCHEDULE_PATH, role);
    assert.equal(pathAfterLogin(role, { next: "/" }), SCHEDULE_PATH, `${role} ignores a non-admin next`);
    assert.equal(
      pathAfterLogin(role, { mustChangePassword: true, next: "/admin/injuries" }),
      "/admin/account?first=1",
      role,
    );
    assert.equal(canViewSchedule(role), true, role);
    assert.ok(
      adminNavItems(role, false).some((item) => item.href === SCHEDULE_PATH),
      `${role} nav includes the schedule`,
    );
    assert.equal(adminNavItems(role, false)[0]?.href, SCHEDULE_PATH, `${role} schedule is the first tab`);
  }
});

test("a deep link still opens that role's own screen after login", () => {
  assert.equal(pathAfterLogin("coach", { next: "/admin/injuries" }), "/admin/injuries");
  assert.equal(pathAfterLogin("physio", { next: "/admin/physio?week=2026-11-29" }), "/admin/physio?week=2026-11-29");
  assert.equal(pathAfterLogin("admin", { next: "/admin?week=2026-11-29" }), "/admin?week=2026-11-29");
});

test("the injuries-only role can view the schedule and cannot edit it", () => {
  const role: UserRole = "coach";
  assert.equal(canViewSchedule(role), true);
  assert.equal(canEditSchedule(role), false);
  assert.equal(canScheduleTrainings(role), false);
  assert.equal(canEditInjuries(role), false);
  assert.equal(homePathForRole(role), SCHEDULE_PATH);

  const items = adminNavItems(role, false);
  assert.deepEqual(
    items.map((item) => item.href),
    [SCHEDULE_PATH, "/admin/injuries"],
  );

  const html = grid(role);
  assert.match(html, /נוער א/);
  assert.equal(html.includes("href="), false, "view-only grid has no edit links");
  assert.equal(html.includes("schedule-editable"), false);

  const owner = grid("owner");
  assert.match(owner, /href="\/admin\?week=2026-11-29&amp;team=1&amp;date=2026-11-29"/);
  assert.match(owner, /schedule-editable/);
});

test("view-only roles keep their own screens, and write rules stay put", () => {
  assert.equal(canEditSchedule("physio"), false);
  assert.equal(canScheduleTrainings("physio"), false);
  assert.deepEqual(
    adminNavItems("physio", false).map((item) => item.href),
    [SCHEDULE_PATH, "/admin/physio", "/admin/injuries"],
  );

  assert.equal(canEditSchedule("admin"), true);
  assert.equal(canScheduleTrainings("admin"), false, "trainings stay owner-only");
  assert.equal(canEditSchedule("owner"), true);
  assert.equal(canScheduleTrainings("owner"), true);

  const fitnessCoach = adminNavItems("coach", true).map((item) => item.href);
  assert.deepEqual(fitnessCoach, [SCHEDULE_PATH, "/admin/injuries", "/admin/gym"]);
  assert.equal(canEditSchedule("coach"), false);

  const manager = adminNavItems("admin", true).map((item) => item.href);
  assert.equal(manager[0], SCHEDULE_PATH);
  assert.ok(manager.includes("/admin/gym"));
  assert.equal(manager.filter((href) => href === "/admin/gym").length, 1);
});
