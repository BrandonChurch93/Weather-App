// Part 3, `opens`: frames 1097 to 1508. LAB, street-free (D1815): the app opens at iPhone size, in the ruled
// framing of iPhone Now (D1922: from over the temperature to under the whole ring), alone on the frosted stage: no phone, no street, no hand. The first-launch opening, the rain
// and the bow are the app's own.

import { cueFrame, shotAt } from '../timeline';
import { PHONE_FRAMING, STAGE } from '../settings';
import { APP_STAND_IN, addressOf, emptyLayer, framed, share, sizeOf, state, type ShotState } from './common';

export function shotState(frame: number): ShotState {
  const size = sizeOf('iphone');
  // D1922: the ruled framing of iPhone Now, held through the shot's 3 bars (under 4 bars: one framing, no travel).
  // The pane's top and foot are outside the frame, so the stage's line of light is not drawn on its two sides (D1851, 5).
  const pane = framed(size.width, size.height, PHONE_FRAMING.now);
  const layer = emptyLayer();
  layer.stage = { corner: (STAGE.corner.iphone * pane.height) / size.height, line: 0 };
  layer.standIns = ['frosted stage', APP_STAND_IN];
  return state(frame, 'opens', shotAt(frame).shot, {
    address: addressOf('now', { size: 'iphone' }),
    appFrame: size,
    camera: { move: 'hold', lensMm: null, distanceM: null, share: share(frame, cueFrame('opens:arrive'), shotAt(frame).to_frame - 1), pane },
    layer,
  });
}
