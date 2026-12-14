// Part 2, `home` (the name waits for the kit's correction; D1815: the street and the phone are cut): frames 549 to
// 1096. LAB, street-free: from the close framing of the cloud the frame pulls back over bars 5 and 6 to the whole
// Desktop frame, the app's evening sea and sky with no interface, and holds there to the app's opening on 9.1.
// `homePane`, `cloudBreathAt` and `iconRect` stay for the files that read them; no shot draws a phone.

import { cueFrame, shotAt } from '../timeline';
import { APP_FRAMES, HOME_DISTANCE_M, HOME_LENS_MM, HOME_SCREEN, HOME_MOTION } from '../settings';
import { APP_STAND_IN, BEAT_FRAMES, CENTRE, addressOf, drift, emptyLayer, lerp, paneHeightAt, phonePane, placed, share, sizeOf, state, swell, type Rect, type ShotState } from './common';
import { walkAt } from '../street';
import { CLOSEUP, FILM_PAGE } from '../settings';
import { ENLARGED_STAND_IN, closePush } from './closeups';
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
  const wide = cueFrame('home:glint');
  // The pull back: from the close framing as shot 1 leaves it (its push at 5.1) to the whole frame on 7.1, the way the last shot pulls back.
  const t = swell(share(frame, part.from_frame, wide));
  const from = CLOSEUP.scale * closePush(part.from_frame, 0);
  const scale = Math.exp(lerp(Math.log(from), 0, t)) * (frame < wide ? 1 : drift(frame, wide));
  const pane = placed(FILM_PAGE.width * scale, FILM_PAGE.height * scale, { x: 0.5, y: lerp(CLOSEUP.centre.y, 0.5, t) }, CENTRE);
  const layer = emptyLayer();
  layer.standIns = frame < wide ? [ENLARGED_STAND_IN, APP_STAND_IN] : [APP_STAND_IN];
  return state(frame, 'home', shotAt(frame).shot, {
    address: addressOf('now', { size: 'desktop' }),
    appFrame: sizeOf('desktop'),
    interface: false,
    camera: { move: frame < wide ? 'pull back' : 'drift', lensMm: frame < wide ? lerp(85, 50, t) : 50, distanceM: null, share: share(frame, part.from_frame, part.to_frame - 1), pane },
    layer,
  });
}
