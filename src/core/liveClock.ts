// The one injected live clock. This is the only file in src/ that may read a
// real clock (tests `no-wall-clock` and `no-random` scan for any other).
// Live and autopilot are given this clock; capture is never given one.

import type { InjectedClock } from './time';

/** Seconds since this clock was made, from the browser's steady clock. */
export function createLiveClock(): InjectedClock {
  const start = performance.now();
  return { seconds: () => (performance.now() - start) / 1000 };
}

/** The real instant now, for world time in Live mode only. */
export function realInstantMs(): number {
  return Date.now();
}

/** A clock a test or a tool sets by hand. */
export function createManualClock(startSeconds = 0): InjectedClock & { set(seconds: number): void } {
  let now = startSeconds;
  return { seconds: () => now, set: (seconds) => { now = seconds; } };
}
