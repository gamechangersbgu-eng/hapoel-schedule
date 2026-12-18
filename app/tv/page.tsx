import type { Metadata } from "next";
import { AutoRefresh } from "@/components/AutoRefresh";
import { TvBoard } from "@/components/TvBoard";
import { TV_AUTO_REFRESH_SECONDS } from "@/lib/schedule-refresh";
import { getWeekData } from "@/lib/schedule";
import { getTodayRooms } from "@/lib/rooms/rooms-db";
import { israelToday } from "@/services/notifications/maintenance-rules";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "לוח אימונים — מסך מועדון",
};

// Full-screen board for the club TV: always the current week, refreshed every 15 minutes.
export default async function TvPage() {
  const [data, rooms] = await Promise.all([getWeekData(), getTodayRooms(israelToday())]);
  return (
    <>
      <TvBoard data={data} rooms={rooms} />
      <AutoRefresh seconds={TV_AUTO_REFRESH_SECONDS} />
    </>
  );
}
