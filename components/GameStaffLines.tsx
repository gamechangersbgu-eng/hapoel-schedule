import { gameStaffLines, type StaffSlot } from "@/lib/game-staff";

/** Medic on a home game, driver on an away game. An empty assignment reads "לא שובץ". */
export function GameStaffLines({
  slot,
  tone = "on-light",
}: {
  slot: StaffSlot;
  /** on-light keeps dark ink on a white card, including when the phone prefers dark. */
  tone?: "on-light" | "inherit";
}) {
  const line = gameStaffLines(slot);
  if (!line) return null;
  const ink = tone === "on-light" ? "text-[#1a1214] dark:text-[#1a1214]" : "";
  const missing = !line.name && !line.phone;
  return (
    <p className={`w-full max-w-full break-words text-[12px] font-bold leading-snug ${ink}`}>
      <span className="block max-w-full break-words">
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
    </p>
  );
}
