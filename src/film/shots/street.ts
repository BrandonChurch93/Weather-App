// Part 1, `street` (the name waits for the kit's correction; D1815, Dec 14, 2026: the street is cut from the film):
// frames 0 to 548. LAB, street-free: the app's own glass cloud, close, in the evening rain of the moment, with no
// interface, no device and no street. The framing is the last shot's own close framing (`closePane`), pushed slowly.
// `streetFrame` is still handed on for the files that read it; no shot draws it.

import { partAt, shotAt } from '../timeline';
import { streetFrame } from '../street';
import { CAMERA } from '../settings';
import { APP_STAND_IN, addressOf, emptyLayer, share, sizeOf, state, type ShotState } from './common';
import { ENLARGED_STAND_IN, closePane, closePush } from './closeups';

export { streetFrame };

export function shotState(frame: number): ShotState {
  const part = partAt(frame);
  const layer = emptyLayer();
  layer.standIns = [ENLARGED_STAND_IN, APP_STAND_IN];
  return state(frame, part.id, shotAt(frame).shot, {
    address: addressOf('now', { size: 'desktop' }),
    appFrame: sizeOf('desktop'),
    interface: false,
    camera: { move: 'close', lensMm: CAMERA.closeup.lensMm, distanceM: CAMERA.closeup.distanceM / closePush(frame, part.from_frame), share: share(frame, part.from_frame, part.to_frame - 1), pane: closePane(frame, part.from_frame) },
    layer,
  });
}
