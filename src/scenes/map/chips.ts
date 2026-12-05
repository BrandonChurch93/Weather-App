// Where a city stands on the Map's frame (kit/spec/SCREENS.md, The Map, Chips, R24; kit/spec/MOTION.md 12.7, SP34): the projection from
// a latitude and a longitude to CSS px of the frame, a pure function of the Map's one camera, the layout and the view. The interface
// draws the dot and the label by it; the world draws nothing for a city. The camera here is the very one the Map's stage hands the
// world (`mapCamera`, called by `./index.ts`), so a dot stands where the land is drawn, and the layer is never read: the four layers
// give the same points.
//
// A stand-in: the slab has no projection yet (the country's builder's). Until it has, a city stands on the slab's top face even in
// longitude and latitude over the slab's box, pinned so that Denver stands at the stage's origin, under its cloud.

import type { Address } from '../../app/address';
import type { AppConfig, Layout } from '../../core/config';
import { cameraConfig } from '../camera';
import { ANCHOR_POINTS_DEG, DENVER_DEG, DENVER_ON_SLAB, DENVER_SEEN_X, LEAST_DEPTH_M, REST_VIEW_WIDTH_DEG, SLAB_BOX_DEG, SLAB_DEPTH_SHARE, SLAB_THICK_M, SLAB_TURN_DEG, STAGING_OF_SMALL, VIEW_WIDTH_DEG } from './settings';

/** The projection is a named stand-in (`parts/PARTS.json`, `map-points`). */
export const STAND_IN_MAP_POINTS = true;

const RAD = Math.PI / 180;
const HALF = 0.5;
const VIEW_FORM = /^(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?),(\d+(?:\.\d+)?)$/;

/** The interface's five layouts; the stage has three. */
export type MapFrameLayout = Layout | 'short' | 'glance';

/** The frame the points are for: the layout and the frame's own size in CSS px. */
export interface MapFrame {
  layout: MapFrameLayout;
  width: number;
  height: number;
}

/** A view: its middle in degrees (east and north positive) and its width in degrees of longitude. */
export interface MapViewDeg {
  latDeg: number;
  lonDeg: number;
  widthDeg: number;
}

/** The values, as far as the points read them: the cities' ids in order, and a city's `lat` and `lon` where they exist. */
export interface MapCityValues {
  ids(of: 'city'): readonly string[];
  get(name: string): { raw?: unknown } | undefined;
}

export interface MapPointsInput {
  config: AppConfig;
  format: MapFrame;
  /** Read for `view` only. The layer is not read. */
  address: Readonly<Pick<Address, 'view'>>;
  values: MapCityValues | null;
}

/** A point on the frame: CSS px from its top left, y down, not rounded and never clamped. */
export interface MapPoint {
  x: number;
  y: number;
  /** The point lies on the frame. */
  inFrame: boolean;
  /** The city lies inside the slab's box in degrees. */
  onSlab: boolean;
}

export interface MapCityPoint extends MapPoint {
  id: string;
  latDeg: number;
  lonDeg: number;
}

/** The Map's camera, as far as a projection needs it. `./index.ts` builds the world's camera from the same. */
export interface MapCamera {
  position: [number, number, number];
  pitchDeg: number;
  focalPx: number;
  axisX: number;
  /** The row of the camera's axis: the frame's middle row (no horizon is in frame). */
  axisY: number;
}

/** The staging a frame uses: the interface's two small layouts use the narrow one. */
export function mapStagingOf(layout: MapFrameLayout): Layout {
  return layout === 'short' || layout === 'glance' ? STAGING_OF_SMALL : layout;
}

const clamp = (value: number, least: number, most: number): number => Math.min(most, Math.max(least, value));

/** A point of the earth on the slab's top face, in metres of the stage (the origin is on the water under Denver). */
export function mapGround(config: AppConfig, latDeg: number, lonDeg: number): [number, number, number] {
  const width = cameraConfig(config).map.slabWidthM;
  const depth = width * SLAB_DEPTH_SHARE;
  const east = ((lonDeg - DENVER_DEG.lon) / (SLAB_BOX_DEG.east - SLAB_BOX_DEG.west)) * width;
  const south = ((DENVER_DEG.lat - latDeg) / (SLAB_BOX_DEG.north - SLAB_BOX_DEG.south)) * depth;
  const turn = SLAB_TURN_DEG * RAD;
  return [east * Math.cos(turn) + south * Math.sin(turn), SLAB_THICK_M, south * Math.cos(turn) - east * Math.sin(turn)];
}

/** The other way: the point of the earth under a point of the slab's top face. */
function groundToDeg(config: AppConfig, x: number, z: number): { latDeg: number; lonDeg: number } {
  const width = cameraConfig(config).map.slabWidthM;
  const depth = width * SLAB_DEPTH_SHARE;
  const turn = SLAB_TURN_DEG * RAD;
  const east = x * Math.cos(turn) - z * Math.sin(turn);
  const south = z * Math.cos(turn) + x * Math.sin(turn);
  return { latDeg: DENVER_DEG.lat - (south / depth) * (SLAB_BOX_DEG.north - SLAB_BOX_DEG.south), lonDeg: DENVER_DEG.lon + (east / width) * (SLAB_BOX_DEG.east - SLAB_BOX_DEG.west) };
}

function rest(config: AppConfig, format: MapFrame): { layout: Layout; k: number; sight: number; focalPx: number; axisX: number; pitchDeg: number } {
  const layout = mapStagingOf(format.layout);
  const camera = cameraConfig(config);
  const k = format.width / config.sizes[layout].width;
  const seen = camera.screens.map[layout];
  const denverX = DENVER_SEEN_X[layout] ?? (seen.box ? seen.box.x0 + DENVER_ON_SLAB.east * (seen.box.x1 - seen.box.x0) : config.sizes[layout].width * HALF);
  return { layout, k, sight: camera.map[layout].sightM, focalPx: camera.focalPx[layout] * k, axisX: denverX * k, pitchDeg: camera.map.pitchDeg };
}

/** The opening view of a frame: what the rest camera of MOTION 12.7 shows, its middle the point seen at the frame's middle. */
export function mapRestView(config: AppConfig, format: MapFrame): MapViewDeg {
  const r = rest(config, format);
  const middle = groundToDeg(config, ((format.width * HALF - r.axisX) * r.sight) / r.focalPx, 0);
  return { ...middle, widthDeg: REST_VIEW_WIDTH_DEG[r.layout] };
}

/**
 * The view an address names (`lat,lon,span` in degrees: the view's middle and its width in degrees of longitude), held to R23: 3 to 62
 * degrees wide, its middle over the lower 48. Null, or a text of another form, is the opening view of the frame.
 */
export function mapViewOf(view: string | null, format: MapFrame, config: AppConfig): MapViewDeg {
  const found = view === null ? null : VIEW_FORM.exec(view);
  if (!found) return mapRestView(config, format);
  return {
    latDeg: clamp(Number(found[1]), SLAB_BOX_DEG.south, SLAB_BOX_DEG.north),
    lonDeg: clamp(Number(found[2]), SLAB_BOX_DEG.west, SLAB_BOX_DEG.east),
    widthDeg: clamp(Number(found[3]), VIEW_WIDTH_DEG.least, VIEW_WIDTH_DEG.most),
  };
}

/**
 * The Map's one camera for a frame and a view. With no view it is the rest camera of MOTION 12.7, looking down at Denver's spot on the
 * slab's top face from `sightM`. With a view it keeps its pitch and its lens, stands nearer or farther along its line of sight as the
 * view is narrower or wider than the opening one, and moves over the slab so that the view's middle is seen at the frame's middle.
 */
export function mapCamera(config: AppConfig, format: MapFrame, view: string | null): MapCamera {
  const r = rest(config, format);
  const pitch = r.pitchDeg * RAD;
  const named = view !== null && VIEW_FORM.test(view) ? mapViewOf(view, format, config) : null;
  const sight = named ? (r.sight * named.widthDeg) / REST_VIEW_WIDTH_DEG[r.layout] : r.sight;
  const middle = named ? mapGround(config, named.latDeg, named.lonDeg) : null;
  const lookX = middle ? middle[0] - ((format.width * HALF - r.axisX) * sight) / r.focalPx : 0;
  const lookZ = middle ? middle[2] : 0;
  return { position: [lookX, SLAB_THICK_M + sight * Math.sin(pitch), lookZ + sight * Math.cos(pitch)], pitchDeg: r.pitchDeg, focalPx: r.focalPx, axisX: r.axisX, axisY: format.height * HALF };
}

/** Where a point of the earth is seen on the frame; null when it cannot be projected at all (at or behind the camera's own plane). */
export function mapPointOf(input: Omit<MapPointsInput, 'values'>, latDeg: number, lonDeg: number): MapPoint | null {
  const { config, format } = input;
  const camera = mapCamera(config, format, input.address.view);
  const pitch = camera.pitchDeg * RAD;
  const [gx, gy, gz] = mapGround(config, latDeg, lonDeg);
  const [dx, dy, dz] = [gx - camera.position[0], gy - camera.position[1], gz - camera.position[2]];
  const depth = -(dy * Math.sin(pitch) + dz * Math.cos(pitch));
  if (!(depth > LEAST_DEPTH_M)) return null;
  const up = dy * Math.cos(pitch) - dz * Math.sin(pitch);
  const x = camera.axisX + (camera.focalPx * dx) / depth;
  const y = camera.axisY - (camera.focalPx * up) / depth;
  return {
    x,
    y,
    inFrame: x >= 0 && x <= format.width && y >= 0 && y <= format.height,
    onSlab: lonDeg >= SLAB_BOX_DEG.west && lonDeg <= SLAB_BOX_DEG.east && latDeg >= SLAB_BOX_DEG.south && latDeg <= SLAB_BOX_DEG.north,
  };
}

/** Where a city is: the values' `city[<id>].lat` and `city[<id>].lon` when both are numbers, else the anchors' table, else unknown. */
export function mapCityDeg(values: MapCityValues | null, id: string): { latDeg: number; lonDeg: number } | null {
  const lat = values?.get(`city[${id}].lat`)?.raw;
  const lon = values?.get(`city[${id}].lon`)?.raw;
  if (typeof lat === 'number' && Number.isFinite(lat) && typeof lon === 'number' && Number.isFinite(lon)) return { latDeg: lat, lonDeg: lon };
  const anchor = ANCHOR_POINTS_DEG[id];
  return anchor ? { latDeg: anchor.lat, lonDeg: anchor.lon } : null;
}

/**
 * The cities' points, in the order of the values' `ids('city')` (kit/spec/DATA.md 7.6); with no values, the eleven anchors in the
 * table's order. A city whose point is unknown, or that cannot be projected, is left out. The cap and the overlap rule are the interface's.
 */
export function mapCityPoints(input: MapPointsInput): readonly MapCityPoint[] {
  const ids = input.values ? input.values.ids('city') : Object.keys(ANCHOR_POINTS_DEG);
  const points: MapCityPoint[] = [];
  for (const id of ids) {
    const at = mapCityDeg(input.values, id);
    const point = at ? mapPointOf(input, at.latDeg, at.lonDeg) : null;
    if (at && point) points.push({ id, ...point, latDeg: at.latDeg, lonDeg: at.lonDeg });
  }
  return points;
}
