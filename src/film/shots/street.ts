// Part 1, `street` (the name waits for the kit's correction; D1815, Dec 14, 2026: the street is cut from the film):
// frames 0 to 548. LAB, street-free: the app's own glass cloud, close, in the evening rain of the moment, with no
// interface, no device and no street. D1851 (3): no hold. The frame travels from the cloud's left lobes to the whole
// cloud while the pull back gathers, the first half of the opening's one move (`openingPane`).
// `streetFrame` is still handed on for the files that read it; no shot draws it.

import { cueFrame, partAt, shotAt } from '../timeline';
import { streetFrame } from '../street';
import { CAMERA, FILM_PAGE, OPENING } from '../settings';
import { APP_STAND_IN, CENTRE, addressOf, emptyLayer, lerp, placed, share, sizeOf, state, type Rect, type ShotState } from './common';
import { ENLARGED_STAND_IN } from './closeups';

export { streetFrame };

/**
 * How many times the film frame the Desktop frame stands on a frame of the opening. Bars 5 to 8: an even fall, the
 * same share every frame. Bars 1 to 4: the fall gathers from nothing to that same pace, so the two meet with no step.
 */
export function openingScale(frame: number): number {
  const turn = cueFrame('home:phone');
  const end = cueFrame('opens:arrive') - 1;
  const first = Math.log(OPENING.from.scale / OPENING.whole.scale);
  const second = Math.log(OPENING.whole.scale / OPENING.to.scale);
  if (frame >= turn) return Math.exp(Math.log(OPENING.whole.scale) - second * share(frame, turn, end));
  // The power that gives the first part, on its last frame, the pace of the second.
  const power = (second / (end - turn)) / (first / turn);
  return Math.exp(Math.log(OPENING.from.scale) - first * share(frame, 0, turn) ** power);
}

/** The share of the Desktop frame that stands on the film frame's middle on a frame of the opening. */
export function openingCentre(frame: number): { x: number; y: number } {
  const turn = cueFrame('home:phone');
  if (frame <= turn) {
    // Quickest at the cut on frame 0, settled where the pull back takes over.
    const t = 1 - (1 - share(frame, 0, turn)) ** OPENING.settles;
    return { x: lerp(OPENING.from.centre.x, OPENING.whole.centre.x, t), y: lerp(OPENING.from.centre.y, OPENING.whole.centre.y, t) };
  }
  const u = share(frame, turn, cueFrame('opens:arrive') - 1);
  const t = u * u * (3 - 2 * u);
  return { x: lerp(OPENING.whole.centre.x, OPENING.to.centre.x, t), y: lerp(OPENING.whole.centre.y, OPENING.to.centre.y, t) };
}

/** The Desktop frame on the film frame through the opening (bars 1 to 8). */
export function openingPane(frame: number): Rect {
  const scale = openingScale(frame);
  return placed(FILM_PAGE.width * scale, FILM_PAGE.height * scale, openingCentre(frame), CENTRE);
}

export function shotState(frame: number): ShotState {
  const part = partAt(frame);
  const layer = emptyLayer();
  layer.standIns = [ENLARGED_STAND_IN, APP_STAND_IN];
  return state(frame, part.id, shotAt(frame).shot, {
    address: addressOf('now', { size: 'desktop' }),
    appFrame: sizeOf('desktop'),
    interface: false,
    camera: { move: 'pull back', lensMm: CAMERA.closeup.lensMm, distanceM: (CAMERA.closeup.distanceM * OPENING.from.scale) / openingScale(frame), share: share(frame, part.from_frame, part.to_frame - 1), pane: openingPane(frame) },
    layer,
  });
}
