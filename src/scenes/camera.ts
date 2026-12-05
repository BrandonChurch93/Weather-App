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

export interface CameraConfig {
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
