// Medic and driver lines on a manager's schedule. Names come from the banks
// (`medics` / `drivers`) via slot_game_details. National IDs never come through here.
// The public schedule does not call this: practice-game medic text stays on medicName.

export type StaffSlot = {
  type: string;
  assignedMedicName?: string | null;
  assignedMedicPhone?: string | null;
  assignedDriverName?: string | null;
  assignedDriverPhone?: string | null;
};

export type AssignedStaff = {
  assignedMedicName: string | null;
  assignedMedicPhone: string | null;
  assignedDriverName: string | null;
  assignedDriverPhone: string | null;
};

export type StaffLine = {
  role: "חובש" | "נהג";
  name: string | null;
  phone: string | null;
};

function trimmed(value: string | null | undefined): string | null {
  const text = value?.trim();
  return text ? text : null;
}

/** Lookup for one game row. A missing bank id stays unassigned (לא שובץ in the UI). */
export function assignedStaffForGame(
  game: { medicId: number | null; driverId: number | null } | null | undefined,
  medicsById: ReadonlyMap<number, { name: string; phone: string | null }>,
  driversById: ReadonlyMap<number, { name: string; phone: string | null }>,
): AssignedStaff {
  const medic = game?.medicId != null ? medicsById.get(game.medicId) : undefined;
  const driver = game?.driverId != null ? driversById.get(game.driverId) : undefined;
  return {
    assignedMedicName: trimmed(medic?.name),
    assignedMedicPhone: trimmed(medic?.phone),
    assignedDriverName: trimmed(driver?.name),
    assignedDriverPhone: trimmed(driver?.phone),
  };
}

/** Home and away games only. Practice games already print their free-text medic. */
export function gameStaffLines(slot: StaffSlot): [StaffLine, StaffLine] | null {
  if (slot.type !== "home_game" && slot.type !== "away_game") return null;
  return [
    { role: "חובש", name: trimmed(slot.assignedMedicName), phone: trimmed(slot.assignedMedicPhone) },
    { role: "נהג", name: trimmed(slot.assignedDriverName), phone: trimmed(slot.assignedDriverPhone) },
  ];
}

export function staffLineText(line: StaffLine): string {
  const person = [line.name, line.phone].filter(Boolean).join(" ");
  return `${line.role}: ${person || "לא שובץ"}`;
}

/** One string for labels and screen readers, e.g. "חובש: דני · נהג: לא שובץ". */
export function gameStaffText(slot: StaffSlot): string | null {
  const lines = gameStaffLines(slot);
  if (!lines) return null;
  return lines.map(staffLineText).join(" · ");
}
