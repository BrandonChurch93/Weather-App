// Part 9, `return` (the name waits for the kit's correction; D1815): frames 6171 to 6599. LAB, street-free: on the
// last kick the pane widens from iPhone size to the whole frame over the bar's first two beats (to `return:bow`)
// with no interface: the app's evening sea and sky, the cloud and its bow, alone. The shot holds through the
// ring-out and the world does not freeze. No phone, no street, no walker.

import { cueFrame, shotAt } from '../timeline';
import { FILM_PAGE, PHONE_LOWER_TO_CUE, STAGE } from '../settings';
import { APP_STAND_IN, WHOLE_FRAME, addressOf, emptyLayer, fillsHeight, lerp, share, state, swell, widening, type ShotState } from './common';

export function shotState(frame: number): ShotState {
  const shot = shotAt(frame);
  const wide = cueFrame(PHONE_LOWER_TO_CUE);
  const across = share(frame, cueFrame('return:hand'), wide);
  const size = widening(swell(across));
  const pane = fillsHeight(size.width, size.height);
  const meets = pane.width >= FILM_PAGE.width - 0.5;
  const layer = emptyLayer();
  layer.stage = meets ? null : { corner: (lerp(STAGE.corner.iphone, STAGE.corner.desktop, across) * pane.height) / size.height };
  layer.standIns = meets ? [APP_STAND_IN] : ['frosted stage', APP_STAND_IN];
  return state(frame, 'return', shot.shot, {
    address: addressOf('now', { kind: shot.kind ?? null, size: size.size }),
    appFrame: { width: size.width, height: size.height },
    interface: true, // LAB: it leaves over two beats from the last kick (names.ts, BARE_WORLD)
    camera: { move: frame < wide ? 'widen' : 'hold', lensMm: null, distanceM: null, share: frame < wide ? across : share(frame, wide, shot.to_frame - 1), pane: meets ? WHOLE_FRAME : pane },
    layer,
  });
}
