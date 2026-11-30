export type SlotDTO = {
  id: number;
  teamId: number;
  date: string;
  endDate: string | null;
  startTime: string | null;
  type: string;
  note: string | null;
  /** "cancelled" when the session or game was called off (shown crossed out). */
  status?: string;
  /** Reason shown to parents, e.g. "המאמן חולה". */
  statusNote?: string | null;
  /** Name of the substitute coach for this session, if any. */
  substituteName?: string | null;
  /** Part of the pitch for trainings, e.g. "½ צפון" (absent = whole pitch / unknown). */
  place?: string | null;
  /** Saved training length, used to restore שעת סיום in the editor. */
  durationMinutes?: number | null;
  /** Chosen סבב, when the training was booked from one. */
  rotationTemplateId?: number | null;
  /** Clock end, derived from start + duration when a length was saved. */
  endTime?: string | null;
  /** Recurring training series, when this row is one occurrence. */
  seriesId?: number | null;
  /** Games: opponent, and for away games the departure time from Beer Sheva (manual override or the suggestion). */
  opponent?: string | null;
  departureTime?: string | null;
  /** Home games: pitch name when one is set (וסרמיל 1, …). */
  pitchName?: string | null;
  /** Practice game (משחק אימון): free-text medic. League games use the medic bank instead. */
  medicName?: string | null;
  /**
   * Manager schedule only. Medic from the bank (`slot_game_details.medic_id`).
   * Absent on the public page and the TV board.
   */
  assignedMedicName?: string | null;
  assignedMedicPhone?: string | null;
  /** Manager schedule only. Driver from the bank (`slot_game_details.driver_id`). */
  assignedDriverName?: string | null;
  assignedDriverPhone?: string | null;
  /** Academy טורניר/ליגה. Absent or "training" is a normal session. */
  sessionKind?: "training" | "tournament" | null;
};

export type TeamDTO = {
  id: number;
  name: string;
  sortOrder: number;
  isComments: boolean;
  /** Pitch-rule band. Football school is `football_school`; absent on older snapshots. */
  ageBandCode?: string | null;
};

export type WeekData = {
  clubName: string;
  seasonStartDate: string;
  weekStart: string;
  weekNumber: number;
  dates: string[];
  teams: TeamDTO[];
  slots: SlotDTO[];
};
