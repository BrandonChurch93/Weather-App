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

/**
 * THE PAGE'S OWN SPANS ON THE BROWSER'S TIMELINE (round 42, root's Order 7, Dec 30, 2026, 7:48 AM MT): what the Map's
 * picture held the page's thread for, as User Timing measures named `wa:…`, for a check to read
 * (`performance.getEntriesByType('measure')`). Nothing a visitor sees is ruled by them. The browser's steady clock, read
 * here alone (tests/no-wall-clock): `timelineMs` is where a span starts, `timelineSpan` ends it now.
 */
export function timelineMs(): number {
  return performance.now();
}

export function timelineSpan(name: string, startMs: number, detail?: Record<string, unknown>): void {
  try {
    performance.measure(name, { start: startMs, end: performance.now(), detail });
  } catch {
    // A browser without measures that carry a start and a detail notes nothing.
  }
}
