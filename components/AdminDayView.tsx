"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AdminDayBoard } from "@/components/AdminDayBoard";
import { todayISO } from "@/components/display-utils";
import { todayJump } from "@/lib/mobile-day-nav";
import { dayInWeek, managerDayHref } from "@/lib/schedule-view";
import type { TeamDTO, WeekData } from "@/lib/types";
import { addDaysISO } from "@/lib/week";

/** Day controls for /admin. Crossing into another week loads that week with the day selected. */
export function AdminDayView({
  data,
  teams,
  editable,
  focusDay,
  showGameStaff,
}: {
  data: WeekData;
  teams: TeamDTO[];
  editable: boolean;
  focusDay?: string;
  showGameStaff: boolean;
}) {
  const router = useRouter();
  const [pitchId, setPitchId] = useState("all");
  const [activeDay, setActiveDay] = useState(() => dayInWeek(data.dates, focusDay, todayISO()));

  function remember(day: string) {
    const url = new URL(window.location.href);
    url.searchParams.set("week", data.weekStart);
    url.searchParams.set("day", day);
    for (const key of ["team", "slot", "error", "saved", "copied", "skipped"]) url.searchParams.delete(key);
    window.history.replaceState(null, "", `${url.pathname}?${url.searchParams.toString()}`);
  }

  function move(delta: number) {
    const index = data.dates.indexOf(activeDay);
    const nextIndex = index + delta;
    if (nextIndex >= 0 && nextIndex < data.dates.length) {
      const next = data.dates[nextIndex];
      setActiveDay(next);
      remember(next);
      return;
    }
    router.push(managerDayHref(addDaysISO(activeDay, delta)));
  }

  function goToday() {
    const today = todayISO();
    const jump = todayJump(data.weekStart, today, "/admin");
    if (jump.kind === "navigate") {
      router.push(jump.href);
      return;
    }
    setActiveDay(jump.day);
    remember(jump.day);
  }

  return (
    <AdminDayBoard
      data={data}
      teams={teams}
      editable={editable}
      showGameStaff={showGameStaff}
      activeDay={activeDay}
      pitchId={pitchId}
      onPitchChange={setPitchId}
      onPrevious={() => move(-1)}
      onNext={() => move(1)}
      onToday={goToday}
      todayCurrent={activeDay === todayISO()}
    />
  );
}
