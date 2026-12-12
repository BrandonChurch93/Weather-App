// THE INSTANT THE WORLD SHOWS ON THE MAP (the lead's order of 4:17 PM MT, Dec 11, 2026; kit/spec/MOTION.md 8.1: "The time shown
// (the knob on the time bar) decides where clouds, rain, storms, colours and the edge of night are"). The frame's own `worldMs`
// stays the time now: the Map's hours past it are a number on the slab (`values.hours`, ./index.ts; the land's reader is
// `mapShownMs` of ./land.ts and adds them itself, so the frame's instant must not be moved a second time). What takes its light
// from the frame's instant alone, the sky, the sun and the moon, the stars and the sea, is handed this instant instead
// (src/world/pipeline.ts, the one call of `state`), so at 8 AM on the bar the land, the sea and the sky all stand at 8 AM.
// The number glides through a step of the bar (the fold of a move eases every number of an object), and so does this instant.
import type { WorldFrame } from '../../core/frame';
import { SLAB_PART } from './settings';

/** The milliseconds of one hour of the time bar. */
export const SHOWN_HOUR_MS = 3600000;

/** The hours the frame's Map stands past now: the slab's number, 0 where the frame has no slab or the slab names none. */
export function shownHoursOf(frame: Pick<WorldFrame, 'objects'>): number {
  const hours = frame.objects.find((object) => object.part === SLAB_PART)?.values?.hours;
  return typeof hours === 'number' && Number.isFinite(hours) ? hours : 0;
}

/** The instant the frame's sky and sea show: the frame's own, and on the Map the hours of the time bar past it. */
export function worldShownMs(frame: Pick<WorldFrame, 'worldMs' | 'objects'>): number {
  return frame.worldMs + shownHoursOf(frame) * SHOWN_HOUR_MS;
}
