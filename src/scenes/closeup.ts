// The close-up views of the screen units, from one shared solver (the lead's order of Dec 5, 2026): `diag=closeup` in capture on
// Desktop. Nothing staged moves in metres and the lens, the tilt and the horizon's row stay the screen's own; the camera alone
// comes nearer along its own sight until the unit's subject (`CLOSEUP_SUBJECTS`) fills the frame's height as `framing.closeup`
// allows at most, uncut, with its middle on the frame's middle. Now's close-up (D126) is its own, in `./now/closeup.ts`.

import type { AppConfig } from '../core/config';
import type { Vec3, WorldCamera, WorldFormat, WorldObject } from '../core/frame';
import type { SceneInput, Staged } from './contract';
import { cameraConfig } from './camera';
import { mapGround, mapStagingOf, mapStormDeg } from './map/chips';
import { DENVER_DEG, SLAB_THICK_M } from './map/settings';
import { cameraBetween, closeupShare, travelOf } from './closeup.share';
import { CLOSEUP_LAYOUT, CLOSEUP_LOWEST_M, CLOSEUP_MIDDLE_ROW_SHARE, CLOSEUP_PASSES, CLOSEUP_SUBJECTS, CLOSEUP_UNDER_MOST_FILL, CLOSEUP_VIEW, CLOSEUP_WIDEST_SHARE, MAP_SPOT, MAP_UNIT } from './closeup.settings';

const RAD = Math.PI / 180;
const HALF = 0.5;
const SIGNS = [-HALF, HALF] as const;

/** True when the frame asked for is a screen unit's close-up: capture only, Desktop only, and a unit with a subject. */
export function screenCloseupAsked(format: WorldFormat, unit: string): boolean {
  return format.capture && format.layout === CLOSEUP_LAYOUT && format.diagnostic === CLOSEUP_VIEW && (unit in CLOSEUP_SUBJECTS || unit === MAP_UNIT);
}

/** The eight corners of a staged box in the world, turned as the stage turns it (z, then y, then x). */
export function corners(at: { position: Vec3; rotation: Vec3; scale: Vec3 }, size: Vec3): Vec3[] {
  const [w, h, d] = [size[0] * at.scale[0], size[1] * at.scale[1], size[2] * at.scale[2]];
  const [rx, ry, rz] = [at.rotation[0] * RAD, at.rotation[1] * RAD, at.rotation[2] * RAD];
  const out: Vec3[] = [];
  for (const sx of SIGNS) for (const sy of SIGNS) for (const sz of SIGNS) {
    let [x, y, z] = [sx * w, sy * h, sz * d];
    [x, y] = [x * Math.cos(rz) - y * Math.sin(rz), x * Math.sin(rz) + y * Math.cos(rz)];
    [x, z] = [x * Math.cos(ry) + z * Math.sin(ry), -x * Math.sin(ry) + z * Math.cos(ry)];
    [y, z] = [y * Math.cos(rx) - z * Math.sin(rx), y * Math.sin(rx) + z * Math.cos(rx)];
    out.push([x + at.position[0], y + at.position[1], z + at.position[2]]);
  }
  return out;
}

/** The row where the camera's axis meets the frame: the horizon's under a level camera, the frame's middle row under one that looks down. */
const axisRow = (camera: WorldCamera, format: WorldFormat): number => camera.horizonY ?? format.height * HALF;

/** A point of the world on the frame under a camera of the stage (turned about x by its pitch), and its depth along the sight. */
export function seenBy(camera: WorldCamera, format: WorldFormat, point: Vec3): { x: number; y: number; depth: number } {
  const pitch = camera.pitchDeg * RAD;
  const v = [point[0] - camera.position[0], point[1] - camera.position[1], point[2] - camera.position[2]];
  const depth = -v[1] * Math.sin(pitch) - v[2] * Math.cos(pitch);
  const up = v[1] * Math.cos(pitch) - v[2] * Math.sin(pitch);
  return { x: camera.axisX + (camera.focalPx * v[0]) / depth, y: axisRow(camera, format) - (camera.focalPx * up) / depth, depth };
}

/** The box a set of points is seen in. */
export function seenBox(camera: WorldCamera, format: WorldFormat, points: readonly Vec3[]): { x0: number; x1: number; y0: number; y1: number } {
  const seen = points.map((point) => seenBy(camera, format, point));
  return { x0: Math.min(...seen.map((p) => p.x)), x1: Math.max(...seen.map((p) => p.x)), y0: Math.min(...seen.map((p) => p.y)), y1: Math.max(...seen.map((p) => p.y)) };
}

/** What the close-up reads of a scene's input: the frame's format and the config, and the values where the frame has them. */
export type CloseupInput = Pick<SceneInput, 'format' | 'config'> & Partial<Pick<SceneInput, 'values'>>;

/**
 * The corners of a unit's subject in the world; empty where the frame stages none of it. The Map's is a spot of the slab about the
 * place of the storm in view as the values tell it (`storm.lat`, `storm.lon`); where they tell none, about Denver, the spot the
 * screen's own camera looks at.
 */
export function closeupSubject(input: CloseupInput, unit: string, staged: { camera: WorldCamera; objects: readonly WorldObject[] }): Vec3[] {
  if (unit === MAP_UNIT) {
    const point = mapStormDeg(input.values) ?? DENVER_DEG;
    const ground = mapGround(input.config, mapStagingOf(input.format, input.config), point.lat, point.lon);
    const across = cameraConfig(input.config).map.slabWidthM * MAP_SPOT.widthShare;
    return corners({ position: [ground[0], SLAB_THICK_M + MAP_SPOT.heightM * HALF, ground[2]], rotation: [0, 0, 0], scale: [1, 1, 1] }, [across, MAP_SPOT.heightM, across]);
  }
  const subject = CLOSEUP_SUBJECTS[unit];
  if (!subject) return [];
  let matched: WorldObject[] = staged.objects.filter((object) => subject.ids.test(object.id));
  if (subject.nearest !== undefined && matched.length > subject.nearest) {
    const middle = input.format.width * HALF;
    const off = (object: WorldObject) => Math.abs(seenBy(staged.camera, input.format, object.at.position).x - middle);
    matched = matched
      .map((object, index) => ({ object, index, off: off(object) }))
      .sort((a, b) => a.off - b.off || a.index - b.index)
      .slice(0, subject.nearest)
      .map((one) => one.object);
  }
  return matched.flatMap((object) => corners(object.at, object.box));
}

/**
 * The shared solver: the camera of a close-up on a set of points. It keeps the camera's lens, tilt, axis column and axis row (so a
 * level screen keeps its horizon's row) and moves the camera alone: nearer along its sight until the points' seen box is the fill's
 * share of the frame's height (`framing.closeup.maxFill` less `CLOSEUP_UNDER_MOST_FILL`), or `CLOSEUP_WIDEST_SHARE` of its width if
 * that comes first, and across so the box's middle is on the frame's middle column and `CLOSEUP_MIDDLE_ROW_SHARE` of its height.
 * Under a level camera the camera stays `CLOSEUP_LOWEST_M` over the water. With no point it is the camera given.
 */
export function closeupCamera(config: AppConfig, format: WorldFormat, camera: WorldCamera, points: readonly Vec3[]): WorldCamera {
  if (points.length === 0) return camera;
  const framing = config.framing as unknown as { closeup: { minFill: number; maxFill: number } };
  const tall = (framing.closeup.maxFill - CLOSEUP_UNDER_MOST_FILL) * format.height;
  const wide = CLOSEUP_WIDEST_SHARE * format.width;
  const aim = { x: format.width * HALF, y: format.height * CLOSEUP_MIDDLE_ROW_SHARE };
  const middle: Vec3 = [0, 1, 2].map((axis) => (Math.min(...points.map((p) => p[axis])) + Math.max(...points.map((p) => p[axis]))) * HALF) as unknown as Vec3;
  const pitch = camera.pitchDeg * RAD;
  // The camera's own axes in the world: its sight, and up on the frame.
  const sight: Vec3 = [0, -Math.sin(pitch), -Math.cos(pitch)];
  const up: Vec3 = [0, Math.cos(pitch), -Math.sin(pitch)];
  let now = camera;
  for (let pass = 0; pass < CLOSEUP_PASSES; pass++) {
    const box = seenBox(now, format, points);
    const at = seenBy(now, format, middle);
    const grow = Math.min(tall / (box.y1 - box.y0), wide / (box.x1 - box.x0));
    const depth = at.depth / grow;
    // Where the middle point is to be seen, so that the box's own middle comes on the aim.
    const x = aim.x + (at.x - (box.x0 + box.x1) * HALF) * grow;
    const y = aim.y + (at.y - (box.y0 + box.y1) * HALF) * grow;
    const right = ((x - now.axisX) * depth) / now.focalPx;
    const over = ((axisRow(now, format) - y) * depth) / now.focalPx;
    const high = middle[1] - sight[1] * depth - up[1] * over;
    const position: Vec3 = [middle[0] - right - sight[0] * depth - up[0] * over, now.pitchDeg === 0 ? Math.max(CLOSEUP_LOWEST_M, high) : high, middle[2] - sight[2] * depth - up[2] * over];
    now = { ...now, position };
  }
  return now;
}

/**
 * A screen unit's staging as its close-up: the same air and objects under the solver's camera; any other frame as it was given.
 * At a share of the close view (`format.closeup`, Q47) the camera stands on the straight way from the screen's own to the
 * solver's, as far as `travelOf` says by the depth of the subject's middle: at share 0 the staging is the one given, untouched, and
 * at share 1 the solver's, as before the share. Lens, tilt, axis column and horizon row are the screen's at every share.
 */
export function closeupOf(input: CloseupInput, unit: string, staged: Staged): Staged {
  if (!screenCloseupAsked(input.format, unit)) return staged;
  const share = closeupShare(input.format);
  if (share <= 0) return staged;
  const points = closeupSubject(input, unit, staged);
  const close = closeupCamera(input.config, input.format, staged.camera, points);
  if (share >= 1 || points.length === 0) return { ...staged, camera: close };
  const middle = [0, 1, 2].map((axis) => (Math.min(...points.map((p) => p[axis])) + Math.max(...points.map((p) => p[axis]))) * HALF) as unknown as Vec3;
  const travel = travelOf(share, seenBy(staged.camera, input.format, middle).depth, seenBy(close, input.format, middle).depth);
  return { ...staged, camera: cameraBetween(staged.camera, close, travel) };
}
