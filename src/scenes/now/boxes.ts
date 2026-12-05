// The four ways a kind's own stand-in box is placed on Now, so that no kind's
// folder repeats the arithmetic: inside the sculpture's box, under it down to
// the water, in the air round it, and far away in the sky. Every share comes
// from the kind's own settings.ts.

import type { ObjectValue, Vec3, WorldObject } from '../contract';
import type { NowContext } from './stage';

type Values = Readonly<Record<string, ObjectValue>>;
const RAD = Math.PI / 180;

/** A box inside the sculpture's box: its centre from the box's centre and its size, in shares of the sculpture's width (x, w, d, and z toward the camera) and height (y, h). */
export interface InShare {
  x: number;
  y: number;
  z: number;
  w: number;
  h: number;
  d: number;
}

/** A box from the resting water up to the sculpture's lowest point: its centre off the axis and its size, in shares of the sculpture's width. */
export interface UnderShare {
  x: number;
  w: number;
  d: number;
}

/** A box of air standing on the water: its centre off the axis (x) and toward the camera (z), its width and depth, all in shares of the sculpture's width; its top as a share of the sculpture's top. */
export interface AirShare {
  x: number;
  z: number;
  w: number;
  d: number;
  top: number;
}

/** A box far away, as the camera at rest sees it: its bearing off the axis (to screen right), its lower and upper edge over the horizon and its width, all in degrees; its distance in metres. */
export interface FarBox {
  bearingDeg: number;
  lowDeg: number;
  highDeg: number;
  widthDeg: number;
  distanceM: number;
  depthShare: number;
}

export function inSculpture(ctx: NowContext, id: string, part: string, share: InShare, values: Values = {}): WorldObject {
  const { widthM, lowM, heightM } = ctx.sculpture;
  const centre: Vec3 = [share.x * widthM, lowM + heightM / 2 + share.y * heightM, share.z * widthM];
  return ctx.place(id, part, centre, [share.w * widthM, share.h * heightM, share.d * widthM], values);
}

export function underSculpture(ctx: NowContext, id: string, part: string, share: UnderShare, values: Values = {}): WorldObject {
  const { widthM, lowM } = ctx.sculpture;
  return ctx.place(id, part, [share.x * widthM, lowM / 2, 0], [share.w * widthM, lowM, share.d * widthM], values);
}

export function inAir(ctx: NowContext, id: string, part: string, share: AirShare, values: Values = {}): WorldObject {
  const { widthM, lowM, heightM } = ctx.sculpture;
  const top = (lowM + heightM) * share.top;
  return ctx.place(id, part, [share.x * widthM, top / 2, share.z * widthM], [share.w * widthM, top, share.d * widthM], values);
}

export function farAway(ctx: NowContext, id: string, part: string, far: FarBox, values: Values = {}): WorldObject {
  const { heightM, distanceM } = ctx.rest;
  const low = far.distanceM * Math.tan(far.lowDeg * RAD);
  const high = far.distanceM * Math.tan(far.highDeg * RAD);
  const width = 2 * far.distanceM * Math.tan((far.widthDeg / 2) * RAD);
  const centre: Vec3 = [far.distanceM * Math.tan(far.bearingDeg * RAD), heightM + (low + high) / 2, distanceM - far.distanceM];
  return ctx.place(id, part, centre, [width, high - low, far.distanceM * far.depthShare], values);
}
