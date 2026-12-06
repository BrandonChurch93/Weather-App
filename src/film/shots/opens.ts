// Part 3, `opens`: frames 1097 to 1508. The app's first frame fills the
// phone's pane; the first-launch opening, the rain and the bow are the app's
// own. The film keeps its slow push and adds nothing.

import { cueFrame, shotAt } from '../timeline';
import { HOME_DISTANCE_M, HOME_LENS_MM } from '../settings';
import { APP_STAND_IN, addressOf, emptyLayer, phoneBody, share, sizeOf, state, type ShotState } from './common';
import { homePane } from './home';
import { streetFrame } from './street';
import { handFor } from './bodies';

export function shotState(frame: number): ShotState {
  const pane = homePane(frame);
  const layer = emptyLayer();
  layer.street = streetFrame(frame, true);
  layer.phone = { body: phoneBody(pane), pane, screen: 'app', wake: 1 };
  layer.bodies = handFor(phoneBody(pane), pane);
  layer.standIns = [...layer.street.standIns.filter((name) => name !== 'phone solid'), 'phone solid', 'hand box', 'thumb point', APP_STAND_IN];
  return state(frame, 'opens', shotAt(frame).shot, {
    address: addressOf('now', { size: 'iphone' }),
    appFrame: sizeOf('iphone'),
    camera: { move: 'drift', lensMm: HOME_LENS_MM, distanceM: HOME_DISTANCE_M, share: share(frame, cueFrame('opens:arrive'), shotAt(frame).to_frame - 1), pane },
    layer,
  });
}
