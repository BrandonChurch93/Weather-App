// Part 4, `hand` (the name waits for the kit's correction; D1815): frames 1509 to 2056. LAB, street-free: closer
// on the app's ring of hours, the iPhone frame larger than the film frame, on the frosted stage; the ring's point
// is carried and NOW is tapped by the app's own scripted hand; then the frame eases back until the pane is the
// frame's whole height on `sizes:phone` (a join, not a cut). No phone, no street, no thumb.

import { cueFrame, shotAt } from '../timeline';
import { FILM_PAGE, HAND_HOURS, NOW_TAP, STAGE, TOUCH_RING } from '../settings';
import { APP_STAND_IN, BEAT_FRAMES, CENTRE, addressOf, drift, emptyLayer, lerp, placed, share, sizeOf, state, swell, type FilmLayer, type ShotState } from './common';

/**
 * LAB: how much larger than the film frame's height the iPhone frame stands while the ring is turned, and the share of
 * its height that stands on the frame's middle (the ring's own middle). The frame's top edge then lies under the line
 * "Feels like" and its bottom edge over the week's row, through the 3 bars of drift, so no word and no number is cut
 * (measured Dec 14, 2026 on the still of frame 2057: the hours' labels stand from 33% to 74.5% of the pane's height).
 * At 1.5 the frame's top edge cut the temperature's digits in half.
 */
export const RING_CLOSE = { scale: 2.24, centreY: 0.545 } as const;

/** The hours the ring stands ahead of now: carried 3 hours on by the thumb, then run back over the bar from the tap. */
export function hoursAhead(frame: number): number {
  if (frame < cueFrame('hand:turn')) return HAND_HOURS * share(frame, cueFrame('hand:close'), cueFrame('hand:turn'));
  if (frame < cueFrame('hand:now')) return HAND_HOURS;
  return HAND_HOURS * (1 - swell(share(frame, cueFrame('hand:now'), cueFrame('hand:gust'))));
}

function touchAt(frame: number): FilmLayer['touch'] {
  const [close, turn, now] = [cueFrame('hand:close'), cueFrame('hand:turn'), cueFrame('hand:now')];
  // The press, then the carry: the ring shrinks onto the app's point over TOUCH_RING.pressBeats and rides it.
  if (frame < turn) return { kind: 'drag', share: share(frame, close, turn), press: share(frame, close, close + Math.round(BEAT_FRAMES * TOUCH_RING.pressBeats)) };
  // It lets go where the point lands (film only; the app hears of no touch from here).
  const gone = turn + Math.round(BEAT_FRAMES * TOUCH_RING.releaseBeats);
  if (frame < gone) return { kind: 'release', share: share(frame, turn, gone) };
  // The last beat before the tap: the ring closes on the word NOW (film only; the app hears of no touch yet).
  const gathers = now - Math.round(BEAT_FRAMES * NOW_TAP.gather.beats);
  if (frame >= Math.max(gathers, gone) && frame < now) return { kind: 'gather', share: share(frame, gathers, now) };
  if (frame >= now && frame < cueFrame('hand:bow')) return { kind: 'tap', share: share(frame, now, cueFrame('hand:bow')) };
  return null;
}

export function shotState(frame: number): ShotState {
  const push = cueFrame('hand:push');
  const size = sizeOf('iphone');
  const back = swell(share(frame, push, cueFrame('sizes:phone')));
  const held = RING_CLOSE.scale * drift(Math.min(frame, push), cueFrame('hand:close'));
  const scale = lerp(held, 1, back);
  const height = FILM_PAGE.height * scale;
  const pane = placed((height * size.width) / size.height, height, { x: 0.5, y: lerp(RING_CLOSE.centreY, 0.5, back) }, CENTRE);
  const layer = emptyLayer();
  // D1851 (5): in the close the pane's top and foot are outside the frame, and the stage's line of light on the
  // pane's edge stood as a thin upright line on its two sides, brighter as the line's run of light passed (frames
  // 1516 to 1564 of Preview 20's recording). No line there; it comes back by degrees as the frame eases back.
  layer.stage = { corner: (STAGE.corner.iphone * height) / size.height, line: back };
  layer.touch = touchAt(frame);
  layer.standIns = ['frosted stage', APP_STAND_IN];
  return state(frame, 'hand', shotAt(frame).shot, {
    address: addressOf('now', { size: 'iphone' }),
    appFrame: size,
    hoursAhead: hoursAhead(frame),
    camera: { move: frame < push ? 'drift' : 'pull back', lensMm: null, distanceM: null, share: frame < push ? share(frame, cueFrame('hand:close'), push) : share(frame, push, cueFrame('sizes:phone')), pane },
    layer,
  });
}
