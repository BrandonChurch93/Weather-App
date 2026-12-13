// The `storm` unit's staging (kit/spec/MOTION.md 8.3 and 12.8): the glass
// thundercloud hanging over a wet piece of the map's slab, its curtain of
// rain and hail, and the measuring rod beside it. The Warning sheet lies
// over this same world and moves nothing. Stand-in boxes. The origin is on
// the resting water under the sculpture's axis.

import { defineScene, type WorldObject } from '../contract';
import { cameraConfig, metresPerPx, onLayout, restCamera, screenRest } from '../camera';
import { airOf, box, kindOf, worldOf } from '../shared';
import type { AppConfig, Layout } from '../../core/config';
import { stormFraming } from './framing';
import { stormPlaceOf } from './place';
import { stormHurricane, stormRod, stormSculpture } from './sculpture';
import { CURTAIN_DEPTH_SHARE, CURTAIN_RATE_KIND, CURTAIN_WIDTH_SHARE, ROD_MARK_CLEAR_FT, ROD_MARK_STEP_FT, ROD_TOP_VALUE, SLAB_DEPTH_M, SLAB_LAYOUTS, SLAB_OVERRUN, SLAB_ROWS, SLAB_TOP_M, STORM_HURRICANE } from './settings';

const UNIT = 'storm';

export default defineScene({
  unit: UNIT,
  parts: ['sky', 'light', 'water', 'storm-sculpture', 'rain', 'rod', 'storm-slab', STORM_HURRICANE.part],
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
    // Rigid glass (SP35): the slab is one box on the three layouts; where it lies is the layout's own (`slabOf`, by `stormSlab`).
    // The slab is a piece of the map's (./land.ts): the ground about the storm's own place as the values tell it, else the spot the Map's camera looks at.
    const place = stormPlaceOf(input.values);
    objects.push(stormSlab(config, layout, place));
    // Three boxes of the one part, top to bottom: the anvil, the tower, the base disc (./sculpture.ts, the one place for them).
    // Under the kind `hurricane` the storm is a hurricane: Now's glass spiral stands in the tower's place (a first form, `STORM_HURRICANE`).
    if (address.kind === STORM_HURRICANE.kind) objects.push(stormHurricane(config, layout));
    else objects.push(...stormSculpture(config, layout));
    // The curtain's rate is the storm's own, not the kind in view's: a named stand-in until a value states it (`CURTAIN_RATE_KIND`).
    objects.push(box(UNIT, 'storm.curtain', 'rain', [0, SLAB_TOP_M + hover / 2, 0], [width * CURTAIN_WIDTH_SHARE, hover, width * CURTAIN_DEPTH_SHARE], { gapM: hover, rateMmH: config.kinds[CURTAIN_RATE_KIND]?.rateMmH ?? null }));
    if (rodBox) {
      const x = ((rodBox.x0 + rodBox.x1) / 2 - rest.axisX) * mPerPx;
      objects.push(stormRod(config, x, rodMarkShares(input.values?.get(ROD_TOP_VALUE)?.raw)));
    }
    // On a phone lower than the reference frame the picture stands in the room between the heading and the facts (./framing.ts); null elsewhere.
    return { camera: restCamera(config, format, rest, kindOf(address, config).kind.headingDeg, stormFraming(config, format)), air: airOf(address, config), objects };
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
 * The slab's object as the scene stages it on a layout, about a storm's place. The one place for it: the scene stages by
 * it, and the land's laying by the layout alone reads its box and its top from it (./land.ts, `layingOf`).
 */
export function stormSlab(config: AppConfig, layout: Layout, place: { lat: number; lon: number }): WorldObject {
  const slab = slabOf(config, layout);
  return box(UNIT, 'storm.slab', 'storm-slab', [0, SLAB_TOP_M / 2, slab.z], [slab.widthM, SLAB_TOP_M, slab.depthM], { latDeg: place.lat, lonDeg: place.lon }, [0, slab.turnDeg, 0]);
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
