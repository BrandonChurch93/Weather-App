// Part 5, `sizes` (the name waits for the kit's correction): frames 2057 to 2468. LAB, product first (D3470 film,
// Dec 18, 2026; look only, not passed). Bar 16, the snare roll: iPad Now, the page whole, at rest, the end of the
// shot that began on `opens:arrive`. From `sizes:desktop`, the drop: a cut to the tornado, close, held 2 bars
// (FILM SHOWCASE R37, EARLY_CLOSEUPS; was Wind on desktop, its dial).
// No pane changes size here: no iPhone pane stands alone in the frame.
// (Before: the phone's pane widened to iPad size on `sizes:ipad` and to desktop size on `sizes:desktop`.)

import { cueFrame } from '../timeline';
import { type ShotState } from './common';
import { nowState } from './screens';
import { kindCloseState } from './closeups';

export function shotState(frame: number): ShotState {
  if (frame >= cueFrame('sizes:desktop')) return kindCloseState(frame, 'sizes');
  return nowState(frame, 'sizes', cueFrame('sizes:phone'), cueFrame('sizes:desktop'));
}
