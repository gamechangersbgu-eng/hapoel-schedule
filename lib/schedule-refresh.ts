/** Open schedule tabs ask whether anything changed this often (15 minutes). */
export const SCHEDULE_LIVE_REFRESH_MS = 900_000;

/** The club TV reloads server data this often (15 minutes). */
export const TV_AUTO_REFRESH_SECONDS = 900;

export type ScheduleRevisionPoll = {
  version: number;
  refresh: boolean;
};

/**
 * Decides whether a schedule page should reload. The revision endpoint is the
 * only request on each tick; server data reloads only when that version went up.
 * A failed read keeps the version the page already has.
 */
export async function pollScheduleRevision(
  currentVersion: number,
  fetchRevision: () => Promise<{ ok: boolean; version: number }>,
): Promise<ScheduleRevisionPoll> {
  try {
    const result = await fetchRevision();
    if (!result.ok) return { version: currentVersion, refresh: false };
    if (result.version > currentVersion) {
      return { version: result.version, refresh: true };
    }
    return { version: currentVersion, refresh: false };
  } catch {
    return { version: currentVersion, refresh: false };
  }
}
