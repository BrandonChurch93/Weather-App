// Part 5, `sizes` (the name waits for the kit's correction): frames 2057 to 2468. LAB, product first (D3470 film,
// Dec 18, 2026; look only, not passed). Bar 16, the snare roll: desktop Now, the whole frame, at rest, the end of
// the shot that began on `opens:arrive`. From `sizes:desktop`, the drop: a cut to Wind on desktop, held 2 bars.
// No pane changes size here: no iPhone pane stands alone in the frame.
// (Before: the phone's pane widened to iPad size on `sizes:ipad` and to desktop size on `sizes:desktop`.)

import { cueFrame, shotAt } from '../timeline';
import { APP_STAND_IN, WHOLE_FRAME, addressOf, emptyLayer, share, sizeOf, state, type ShotState } from './common';
import { screenState } from './screens';

export function shotState(frame: number): ShotState {
  if (frame >= cueFrame('sizes:desktop')) return screenState(frame, 'sizes');
  const layer = emptyLayer();
  layer.standIns = [APP_STAND_IN];
  return state(frame, 'sizes', shotAt(frame).shot, {
    address: addressOf('now', { size: 'desktop' }),
    appFrame: sizeOf('desktop'),
    camera: { move: 'hold', lensMm: null, distanceM: null, share: share(frame, cueFrame('sizes:phone'), cueFrame('sizes:desktop')), pane: WHOLE_FRAME },
    layer,
  });
}
