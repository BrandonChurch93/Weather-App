// The `storm` unit's staging (kit/spec/MOTION.md 8.3 and 12.8): the glass
// thundercloud hanging over a wet piece of the map's slab, its curtain of
// rain and hail, and the measuring rod beside it. The Warning sheet lies
// over this same world and moves nothing. Stand-in boxes. The origin is on
// the resting water under the sculpture's axis.

import { defineScene, type WorldObject } from '../contract';
import { cameraConfig, metresPerPx, onLayout, restCamera, screenRest } from '../camera';
import { airOf, box, kindOf, worldOf } from '../shared';
import type { AppConfig, Layout } from '../../core/config';
import { mapStormDeg } from '../map/chips';
import { DENVER_DEG } from '../map/settings';
import { CURTAIN_DEPTH_SHARE, CURTAIN_RATE_KIND, CURTAIN_WIDTH_SHARE, ROD_MARK_CLEAR_FT, ROD_MARK_STEP_FT, ROD_TOP_VALUE, ROD_WIDTH_M, SCULPTURE_BOXES, SCULPTURE_DEPTH_SHARE, SLAB_DEPTH_M, SLAB_LAYOUTS, SLAB_OVERRUN, SLAB_ROWS, SLAB_TOP_M } from './settings';

const UNIT = 'storm';

export default defineScene({
  unit: UNIT,
  parts: ['sky', 'light', 'water', 'storm-sculpture', 'rain', 'rod', 'storm-slab'],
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
    // Rigid glass (SP35): the slab is one box on the three layouts; where it lies is the layout's own (`slabOf`).
    const slab = slabOf(config, layout);
    // The slab is a piece of the map's (./land.ts): the ground about the storm's own place as the values tell it, else the spot the Map's camera looks at.
    const place = mapStormDeg(input.values) ?? DENVER_DEG;
    objects.push(box(UNIT, 'storm.slab', 'storm-slab', [0, SLAB_TOP_M / 2, slab.z], [slab.widthM, SLAB_TOP_M, slab.depthM], { latDeg: place.lat, lonDeg: place.lon }, [0, slab.turnDeg, 0]));
    // Three boxes of the one part, top to bottom (the lead's ruling c): the anvil, the tower, the base disc. Still a named stand-in.
    // Desktop and iPad share the make; iPhone has its own (the lead's ruling 4 of 7:35 AM MT).
    let top = SLAB_TOP_M + hover + heroes.storm.heightM;
    for (const one of SCULPTURE_BOXES[layout]) {
      const tall = heroes.storm.heightM * one.heightShare;
      const wide = width * one.widthShare;
      objects.push(box(UNIT, `storm.sculpture.${one.name}`, 'storm-sculpture', [0, top - tall / 2, 0], [wide, tall, wide * SCULPTURE_DEPTH_SHARE], { phase: 0, piece: one.name }));
      top -= tall;
    }
    // The curtain's rate is the storm's own, not the kind in view's: a named stand-in until a value states it (`CURTAIN_RATE_KIND`).
    objects.push(box(UNIT, 'storm.curtain', 'rain', [0, SLAB_TOP_M + hover / 2, 0], [width * CURTAIN_WIDTH_SHARE, hover, width * CURTAIN_DEPTH_SHARE], { gapM: hover, rateMmH: config.kinds[CURTAIN_RATE_KIND]?.rateMmH ?? null }));
    if (rodBox) {
      const x = ((rodBox.x0 + rodBox.x1) / 2 - rest.axisX) * mPerPx;
      objects.push(box(UNIT, 'storm.rod', 'rod', [x, SLAB_TOP_M + heroes.rod.heightM / 2, 0], [ROD_WIDTH_M, heroes.rod.heightM, ROD_WIDTH_M], { marks: rodMarkShares(input.values?.get(ROD_TOP_VALUE)?.raw) }));
    }
    return { camera: restCamera(config, format, rest, kindOf(address, config).kind.headingDeg), air: airOf(address, config), objects };
  },
});

/**
 * The rod's marks as shares of its height from its foot, rising (settings.ts, `ROD_MARK_STEP_FT`): the round heights under the
 * storm's top, then the top itself at 1. None where the top is not a height over 0.
 */
export function rodMarkShares(topFt: unknown): readonly number[] {
  if (typeof topFt !== 'number' || !(topFt > 0)) return [];
  const shares: number[] = [];
  for (let ft = ROD_MARK_STEP_FT; ft <= topFt; ft += ROD_MARK_STEP_FT) {
    if (topFt - ft >= ROD_MARK_CLEAR_FT) shares.push(ft / topFt);
  }
  shares.push(1);
  return shares;
}

const DEG = 180 / Math.PI;

/**
 * How the slab lies on one layout: its near edge on that layout's picture (`SLAB_ROWS`), its far edge the one depth behind it. A
 * level camera sees a point of the top face `distance` away on the row `horizonY + focalPx * heightM / distance`, so a row gives
 * a distance; a straight edge turned by `turn` about the upright is seen straight, falling `(row - horizonY) * tan(turn) / focalPx`
 * a px across. So the near edge's two rows give the row it crosses the sculpture's axis on, hence how far in front of the axis it
 * stands, and its turn; the far edge is parallel to it in the world, `depthM` behind it square to both.
 */
export function slabLie(config: AppConfig, layout: Layout, depthM = SLAB_DEPTH_M): { nearM: number; farM: number; turn: number } {
  const read = screenRest(config, UNIT, layout);
  const focalPx = cameraConfig(config).focalPx[layout];
  const [left, right] = SLAB_ROWS[layout].near;
  const perPx = (right - left) / config.sizes[layout].width;
  const nearRow = left + perPx * read.axisX;
  // The config's height is over the slab's top face, so the rows are the top face's.
  const nearM = read.distanceM - (focalPx * read.heightM) / (nearRow - read.horizonY);
  const turn = Math.atan((perPx * focalPx) / (nearRow - read.horizonY));
  return { nearM, farM: nearM - depthM / Math.cos(turn), turn };
}

/**
 * The slab's box, the same on every layout (its width and its depth), and where it lies on this one (the lead's ruling 1 of Dec 6,
 * 2026, 7:35 AM MT): `z` its middle on the sculpture's axis and `turnDeg` its turn about the upright.
 */
export function slabOf(config: AppConfig, layout: Layout): { z: number; widthM: number; depthM: number; turnDeg: number; nearM: number; farM: number } {
  const lie = slabLie(config, layout);
  // The widest of the layouts' frames at its own far edge on the axis, times the overrun.
  const widthM = Math.max(...SLAB_LAYOUTS.map((one) => config.sizes[one].width * metresPerPx(config, one, screenRest(config, UNIT, one).distanceM - slabLie(config, one).farM))) * SLAB_OVERRUN;
  // The near edge falls to the right: the slab's right end is nearer the camera, a turn about y below zero.
  return { z: (lie.nearM + lie.farM) / 2, widthM, depthM: SLAB_DEPTH_M, turnDeg: -lie.turn * DEG, nearM: lie.nearM, farM: lie.farM };
}
