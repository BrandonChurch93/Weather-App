// The hour ring on the screen (kit/spec/MOTION.md 12.3; kit/spec/SCREENS.md
// screen 1): where the mark of a time stands on the ring's centre line, in
// the frame's own px. The ring is a clock face that never turns, so the point
// is a formula of the layout and the time alone; the film's `touch=ring` and
// the pointer both read it here, and the stage places the ring from the same
// config figures (`camera.ring`), or on the circle the frame itself names
// (`format.ring`, O13) on a window that is none of the reference frames.

import type { AppConfig } from '../core/config';
import type { Vec3, WorldFormat, WorldFrame } from '../core/frame';
import type { WorldInstantMs } from '../core/time';
import { MINUTES_PER_DAY } from '../core/settings';
import { minutesOfLocalDay } from '../core/time';
import { cameraConfig, frameScale, ringOnFrame } from './camera';
import { RING_HOURS, RING_MARK_ID, RING_TICK_SHARE, RING_TICKS, RING_TUBE_SHARE } from './now/settings';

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
  // Where the frame says the interface's ring stands (`format.ring`, O13), the point is on that circle: the stage's camera puts the world's ring there too.
  const on = ringOnFrame(config, format);
  if (on && on.given) return { x: on.x + on.radiusPx * Math.sin(clockDeg * RAD), y: on.y - on.radiusPx * Math.cos(clockDeg * RAD), clockDeg };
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
 * Which hour stands at a clock position of the ring (0 is twelve o'clock, 8 is eight o'clock): of the twelve hours the ring holds,
 * the one that reads so on the clock. The ring holds the whole hour nearest `worldMs` and the eleven after it, `hour[1]` to
 * `hour[12]` as src/data/README.md counts them: the same twelve the frame's labels read (`ringType` of the interface, k 1 to 12),
 * so a sculpture and the label beside it are always one hour (fault 108; the lead's ruling of Dec 6, 2026, 5:27 AM MT: the picture
 * rules, and in approved iPad 01 and iPhone 01 the place of the hour now holds the hour now). On the exact hour and through the half
 * hour after it the place NOW stands at holds that hour; from the half hour on it holds the hour twelve later, and the first
 * sculpture after the NOW point, clockwise, is the next whole hour at every minute (kit/spec/MOTION.md 7.1, Tests).
 *
 * `k` is the hour's place among the values, `hour[k]`, 1 to 12. `hoursAhead` is the whole hours from the hour running now: 0 to 11
 * in the first half of an hour, 1 to 12 in the second.
 */
export function ringHourAt(worldMs: WorldInstantMs, utcOffsetMinutes: number, clockPosition: number): { hoursAhead: number; k: number } {
  const running = Math.floor(worldMs / MS_PER_HOUR);
  const nearest = Math.floor((worldMs + MS_PER_HOUR / 2) / MS_PER_HOUR);
  const position = ((clockPosition % RING_FACE_HOURS) + RING_FACE_HOURS) % RING_FACE_HOURS;
  for (let k = 1; k <= RING_FACE_HOURS; k += 1) {
    const hour = nearest + k - 1;
    const reads = Math.floor(minutesOfLocalDay(hour * MS_PER_HOUR, utcOffsetMinutes) / MINUTES_PER_HOUR) % RING_FACE_HOURS;
    if (reads === position) return { hoursAhead: hour - running, k };
  }
  // Twelve whole hours in a row read twelve different positions, so one of them is met above; this line is never reached.
  return { hoursAhead: nearest + RING_FACE_HOURS - 1 - running, k: RING_FACE_HOURS };
}

/** The part the ring's objects are staged under. */
export const RING_PART = 'hour-ring';

/** The ring as it is staged in a frame, for the builder of its glass: stage space, metres. */
export interface RingStaged {
  /** The middle of the circle; the ring stands upright, facing the rest camera (its plane is z = `centre[2]`). */
  centre: Vec3;
  /** The radius of the band's centre line. */
  radiusM: number;
  /** The band: a round tube this thick. */
  tubeM: number;
  /** The ticks on the band's inner side: how many to the turn (evenly, the first at twelve o'clock) and how long. */
  ticks: number;
  tickM: number;
  /** The twelve hours in clock order from twelve o'clock: the ids of the objects whose boxes hold the small sculptures. */
  hourIds: readonly string[];
  /** The id of the mark, the ring's hand; null when the frame has none. */
  markId: string | null;
}

/**
 * The ring of a staged frame; null where the frame has none (Desktop, every screen but Now). Pure: it reads the frame's own objects
 * (the hour at twelve and the hour at six stand at the ends of a diameter) and changes nothing.
 */
export function ringStaged(frame: WorldFrame): RingStaged | null {
  const hours = frame.objects.filter((object) => object.part === RING_PART && typeof object.values.hour === 'number');
  if (hours.length !== RING_HOURS) return null;
  const byHour = [...hours].sort((a, b) => (a.values.hour as number) - (b.values.hour as number));
  const top = byHour[0].at.position;
  const foot = byHour[RING_HOURS / 2].at.position;
  const radiusM = Math.hypot(top[0] - foot[0], top[1] - foot[1], top[2] - foot[2]) / 2;
  return {
    centre: [(top[0] + foot[0]) / 2, (top[1] + foot[1]) / 2, (top[2] + foot[2]) / 2],
    radiusM,
    tubeM: radiusM * RING_TUBE_SHARE,
    ticks: RING_TICKS,
    tickM: radiusM * RING_TICK_SHARE,
    hourIds: byHour.map((object) => object.id),
    markId: frame.objects.some((object) => object.id === RING_MARK_ID) ? RING_MARK_ID : null,
  };
}
