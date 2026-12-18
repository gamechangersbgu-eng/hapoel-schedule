"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { TV_AUTO_REFRESH_SECONDS } from "@/lib/schedule-refresh";
import { browserIntervalClock, startVisibilityInterval } from "@/lib/visibility-interval";

/** Re-fetches server data every `seconds` while the tab is visible. Hidden tabs wait. */
export function AutoRefresh({ seconds = TV_AUTO_REFRESH_SECONDS }: { seconds?: number }) {
  const router = useRouter();
  useEffect(() => {
    return startVisibilityInterval({
      intervalMs: seconds * 1000,
      source: document,
      clock: browserIntervalClock(),
      onTick: () => {
        router.refresh();
      },
    });
  }, [router, seconds]);
  return null;
}
