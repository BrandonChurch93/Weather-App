// Where the plates are (the lead's rulings D88 and D94): the one place the
// water's and the family's builders read them from. A pure function of the
// staged frame: nothing here is drawn, nothing is kept between frames, and
// the frame is not changed. The numbers are the frame's own (the objects of
// the plates' parts, the camera), so a builder needs no key of
// `config/showcase.json` and no file of a scene to know where a plate floats.
//
// A plate is a round disc in its staged box. The box stands with its foot on
// the resting water (y = 0); the built plate rides its draught lower, so its
// top face at rest is the thickness less the draught over the water. What a
// frame's swell adds (lift, tip) is the drawer's and is not here.

import type { WorldFrame, WorldObject } from '../core/frame';
import { pointOnFrame } from '../motion/touch';
import { PLATE_COUNT, PLATE_DRAUGHT_SHARE } from './now/settings';
import { DOME_PLATE_DRAUGHT_SHARE } from './places/settings';

const RAD = Math.PI / 180;

/** The parts that are plates on the water, and the share of each one's thickness that rides under the resting water. */
export const PLATE_PART_DRAUGHT_SHARE: Readonly<Record<string, number>> = {
  platforms: PLATE_DRAUGHT_SHARE,
  'dome-plates': DOME_PLATE_DRAUGHT_SHARE,
};
/** The object that stands on the axis of Now: every kind stages its sculpture under this name. */
export const SCULPTURE_ID = 'now.sculpture';

/** One plate at rest, metres, stage space (x across, y up from the resting water, z toward the rest camera). */
export interface PlatePlace {
  id: string;
  part: string;
  /** The middle of the disc on the resting water. */
  x: number;
  z: number;
  radiusM: number;
  thickM: number;
  /** How far the built plate's foot rides under the resting water. */
  draughtM: number;
  /** The height of the plate's top face over the resting water (the box's top less the draught). */
  topM: number;
  /** Along the view from the camera: to the middle on the water, and to the nearest and the farthest point of the rim. */
  depthM: number;
  nearM: number;
  farM: number;
  /**
   * The shear the drawer gives the plate in the ground plane about its middle (the lead's D111; `PLATE_SHEAR_SHARE` in
   * `now/settings.ts`): a point of the disc `away` metres farther from the rest camera than the middle stands `shear * away`
   * metres farther across (+x). 0 for a plate that is not sheared. The rim's reach along the view is not changed by it.
   */
  shear: number;
}

export interface PlateDepths {
  /** In the frame's own order. */
  plates: readonly PlatePlace[];
  /** Along the view from the camera: the nearest and the farthest rim of any plate. */
  nearM: number;
  farM: number;
  /** Along the view from the camera to the sculpture's middle; null where the screen has none. */
  sculptureM: number | null;
}

/** The view's forward direction: yaw 0 and pitch 0 look along -z; pitch tilts the view down, yaw turns it counter-clockwise seen from above. */
function forward(frame: WorldFrame): readonly [number, number, number] {
  const pitch = frame.camera.pitchDeg * RAD;
  const yaw = frame.camera.yawDeg * RAD;
  return [-Math.sin(yaw) * Math.cos(pitch), -Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)];
}

function depthOf(frame: WorldFrame, point: readonly [number, number, number]): number {
  const view = forward(frame);
  const from = frame.camera.position;
  return (point[0] - from[0]) * view[0] + (point[1] - from[1]) * view[1] + (point[2] - from[2]) * view[2];
}

function placeOf(frame: WorldFrame, plate: WorldObject, draughtShare: number): PlatePlace {
  const radiusM = (plate.box[0] * plate.at.scale[0]) / 2;
  const thickM = plate.box[1] * plate.at.scale[1];
  const draughtM = thickM * draughtShare;
  const [x, , z] = plate.at.position;
  const depthM = depthOf(frame, [x, 0, z]);
  // A level disc: along the view its rim reaches the radius times the level share of the view's direction.
  const reach = radiusM * Math.cos(frame.camera.pitchDeg * RAD);
  return {
    id: plate.id,
    part: plate.part,
    shear: typeof plate.values.shear === 'number' ? plate.values.shear : 0,
    x,
    z,
    radiusM,
    thickM,
    draughtM,
    topM: plate.at.position[1] + thickM / 2 - draughtM,
    depthM,
    nearM: depthM - reach,
    farM: depthM + reach,
  };
}

/**
 * The plates of a staged frame and how far they lie from the camera along the view; null where the frame has no plate (the Map,
 * a screen with no scene). Pure: the same frame gives the same answer, and the frame is left as it was.
 */
export function plateDepths(frame: WorldFrame): PlateDepths | null {
  const plates: PlatePlace[] = [];
  for (const object of frame.objects) {
    const draughtShare = PLATE_PART_DRAUGHT_SHARE[object.part];
    if (draughtShare !== undefined) plates.push(placeOf(frame, object, draughtShare));
  }
  if (plates.length === 0) return null;
  const sculpture = frame.objects.find((object) => object.id === SCULPTURE_ID);
  return {
    plates,
    nearM: Math.min(...plates.map((plate) => plate.nearM)),
    farM: Math.max(...plates.map((plate) => plate.farM)),
    sculptureM: sculpture ? depthOf(frame, sculpture.at.position) : null,
  };
}

/** The part of the week row's plates on Now. */
export const WEEK_PLATES_PART = 'platforms';

/** One day's plate of the week row as it is SEEN on a frame, CSS px of the frame. */
export interface DaySeen {
  /** The plate's middle across the frame. */
  x: number;
  /** The row of the middle of its top face (the box's top less the draught, as `PlatePlace.topM`). */
  topY: number;
  /** The disc's width at its middle's depth. */
  widthPx: number;
}

/**
 * Where each day's plate of the week row is seen, by the frame's OWN camera and its OWN plates (kit/spec/MOTION.md, Size to size:
 * "In both steps each plate and its icon ease to the new layout's size as one whole"), so the day words can ride their plates as the
 * hours' words ride `ringSeen` (src/scenes/ring.ts). One entry a day, in the days' order (the plate's `values.index`); an entry is
 * null where that day's plate is not in the frame or is behind the camera; the whole is null where the frame has no plate of the week
 * row (This Week, Places, the Map). At rest it is the plate the stage stands; in a move it is the plate of that instant, sunk or
 * moved as the mover has it. What a frame's swell adds (lift, tip) is the drawer's and is not here. Pure.
 */
export function weekSeen(frame: WorldFrame): readonly (DaySeen | null)[] | null {
  const plates = frame.objects.filter((object) => object.part === WEEK_PLATES_PART);
  if (plates.length === 0) return null;
  const days: (DaySeen | null)[] = Array.from({ length: PLATE_COUNT[frame.format.layout] }, () => null);
  for (const plate of plates) {
    const day = plate.values.index;
    if (typeof day !== 'number' || !Number.isInteger(day) || day < 0 || day >= days.length) continue;
    const place = placeOf(frame, plate, PLATE_DRAUGHT_SHARE);
    const top = pointOnFrame([place.x, place.topM, place.z], frame.camera, frame.format.height);
    if (top) days[day] = { x: top.xPx, topY: top.yPx, widthPx: (2 * place.radiusM * frame.camera.focalPx) / top.depthM };
  }
  return days;
}
