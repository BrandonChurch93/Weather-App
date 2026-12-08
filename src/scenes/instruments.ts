// The five instrument pages (Wind, Humidity, Pressure, Sun, Moon) share one
// camera on each layout, set by the instrument ring, and a change of tab
// holds it (kit/spec/MOTION.md 12.6). Stage space on all five has its origin
// on the water under the ring's axis; each hero stands where its own distance
// and its seen box put it.

import type { AppConfig, Layout } from '../core/config';
import type { Vec3, WorldCamera, WorldFormat, WorldObject } from '../core/frame';
import { metresPerPx, restCamera, screenRest } from './camera';
import { TICK_LENGTH_SHARE, TICK_LONG_EVERY, TICK_LONG_SHARE, TICK_RADIUS_SHARE, TICK_STEP_DEG, TICK_THICK_SHARE } from './instruments.settings';
import { box } from './shared';

/** The screen whose hero sets the shared camera. */
export const SHARED_CAMERA_SCREEN = 'wind';

export function instrumentCamera(config: AppConfig, format: WorldFormat, headingDeg: number): WorldCamera {
  return restCamera(config, format, screenRest(config, SHARED_CAMERA_SCREEN, format.layout), headingDeg);
}

/** Where a page's hero stands under the shared camera: across by its seen box's centre column, and nearer or farther by its own distance. Its height is the caller's. */
export function instrumentPlace(config: AppConfig, layout: Layout, screen: string): { x: number; z: number; mPerPx: number } {
  const shared = screenRest(config, SHARED_CAMERA_SCREEN, layout);
  const own = screenRest(config, screen, layout);
  const mPerPx = metresPerPx(config, layout, own.distanceM);
  return { x: ((own.box.x0 + own.box.x1) / 2 - shared.axisX) * mPerPx, z: shared.distanceM - own.distanceM, mPerPx };
}

export const at = (place: { x: number; z: number }, y: number): Vec3 => [place.x, y, place.z];

/**
 * THE RING'S BODY ASIDE OF ITS BOX (the lead's ruling of Dec 7, 2026, 10:47 PM MT): how far east of the box's middle the turned
 * ring's body stands, metres (it is negative: west), so that its OUTLINE AS SEEN stands on the box, which is the ring as it is
 * seen at rest (kit/spec/MOTION.md 12.6). A hoop of the box's height, turned about its upright until it is as wide as the box,
 * has its right side nearer the eye; from `distanceM` the near half is seen wider than the far half, and the outline's middle
 * stands toward the near side by the half width times the half depth over the distance. No number is chosen: the box's row and
 * the camera's own rest give it. The stage hands it as the ring's value `asideM`; the drawer stands the body there
 * (src/world/stage/index.ts, `createMarksDrawer`).
 */
export const ringAsideM = (widthM: number, heightM: number, distanceM: number): number =>
  (-(widthM / 2) * (heightM / 2) * Math.sqrt(Math.max(0, 1 - (widthM / heightM) ** 2))) / distanceM;

const RAD = Math.PI / 180;
const FULL_TURN_DEG = 360;
const QUARTERS = 4;

/**
 * THE RING'S MARKS (./instruments.settings.ts, `TICK_STEP_DEG`): the hair marks round the instrument ring, in its plane about
 * `middle`, each a box turned to its own spoke. The ring's box is the ring as it is seen at rest, `widthM` across and `heightM` high
 * (the pictures' ring is turned a little about its upright), so the marks' middles stand on that same outline drawn smaller, as the
 * ring's inner edge runs: on a true circle of the width the marks at the two sides stood under the ring (MEASURED, Desktop). ONE SET UNDER ONE SET OF NAMES on Wind
 * and on Pressure (`ring.tick.<n>`, the part `pressure-ticks`): a change between the two screens holds every mark where it stands,
 * whole, and the stage's drawer makes its one body once for the page (src/world/stage/index.ts, `createMarksDrawer`).
 */
export function ringMarks(unit: string, widthM: number, heightM: number, middle: Vec3): WorldObject[] {
  const around = Math.round(FULL_TURN_DEG / TICK_STEP_DEG), hair = widthM * TICK_THICK_SHARE;
  const marks: WorldObject[] = [];
  for (let index = 0; index < around; index += 1) {
    // The ring's own four pointed marks stand at the quarters: no hair mark there.
    if (index % (around / QUARTERS) === 0) continue;
    const deg = index * TICK_STEP_DEG, length = widthM * (index % TICK_LONG_EVERY === 0 ? TICK_LONG_SHARE : TICK_LENGTH_SHARE), inset = TICK_RADIUS_SHARE - length / widthM / 2;
    marks.push(box(unit, `ring.tick.${index}`, 'pressure-ticks', [middle[0] + Math.sin(deg * RAD) * widthM * inset, middle[1] + Math.cos(deg * RAD) * heightM * inset, middle[2]], [hair, length, hair], { index, of: around, deg }, [0, 0, -deg]));
  }
  return marks;
}
