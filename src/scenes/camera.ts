// The camera's rest values as scenes read them from `config.camera`
// (kit/spec/MOTION.md 12). The config types that block loosely; this is the
// one place a scene reads it by name.

import type { AppConfig, Layout } from '../core/config';
import type { WorldCamera, WorldFormat } from '../core/frame';
import { CAMERA_FAR_M, CAMERA_NEAR_M } from './settings';

export interface RestValue {
  /** The hero's box on the reference frame, CSS px. */
  box?: { x0: number; x1: number; y0: number; y1: number };
  horizonY: number;
  axisX: number;
  heightM: number;
  distanceM: number;
}

export interface PxBox {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
}

/** One screen's rest value on one layout as the config holds it (kit/spec/MOTION.md 12.6): what is seen, and the camera solved from it. */
export interface ScreenRest {
  /** A soft horizon is given as the two rows it lies between. */
  horizonY: number | [number, number] | null;
  box: PxBox | null;
  boxWithPoints?: PxBox;
  rodBox?: PxBox;
  contactY: number | [number, number] | null;
  distanceM: number | null;
  heightM: number | null;
}

type PerLayout<T> = T | Record<Layout, T>;

export interface HeroesConfig {
  hourSculpture: { widthM: number };
  ribbon: { tubeM: number; hoverM: Record<Layout, number> };
  pillars: { widthM: number; tallestM: number };
  instrumentRing: { widthM: number; heightM: number; hoverM: number };
  drop: { widthM: number; heightM: number; hoverM: Record<Layout, number> };
  archWide: { widthM: number; heightM: number; layouts: Layout[] };
  archNarrow: { widthM: number; heightM: number; layouts: Layout[] };
  ball: { widthM: number; hoverM: number };
  domes: { widthM: number; plateWidthM: number };
  storm: { widthM: PerLayout<number>; heightM: number; hoverM: number };
  rod: { heightM: number };
}

export interface CameraConfig {
  screens: Record<string, Record<Layout, ScreenRest>>;
  heroes: HeroesConfig;
  map: { pitchDeg: number; slabWidthM: number } & Record<Layout, { sightM: number }>;
  focalPx: Record<Layout, number>;
  farSoftPx: Record<Layout, number>;
  now: Record<Layout, RestValue & { box: { x0: number; x1: number; y0: number; y1: number } }>;
  ring: { radiusM: number } & Record<Layout, { seen: { x: number; y: number; radiusPx: number } | null }>;
  plates: Record<Layout, { distanceM: number; widthM: number; pitchM: number }>;
}

export function cameraConfig(config: AppConfig): CameraConfig {
  return config.camera as unknown as CameraConfig;
}

/** This frame's width over its reference frame's: every px figure of the config is scaled by it. */
export function frameScale(config: AppConfig, format: WorldFormat): number {
  return format.width / config.sizes[format.layout].width;
}

/** The level camera at a rest value, standing on +z and looking along -z. */
export function restCamera(config: AppConfig, format: WorldFormat, rest: RestValue, headingDeg: number): WorldCamera {
  const camera = cameraConfig(config);
  const k = frameScale(config, format);
  return {
    position: [0, rest.heightM, rest.distanceM],
    yawDeg: 0,
    pitchDeg: 0,
    headingDeg,
    focalPx: camera.focalPx[format.layout] * k,
    axisX: rest.axisX * k,
    horizonY: rest.horizonY * k,
    near: CAMERA_NEAR_M,
    far: CAMERA_FAR_M,
    farSoftPx: camera.farSoftPx[format.layout] * k,
  };
}

/** A figure the config gives once, or once a layout. */
export function onLayout<T extends number>(value: T | Record<Layout, T>, layout: Layout): T {
  return typeof value === 'number' ? value : value[layout];
}

const middle = (value: number | [number, number]): number => (typeof value === 'number' ? value : (value[0] + value[1]) / 2);

/**
 * A level screen's rest value (MOTION 12.6): the horizon's row, the camera's
 * height and distance from the config, and the axis at the centre column of
 * the hero's box, or the frame's centre column where the hero is cut by both
 * side edges.
 */
export function screenRest(config: AppConfig, screen: string, layout: Layout): RestValue & { box: PxBox; seen: ScreenRest } {
  const seen = cameraConfig(config).screens[screen][layout];
  if (seen.horizonY === null || seen.box === null || seen.distanceM === null || seen.heightM === null) throw new Error(`The screen ${screen} has no level rest value on ${layout}.`);
  const width = config.sizes[layout].width;
  const cut = seen.box.x0 <= 0 && seen.box.x1 >= width;
  return { horizonY: middle(seen.horizonY), axisX: cut ? width / 2 : (seen.box.x0 + seen.box.x1) / 2, heightM: seen.heightM, distanceM: seen.distanceM, box: seen.box, seen };
}

/** Metres to a CSS px of the reference frame, at a distance from the camera. */
export function metresPerPx(config: AppConfig, layout: Layout, distanceM: number): number {
  return distanceM / cameraConfig(config).focalPx[layout];
}
