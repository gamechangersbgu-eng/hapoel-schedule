import Link from "next/link";
import { AppHeader } from "@/components/AppHeader";
import { ScheduleView } from "@/components/ScheduleView";
import { ScheduleLiveRefresh } from "@/components/ScheduleLiveRefresh";
import { getWeekData } from "@/lib/schedule";
import { SCHEDULE_LIVE_REFRESH_MS } from "@/lib/schedule-refresh";
import { getScheduleRevision } from "@/lib/schedule-revision";

export const dynamic = "force-dynamic";

type HomeProps = {
  searchParams: Promise<{ week?: string; day?: string }>;
};

export default async function HomePage({ searchParams }: HomeProps) {
  const { week, day } = await searchParams;
  const [data, revision] = await Promise.all([
    getWeekData(week),
    getScheduleRevision(),
  ]);

  return (
    <div className="min-h-full">
      <ScheduleLiveRefresh initialVersion={revision.version} intervalMs={SCHEDULE_LIVE_REFRESH_MS} />
      <AppHeader
        clubName={data.clubName}
        weekNumber={data.weekNumber}
        weekStart={data.weekStart}
        basePath="/"
        compactOnMobile
      >
        <Link
          href="/admin"
          className="rounded-md border border-white/30 px-3 py-1.5 text-sm font-bold text-white/90 hover:bg-white/10"
        >
          כניסת מנהל
        </Link>
      </AppHeader>
      <ScheduleView data={data} focusDay={day} />
    </div>
  );
}
