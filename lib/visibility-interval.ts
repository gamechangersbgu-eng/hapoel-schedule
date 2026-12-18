export type PageVisibilityState = "visible" | "hidden" | "prerender";

export type VisibilitySource = {
  readonly visibilityState: PageVisibilityState;
  addEventListener(type: "visibilitychange", listener: () => void): void;
  removeEventListener(type: "visibilitychange", listener: () => void): void;
};

export type IntervalClock = {
  setTimeout(handler: () => void, ms: number): number;
  clearTimeout(id: number): void;
};

/**
 * Browser timer used by the schedule pollers. Called from a client effect,
 * so `window` is only touched after the page has mounted.
 */
export function browserIntervalClock(): IntervalClock {
  return {
    setTimeout: (handler, ms) => window.setTimeout(handler, ms),
    clearTimeout: (id) => window.clearTimeout(id),
  };
}

/**
 * Runs `onTick` on a fixed interval while the page is visible.
 * `document.visibilityState === "hidden"` clears the timer. Becoming visible
 * runs one tick immediately, then starts a fresh interval. The first tick on
 * an already-visible page waits for `intervalMs`, matching `setInterval`.
 * Returns a stop function that clears the timer and the visibility listener.
 */
export function startVisibilityInterval(options: {
  intervalMs: number;
  onTick: () => void | Promise<void>;
  source: VisibilitySource;
  clock: IntervalClock;
}): () => void {
  const { intervalMs, onTick, source, clock } = options;
  let stopped = false;
  let timer: number | undefined;

  function clearTimer() {
    if (timer === undefined) return;
    clock.clearTimeout(timer);
    timer = undefined;
  }

  function safeTick() {
    try {
      void Promise.resolve(onTick()).catch(() => {
        // A failed check must not stop the following interval.
      });
    } catch {
      // A synchronous throw is the same: keep the schedule alive.
    }
  }

  function arm() {
    clearTimer();
    if (stopped || source.visibilityState === "hidden") return;
    timer = clock.setTimeout(() => {
      timer = undefined;
      if (stopped || source.visibilityState === "hidden") return;
      safeTick();
      arm();
    }, intervalMs);
  }

  function onVisibilityChange() {
    if (stopped) return;
    if (source.visibilityState === "hidden") {
      clearTimer();
      return;
    }
    safeTick();
    arm();
  }

  source.addEventListener("visibilitychange", onVisibilityChange);
  arm();

  return () => {
    stopped = true;
    clearTimer();
    source.removeEventListener("visibilitychange", onVisibilityChange);
  };
}
