import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { GameSaveButtons } from "../components/GameSaveButtons";
import { GameScheduleDetail } from "../components/GameScheduleDetail";
import { ScheduleGrid } from "../components/ScheduleGrid";
import { COACH_UPDATE_INTENT } from "./game-logistics";
import type { SlotDTO, TeamDTO } from "./types";

function slot(partial: Partial<SlotDTO> & Pick<SlotDTO, "type">): SlotDTO {
  return {
    id: 1,
    teamId: 1,
    date: "2026-11-29",
    endDate: null,
    startTime: "18:00",
    note: null,
    ...partial,
  };
}

const team: TeamDTO = { id: 1, name: "נוער א", sortOrder: 1, isComments: false };

test("the desktop schedule prints the pitch of a home game", () => {
  const html = renderToStaticMarkup(
    createElement(ScheduleGrid, {
      dates: ["2026-11-29"],
      teams: [team],
      slots: [slot({ type: "home_game", pitchName: "וסרמיל 2", opponent: "מכבי" })],
    }),
  );
  assert.match(html, /משחק בית/);
  assert.match(html, /מגרש וסרמיל 2/);
  assert.equal(html.includes("חובש"), false);
  assert.equal(html.includes("נהג"), false);

  const empty = renderToStaticMarkup(
    createElement(ScheduleGrid, {
      dates: ["2026-11-29"],
      teams: [team],
      slots: [slot({ type: "home_game", pitchName: null })],
    }),
  );
  assert.equal(empty.includes("מגרש"), false);
});

test("the phone schedule shows the pitch and the effective departure", () => {
  const home = renderToStaticMarkup(
    createElement(GameScheduleDetail, {
      slot: slot({ type: "home_game", opponent: "מכבי", pitchName: "וסרמיל 4" }),
    }),
  );
  assert.match(home, /נגד מכבי/);
  assert.match(home, /מגרש וסרמיל 4/);
  assert.equal(home.includes("יציאה"), false);

  const away = renderToStaticMarkup(
    createElement(GameScheduleDetail, {
      slot: slot({ type: "away_game", opponent: "הפועל חיפה", departureTime: "16:05", pitchName: "וסרמיל 1" }),
    }),
  );
  assert.match(away, /יציאה מבאר שבע/);
  assert.match(away, /16:05/);
  assert.equal(away.includes("וסרמיל"), false);

  assert.equal(
    renderToStaticMarkup(createElement(GameScheduleDetail, { slot: slot({ type: "training" }) })),
    "",
  );
});

test("a manager's weekly grid names the medic on a home game and the driver on an away game", () => {
  const html = renderToStaticMarkup(
    createElement(ScheduleGrid, {
      dates: ["2026-11-29"],
      teams: [team],
      slots: [
        slot({
          type: "home_game",
          opponent: "מכבי",
          pitchName: "וסרמיל 1",
          assignedMedicName: null,
          assignedMedicPhone: null,
          assignedDriverName: "יוסי לוי",
          assignedDriverPhone: "050-2222222",
        }),
      ],
      showGameStaff: true,
      editable: false,
    }),
  );
  assert.match(html, /חובש: לא שובץ/);
  assert.equal(html.includes("נהג"), false);
  assert.equal(html.includes("יוסי לוי"), false);
  assert.equal(html.includes("href="), false);
  assert.equal(html.includes("national"), false);

  const away = renderToStaticMarkup(
    createElement(ScheduleGrid, {
      dates: ["2026-11-29"],
      teams: [team],
      slots: [
        slot({
          id: 2,
          type: "away_game",
          opponent: "הפועל חיפה",
          assignedMedicName: "דני כהן",
          assignedMedicPhone: "050-1111111",
          assignedDriverName: null,
        }),
      ],
      showGameStaff: true,
      editable: true,
      weekStart: "2026-11-29",
    }),
  );
  assert.match(away, /נהג: לא שובץ/);
  assert.equal(away.includes("חובש"), false);
  assert.equal(away.includes("דני כהן"), false);
  assert.match(away, /href="\/admin\?week=2026-11-29&amp;team=1&amp;date=2026-11-29"/);

  const training = renderToStaticMarkup(
    createElement(ScheduleGrid, {
      dates: ["2026-11-29"],
      teams: [team],
      slots: [slot({ type: "vasermil_1", assignedMedicName: "דני כהן" })],
      showGameStaff: true,
    }),
  );
  assert.equal(training.includes("חובש"), false);
  assert.equal(training.includes("נהג"), false);
});

test("the manager day detail keeps dark text on the light card", () => {
  const html = renderToStaticMarkup(
    createElement(GameScheduleDetail, {
      slot: slot({ type: "home_game", opponent: "מכבי", pitchName: "וסרמיל 4" }),
      tone: "on-light",
    }),
  );
  assert.match(html, /dark:text-\[#1a1214\]/);
  assert.equal(html.includes("dark:text-zinc-200"), false);
});

test("the notify-coach button posts the coach intent and does not mention WhatsApp", () => {
  const html = renderToStaticMarkup(createElement(GameSaveButtons, { closeHref: "/admin/games?week=2026-11-29" }));
  assert.match(html, /שלח עדכון למאמן/);
  assert.match(html, new RegExp(`name="intent"[^>]*value="${COACH_UPDATE_INTENT}"|value="${COACH_UPDATE_INTENT}"[^>]*name="intent"`));
  assert.match(html, /value="save"/);
  assert.match(html, /התראת דפדפן/);
  assert.equal(/whatsapp|sms|וואטסאפ/i.test(html), false);
});
