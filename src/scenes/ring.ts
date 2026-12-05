// The hour ring on the screen (kit/spec/MOTION.md 12.3; kit/spec/SCREENS.md
// screen 1): where the mark of a time stands on the ring's centre line, in
// the frame's own px. The ring is a clock face that never turns, so the point
// is a formula of the layout and the time alone; the film's `touch=ring` and
// the pointer both read it here, and the stage places the ring from the same
// config figures (`camera.ring`).

import type { AppConfig } from '../core/config';
import type { WorldFormat } from '../core/frame';
import type { WorldInstantMs } from '../core/time';
import { MINUTES_PER_DAY } from '../core/settings';
import { minutesOfLocalDay } from '../core/time';
import { cameraConfig, frameScale } from './camera';

const RAD = Math.PI / 180;
const WHOLE_TURN_DEG = 360;
const MINUTES_PER_HOUR = 60;
const MS_PER_MINUTE = 60_000;
const MS_PER_HOUR = MINUTES_PER_HOUR * MS_PER_MINUTE;
/** A clock face holds twelve hours in one turn. */
const FACE_MINUTES = MINUTES_PER_DAY / 2;

/** A point on the frame, in the frame's px (the px `format.width` counts). */
export interface RingPoint {
  x: number;
  y: number;
  /** The clock angle of the point, degrees clockwise from the top. */
  clockDeg: number;
}

/**
 * The point on the ring's centre line where the time `hoursAhead` hours after now stands: the hour mark when that
 * time is a whole hour, the point of light's place otherwise. `nowMinutes` is the minute of the local day now.
 * Null on a layout with no ring (desktop).
 */
export function ringPointAt(config: AppConfig, format: WorldFormat, nowMinutes: number, hoursAhead: number): RingPoint | null {
  const seen = cameraConfig(config).ring[format.layout].seen;
  if (!seen) return null;
  const scale = frameScale(config, format);
  const minutes = nowMinutes + hoursAhead * MINUTES_PER_HOUR;
  const clockDeg = (WHOLE_TURN_DEG * (((minutes % FACE_MINUTES) + FACE_MINUTES) % FACE_MINUTES)) / FACE_MINUTES;
  return {
    x: (seen.x + seen.radiusPx * Math.sin(clockDeg * RAD)) * scale,
    y: (seen.y - seen.radiusPx * Math.cos(clockDeg * RAD)) * scale,
    clockDeg,
  };
}

/** The hour of the local day, 0 to 24 with its fraction, at `worldMs` at a place `utcOffsetMinutes` from UTC. */
export function hourOfLocalDay(worldMs: WorldInstantMs, utcOffsetMinutes: number): number {
  return minutesOfLocalDay(worldMs, utcOffsetMinutes) / MINUTES_PER_HOUR;
}

/** The clock angle of an hour of the day on the ring's face, degrees clockwise from the top: twelve hours to a turn. */
export function clockDegOfHour(hourOfDay: number): number {
  const minutes = hourOfDay * MINUTES_PER_HOUR;
  return (WHOLE_TURN_DEG * (((minutes % FACE_MINUTES) + FACE_MINUTES) % FACE_MINUTES)) / FACE_MINUTES;
}

/** The same point from the frame's own instant and place: `hoursAhead` hours after `worldMs` at a place `utcOffsetMinutes` from UTC. */
export function ringHourPoint(config: AppConfig, format: WorldFormat, worldMs: WorldInstantMs, utcOffsetMinutes: number, hoursAhead: number): RingPoint | null {
  return ringPointAt(config, format, minutesOfLocalDay(worldMs, utcOffsetMinutes), hoursAhead);
}

/** The hours the ring holds: one at each clock position. */
export const RING_FACE_HOURS = FACE_MINUTES / MINUTES_PER_HOUR;

/**
 * Which hour stands at a clock position of the ring (0 is twelve o'clock, 8 is eight o'clock): the next whole hour
 * after `worldMs` that reads so on the clock (kit/spec/SCREENS.md, screen 1: when the NOW point passes an hour that
 * hour leaves and the hour twelve hours later arrives in the same position). `hoursAhead` is the whole hours from
 * the hour running now, 1 to 12; `k` is the hour's place among the values, `hour[k]`, as src/data/README.md counts
 * them: `hour[1]` is the whole hour nearest the instant and `hour[k]` the whole hour k - 1 after it.
 */
export function ringHourAt(worldMs: WorldInstantMs, utcOffsetMinutes: number, clockPosition: number): { hoursAhead: number; k: number } {
  const running = Math.floor(worldMs / MS_PER_HOUR);
  const nearest = Math.floor((worldMs + MS_PER_HOUR / 2) / MS_PER_HOUR);
  for (let hoursAhead = 1; hoursAhead <= RING_FACE_HOURS; hoursAhead += 1) {
    const at = (running + hoursAhead) * MS_PER_HOUR;
    const reads = Math.floor(minutesOfLocalDay(at, utcOffsetMinutes) / MINUTES_PER_HOUR) % RING_FACE_HOURS;
    if (reads === ((clockPosition % RING_FACE_HOURS) + RING_FACE_HOURS) % RING_FACE_HOURS) return { hoursAhead, k: running + hoursAhead - nearest + 1 };
  }
  // Twelve whole hours in a row read twelve different positions, so one of them is met above; this line is never reached.
  return { hoursAhead: RING_FACE_HOURS, k: running + RING_FACE_HOURS - nearest + 1 };
}
