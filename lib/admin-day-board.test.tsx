import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { AdminDayBoard } from "../components/AdminDayBoard";
import { ScheduleViewModeToggle } from "../components/ScheduleViewModeToggle";
import type { SlotDTO, TeamDTO, WeekData } from "./types";

const teams: TeamDTO[] = [
  { id: 1, name: "נוער א", sortOrder: 1, isComments: false },
  { id: 2, name: "הערות", sortOrder: 2, isComments: true },
];

function slot(partial: Partial<SlotDTO> & Pick<SlotDTO, "id" | "type" | "teamId">): SlotDTO {
  return {
    date: "2026-11-27",
    endDate: null,
    startTime: "18:00",
    note: null,
    ...partial,
  };
}

const data: WeekData = {
  clubName: "הפועל באר שבע",
  seasonStartDate: "2026-08-30",
  weekStart: "2026-11-22",
  weekNumber: 13,
  dates: ["2026-11-22", "2026-11-23", "2026-11-24", "2026-11-25", "2026-11-26", "2026-11-27", "2026-11-28"],
  teams,
  slots: [
    slot({
      id: 7,
      teamId: 1,
      type: "home_game",
      opponent: "מכבי",
      pitchName: "וסרמיל 2",
      assignedMedicName: "דני כהן",
      assignedDriverName: "יוסי לוי",
      assignedDriverPhone: "050-2222222",
    }),
    slot({ id: 8, teamId: 2, type: "other", startTime: null, note: "להביא כדורים" }),
  ],
};

const noop = () => {};

function board(editable: boolean) {
  return renderToStaticMarkup(
    createElement(AdminDayBoard, {
      data,
      teams,
      editable,
      showGameStaff: true,
      activeDay: "2026-11-27",
      pitchId: "all",
      onPitchChange: noop,
      onPrevious: noop,
      onNext: noop,
      onToday: noop,
      todayCurrent: false,
    }),
  );
}

test("the day board keeps previous, today, next, and the pitch filter", () => {
  const html = board(false);
  assert.match(html, /יום קודם/);
  assert.match(html, />היום</);
  assert.match(html, /יום הבא/);
  assert.match(html, /יום שישי/);
  assert.match(html, /סינון לפי מגרש/);
  assert.match(html, /כל המגרשים/);
  assert.match(html, /וסרמיל 1/);
  assert.match(html, /נוער א/);
  assert.match(html, /משחק בית/);
  assert.match(html, /נגד מכבי/);
  assert.match(html, /חובש: דני כהן/);
  assert.equal(html.includes("נהג"), false);
  assert.equal(html.includes("יוסי לוי"), false);
  assert.match(html, /להביא כדורים/);
  assert.match(html, /dark:text-\[#1a1214\]/);
  assert.match(html, /dark:text-\[#5c0814\]/);
  assert.equal(html.includes("href="), false, "physio and coach stay read-only");
});

test("the day board shows only the driver on an away game", () => {
  const away: WeekData = {
    ...data,
    slots: [
      slot({
        id: 9,
        teamId: 1,
        type: "away_game",
        opponent: "הפועל חיפה",
        assignedMedicName: "דני כהן",
        assignedMedicPhone: "050-1111111",
        assignedDriverName: null,
      }),
    ],
  };
  const html = renderToStaticMarkup(
    createElement(AdminDayBoard, {
      data: away,
      teams,
      editable: false,
      showGameStaff: true,
      activeDay: "2026-11-27",
      pitchId: "all",
      onPitchChange: noop,
      onPrevious: noop,
      onNext: noop,
      onToday: noop,
      todayCurrent: false,
    }),
  );
  assert.match(html, /משחק חוץ/);
  assert.match(html, /נהג: לא שובץ/);
  assert.equal(html.includes("חובש"), false);
  assert.equal(html.includes("דני כהן"), false);
});

test("an editor can open the day from the team name, and a view-only role cannot", () => {
  const html = board(true);
  assert.match(html, /href="\/admin\?week=2026-11-22&amp;team=1&amp;date=2026-11-27"/);
  assert.match(html, /\+ אימון נוסף/);
  assert.equal(html.includes("team=2"), false, "the comments row is not an edit link");
});

test("the week and day toggle is explicit and remembers which one is pressed", () => {
  const week = renderToStaticMarkup(createElement(ScheduleViewModeToggle, { mode: "week", onChange: noop }));
  assert.match(week, /שבועי/);
  assert.match(week, /יומי/);
  assert.match(week, /בחירת תצוגה/);
  assert.match(week, /aria-pressed="true"/);
  assert.match(week, /dark:text-\[#5c0814\]/);
  assert.match(week, /dark:bg-white/);

  const day = renderToStaticMarkup(createElement(ScheduleViewModeToggle, { mode: "day", onChange: noop }));
  const pressed = [...day.matchAll(/aria-pressed="(true|false)"/g)].map((match) => match[1]);
  assert.deepEqual(pressed, ["false", "true"]);
});
