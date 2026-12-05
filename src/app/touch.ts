// Where the film's touch on the hour ring lands (`touch=ring,<state>`, capture only): the point of light's place
// on the ring's centre line, in CSS px of the frame, from the stage's own formula (src/scenes/ring.ts), so the
// film's finger and the picture's light cannot differ. Null on a layout with no ring (Desktop).

import type { AppConfig } from '../core/config';
import type { WorldFormat } from '../core/frame';
import { ringPointAt } from '../scenes/ring';

/** What is read of `info().format` and of the hours' hand. */
export interface RingTouchFrame {
  format: Pick<WorldFormat, 'layout' | 'width' | 'height' | 'pixelRatio'>;
  /** The time now on the day's line, in hours (`hours.nowHour()`). */
  nowHour: number;
  /** Where the point of light stands (`hours.read().shownHour`), or null while the hand rests on now. */
  shownHour: number | null;
}

export function ringTouchPoint(config: AppConfig, frame: RingTouchFrame): { x: number; y: number } | null {
  const format: WorldFormat = { ...frame.format, tier: 'final', capture: true, diagnostic: null };
  const point = ringPointAt(config, format, frame.nowHour * 60, frame.shownHour === null ? 0 : frame.shownHour - frame.nowHour);
  return point === null ? null : { x: point.x, y: point.y };
}
