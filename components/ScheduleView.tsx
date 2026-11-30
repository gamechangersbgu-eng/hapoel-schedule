"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { copyPreviousWeekForm } from "@/app/actions";
import { AdminDayView } from "@/components/AdminDayView";
import { NotifyTeamToggle } from "@/components/NotifyTeamToggle";
import { ScheduleViewModeToggle } from "@/components/ScheduleViewModeToggle";
import { TRAINING_SCHEDULE_DENIED } from "@/lib/roles";
import { NOTIFY_TEAM_FIELD } from "@/lib/training-notify";
import { Legend } from "@/components/Legend";
import { TeamFilter } from "@/components/TeamFilter";
import { TeamWeek } from "@/components/TeamWeek";
import { readTeamSelection, saveTeamSelection } from "@/lib/team-selection";
import {
  readStoredScheduleView,
  writeStoredScheduleView,
  type ScheduleViewMode,
} from "@/lib/schedule-view";
import { ScheduleGrid } from "@/components/ScheduleGrid";
import type { WeekData } from "@/lib/types";

type ScheduleViewProps = {
  data: WeekData;
  editable?: boolean;
  message?: string;
  /** Copy-week rewrites trainings. Only the head manager. */
  canScheduleTrainings?: boolean;
  /** Phone view opens on this day when it belongs to the loaded week. */
  focusDay?: string;
  /** Signed-in manager on /admin (owner, admin, physio, coach). Not the public page. */
  managerView?: boolean;
  /** Home and away games show the assigned medic and driver. Manager schedule only. */
  showGameStaff?: boolean;
};

export function ScheduleView({
  data,
  editable = false,
  message,
  canScheduleTrainings = false,
  focusDay,
  managerView = false,
  showGameStaff = false,
}: ScheduleViewProps) {
  const scope = managerView || editable ? "admin" : "public";
  const [mode, setMode] = useState<ScheduleViewMode>("week");
  const modeTouched = useRef(false);
  useEffect(() => {
    if (!managerView || modeTouched.current) return;
    const mobile = window.matchMedia("(max-width: 767px)").matches;
    // Browser-only preference. The first paint is the week so server HTML matches.
    setMode(readStoredScheduleView(window.localStorage, mobile));
  }, [managerView]);
  function chooseMode(next: ScheduleViewMode) {
    modeTouched.current = true;
    setMode(next);
    try {
      writeStoredScheduleView(window.localStorage, next);
    } catch {
      /* the choice lasts for this visit */
    }
  }
  /** null = all teams. Remembered in this browser (shared with the phone view on the public page). */
  const [selected, setSelected] = useState<number[] | null>(null);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time read of browser-only state after mount
    setSelected(readTeamSelection(scope));
  }, [scope]);
  function changeSelection(ids: number[] | null) {
    setSelected(ids);
    saveTeamSelection(scope, ids);
  }

  const teams = useMemo(() => {
    if (!selected) return data.teams;
    return data.teams.filter((team) => selected.includes(team.id) || team.isComments);
  }, [data.teams, selected]);

  const isEmpty = data.slots.length === 0;
  const showWeek = !managerView || mode === "week";
  const managerChrome = managerView || editable;

  return (
    <div className="mx-auto flex max-w-[1400px] flex-col gap-3 px-3 py-4 sm:px-5">
      {managerView ? (
        <div className="no-print flex flex-wrap items-center justify-between gap-2">
          <ScheduleViewModeToggle mode={mode} onChange={chooseMode} />
          {mode === "week" ? (
            <p className="text-xs font-bold text-[#5c0814] md:hidden dark:text-[#5c0814]">
              גלול לצדדים כדי לראות את כל ימי השבוע
            </p>
          ) : null}
        </div>
      ) : null}
      <div
        className={`no-print relative z-30 flex-wrap items-center justify-between gap-3 ${managerChrome ? "flex" : "hidden md:flex"}`}
      >
        <div className={`items-center gap-2 ${managerChrome ? "flex" : "hidden md:flex"}`}>
          <TeamFilter
            teams={data.teams.filter((team) => !team.isComments)}
            selected={selected}
            onChange={changeSelection}
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {editable && canScheduleTrainings ? (
            <>
              <form action={copyPreviousWeekForm} className="flex flex-wrap items-center gap-2">
                <input type="hidden" name="week" value={data.weekStart} />
                <NotifyTeamToggle name={NOTIFY_TEAM_FIELD} />
                <button
                  type="submit"
                  className="rounded-md bg-[#c8102e] px-3 py-1.5 text-sm font-bold text-white hover:bg-[#8e0b20]"
                >
                  העתק שבוע קודם
                </button>
              </form>
              <button
                type="button"
                onClick={() => window.print()}
                className="rounded-md border border-[#c8102e] px-3 py-1.5 text-sm font-bold text-[#c8102e]"
              >
                הדפסה
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => window.print()}
              className="rounded-md border border-[#c8102e] px-3 py-1.5 text-sm font-bold text-[#c8102e]"
            >
              הדפסה
            </button>
          )}
        </div>
      </div>

      {editable ? (
        <p className="no-print rounded-md bg-white px-3 py-2 text-sm font-medium text-[#8e0b20] shadow-sm">
          {canScheduleTrainings
            ? "מצב עריכה — לחצו על תא כדי להוסיף או לשנות אימון. השינוי יופיע מיד בקישור הציבורי."
            : `מצב עריכה — ${TRAINING_SCHEDULE_DENIED}. משחקים, חופש ושאר מסכי הניהול נשארים פתוחים.`}
        </p>
      ) : null}

      {isEmpty ? (
        <p className={`rounded-md ${managerChrome ? "" : "hidden md:block"} border border-dashed border-[#c8102e] bg-white px-3 py-3 text-center text-sm font-medium text-zinc-600 dark:bg-white dark:text-zinc-700`}>
          אין אימונים בשבוע זה.
          {editable ? " לחצו על תא או העתיקו את השבוע הקודם." : ""}
        </p>
      ) : null}

      {message ? (
        <p className="no-print text-center text-sm font-bold text-[#8e0b20]">
          {message}
        </p>
      ) : null}

      {!managerView && !editable ? (
        <div className="md:hidden print:hidden">
          <TeamWeek data={data} focusDay={focusDay} />
        </div>
      ) : null}

      {managerView && mode === "day" ? (
        <div className="print:hidden">
          <AdminDayView
            key={`${data.weekStart}:${focusDay ?? ""}`}
            data={data}
            teams={teams}
            editable={editable}
            focusDay={focusDay}
            showGameStaff={showGameStaff}
          />
        </div>
      ) : null}

      <div
        className={`flex-col items-stretch gap-3 lg:flex-row lg:items-start ${
          managerView ? (showWeek ? "flex" : "hidden print:flex") : editable ? "flex" : "hidden md:flex print:flex"
        }`}
      >
        <div className="min-w-0 flex-1">
          <ScheduleGrid
            dates={data.dates}
            teams={teams}
            slots={data.slots}
            editable={editable}
            weekStart={data.weekStart}
            showGameStaff={showGameStaff}
          />
        </div>
        <Legend />
      </div>
      <p className="no-print pb-6 text-center text-xs text-zinc-500">
        הלוח מתעדכן אונליין. אין צורך לשלוח PDF אחרי כל שינוי.
        <span className="hidden md:inline">
          {" · "}
          <Link href="/tv" className="font-bold text-[#8e0b20] underline">
            מסך טלוויזיה למועדון
          </Link>
        </span>
      </p>
    </div>
  );
}
