// The `storm` unit's staging (kit/spec/MOTION.md 8.3 and 12.8): the glass
// thundercloud hanging over a wet piece of the map's slab, its curtain of
// rain and hail, and the measuring rod beside it. The Warning sheet lies
// over this same world and moves nothing. Stand-in boxes. The origin is on
// the resting water under the sculpture's axis.

import { defineScene, type WorldObject } from '../contract';
import { cameraConfig, metresPerPx, onLayout, restCamera, screenRest } from '../camera';
import { airOf, box, kindOf, worldOf } from '../shared';
import type { AppConfig } from '../../core/config';
import { CURTAIN_DEPTH_SHARE, CURTAIN_WIDTH_SHARE, ROD_WIDTH_M, SCULPTURE_BOXES, SCULPTURE_DEPTH_SHARE, SLAB_EDGE_ROWS, SLAB_LAYOUTS, SLAB_NEAR_FALL_PX, SLAB_OVERRUN, SLAB_READ_ON, SLAB_TOP_M } from './settings';

const UNIT = 'storm';

export default defineScene({
  unit: UNIT,
  parts: ['sky', 'light', 'water', 'storm-sculpture', 'rain', 'rod', 'map-slab'],
  stage(input) {
    const { address, format, config } = input;
    const layout = format.layout;
    const heroes = cameraConfig(config).heroes;
    const seen = screenRest(config, UNIT, layout);
    // The config gives the camera's height over the slab's top face; the stage counts from the resting water.
    const rest = { ...seen, heightM: seen.heightM + SLAB_TOP_M };
    const mPerPx = metresPerPx(config, layout, rest.distanceM);
    const width = onLayout(heroes.storm.widthM, layout);
    const hover = heroes.storm.hoverM;
    const rodBox = seen.seen.rodBox;

    const objects: WorldObject[] = worldOf(input);
    // Rigid glass (SP35): the slab is one box on the three layouts, read off one layout's picture (`slabOf`).
    const slab = slabOf(config);
    objects.push(box(UNIT, 'storm.slab', 'map-slab', [0, SLAB_TOP_M / 2, slab.z], [slab.widthM, SLAB_TOP_M, slab.depthM], {}, [0, slab.turnDeg, 0]));
    // Three boxes of the one part, top to bottom (the lead's ruling c): the anvil, the tower, the base disc. Still a named stand-in.
    let top = SLAB_TOP_M + hover + heroes.storm.heightM;
    for (const one of SCULPTURE_BOXES) {
      const tall = heroes.storm.heightM * one.heightShare;
      const wide = width * one.widthShare;
      objects.push(box(UNIT, `storm.sculpture.${one.name}`, 'storm-sculpture', [0, top - tall / 2, 0], [wide, tall, wide * SCULPTURE_DEPTH_SHARE], { phase: 0, piece: one.name }));
      top -= tall;
    }
    objects.push(box(UNIT, 'storm.curtain', 'rain', [0, SLAB_TOP_M + hover / 2, 0], [width * CURTAIN_WIDTH_SHARE, hover, width * CURTAIN_DEPTH_SHARE], { gapM: hover }));
    if (rodBox) {
      const x = ((rodBox.x0 + rodBox.x1) / 2 - rest.axisX) * mPerPx;
      objects.push(box(UNIT, 'storm.rod', 'rod', [x, SLAB_TOP_M + heroes.rod.heightM / 2, 0], [ROD_WIDTH_M, heroes.rod.heightM, ROD_WIDTH_M], {}));
    }
    return { camera: restCamera(config, format, rest, kindOf(address, config).kind.headingDeg), air: airOf(address, config), objects };
  },
});

const DEG = 180 / Math.PI;

/**
 * The slab's box, the same on every layout: where its two long edges cross the sculpture's axis on the frame of `SLAB_READ_ON`
 * (`SLAB_EDGE_ROWS`) and how far its near edge falls across that frame (`SLAB_NEAR_FALL_PX`, MOTION 12.8). A level camera sees a
 * point of the top face `distance` away on the row `horizonY + focalPx * heightM / distance`, so a row gives a distance; a straight
 * edge turned by `turn` about the upright is seen straight, falling `(row - horizonY) * tan(turn) / focalPx` a px across.
 */
export function slabOf(config: AppConfig): { z: number; widthM: number; depthM: number; turnDeg: number; nearM: number; farM: number } {
  const camera = cameraConfig(config);
  const read = screenRest(config, UNIT, SLAB_READ_ON);
  const focalPx = camera.focalPx[SLAB_READ_ON];
  // The config's height is over the slab's top face, so the rows are the top face's.
  const away = (row: number): number => (focalPx * read.heightM) / (row - read.horizonY);
  const nearM = read.distanceM - away(SLAB_EDGE_ROWS.near);
  const farM = read.distanceM - away(SLAB_EDGE_ROWS.far);
  const slope = (SLAB_NEAR_FALL_PX * focalPx) / (config.sizes[SLAB_READ_ON].width * (SLAB_EDGE_ROWS.near - read.horizonY));
  const turn = Math.atan(slope);
  // The widest of the layouts' frames at the far edge on the axis, times the overrun.
  const widthM = Math.max(...SLAB_LAYOUTS.map((one) => config.sizes[one].width * metresPerPx(config, one, screenRest(config, UNIT, one).distanceM - farM))) * SLAB_OVERRUN;
  // The near edge falls to the right: the slab's right end is nearer the camera, a turn about y below zero.
  return { z: (nearM + farM) / 2, widthM, depthM: (nearM - farM) * Math.cos(turn), turnDeg: -turn * DEG, nearM, farM };
}
