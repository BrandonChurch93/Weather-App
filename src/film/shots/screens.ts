// LAB, product first (D3470 film, Dec 18, 2026; look only, not passed): a shot that is one screen of the app, held.
// Which screen and which size is settings' PRODUCT_FIRST.screens, by the cue the shot starts on. A desktop page is
// the whole film frame. An iPad page keeps its own shape, fills the frame's height and stands on the frosted stage.
// No iPhone page is shown this way: no iPhone pane stands alone in the frame in bars 1 to 24.

import { shotAt } from '../timeline';
import { PRODUCT_FIRST, STAGE } from '../settings';
import { APP_STAND_IN, CENTRE, WHOLE_FRAME, addressOf, emptyLayer, fillsHeight, lerp, placed, share, sizeOf, state, swell, type Rect, type ShotState } from './common';

/** The screen the shot of `frame` holds, or null where the shot is not one of PRODUCT_FIRST.screens. */
export function screenOf(frame: number): { route: string; size: 'desktop' | 'ipad' } | null {
  return PRODUCT_FIRST.screens[shotAt(frame).starts_on] ?? null;
}

/** The state of a frame of a shot that holds one screen. `part` is the part the frame lies in (a shot may start in the part before). */
export function screenState(frame: number, part: string): ShotState {
  const shot = shotAt(frame);
  const screen = screenOf(frame);
  if (screen === null) throw new Error(`The shot of ${shot.starts_on} is not a screen of PRODUCT_FIRST.screens (frame ${frame}).`);
  const size = sizeOf(screen.size);
  const layer = emptyLayer();
  const whole = screen.size === 'desktop';
  const pane = whole ? WHOLE_FRAME : fillsHeight(size.width, size.height);
  if (!whole) layer.stage = { corner: STAGE.corner[screen.size] * (pane.height / size.height) };
  layer.standIns = whole ? [APP_STAND_IN] : ['frosted stage', APP_STAND_IN];
  return state(frame, part, shot.shot, {
    address: addressOf(screen.route, { size: screen.size }),
    appFrame: size,
    camera: { move: 'hold', lensMm: null, distanceM: null, share: share(frame, shot.from_frame, shot.to_frame - 1), pane },
    layer,
  });
}

/**
 * The desktop page on the film frame where the frame is `t` of the way in on the hours ahead (PRODUCT_FIRST.hours):
 * 0 the whole page, 1 the close framing. The scale goes by its logarithm, so the move is even to the eye.
 */
export function hoursPane(t: number, drifted = 1): Rect {
  const { scale, hold } = PRODUCT_FIRST.hours;
  const u = swell(t);
  const k = Math.exp(Math.log(scale * drifted) * u);
  return placed(WHOLE_FRAME.width * k, WHOLE_FRAME.height * k, { x: lerp(0.5, hold.x, u), y: lerp(0.5, hold.y, u) }, CENTRE);
}
