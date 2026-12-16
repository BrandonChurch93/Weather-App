// Part 4, `hand` (the name waits for the kit's correction; D1815): frames 1509 to 2056. LAB, street-free: closer
// on the app's ring of hours, the iPhone frame larger than the film frame, on the frosted stage; the ring's point
// is carried and NOW is tapped by the app's own scripted hand; then the frame travels once down to the week's row
// at the page's foot and holds there to `sizes:phone` (D1922; a join, not a cut). No phone, no street, no thumb.

import { cueFrame, shotAt } from '../timeline';
import { FILM_PAGE, HAND_HOURS, LOOK, NOW_TAP, PHONE_FRAMING, STAGE, TOUCH_RING } from '../settings';
import { APP_STAND_IN, BEAT_FRAMES, addressOf, drift, emptyLayer, framed, framingBetween, lerp, share, sizeOf, state, swell, type FilmLayer, type ShotState } from './common';

/**
 * LAB: how much larger than the film frame's height the iPhone frame stands while the ring is turned, and the share of
 * its height that stands on the frame's middle (the ring's own middle). The frame's top edge then lies under the line
 * "Feels like" and its bottom edge over the week's row, through the 3 bars of drift, so no word and no number is cut
 * (measured Dec 14, 2026 on the still of frame 2057: the hours' labels stand from 33% to 74.5% of the pane's height).
 * At 1.5 the frame's top edge cut the temperature's digits in half.
 */
// D1989 (4 c), for the lab, Dec 15, 2026: it was 2.24 about 0.545. The hours' labels then stood 0.015 of the page
// under the frame's top at the start of the drift and 0.011 at its end, and 0.023 and 0.019 over its foot. At 2.18
// about 0.5415 the two are even and both wider: 0.025 at the start of the drift, 0.020 at its end (59 and 49 film
// px), and the frame's top stays under the line "Feels like" (0.3107). The soft fall at the frame's top and foot
// (STAGE.feather.end, 0.012 of the page here) reaches no label.
export const RING_CLOSE: { scale: number; centreY: number } = LOOK.ring ?? { scale: 2.18, centreY: 0.5415 };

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

/** The frames between which the frame travels from the ring to the week's row (settings: PHONE_FRAMING.travel). */
export function weekTravel(): [number, number] {
  const { fromCue, fromBeats, beats } = PHONE_FRAMING.travel;
  const from = cueFrame(fromCue) + Math.round(BEAT_FRAMES * fromBeats);
  return [from, Math.min(cueFrame('sizes:phone'), from + Math.round(BEAT_FRAMES * beats))];
}

export function shotState(frame: number): ShotState {
  const [from, to] = weekTravel();
  const size = sizeOf('iphone');
  // D1922 (4): this is the one phone page that holds the screen 4 bars. Once the bow is at rest the frame travels
  // once, eased at both ends, from the ring down to the page's foot, where the ring and the week's row are whole,
  // and holds there to `sizes:phone` (a join, not a cut). It was an ease back to the page as tall as the frame.
  const back = swell(share(frame, from, to));
  const held = { scale: RING_CLOSE.scale * drift(Math.min(frame, from), cueFrame('hand:close')), centreY: RING_CLOSE.centreY };
  const pane = framed(size.width, size.height, framingBetween(held, PHONE_FRAMING.week, back));
  const height = pane.height;
  const layer = emptyLayer();
  // D1851 (5): in the close the pane's top and foot are outside the frame, and the stage's line of light on the
  // pane's edge stood as a thin upright line on its two sides, brighter as the line's run of light passed (frames
  // 1516 to 1564 of Preview 20's recording). No line there; it comes back by degrees as the frame eases back.
  // The pane's top and foot stay outside the frame through the whole part now: no line on its two sides.
  // D1989 (4 b), for the lab: in this ease back the page's rows come in past the frame's top and foot. The soft
  // fall there is taller through the move (its tallest at the move's middle), so a row comes up out of the stage
  // and no row is cut by an edge; at both ends of the move it is the stage's own.
  const through = share(frame, from, to);
  const past = Math.max(0, Math.min(-pane.y, pane.y + height - FILM_PAGE.height));
  const fall = Math.min(past, lerp(STAGE.feather.end, STAGE.feather.endInTravel, Math.sin(Math.PI * through) ** 2));
  layer.stage = { corner: (STAGE.corner.iphone * height) / size.height, line: 0, fall };
  layer.touch = touchAt(frame);
  layer.standIns = ['frosted stage', APP_STAND_IN];
  return state(frame, 'hand', shotAt(frame).shot, {
    address: addressOf('now', { size: 'iphone' }),
    appFrame: size,
    hoursAhead: hoursAhead(frame),
    camera: { move: frame < from ? 'drift' : frame < to ? 'pull back' : 'hold', lensMm: null, distanceM: null, share: frame < from ? share(frame, cueFrame('hand:close'), from) : frame < to ? share(frame, from, to) : share(frame, to, cueFrame('sizes:phone')), pane },
    layer,
  });
}
