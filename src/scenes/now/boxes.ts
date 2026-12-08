// The five ways a kind's own stand-in box is placed on Now, so that no kind's
// folder repeats the arithmetic: inside the sculpture's box, behind it as the
// rest camera sees it, under it down to the water, in the air round it, and
// far away in the sky. Every share comes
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

/**
 * A box BEHIND the sculpture's box, placed as the rest camera SEES it on the sculpture's own plane (the lead's order of
 * Dec 6, 2026, 7:24 PM MT: the boxes of what stands behind a cloud are set by the approved pictures, measured). `x`, `y`:
 * where its middle is seen, off the box's middle, as read on the picture, in shares of the sculpture's width (x) and
 * height (y); the middle in metres is that point carried back along the rest camera's line of sight, so it is seen at
 * the same place on the three layouts, whose cameras stand at three distances and heights (MOTION 12.2). `w`, `h`: its
 * REAL size, in shares of the width and the height: rigid glass has one size on every layout (SP35), so a layout whose
 * camera stands farther off sees it a little larger against the sculpture (`behind` over the camera's distance).
 * `behind`: how far behind the sculpture's plane it stands, and `d` its depth, in shares of the width.
 */
export interface BehindShare {
  x: number;
  y: number;
  w: number;
  h: number;
  behind: number;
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

export function behindSculpture(ctx: NowContext, id: string, part: string, share: BehindShare, values: Values = {}): WorldObject {
  const { widthM, lowM, heightM } = ctx.sculpture;
  const { heightM: eyeM, distanceM } = ctx.rest;
  // Times as far from the rest camera as the sculpture's plane: a point seen at a share stands this much farther off the camera's axis there.
  const far = (distanceM + share.behind * widthM) / distanceM;
  const seenY = lowM + heightM / 2 + share.y * heightM;
  const centre: Vec3 = [share.x * widthM * far, eyeM + (seenY - eyeM) * far, -share.behind * widthM];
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
