// Part 3, `opens`: frames 1097 to 1508. LAB, product first (D3470 film, Dec 18, 2026; look only, not passed): the app
// opens at desktop size and is the whole film frame: no phone, no stage, no street, no hand. The first-launch
// opening, the rain and the bow are the app's own. Once the bow of `opens:bow` is at rest the frame starts in towards
// the cloud and the hours ahead and is there on `hand:close` (a join, not a cut).
// (Before, D1815 and D1922: the app opened at iPhone size, alone on the frosted stage.)

import { cueFrame, shotAt } from '../timeline';
import { PRODUCT_FIRST } from '../settings';
import { APP_STAND_IN, BEAT_FRAMES, addressOf, emptyLayer, share, sizeOf, state, type ShotState } from './common';
import { hoursPane } from './screens';

/** The frame on which the frame starts in on the hours ahead: PRODUCT_FIRST.hours.inBeats before `hand:close`. */
export function hoursInFrom(): number {
  return cueFrame('hand:close') - Math.round(BEAT_FRAMES * PRODUCT_FIRST.hours.inBeats);
}

export function shotState(frame: number): ShotState {
  const size = sizeOf('desktop');
  const from = hoursInFrom();
  const layer = emptyLayer();
  layer.standIns = [APP_STAND_IN];
  return state(frame, 'opens', shotAt(frame).shot, {
    address: addressOf('now', { size: 'desktop' }),
    appFrame: size,
    camera: {
      move: frame < from ? 'hold' : 'push',
      lensMm: null,
      distanceM: null,
      share: frame < from ? share(frame, cueFrame('opens:arrive'), from) : share(frame, from, cueFrame('hand:close')),
      pane: hoursPane(share(frame, from, cueFrame('hand:close'))),
    },
    layer,
  });
}
