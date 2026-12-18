// Part 1, `street` (the name waits for the kit's correction; D1815, Dec 14, 2026: the street is cut from the film):
// frames 0 to 548. LAB, street-free: the app's own glass cloud, close, in the evening rain of the moment, with no
// interface, no device and no street. D1851 (3): no hold. The frame travels from the cloud's left lobes to the whole
// cloud while the pull back gathers, the first half of the opening's one move (`openingPane`).
// `streetFrame` is still handed on for the files that read it; no shot draws it.

import { cueFrame, partAt, shotAt } from '../timeline';
import { streetFrame } from '../street';
import { CAMERA, FILM_PAGE, OPENING, OPENING_VIEW, PRODUCT_FIRST } from '../settings';
import { screenState } from './screens';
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

/**
 * How far the opening has come on a frame, 0 on frame 0 to 1 on the last frame before `opens:arrive` (OPENING_VIEW):
 * quickest on frame 0 and slower on every frame after it, still moving on the last. No hold and no step.
 */
export function openingWay(frame: number): number {
  const u = share(frame, 0, cueFrame('opens:arrive') - 1);
  return (1 - OPENING_VIEW.slows) * (1 - (1 - u) ** 2) + OPENING_VIEW.slows * u;
}

/**
 * How far the app's own close view has travelled on a frame of the opening: `from` on frame 0, `to` on the last frame
 * before `opens:arrive` (the app turns an even share into an even rate of growth on the frame). Null outside.
 */
export function openingShare(frame: number): number | null {
  // LAB, product first (D3470 film): bars 1 to 8 are the app's own screens, whole; no close view travels.
  if (PRODUCT_FIRST.on) return null;
  if (!OPENING_VIEW.inTheApp || frame < 0 || frame >= cueFrame('opens:arrive')) return null;
  return Math.round(lerp(OPENING_VIEW.from, OPENING_VIEW.to, openingWay(frame)) * 100000) / 100000;
}

/** How many times the film frame the app's frame stands by the film's layer on a frame of the opening: `near.scale` on frame 0, 1 on the last. */
export function openingNear(frame: number): number {
  return Math.exp(Math.log(OPENING_VIEW.near.scale) * (1 - openingWay(frame)));
}

/** The app's frame on the film frame through the opening (bars 1 to 8). */
export function openingPane(frame: number): Rect {
  if (OPENING_VIEW.inTheApp) {
    const scale = openingNear(frame);
    const t = (OPENING_VIEW.near.scale - scale) / (OPENING_VIEW.near.scale - 1);
    return placed(FILM_PAGE.width * scale, FILM_PAGE.height * scale, { x: lerp(OPENING_VIEW.near.centre.x, 0.5, t), y: lerp(OPENING_VIEW.near.centre.y, 0.5, t) }, CENTRE);
  }
  const scale = openingScale(frame);
  return placed(FILM_PAGE.width * scale, FILM_PAGE.height * scale, openingCentre(frame), CENTRE);
}

export function shotState(frame: number): ShotState {
  const part = partAt(frame);
  // LAB, product first (D3470 film): frame 0 is the week on desktop, whole; from `street:rain` the night ahead on iPad.
  if (PRODUCT_FIRST.on) return screenState(frame, part.id);
  const layer = emptyLayer();
  layer.standIns = OPENING_VIEW.inTheApp ? [APP_STAND_IN] : [ENLARGED_STAND_IN, APP_STAND_IN];
  return state(frame, part.id, shotAt(frame).shot, {
    address: addressOf('now', { size: 'desktop' }),
    appFrame: sizeOf('desktop'),
    interface: false,
    camera: { move: 'pull back', lensMm: CAMERA.closeup.lensMm, distanceM: OPENING_VIEW.inTheApp ? null : (CAMERA.closeup.distanceM * OPENING.from.scale) / openingScale(frame), share: share(frame, part.from_frame, part.to_frame - 1), pane: openingPane(frame) },
    layer,
  });
}
