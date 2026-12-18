import Link from "next/link";
import { AppHeader } from "@/components/AppHeader";
import { EditSlotForm } from "@/components/EditSlotForm";
import { ScheduleView } from "@/components/ScheduleView";
import { ScheduleLiveRefresh } from "@/components/ScheduleLiveRefresh";
import { listOpponentClubs } from "@/lib/opponent-cities";
import { loadRotations } from "@/lib/rotations";
import { getWeekData } from "@/lib/schedule";
import { SCHEDULE_LIVE_REFRESH_MS } from "@/lib/schedule-refresh";
import { getScheduleRevision } from "@/lib/schedule-revision";
import { AdminNav } from "@/components/AdminNav";
import { AdminUserMenu } from "@/components/AdminUserMenu";
import { requireUser } from "@/lib/auth";
import { canEditSchedule, canScheduleTrainings } from "@/lib/roles";

export const dynamic = "force-dynamic";

export const metadata = { title: "מצב מנהל · תכנית אימונים" };

type AdminProps = {
  searchParams: Promise<{
    week?: string;
    team?: string;
    date?: string;
    slot?: string;
    error?: string;
    copied?: string;
    saved?: string;
    skipped?: string;
    day?: string;
  }>;
};

export default async function AdminPage({ searchParams }: AdminProps) {
  const user = await requireUser();
  const canEdit = canEditSchedule(user.role);
  const params = await searchParams;
  const [data, revision, rotations, opponents] = await Promise.all([
    getWeekData(params.week, { includeLogistics: true }),
    getScheduleRevision(),
    loadRotations(),
    listOpponentClubs(),
  ]);
  const selectedTeam = data.teams.find(
    (team) => String(team.id) === params.team,
  );
  const selectedDate = params.date;
  const slotId = params.slot ? Number(params.slot) : undefined;
  const message = params.copied
    ? "השבוע הקודם הועתק"
    : params.saved
      ? params.skipped
        ? `הסדרה נשמרה. ${params.skipped === "1" ? "מועד אחד דולג." : `${params.skipped} מועדים דולגו.`}`
        : "האימון נשמר"
      : params.error && !selectedTeam
        ? params.error
        : undefined;

  return (
    <div className="min-h-full">
      <ScheduleLiveRefresh initialVersion={revision.version} intervalMs={SCHEDULE_LIVE_REFRESH_MS} />
      <AppHeader
        clubName={data.clubName}
        weekNumber={data.weekNumber}
        weekStart={data.weekStart}
        basePath="/admin"
        adminMode
      >
        <Link
          href={`/?week=${data.weekStart}`}
          className="rounded-md border border-white/30 px-3 py-1.5 text-sm font-bold text-white/90 hover:bg-white/10"
        >
          תצוגה ציבורית
        </Link>
        <AdminUserMenu user={user} />
      </AppHeader>
      <AdminNav current="/admin" />
      <ScheduleView
        data={data}
        editable={canEdit}
        managerView
        showGameStaff
        canScheduleTrainings={canScheduleTrainings(user.role)}
        message={message}
        focusDay={params.day && /^\d{4}-\d{2}-\d{2}$/.test(params.day) ? params.day : undefined}
      />
      {canEdit && selectedTeam && selectedDate ? (
        <EditSlotForm
          key={`${selectedTeam.id}-${selectedDate}-${slotId ?? "new"}`}
          team={selectedTeam}
          date={selectedDate}
          weekStart={data.weekStart}
          slots={data.slots}
          slotId={Number.isFinite(slotId) ? slotId : undefined}
          error={params.error}
          rotations={rotations}
          opponentNames={opponents.map((club) => club.name)}
          canScheduleTrainings={canScheduleTrainings(user.role)}
        />
      ) : null}
    </div>
  );
}
