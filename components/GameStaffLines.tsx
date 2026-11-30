import { gameStaffLines, type StaffSlot } from "@/lib/game-staff";

/** חובש and נהג for a league game. Unassigned people read "לא שובץ". */
export function GameStaffLines({
  slot,
  tone = "on-light",
}: {
  slot: StaffSlot;
  /** on-light keeps dark ink on a white card, including when the phone prefers dark. */
  tone?: "on-light" | "inherit";
}) {
  const lines = gameStaffLines(slot);
  if (!lines) return null;
  const ink = tone === "on-light" ? "text-[#1a1214] dark:text-[#1a1214]" : "";
  return (
    <p className={`w-full max-w-full break-words text-[12px] font-bold leading-snug ${ink}`}>
      {lines.map((line) => {
        const missing = !line.name && !line.phone;
        return (
          <span key={line.role} className="block max-w-full break-words">
            {line.role}: {missing ? "לא שובץ" : line.name}
            {line.phone ? (
              <>
                {line.name ? " " : null}
                <span dir="ltr" className="tabular-nums">
                  {line.phone}
                </span>
              </>
            ) : null}
          </span>
        );
      })}
    </p>
  );
}
