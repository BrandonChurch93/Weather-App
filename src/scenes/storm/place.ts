// The storm's own place, in one place: the Storm scene cuts its slab's ground about it (./index.ts), and the land's
// work ahead of the Storm lays about it where no frame is at hand (./land.ts, `layingOf`; the land's ask of Dec 6, 2026,
// 10:24 PM MT, the lead's order of 10:23 PM MT, point 5 i).

import type { SceneValues } from '../contract';
import { mapStormDeg } from '../map/chips';
import { DENVER_DEG } from '../map/settings';

/** The storm's own place as the values tell it, else Denver's: the place the slab's ground is cut about. */
export function stormPlaceOf(values: SceneValues | null): { lat: number; lon: number } {
  return mapStormDeg(values) ?? DENVER_DEG;
}

// The storm's place as the values last told it at a staging, any screen's (`stageFrame`, ../index.ts). Denver's before
// any staging, as with no values. It reaches no pixel: a frame's slab is laid about the place its own object carries,
// and a piece made ahead about another place is simply not the one that frame asks for.
let placeSeen: { lat: number; lon: number } = DENVER_DEG;

/** Told at every staging: the storm's place by these values. */
export function seeStormPlace(values: SceneValues | null): void {
  placeSeen = stormPlaceOf(values);
}

/** The storm's place last told. */
export function stormPlaceSeen(): { lat: number; lon: number } {
  return placeSeen;
}
