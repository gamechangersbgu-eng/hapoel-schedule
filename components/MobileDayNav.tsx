"use client";

/** Phone day row: previous day, jump to today, next day. */
export function MobileDayNav({
  dayTitle,
  dateLabel,
  onPrevious,
  onToday,
  onNext,
  todayCurrent = false,
  tone = "adaptive",
}: {
  dayTitle: string;
  dateLabel: string;
  onPrevious: () => void;
  onToday: () => void;
  onNext: () => void;
  todayCurrent?: boolean;
  /** on-light keeps dark ink on the paper background, including when the phone prefers dark. */
  tone?: "adaptive" | "on-light";
}) {
  const button =
    "min-h-11 rounded-xl px-2 text-sm font-black";
  const side =
    tone === "on-light"
      ? `${button} bg-[#f4e6e8] text-[#5c0814] dark:bg-[#f4e6e8] dark:text-[#5c0814]`
      : `${button} bg-[#f4e6e8] text-[#5c0814] dark:bg-zinc-800 dark:text-white`;
  const title =
    tone === "on-light"
      ? "text-center text-sm font-black text-[#5c0814] dark:text-[#5c0814]"
      : "text-center text-sm font-black text-[#5c0814] dark:text-white";
  const dateInk = tone === "on-light" ? "text-zinc-600 dark:text-zinc-700" : "text-zinc-500";
  return (
    <div className="flex flex-col gap-2">
      <p className={title}>
        {dayTitle}
        <span className={`block text-xs font-semibold ${dateInk}`}>{dateLabel}</span>
      </p>
      <div className="grid grid-cols-3 items-center gap-2">
        <button type="button" onClick={onPrevious} className={side}>
          → יום קודם
        </button>
        <button
          type="button"
          onClick={onToday}
          aria-current={todayCurrent ? "date" : undefined}
          className={`${button} bg-[#c8102e] text-white`}
        >
          היום
        </button>
        <button type="button" onClick={onNext} className={side}>
          יום הבא ←
        </button>
      </div>
    </div>
  );
}
