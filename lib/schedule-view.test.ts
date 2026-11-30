import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  SCHEDULE_VIEW_STORAGE_KEY,
  adminSlotHref,
  dayInWeek,
  managerDayHref,
  parseScheduleViewMode,
  readStoredScheduleView,
  resolveScheduleViewMode,
  writeStoredScheduleView,
} from "./schedule-view";

const week = ["2026-11-22", "2026-11-23", "2026-11-24", "2026-11-25", "2026-11-26", "2026-11-27", "2026-11-28"];

test("a saved week or day wins on both screen sizes, otherwise the phone opens on the day", () => {
  assert.equal(parseScheduleViewMode("week"), "week");
  assert.equal(parseScheduleViewMode("day"), "day");
  assert.equal(parseScheduleViewMode("monthly"), null);
  assert.equal(parseScheduleViewMode(null), null);

  assert.equal(resolveScheduleViewMode(null, true), "day");
  assert.equal(resolveScheduleViewMode(undefined, false), "week");
  assert.equal(resolveScheduleViewMode("week", true), "week");
  assert.equal(resolveScheduleViewMode("day", false), "day");
  assert.equal(resolveScheduleViewMode("nope", false), "week");
});

test("the view choice is stored under one key and a broken store falls back", () => {
  const bag = new Map<string, string>();
  const storage = {
    getItem: (key: string) => bag.get(key) ?? null,
    setItem: (key: string, value: string) => {
      bag.set(key, value);
    },
  };
  assert.equal(readStoredScheduleView(storage, true), "day");
  writeStoredScheduleView(storage, "week");
  assert.equal(bag.get(SCHEDULE_VIEW_STORAGE_KEY), "week");
  assert.equal(readStoredScheduleView(storage, true), "week");
  assert.equal(
    readStoredScheduleView({
      getItem() {
        throw new Error("blocked");
      },
    }, false),
    "week",
  );
});

test("the manager day stays inside the loaded week and links back to /admin", () => {
  assert.equal(dayInWeek(week, "2026-11-27", "2026-11-22"), "2026-11-27");
  assert.equal(dayInWeek(week, "2026-12-01", "2026-11-27"), "2026-11-27");
  assert.equal(dayInWeek(week, "2026-12-01", "2026-12-01"), "2026-11-22");
  assert.equal(managerDayHref("2026-11-27"), "/admin?week=2026-11-22&day=2026-11-27");
  assert.equal(adminSlotHref("2026-11-22", 3, "2026-11-27"), "/admin?week=2026-11-22&team=3&date=2026-11-27");
});

test("only the manager schedule asks for medic and driver names, and never their id numbers", () => {
  const schedule = readFileSync(new URL("./schedule.ts", import.meta.url), "utf8");
  const block = schedule.slice(schedule.indexOf("if (includeLogistics)"), schedule.indexOf("const placeBySlot"));
  assert.match(block, /medics\.name/);
  assert.match(block, /drivers\.phone/);
  assert.equal(/national/i.test(block), false);

  const admin = readFileSync(new URL("../app/admin/page.tsx", import.meta.url), "utf8");
  assert.match(admin, /includeLogistics:\s*true/);
  assert.match(admin, /managerView/);
  assert.match(admin, /showGameStaff/);

  const home = readFileSync(new URL("../app/page.tsx", import.meta.url), "utf8");
  const tv = readFileSync(new URL("../app/tv/page.tsx", import.meta.url), "utf8");
  assert.equal(home.includes("includeLogistics"), false);
  assert.equal(tv.includes("includeLogistics"), false);
  assert.equal(home.includes("showGameStaff"), false);
});
