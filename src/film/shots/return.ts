// Part 9, `return`: frames 6171 to 6599. The phone in the hand, in the
// street; it sinks out of the frame (no hand); the bow is drawn over the plate; the shot
// holds through the ring-out and the world does not freeze.

import { cueFrame, shotAt } from '../timeline';
import { FILM_PAGE, HAND_DISTANCE_M, HAND_LENS_MM, PHONE_LOWER_TO_CUE } from '../settings';
import { APP_STAND_IN, addressOf, emptyLayer, paneHeightAt, phoneBody, phonePane, share, sizeOf, state, swell, type ShotState } from './common';
import { streetFrame } from './street';

export function shotState(frame: number): ShotState {
  const shot = shotAt(frame);
  const down = cueFrame(PHONE_LOWER_TO_CUE);
  const lowered = swell(share(frame, cueFrame('return:hand'), down));
  const layer = emptyLayer();
  layer.street = streetFrame(frame, frame < down);
  const camera = { lensMm: HAND_LENS_MM, distanceM: HAND_DISTANCE_M };
  if (frame >= down) {
    layer.standIns = [...layer.street.standIns];
    return state(frame, 'return', shot.shot, { camera: { ...camera, move: 'hold', share: share(frame, down, shot.to_frame - 1), pane: null }, layer });
  }
  const pane = phonePane(paneHeightAt(HAND_LENS_MM, HAND_DISTANCE_M), lowered * FILM_PAGE.height);
  layer.phone = { body: phoneBody(pane), pane, screen: 'app', wake: 1 };
  layer.standIns = [...layer.street.standIns, APP_STAND_IN];
  return state(frame, 'return', shot.shot, {
    address: addressOf('now', { kind: shot.kind ?? null, size: 'iphone' }),
    appFrame: sizeOf('iphone'),
    camera: { ...camera, move: 'lower', share: lowered, pane },
    layer,
  });
}
