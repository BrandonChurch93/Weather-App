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
import { pointOnFrame } from '../motion/touch';
import { ringOnFrame } from './camera';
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
  // The ring's circle on this frame: where the frame says the interface's ring stands (`format.ring`, O13), or the config's own under
  // the fitted framing; the stage's camera puts the world's ring on the same circle.
  const on = ringOnFrame(config, format);
  if (!on) return null;
  const minutes = nowMinutes + hoursAhead * MINUTES_PER_HOUR;
  const clockDeg = (WHOLE_TURN_DEG * (((minutes % FACE_MINUTES) + FACE_MINUTES) % FACE_MINUTES)) / FACE_MINUTES;
  return { x: on.x + on.radiusPx * Math.sin(clockDeg * RAD), y: on.y - on.radiusPx * Math.cos(clockDeg * RAD), clockDeg };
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
 * the one that reads so on the clock. On Now the ring holds the first whole hour AFTER `worldMs` and the eleven after it
 * (kit/spec/SCREENS.md, Now's rules: "The hours start at the next whole hour after now"; Equal 28: "the first hour label on Now is
 * the first whole hour after `place.time`"; the lead's ruling of Dec 6, 2026, 5:59 AM MT, fault 108): the data's `listFrom`, where
 * the hours list starts (src/data/README.md), so `hour[listFrom]` to `hour[listFrom + 11]`. The whole hour NEAREST the instant is
 * the count of Tonight, the hour charts and the time bar, not the ring's. So the place NOW stands at holds the hour twelve hours
 * later at every minute, the first sculpture after the NOW point, clockwise, is the next whole hour, and when NOW passes an hour
 * that hour leaves (kit/spec/MOTION.md 7.1). On the exact hour that hour is not after the instant: it has left.
 *
 * `k` is the hour's place among the values, `hour[k]`: `hour[1]` is the whole hour nearest the instant, so `listFrom` is 2 from
 * the exact hour until the half hour and 1 from the half hour on, and `k` runs `listFrom` to `listFrom + 11`. `hoursAhead` is the
 * whole hours from the hour running now, 1 to 12.
 */
export function ringHourAt(worldMs: WorldInstantMs, utcOffsetMinutes: number, clockPosition: number): { hoursAhead: number; k: number } {
  const running = Math.floor(worldMs / MS_PER_HOUR);
  const nearest = Math.floor((worldMs + MS_PER_HOUR / 2) / MS_PER_HOUR);
  // The first whole hour after the instant: the hour after the running one, also on the exact hour (src/data/values.ts, `listFrom`).
  const first = running + 1;
  const listFrom = first - nearest + 1;
  const position = ((clockPosition % RING_FACE_HOURS) + RING_FACE_HOURS) % RING_FACE_HOURS;
  for (let step = 0; step < RING_FACE_HOURS; step += 1) {
    const hour = first + step;
    const reads = Math.floor(minutesOfLocalDay(hour * MS_PER_HOUR, utcOffsetMinutes) / MINUTES_PER_HOUR) % RING_FACE_HOURS;
    if (reads === position) return { hoursAhead: hour - running, k: listFrom + step };
  }
  // Twelve whole hours in a row read twelve different positions, so one of them is met above; this line is never reached.
  return { hoursAhead: RING_FACE_HOURS, k: listFrom + RING_FACE_HOURS - 1 };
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

/** The ring as it is SEEN on a frame: the circle of its band's centre line, CSS px of the frame. */
export interface RingSeen {
  /** The middle of the circle. */
  x: number;
  y: number;
  /** The radius of the circle as the frame's camera shows it. */
  radiusPx: number;
}

/**
 * Where the ring of a frame is seen, by the frame's OWN camera and its OWN twelve hours (kit/spec/MOTION.md, Size to size: the ring is
 * "one rigid whole" and "slides and rises as a whole"): the hour at twelve and the hour at six, each put on the frame by the world's
 * projection, stand at the ends of the circle's upright diameter. At rest it is the circle the frame handed (`format.ring`); in a
 * move it is the circle of that instant, whatever the move, the leg and the way, because the frame of the instant carries the
 * camera and the hours as the mover has them. Null where the frame has no ring (Desktop, every screen but Now) or the ring is
 * behind the camera. Pure.
 * It is the HOURS' circle (the middles of the twelve hours; the hours' words belong to it). The ring's glass is seen a little inside
 * it: its brightest line lies at 0.962 to 0.964 of this radius (MEASURED on drawn frames, Dec 10, 2026: 4.5 px inside at radius 120,
 * 6.5 px inside at 183, at rest and through a change of size).
 */
export function ringSeen(frame: WorldFrame): RingSeen | null {
  const ring = ringStaged(frame);
  if (!ring) return null;
  const [cx, cy, cz] = ring.centre;
  const top = pointOnFrame([cx, cy + ring.radiusM, cz], frame.camera, frame.format.height);
  const foot = pointOnFrame([cx, cy - ring.radiusM, cz], frame.camera, frame.format.height);
  if (!top || !foot) return null;
  return { x: (top.xPx + foot.xPx) / 2, y: (top.yPx + foot.yPx) / 2, radiusPx: Math.hypot(top.xPx - foot.xPx, top.yPx - foot.yPx) / 2 };
}

/** One hour of the ring as it is SEEN on a frame, CSS px of the frame. */
export interface HourSeen {
  /** Its clock position, 0 (twelve o'clock) to 11, and the hour of the list it shows (`hour[k]` of the values). */
  hour: number;
  k: number;
  /** The middle of its box. */
  x: number;
  y: number;
  /** The width of its box as the frame's camera shows it. */
  widthPx: number;
  /**
   * How much of it is here, 0 to 1, by its own arrival (`WorldArrival`): whole (1) where it has none or changes under vapour; the
   * share of its way done while it arrives by `form`; what is left of its way while it leaves by `unform`; its opacity in a fade.
   */
  seen: number;
}

/**
 * The hours of the ring as they are seen on a frame, in clock order from twelve o'clock, by the frame's OWN camera and its OWN
 * objects (kit/spec/MOTION.md, Size to size: "the first six hour sculptures lift off the ring, travel to the hours list and settle
 * there at list size ...; the rest and the ring leave by `unform`"): each hour is read where the mover has it at that instant and
 * as much as its arrival says, so an hour that travels is followed and an hour that leaves is known as it thins. An entry is null
 * where that hour is behind the camera; the whole is null where the frame has no hour of the ring (Desktop at rest, every screen
 * but Now). Pure. It reads the hours alone: the ring's circle is `ringSeen`.
 */
export function hoursSeen(frame: WorldFrame): readonly (HourSeen | null)[] | null {
  const hours = frame.objects.filter((object) => object.part === RING_PART && typeof object.values.hour === 'number');
  if (hours.length === 0) return null;
  return [...hours]
    .sort((a, b) => (a.values.hour as number) - (b.values.hour as number))
    .map((object) => {
      const at = pointOnFrame(object.at.position, frame.camera, frame.format.height);
      if (!at) return null;
      const arrival = object.arrival;
      const seen = !arrival || arrival.way === 'cloud' ? 1 : arrival.way === 'form' ? arrival.share : arrival.way === 'unform' ? 1 - arrival.share : arrival.opacity;
      return {
        hour: object.values.hour as number,
        k: typeof object.values.k === 'number' ? object.values.k : (object.values.hour as number),
        x: at.xPx,
        y: at.yPx,
        widthPx: (frame.camera.focalPx * object.box[0] * object.at.scale[0]) / at.depthM,
        seen: Math.min(Math.max(seen, 0), 1),
      };
    });
}
