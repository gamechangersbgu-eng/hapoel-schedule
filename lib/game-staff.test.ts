import assert from "node:assert/strict";
import test from "node:test";
import { assignedStaffForGame, gameStaffLines, gameStaffText, staffLineText } from "./game-staff";

const medics = new Map<number, { name: string; phone: string | null }>([
  [4, { name: " דני כהן ", phone: " 050-1111111 " }],
]);
const drivers = new Map<number, { name: string; phone: string | null }>([
  [9, { name: "יוסי לוי", phone: "050-2222222" }],
]);

test("assigned staff is the bank name and phone, and a missing id stays empty", () => {
  const home = assignedStaffForGame({ medicId: 4, driverId: null }, medics, drivers);
  assert.equal(home.assignedMedicName, "דני כהן");
  assert.equal(home.assignedMedicPhone, "050-1111111");
  assert.equal(home.assignedDriverName, null);
  assert.equal(home.assignedDriverPhone, null);

  const gone = assignedStaffForGame({ medicId: 99, driverId: 99 }, medics, drivers);
  assert.equal(gone.assignedMedicName, null);
  assert.equal(gone.assignedDriverName, null);

  const none = assignedStaffForGame(null, medics, drivers);
  assert.deepEqual(none, {
    assignedMedicName: null,
    assignedMedicPhone: null,
    assignedDriverName: null,
    assignedDriverPhone: null,
  });
});

test("a home game names only the medic, and an away game names only the driver", () => {
  const away = gameStaffLines({
    type: "away_game",
    assignedMedicName: "דני כהן",
    assignedMedicPhone: "050-1111111",
    assignedDriverName: "יוסי לוי",
    assignedDriverPhone: "050-2222222",
  });
  assert.ok(away);
  assert.equal(away.role, "נהג");
  assert.equal(staffLineText(away), "נהג: יוסי לוי 050-2222222");
  assert.equal(staffLineText(away).includes("חובש"), false);

  const home = gameStaffLines({
    type: "home_game",
    assignedMedicName: "דני כהן",
    assignedMedicPhone: "050-1111111",
    assignedDriverName: "יוסי לוי",
    assignedDriverPhone: "050-2222222",
  });
  assert.ok(home);
  assert.equal(home.role, "חובש");
  assert.equal(gameStaffText({ type: "home_game", assignedMedicName: "דני כהן", assignedMedicPhone: "050-1111111", assignedDriverName: "יוסי לוי" }), "חובש: דני כהן 050-1111111");
  assert.equal(gameStaffText({ type: "home_game" }), "חובש: לא שובץ");
  assert.equal(gameStaffText({ type: "away_game" }), "נהג: לא שובץ");

  assert.equal(gameStaffLines({ type: "practice_game", assignedMedicName: "יוסי" }), null);
  assert.equal(gameStaffLines({ type: "vasermil_1" }), null);
  assert.equal(gameStaffText({ type: "off" }), null);
});
