import { GameScheduleDetail } from "@/components/GameScheduleDetail";
import { GameStaffLines } from "@/components/GameStaffLines";
import { MobileDayNav } from "@/components/MobileDayNav";
import {
  HEBREW_DAY_NAMES,
  MOBILE_PITCH_FILTERS,
  kindLabel,
  practiceGameDetail,
  slotMatchesPitch,
  slotsForDay,
  timeLabel,
} from "@/components/display-utils";
import { adminSlotHref } from "@/lib/schedule-view";
import { getSlotType } from "@/lib/slot-types";
import type { SlotDTO, TeamDTO, WeekData } from "@/lib/types";
import { formatDayMonth } from "@/lib/week";

const lightInk = "text-[#1a1214] dark:text-[#1a1214]";
const lightCard = `bg-white ${lightInk} dark:bg-white`;

function DaySlot({ slot, showGameStaff }: { slot: SlotDTO; showGameStaff: boolean }) {
  const style = getSlotType(slot.type);
  const cancelled = slot.status === "cancelled";
  const isGame = slot.type === "home_game" || slot.type === "away_game";
  return (
    <li className={`flex items-stretch overflow-hidden rounded-lg shadow-sm ring-1 ring-black/10 ${lightCard}`}>
      <span aria-hidden className="w-1.5 shrink-0" style={{ background: cancelled ? "#a1a1aa" : style.bg }} />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5 px-3 py-2">
        <p className={`text-base font-black ${lightInk}`}>
          <span dir="ltr" className={`tabular-nums ${cancelled ? "line-through" : ""}`}>
            {timeLabel(slot) ?? "—"}
          </span>
          {" · "}
          <span className={cancelled ? "text-[#3f3f46] line-through dark:text-[#3f3f46]" : "text-[#5c0814] dark:text-[#5c0814]"}>
            {cancelled ? "בוטל" : isGame ? (slot.type === "home_game" ? "משחק בית" : "משחק חוץ") : kindLabel(slot)}
          </span>
        </p>
        {practiceGameDetail(slot) ? (
          <p className="text-[15px] font-semibold text-[#3f3f46] dark:text-[#3f3f46]">{practiceGameDetail(slot)}</p>
        ) : null}
        <GameScheduleDetail slot={slot} tone="on-light" />
        {showGameStaff ? <GameStaffLines slot={slot} tone="on-light" /> : null}
        {cancelled && slot.statusNote ? (
          <p className="text-[15px] font-bold text-[#3f3f46] dark:text-[#3f3f46]">{slot.statusNote}</p>
        ) : null}
        {slot.substituteName && !cancelled ? (
          <p className="text-[15px] font-bold text-[#8e0b20] dark:text-[#8e0b20]">מאמן מחליף: {slot.substituteName}</p>
        ) : null}
        {slot.note ? <p className="text-[15px] text-[#3f3f46] dark:text-[#3f3f46]">{slot.note}</p> : null}
      </div>
    </li>
  );
}

/**
 * One day of the manager schedule: previous/next day, today, and the pitch filter.
 * Light cards keep dark text when the phone prefers dark mode.
 */
export function AdminDayBoard({
  data,
  teams,
  editable,
  showGameStaff,
  activeDay,
  pitchId,
  onPitchChange,
  onPrevious,
  onNext,
  onToday,
  todayCurrent,
}: {
  data: WeekData;
  teams: TeamDTO[];
  editable: boolean;
  showGameStaff: boolean;
  activeDay: string;
  pitchId: string;
  onPitchChange: (pitchId: string) => void;
  onPrevious: () => void;
  onNext: () => void;
  onToday: () => void;
  todayCurrent: boolean;
}) {
  const index = data.dates.indexOf(activeDay);
  const dayTitle = index >= 0 ? `יום ${HEBREW_DAY_NAMES[index]}` : "יום";

  return (
    <div className="schedule-light flex flex-col gap-3">
      <MobileDayNav
        dayTitle={dayTitle}
        dateLabel={formatDayMonth(activeDay)}
        onPrevious={onPrevious}
        onToday={onToday}
        onNext={onNext}
        todayCurrent={todayCurrent}
        tone="on-light"
      />
      <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none]" role="group" aria-label="סינון לפי מגרש">
        {MOBILE_PITCH_FILTERS.map((item) => {
          const on = pitchId === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onPitchChange(item.id)}
              aria-pressed={on}
              className={`min-h-10 shrink-0 rounded-full px-3 text-sm font-bold whitespace-nowrap ring-1 ${
                on
                  ? "bg-[#c8102e] text-white ring-[#c8102e] dark:bg-[#c8102e] dark:text-white"
                  : "bg-white text-[#5c0814] ring-[#d7b4b8] dark:bg-white dark:text-[#5c0814] dark:ring-[#d7b4b8]"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>
      <ol className="flex flex-col gap-2" aria-label="לוח יומי">
        {teams.map((team) => {
          const items = slotsForDay(data.slots, team.id, activeDay).filter((slot) => slotMatchesPitch(slot, pitchId));
          const href = editable && !team.isComments ? adminSlotHref(data.weekStart, team.id, activeDay) : undefined;
          return (
            <li key={team.id} className={`rounded-xl p-3 shadow-sm ring-1 ring-[#d7b4b8] ${lightCard}`}>
              <div className="flex items-baseline justify-between gap-2">
                {href ? (
                  <a href={href} className="min-w-0 text-base font-black text-[#5c0814] underline-offset-2 hover:underline dark:text-[#5c0814]">
                    {team.name}
                  </a>
                ) : (
                  <h3 className="min-w-0 text-base font-black text-[#5c0814] dark:text-[#5c0814]">{team.name}</h3>
                )}
                {href ? (
                  <a href={href} className="shrink-0 text-sm font-black text-[#c8102e] dark:text-[#c8102e]">
                    {items.length ? "+ אימון נוסף" : "+ הוספה"}
                  </a>
                ) : null}
              </div>
              {items.length ? (
                <ul className="mt-2 flex flex-col gap-2">
                  {items.map((slot) => (
                    <DaySlot key={slot.id} slot={slot} showGameStaff={showGameStaff} />
                  ))}
                </ul>
              ) : (
                <p className="mt-1 text-sm font-semibold text-[#3f3f46] dark:text-[#3f3f46]">אין פעילות</p>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
