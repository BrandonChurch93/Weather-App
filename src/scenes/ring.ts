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

/** The same point from the frame's own instant and place: `hoursAhead` hours after `worldMs` at a place `utcOffsetMinutes` from UTC. */
export function ringHourPoint(config: AppConfig, format: WorldFormat, worldMs: WorldInstantMs, utcOffsetMinutes: number, hoursAhead: number): RingPoint | null {
  return ringPointAt(config, format, minutesOfLocalDay(worldMs, utcOffsetMinutes), hoursAhead);
}
