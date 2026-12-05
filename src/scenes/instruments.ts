// The five instrument pages (Wind, Humidity, Pressure, Sun, Moon) share one
// camera on each layout, set by the instrument ring, and a change of tab
// holds it (kit/spec/MOTION.md 12.6). Stage space on all five has its origin
// on the water under the ring's axis; each hero stands where its own distance
// and its seen box put it.

import type { AppConfig, Layout } from '../core/config';
import type { Vec3, WorldCamera, WorldFormat } from '../core/frame';
import { metresPerPx, restCamera, screenRest } from './camera';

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
