// Part 2, `home` (the name waits for the kit's correction; D1815: the street and the phone are cut): frames 549 to
// 1096. LAB, street-free: the frame pulls back evenly from the cloud through all four bars to the cloud over the
// evening sky and the horizon, with no interface, and is cut on 9.1 to the app at iPhone size.
// `homePane`, `cloudBreathAt` and `iconRect` stay for the files that read them; no shot draws a phone.

import { cueFrame, shotAt } from '../timeline';
import { APP_FRAMES, EARLY_CLOSEUPS, HOME_DISTANCE_M, HOME_LENS_MM, HOME_SCREEN, HOME_MOTION, OPENING_VIEW, PRODUCT_FIRST } from '../settings';
import { screenState } from './screens';
import { APP_STAND_IN, BEAT_FRAMES, addressOf, drift, emptyLayer, lerp, paneHeightAt, phonePane, share, sizeOf, state, type Rect, type ShotState } from './common';
import { walkAt } from '../street';
import { ENLARGED_STAND_IN, kindCloseState } from './closeups';
import { openingPane } from './street';
import { partAt } from '../timeline';

/** The pane of shot 2 on a frame: 0.55 m away, with the slow push from the press. */
export function homePane(frame: number): Rect {
  // The fallback: no hand brings the phone up. It is there on the cut, one step nearer, and keeps the walk's movement.
  return phonePane(paneHeightAt(HOME_LENS_MM, HOME_DISTANCE_M) * drift(frame, cueFrame('home:tap')), walkAt(frame));
}

/** The cloud's breath on a frame (HOME_MOTION.breathBeats): 0 before and after, `breathSize` at its largest, `breathLead` beats before `opens:arrive`; no step at either end. */
export function cloudBreathAt(frame: number): number {
  const half = (BEAT_FRAMES * HOME_MOTION.breathBeats) / 2;
  const largest = cueFrame('opens:arrive') - BEAT_FRAMES * HOME_MOTION.breathLead;
  return HOME_MOTION.breathSize * Math.sin(Math.PI * share(frame, largest - half, largest + half)) ** 2;
}

/** The app's icon at rest on a pane, in film px. */
export function iconRect(pane: Rect): Rect {
  const k = pane.height / APP_FRAMES.iphone.height;
  const { appIcon, left, top, iconSize, gapX, gapY } = HOME_SCREEN;
  return {
    x: pane.x + (left + appIcon.column * (iconSize + gapX)) * k,
    y: pane.y + (top + appIcon.row * (iconSize + gapY)) * k,
    width: iconSize * k,
    height: iconSize * k,
  };
}

export function shotState(frame: number): ShotState {
  const part = partAt(frame);
  // LAB, product first (D3470 film): Humidity on desktop; FILM SHOWCASE R37: then the hurricane close from `home:glint`
  // (EARLY_CLOSEUPS; was Pressure on desktop, its dial).
  if (PRODUCT_FIRST.on) return EARLY_CLOSEUPS.includes(shotAt(frame).starts_on) ? kindCloseState(frame, 'home') : screenState(frame, 'home');
  // D1851 (3): one even pull back through all of bars 5 to 8, the second half of the opening's one move. It ends
  // with the frame's foot above the week's plates, so no plate is ever in the frame, and is still moving at the cut on 9.1.
  const layer = emptyLayer();
  layer.standIns = OPENING_VIEW.inTheApp ? [APP_STAND_IN] : [ENLARGED_STAND_IN, APP_STAND_IN];
  return state(frame, 'home', shotAt(frame).shot, {
    address: addressOf('now', { size: 'desktop' }),
    appFrame: sizeOf('desktop'),
    interface: false,
    camera: { move: 'pull back', lensMm: lerp(85, 50, share(frame, part.from_frame, part.to_frame - 1)), distanceM: null, share: share(frame, part.from_frame, part.to_frame - 1), pane: openingPane(frame) },
    layer,
  });
}
