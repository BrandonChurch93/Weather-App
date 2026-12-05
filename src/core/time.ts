// The two clocks (kit/05-ARCHITECTURE.md, Determinism; kit/spec/MOTION.md, 2.1).
// World time places the sun, the moon, the stars and the data's hour.
// Motion time is what every moving thing reads, kept in bars and a share of a bar.
// Live, both follow one injected clock. In capture both follow the frame
// number and nothing else. Nothing in this file reads a real clock.

import { BEATS_PER_BAR, MINUTES_PER_DAY } from './settings';

/** Motion time in bars: whole bars plus a share of a bar. */
export type MotionBars = number;

/** World time: an instant, in milliseconds since the Unix epoch, UTC. */
export type WorldInstantMs = number;

/** One bar of the film: its start in seconds and its length in seconds (from cut/MAP.json). */
export interface FilmBar {
  startSeconds: number;
  lengthSeconds: number;
}

/** The one clock the live app follows. Seconds since the app started. Injected; see liveClock.ts. */
export interface InjectedClock {
  seconds(): number;
}

export function splitBars(bars: MotionBars): { bar: number; share: number } {
  const bar = Math.floor(bars);
  return { bar, share: bars - bar };
}

/** Seconds of one live bar: `motion.liveBeatSeconds` times the beats in a bar. */
export function liveBarSeconds(liveBeatSeconds: number): number {
  return liveBeatSeconds * BEATS_PER_BAR;
}

/** Live: motion time from the injected clock's seconds. */
export function motionAtSeconds(seconds: number, liveBeatSeconds: number): MotionBars {
  return seconds / liveBarSeconds(liveBeatSeconds);
}

/**
 * The film: motion time at a time in seconds, read from each bar's own start
 * and length, never from a bar's length times a constant. Before the first
 * bar and after the last, time runs on at the nearest bar's length.
 */
export function motionAtFilmSeconds(seconds: number, bars: readonly FilmBar[]): MotionBars {
  if (bars.length === 0) throw new Error('The bar map is empty.');
  const first = bars[0];
  if (seconds < first.startSeconds) return (seconds - first.startSeconds) / first.lengthSeconds;
  let low = 0;
  let high = bars.length - 1;
  while (low < high) {
    const mid = (low + high + 1) >> 1;
    if (bars[mid].startSeconds <= seconds) low = mid;
    else high = mid - 1;
  }
  const bar = bars[low];
  return low + (seconds - bar.startSeconds) / bar.lengthSeconds;
}

export interface FrameTimes {
  frame: number;
  filmSeconds: number;
  motionBars: MotionBars;
  worldMs: WorldInstantMs;
}

export interface CaptureClockOptions {
  fps: number;
  /** Where world time stands at frame 0. */
  worldStartMs: WorldInstantMs;
  liveBeatSeconds: number;
  /** The film's bars. Null until the cue sheet exists: then the live bar is used. */
  bars: readonly FilmBar[] | null;
}

/** Capture: both clocks from the frame number and nothing else. */
export function timesAtFrame(frame: number, options: CaptureClockOptions): FrameTimes {
  if (!Number.isInteger(frame) || frame < 0) throw new Error(`A frame number is a whole number from 0: ${frame}`);
  const filmSeconds = frame / options.fps;
  const motionBars = options.bars
    ? motionAtFilmSeconds(filmSeconds, options.bars)
    : motionAtSeconds(filmSeconds, options.liveBeatSeconds);
  return { frame, filmSeconds, motionBars, worldMs: options.worldStartMs + filmSeconds * 1000 };
}

/** Live: both clocks from the one injected clock. */
export function timesAtLive(clock: InjectedClock, worldStartMs: WorldInstantMs, liveBeatSeconds: number): Omit<FrameTimes, 'frame' | 'filmSeconds'> {
  const seconds = clock.seconds();
  return { motionBars: motionAtSeconds(seconds, liveBeatSeconds), worldMs: worldStartMs + seconds * 1000 };
}

/** Minutes of the local day, 0 up to 1440, for a place whose clock is `utcOffsetMinutes` from UTC. */
export function minutesOfLocalDay(worldMs: WorldInstantMs, utcOffsetMinutes: number): number {
  const minutes = worldMs / 60000 + utcOffsetMinutes;
  return ((minutes % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY;
}

/** `HH:MM`, 24-hour, to minutes of the day. Null if it is not a time. */
export function parseClockTime(text: string): number | null {
  const found = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(text);
  return found ? Number(found[1]) * 60 + Number(found[2]) : null;
}

/** The instant of an ISO date and hour in UTC. Throws if it is not one. */
export function parseInstant(iso: string): WorldInstantMs {
  const ms = Date.parse(iso);
  if (Number.isNaN(ms)) throw new Error(`Not an instant: ${iso}`);
  return ms;
}
