// Part 9, `return` (the name waits for the kit's correction; D1815): frames 6171 to 6599. LAB, street-free: on the
// last kick the pane widens from iPhone size to the whole frame over the bar's first two beats (to `return:bow`)
// with no interface: the app's evening sea and sky, the cloud and its bow, alone. The shot holds through the
// ring-out and the world does not freeze. No phone, no street, no walker.

import { cueFrame, shotAt } from '../timeline';
import { END_PUSH, FILM_PAGE, PHONE_FRAMING, PHONE_LOWER_TO_CUE, STAGE } from '../settings';
import { APP_STAND_IN, BAR_FRAMES, WHOLE_FRAME, addressOf, emptyLayer, framed, framingThroughSizes, lerp, placed, share, state, stepFall, swell, widening, type ShotState } from './common';

/** How many times its size at `return:bow` the page stands on `frame` (settings: END_PUSH): 1 until then. */
export function endPush(frame: number): number {
  const bars = (frame - cueFrame(PHONE_LOWER_TO_CUE)) / BAR_FRAMES;
  if (bars <= 0 || END_PUSH.perBar <= 0) return 1;
  // The speed rises by `swell` over `easeBars` and is even from there: the way gone is that speed's sum.
  const s = Math.min(bars / END_PUSH.easeBars, 1);
  return 1 + END_PUSH.perBar * (END_PUSH.easeBars * (s ** 3 - s ** 4 / 2) + Math.max(0, bars - END_PUSH.easeBars));
}

export function shotState(frame: number): ShotState {
  const shot = shotAt(frame);
  const wide = cueFrame(PHONE_LOWER_TO_CUE);
  const across = share(frame, cueFrame('return:hand'), wide);
  const size = widening(swell(across));
  // D1922: the phone's page stands in the ruled framing of iPhone Now; the frame eases back as the pane widens.
  const pane = framed(size.width, size.height, framingThroughSizes(swell(across), PHONE_FRAMING.end));
  const meets = pane.width >= FILM_PAGE.width - 0.5;
  const closing = endPush(frame);
  const layer = emptyLayer();
  layer.stage = meets ? null : { corner: (lerp(STAGE.corner.iphone, STAGE.corner.desktop, across) * pane.height) / size.height, line: pane.height > FILM_PAGE.height + 0.5 ? 0 : 1, fall: stepFall('return', frame) };
  layer.standIns = meets ? [APP_STAND_IN] : ['frosted stage', APP_STAND_IN];
  return state(frame, 'return', shot.shot, {
    address: addressOf('now', { kind: shot.kind ?? null, size: size.size }),
    appFrame: { width: size.width, height: size.height },
    interface: true, // LAB: it leaves over two beats from the last kick (names.ts, BARE_WORLD)
    camera: { move: frame < wide ? 'widen' : closing > 1 ? 'push' : 'hold', lensMm: null, distanceM: null, share: frame < wide ? across : share(frame, wide, shot.to_frame - 1), pane: !meets ? pane : closing > 1 ? placed(FILM_PAGE.width * closing, FILM_PAGE.height * closing) : WHOLE_FRAME },
    layer,
  });
}
