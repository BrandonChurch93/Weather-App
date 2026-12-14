// Part 3, `opens`: frames 1097 to 1508. LAB, street-free (D1815): the app opens at iPhone size, its frame as tall
// as the film frame, alone on the frosted stage: no phone, no street, no hand. The first-launch opening, the rain
// and the bow are the app's own.

import { cueFrame, shotAt } from '../timeline';
import { STAGE, FILM_PAGE } from '../settings';
import { APP_STAND_IN, addressOf, emptyLayer, fillsHeight, share, sizeOf, state, type ShotState } from './common';

export function shotState(frame: number): ShotState {
  const size = sizeOf('iphone');
  const pane = fillsHeight(size.width, size.height);
  const layer = emptyLayer();
  layer.stage = { corner: (STAGE.corner.iphone * FILM_PAGE.height) / size.height };
  layer.standIns = ['frosted stage', APP_STAND_IN];
  return state(frame, 'opens', shotAt(frame).shot, {
    address: addressOf('now', { size: 'iphone' }),
    appFrame: size,
    camera: { move: 'hold', lensMm: null, distanceM: null, share: share(frame, cueFrame('opens:arrive'), shotAt(frame).to_frame - 1), pane },
    layer,
  });
}
