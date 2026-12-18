// Part 4, `hand` (the name waits for the kit's correction; D1815): frames 1509 to 2056. LAB, product first (D3470
// film, Dec 18, 2026; look only, not passed): the hours ahead on desktop Now. The frame is in on the cloud and the
// hours' list, inside the desktop page (PRODUCT_FIRST.hours): no stage, no phone. The hour is carried 3 hours on and
// run back by the app's own scripted hand; then the frame eases back once to the whole page (PHONE_FRAMING.travel's
// frames) and holds there to `sizes:desktop`. A join at both ends, not a cut.
// The desktop layout has no ring of hours and no part marked `data-touch` (by read, src/app/main.tsx 62 to 68): the
// touch the film names there has no place on the page, so the film draws no touch mark. UNKNOWN until a frame is
// drawn: what the desktop's hours list shows while the hour runs.
// (Before, D1815 and D1922: closer on the iPhone page's ring of hours, on the frosted stage. RING_CLOSE stays for the
// files that read it; no shot uses it.)

import { cueFrame, shotAt } from '../timeline';
import { HAND_HOURS, LOOK, NOW_TAP, PHONE_FRAMING, TOUCH_RING } from '../settings';
import { APP_STAND_IN, BEAT_FRAMES, addressOf, drift, emptyLayer, share, sizeOf, state, swell, type FilmLayer, type ShotState } from './common';
import { hoursPane } from './screens';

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

/** The frames between which the frame eases back from the hours ahead to the whole page (settings: PHONE_FRAMING.travel). */
export function weekTravel(): [number, number] {
  const { fromCue, fromBeats, beats } = PHONE_FRAMING.travel;
  const from = cueFrame(fromCue) + Math.round(BEAT_FRAMES * fromBeats);
  return [from, Math.min(cueFrame('sizes:phone'), from + Math.round(BEAT_FRAMES * beats))];
}

export function shotState(frame: number): ShotState {
  const [from, to] = weekTravel();
  const size = sizeOf('desktop');
  // The close framing keeps the slow push (1% a bar) from `hand:close` until the ease back starts; the ease back is
  // one move, eased at both ends, to the whole page.
  const back = share(frame, from, to);
  const pane = hoursPane(1 - back, drift(Math.min(frame, from), cueFrame('hand:close')));
  const layer = emptyLayer();
  layer.touch = touchAt(frame);
  layer.standIns = [APP_STAND_IN];
  return state(frame, 'hand', shotAt(frame).shot, {
    address: addressOf('now', { size: 'desktop' }),
    appFrame: size,
    hoursAhead: hoursAhead(frame),
    camera: { move: frame < from ? 'drift' : frame < to ? 'pull back' : 'hold', lensMm: null, distanceM: null, share: frame < from ? share(frame, cueFrame('hand:close'), from) : frame < to ? share(frame, from, to) : share(frame, to, cueFrame('sizes:desktop')), pane },
    layer,
  });
}
