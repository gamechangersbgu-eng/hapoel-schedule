"use client";

import type { ScheduleViewMode } from "@/lib/schedule-view";

const button = "min-h-11 min-w-[5.5rem] px-4 text-sm font-black";

export function ScheduleViewModeToggle({
  mode,
  onChange,
}: {
  mode: ScheduleViewMode;
  onChange: (mode: ScheduleViewMode) => void;
}) {
  return (
    <div
      role="group"
      aria-label="בחירת תצוגה"
      className="inline-flex overflow-hidden rounded-xl bg-white ring-1 ring-[#d7b4b8] dark:bg-white dark:ring-[#d7b4b8]"
    >
      <ModeButton current={mode} value="week" onChange={onChange}>
        שבועי
      </ModeButton>
      <ModeButton current={mode} value="day" onChange={onChange}>
        יומי
      </ModeButton>
    </div>
  );
}

function ModeButton({
  current,
  value,
  onChange,
  children,
}: {
  current: ScheduleViewMode;
  value: ScheduleViewMode;
  onChange: (mode: ScheduleViewMode) => void;
  children: string;
}) {
  const on = current === value;
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={() => onChange(value)}
      className={`${button} ${
        on
          ? "bg-[#c8102e] text-white dark:bg-[#c8102e] dark:text-white"
          : "bg-white text-[#5c0814] dark:bg-white dark:text-[#5c0814]"
      }`}
    >
      {children}
    </button>
  );
}
