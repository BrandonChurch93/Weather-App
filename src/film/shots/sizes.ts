// Part 5, `sizes`: frames 2057 to 2468. The phone's pane is the frame's whole
// height and widens: iPad size on `sizes:ipad`, desktop size on
// `sizes:desktop`. No film lens: the pane is the frame and grows.

import { cueFrame, shotAt } from '../timeline';
import { FILM_PAGE, STAGE } from '../settings';
import { APP_STAND_IN, addressOf, emptyLayer, fillsHeight, lerp, share, state, swell, widening, type ShotState } from './common';

export function shotState(frame: number): ShotState {
  // One swell from phone to desktop: its middle, the iPad, falls on `sizes:ipad`, and the pane does not stop there.
  const u = swell(share(frame, cueFrame('sizes:phone'), cueFrame('sizes:desktop')));
  const size = frame === cueFrame('sizes:ipad') ? widening(0.5) : widening(u);
  const layer = emptyLayer();
  // The frosted stage shows round the pane until the pane meets the frame; the pane's corner goes from the phone's to the desktop's and is gone there.
  const pane = fillsHeight(size.width, size.height);
  const k = pane.height / size.height;
  const across = share(frame, cueFrame('sizes:phone'), cueFrame('sizes:desktop'));
  const meets = pane.width >= FILM_PAGE.width - 0.5;
  layer.stage = meets ? null : { corner: lerp(STAGE.corner.iphone, STAGE.corner.desktop, across) * k };
  layer.standIns = meets ? [APP_STAND_IN] : ['frosted stage', APP_STAND_IN];
  return state(frame, 'sizes', shotAt(frame).shot, {
    address: addressOf('now', { size: size.size }),
    appFrame: { width: size.width, height: size.height },
    camera: {
      move: frame < cueFrame('sizes:desktop') ? 'widen' : 'hold',
      lensMm: null,
      distanceM: null,
      share: share(frame, cueFrame('sizes:phone'), cueFrame('sizes:desktop')),
      pane: fillsHeight(size.width, size.height),
    },
    layer,
  });
}
