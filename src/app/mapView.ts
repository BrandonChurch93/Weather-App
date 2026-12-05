// The Map's view, handed to the value source with each request for values (decision D71): the box in degrees and
// the layout's name, so a `map.*` value is about the map the visitor sees. The box is the runtime's
// (`drawn.info().mapBox`, read off the staged slab); the frame only checks its shape and hands it on.
// Null off the Map, and until the runtime gives a box.

import type { Route } from './address';

export const MAP_VIEW_LAYOUTS = ['desktop', 'ipad', 'iphone', 'short', 'glance'] as const;

/** Degrees; west is less than east and south is less than north. */
export interface MapView {
  layout: (typeof MAP_VIEW_LAYOUTS)[number];
  west: number;
  south: number;
  east: number;
  north: number;
}

export function mapViewOf(route: Route, box: unknown): MapView | null {
  if (route !== 'map' || typeof box !== 'object' || box === null) return null;
  const { layout, west, south, east, north } = box as Record<string, unknown>;
  const name = MAP_VIEW_LAYOUTS.find((one) => one === layout);
  if (name === undefined) return null;
  const degrees = [west, south, east, north];
  if (!degrees.every((value): value is number => typeof value === 'number' && Number.isFinite(value))) return null;
  const [w, s, e, n] = degrees;
  if (!(w < e) || !(s < n)) return null;
  return { layout: name, west: w, south: s, east: e, north: n };
}
