// Part 5, `sizes`: frames 2057 to 2468. The phone's pane stands at the week's row (D1922) and widens, the frame
// easing back to the whole page by the iPad: iPad size on `sizes:ipad`, desktop size on
// `sizes:desktop`. No film lens: the pane is the frame and grows.

import { cueFrame, shotAt } from '../timeline';
import { FILM_PAGE, PHONE_FRAMING, STAGE } from '../settings';
import { APP_STAND_IN, addressOf, emptyLayer, framed, framingThroughSizes, lerp, share, state, stepFall, swell, widening, type ShotState } from './common';

export function shotState(frame: number): ShotState {
  // One swell from phone to desktop: its middle, the iPad, falls on `sizes:ipad`, and the pane does not stop there.
  const u = swell(share(frame, cueFrame('sizes:phone'), cueFrame('sizes:desktop')));
  const at = frame === cueFrame('sizes:ipad') ? 0.5 : u;
  const size = widening(at);
  const layer = emptyLayer();
  // The frosted stage shows round the pane until the pane meets the frame; the pane's corner goes from the phone's to the desktop's and is gone there.
  // D1922: the phone's page stands at the week's row (where the part before left it) and the frame eases back as
  // the pane widens; from the iPad on the page is as tall as the frame, as before.
  const pane = framed(size.width, size.height, framingThroughSizes(at, PHONE_FRAMING.week));
  const k = pane.height / size.height;
  const across = share(frame, cueFrame('sizes:phone'), cueFrame('sizes:desktop'));
  const meets = pane.width >= FILM_PAGE.width - 0.5;
  layer.stage = meets ? null : { corner: lerp(STAGE.corner.iphone, STAGE.corner.desktop, across) * k, line: pane.height > FILM_PAGE.height + 0.5 ? 0 : 1, fall: stepFall('sizes', frame) };
  layer.standIns = meets ? [APP_STAND_IN] : ['frosted stage', APP_STAND_IN];
  return state(frame, 'sizes', shotAt(frame).shot, {
    address: addressOf('now', { size: size.size }),
    appFrame: { width: size.width, height: size.height },
    camera: {
      move: frame < cueFrame('sizes:desktop') ? 'widen' : 'hold',
      lensMm: null,
      distanceM: null,
      share: share(frame, cueFrame('sizes:phone'), cueFrame('sizes:desktop')),
      pane,
    },
    layer,
  });
}
