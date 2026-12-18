import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  pollScheduleRevision,
  SCHEDULE_LIVE_REFRESH_MS,
  TV_AUTO_REFRESH_SECONDS,
} from "./schedule-refresh";
import {
  startVisibilityInterval,
  type IntervalClock,
  type PageVisibilityState,
  type VisibilitySource,
} from "./visibility-interval";

function createClock(): IntervalClock & { advance: (ms: number) => void } {
  let now = 0;
  let nextId = 1;
  const timers = new Map<number, { at: number; fn: () => void }>();
  return {
    setTimeout(fn, ms) {
      const id = nextId;
      nextId += 1;
      timers.set(id, { at: now + ms, fn });
      return id;
    },
    clearTimeout(id) {
      timers.delete(id);
    },
    advance(ms) {
      now += ms;
      for (let steps = 0; steps < 10_000; steps += 1) {
        let dueId: number | undefined;
        let dueAt = Infinity;
        for (const [id, timer] of timers) {
          if (timer.at < dueAt || (timer.at === dueAt && (dueId === undefined || id < dueId))) {
            dueId = id;
            dueAt = timer.at;
          }
        }
        if (dueId === undefined || dueAt > now) return;
        const timer = timers.get(dueId);
        timers.delete(dueId);
        timer?.fn();
      }
      throw new Error("too many timers");
    },
  };
}

function createVisibility(initial: PageVisibilityState = "visible") {
  let visibilityState: PageVisibilityState = initial;
  const listeners = new Set<() => void>();
  const source: VisibilitySource & {
    setVisibility: (next: PageVisibilityState) => void;
    listenerCount: () => number;
  } = {
    get visibilityState() {
      return visibilityState;
    },
    addEventListener(_type, listener) {
      listeners.add(listener);
    },
    removeEventListener(_type, listener) {
      listeners.delete(listener);
    },
    setVisibility(next) {
      if (visibilityState === next) return;
      visibilityState = next;
      for (const listener of [...listeners]) listener();
    },
    listenerCount: () => listeners.size,
  };
  return source;
}

test("open schedule pages and the TV wait 15 minutes between checks", () => {
  assert.equal(SCHEDULE_LIVE_REFRESH_MS, 900_000);
  assert.equal(TV_AUTO_REFRESH_SECONDS, 900);
  assert.equal(TV_AUTO_REFRESH_SECONDS * 1000, SCHEDULE_LIVE_REFRESH_MS);

  const home = readFileSync(new URL("../app/page.tsx", import.meta.url), "utf8");
  const admin = readFileSync(new URL("../app/admin/page.tsx", import.meta.url), "utf8");
  const tv = readFileSync(new URL("../app/tv/page.tsx", import.meta.url), "utf8");
  const live = readFileSync(new URL("../components/ScheduleLiveRefresh.tsx", import.meta.url), "utf8");
  const auto = readFileSync(new URL("../components/AutoRefresh.tsx", import.meta.url), "utf8");

  assert.match(home, /intervalMs=\{SCHEDULE_LIVE_REFRESH_MS\}/);
  assert.match(admin, /intervalMs=\{SCHEDULE_LIVE_REFRESH_MS\}/);
  assert.match(tv, /seconds=\{TV_AUTO_REFRESH_SECONDS\}/);
  assert.match(live, /intervalMs = SCHEDULE_LIVE_REFRESH_MS/);
  assert.match(live, /startVisibilityInterval/);
  assert.match(live, /pollScheduleRevision/);
  assert.match(auto, /seconds = TV_AUTO_REFRESH_SECONDS/);
  assert.match(auto, /startVisibilityInterval/);
  assert.equal(home.includes("45_000"), false);
  assert.equal(admin.includes("45_000"), false);
  assert.equal(tv.includes("seconds={60}"), false);
});

test("a visible page does not check until the interval elapses, then repeats it", () => {
  let ticks = 0;
  const clock = createClock();
  startVisibilityInterval({
    intervalMs: SCHEDULE_LIVE_REFRESH_MS,
    onTick: () => {
      ticks += 1;
    },
    source: createVisibility("visible"),
    clock,
  });

  assert.equal(ticks, 0);
  clock.advance(SCHEDULE_LIVE_REFRESH_MS - 1);
  assert.equal(ticks, 0);
  clock.advance(1);
  assert.equal(ticks, 1);
  clock.advance(SCHEDULE_LIVE_REFRESH_MS - 1);
  assert.equal(ticks, 1);
  clock.advance(1);
  assert.equal(ticks, 2);
});

test("hiding the page pauses the timer, and showing it checks once then waits 15 minutes", () => {
  let ticks = 0;
  const clock = createClock();
  const source = createVisibility("visible");
  startVisibilityInterval({
    intervalMs: SCHEDULE_LIVE_REFRESH_MS,
    onTick: () => {
      ticks += 1;
    },
    source,
    clock,
  });

  clock.advance(SCHEDULE_LIVE_REFRESH_MS / 2);
  source.setVisibility("hidden");
  clock.advance(SCHEDULE_LIVE_REFRESH_MS * 3);
  assert.equal(ticks, 0);

  source.setVisibility("visible");
  assert.equal(ticks, 1);
  clock.advance(SCHEDULE_LIVE_REFRESH_MS - 1);
  assert.equal(ticks, 1);
  clock.advance(1);
  assert.equal(ticks, 2);
});

test("a page opened in the background waits until someone looks at it", () => {
  let ticks = 0;
  const clock = createClock();
  const source = createVisibility("hidden");
  startVisibilityInterval({
    intervalMs: TV_AUTO_REFRESH_SECONDS * 1000,
    onTick: () => {
      ticks += 1;
    },
    source,
    clock,
  });

  clock.advance(TV_AUTO_REFRESH_SECONDS * 1000 * 4);
  assert.equal(ticks, 0);
  source.setVisibility("visible");
  assert.equal(ticks, 1);
  clock.advance(TV_AUTO_REFRESH_SECONDS * 1000);
  assert.equal(ticks, 2);
});

test("only a hidden page pauses; prerender still follows the interval", () => {
  let ticks = 0;
  const clock = createClock();
  startVisibilityInterval({
    intervalMs: 900_000,
    onTick: () => {
      ticks += 1;
    },
    source: createVisibility("prerender"),
    clock,
  });
  clock.advance(900_000);
  assert.equal(ticks, 1);
});

test("stopping clears the timer and the visibility listener", () => {
  let ticks = 0;
  const clock = createClock();
  const source = createVisibility("visible");
  const stop = startVisibilityInterval({
    intervalMs: SCHEDULE_LIVE_REFRESH_MS,
    onTick: () => {
      ticks += 1;
    },
    source,
    clock,
  });

  assert.equal(source.listenerCount(), 1);
  stop();
  assert.equal(source.listenerCount(), 0);
  source.setVisibility("hidden");
  source.setVisibility("visible");
  clock.advance(SCHEDULE_LIVE_REFRESH_MS * 2);
  assert.equal(ticks, 0);
});

test("a failed check does not cancel the next interval", async () => {
  let ticks = 0;
  const clock = createClock();
  startVisibilityInterval({
    intervalMs: SCHEDULE_LIVE_REFRESH_MS,
    onTick: () => {
      ticks += 1;
      if (ticks === 1) throw new Error("offline");
      if (ticks === 2) return Promise.reject(new Error("timeout"));
    },
    source: createVisibility("visible"),
    clock,
  });

  clock.advance(SCHEDULE_LIVE_REFRESH_MS);
  clock.advance(SCHEDULE_LIVE_REFRESH_MS);
  await Promise.resolve();
  clock.advance(SCHEDULE_LIVE_REFRESH_MS);
  assert.equal(ticks, 3);
});

test("the schedule reloads only when the revision increased", async () => {
  assert.deepEqual(
    await pollScheduleRevision(4, async () => ({ ok: true, version: 4 })),
    { version: 4, refresh: false },
  );
  assert.deepEqual(
    await pollScheduleRevision(4, async () => ({ ok: true, version: 3 })),
    { version: 4, refresh: false },
  );
  assert.deepEqual(
    await pollScheduleRevision(4, async () => ({ ok: true, version: 5 })),
    { version: 5, refresh: true },
  );
  assert.deepEqual(
    await pollScheduleRevision(4, async () => ({ ok: false, version: 9 })),
    { version: 4, refresh: false },
  );
  assert.deepEqual(
    await pollScheduleRevision(4, async () => {
      throw new Error("network");
    }),
    { version: 4, refresh: false },
  );
});
