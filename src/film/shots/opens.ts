// Part 3, `opens`: frames 1097 to 1508. LAB, product first (D3470 film, Dec 18, 2026; look only, not passed): Now, for
// the first time in the film, on the first kick. The app opens at iPad size (PRODUCT_FIRST.now): the page whole, as
// tall as the film frame, on the frosted stage; no phone, no street, no hand. The first-launch opening, the rain and
// the bow are the app's own. The frame does not move: the shot holds to `sizes:desktop` (a join, not a cut).
// (Before, D1815 and D1922: the app opened at iPhone size, alone on the frosted stage. The first candidate,
// 429ee51f: at desktop size, with a push in on the hours' list from 11.3.)

import { cueFrame } from '../timeline';
import { type ShotState } from './common';
import { nowState } from './screens';

export function shotState(frame: number): ShotState {
  return nowState(frame, 'opens', cueFrame('opens:arrive'), cueFrame('hand:close'));
}
