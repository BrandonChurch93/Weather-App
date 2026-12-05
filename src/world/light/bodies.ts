// Where the sun and the moon stand, in stage space, from the instant and the place
// (kit/spec/DATA.md section 5; src/data/astro is the one source of these values).
import { NEAR } from './settings';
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

/** A small light of the scene itself: a ball that glows. Centre and radius in world metres, linear colour at its surface. */
export interface NearLight {
  centreM: readonly [number, number, number];
  radiusM: number;
  colour: readonly [number, number, number];
}
export interface NearUniforms {
  [name: string]: { value: number[] };
  uGlowAt: { value: number[] };
  uGlowCol: { value: number[] };
}

/** The uniforms of the small lights that light() reads, all dark until written. */
export function nearUniforms(): NearUniforms {
  return { uGlowAt: { value: new Array<number>(NEAR.count * 4).fill(0) }, uGlowCol: { value: new Array<number>(NEAR.count * 3).fill(0) } };
}

/** Writes the small lights, at most NEAR.count of them; the places left over go dark. */
export function setNear(u: NearUniforms, lights: readonly NearLight[]): void {
  for (let i = 0; i < NEAR.count; i += 1) {
    const l = i < lights.length ? lights[i] : undefined;
    for (let k = 0; k < 3; k += 1) {
      u.uGlowAt.value[i * 4 + k] = l ? l.centreM[k] : 0;
      u.uGlowCol.value[i * 3 + k] = l ? l.colour[k] : 0;
    }
    u.uGlowAt.value[i * 4 + 3] = l ? l.radiusM : 0;
  }
}
