// Where the sun and the moon stand, in stage space, from the instant and the place
// (kit/spec/DATA.md section 5; src/data/astro is the one source of these values).
import { moonState, skyDirection, sunPosition, type Place } from '../../data/astro';

export interface StageBody {
  /** A unit vector in stage space: +x screen right, +y up, the rest view along -z. */
  direction: [number, number, number];
  altitudeDeg: number;
  azimuthDeg: number;
}

const RAD = Math.PI / 180;

/** `[east, north, up]` turned so the compass heading of the rest view lies along -z. */
export function toStage(enu: readonly [number, number, number], headingDeg: number): [number, number, number] {
  const h = headingDeg * RAD;
  const [east, north, up] = enu;
  return [east * Math.cos(h) - north * Math.sin(h), up, -(east * Math.sin(h) + north * Math.cos(h))];
}

export function sunInStage(ms: number, place: Place, headingDeg: number): StageBody {
  const at = sunPosition(ms, place);
  return { direction: toStage(skyDirection(at.altitudeDeg, at.azimuthDeg), headingDeg), altitudeDeg: at.altitudeDeg, azimuthDeg: at.azimuthDeg };
}

export interface StageMoon extends StageBody {
  litFraction: number;
  brightSideDeg: number;
}

export function moonInStage(ms: number, place: Place, headingDeg: number): StageMoon {
  const at = moonState(ms, place);
  return { direction: toStage(skyDirection(at.altitudeDeg, at.azimuthDeg), headingDeg), altitudeDeg: at.altitudeDeg, azimuthDeg: at.azimuthDeg, litFraction: at.litFraction, brightSideDeg: at.brightSideDeg };
}
