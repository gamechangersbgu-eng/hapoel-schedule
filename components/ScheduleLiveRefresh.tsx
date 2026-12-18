"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { pollScheduleRevision, SCHEDULE_LIVE_REFRESH_MS } from "@/lib/schedule-refresh";
import { browserIntervalClock, startVisibilityInterval } from "@/lib/visibility-interval";

type ScheduleLiveRefreshProps = {
  initialVersion: number;
  /** Poll interval in ms while the tab is visible. Hidden tabs do not poll. */
  intervalMs?: number;
};

/**
 * Polls the schedule revision and refreshes server data when it increases.
 * The timer pauses while the document is hidden. Showing the page checks once
 * immediately, then waits for another full interval.
 */
export function ScheduleLiveRefresh({
  initialVersion,
  intervalMs = SCHEDULE_LIVE_REFRESH_MS,
}: ScheduleLiveRefreshProps) {
  const router = useRouter();
  const versionRef = useRef(initialVersion);

  useEffect(() => {
    versionRef.current = initialVersion;
  }, [initialVersion]);

  useEffect(() => {
    let cancelled = false;

    const stop = startVisibilityInterval({
      intervalMs,
      source: document,
      clock: browserIntervalClock(),
      onTick: async () => {
        const outcome = await pollScheduleRevision(versionRef.current, async () => {
          const res = await fetch("/api/schedule/revision", { cache: "no-store" });
          if (!res.ok) return { ok: false, version: versionRef.current };
          const body = (await res.json()) as { version: number };
          return { ok: true, version: body.version };
        });
        if (cancelled || !outcome.refresh) return;
        versionRef.current = outcome.version;
        router.refresh();
      },
    });

    return () => {
      cancelled = true;
      stop();
    };
  }, [router, intervalMs]);

  return null;
}
