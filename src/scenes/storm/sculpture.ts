// The Storm page's sculpture and rod as the config and the layout alone give them (the lead's order of Dec 6, 2026,
// 8:55 PM MT, D312; kit/FAULTS.md 149): the scene stages them from here (./index.ts), and the stage's drawers make
// every level's meshes from here in the door behind the preloader (src/world/stage/), where no frame is at hand yet.
// One place for the boxes, so the meshes made ahead are the ones the staged frame asks for (tests/stage-warm.test.ts).

import type { AppConfig, Layout } from '../../core/config';
import type { Vec3, WorldObject } from '../../core/frame';
import { cameraConfig, onLayout } from '../camera';
import { box } from '../shared';
import { SCULPTURE_HEIGHT_SHARE as HURRICANE_HEIGHT_SHARE } from '../hurricane/settings';
import { ROD_WIDTH_M, SCULPTURE_BOXES, SCULPTURE_DEPTH_SHARE, SCULPTURE_ID, SLAB_TOP_M, STORM_HURRICANE } from './settings';

const UNIT = 'storm';

/**
 * The sculpture's three boxes of the one part, top to bottom (the lead's ruling c): the anvil, the tower, the base disc.
 * Desktop and iPad share the make; iPhone has its own (the lead's ruling 4 of 7:35 AM MT), named apart (`SCULPTURE_ID`). On the sculpture's axis.
 */
export function stormSculpture(config: AppConfig, layout: Layout): WorldObject[] {
  const hero = cameraConfig(config).heroes.storm;
  const width = onLayout(hero.widthM, layout);
  const objects: WorldObject[] = [];
  let top = SLAB_TOP_M + hero.hoverM + hero.heightM;
  for (const one of SCULPTURE_BOXES[layout]) {
    const tall = hero.heightM * one.heightShare;
    const wide = width * one.widthShare;
    objects.push(box(UNIT, `${SCULPTURE_ID[layout]}.${one.name}`, 'storm-sculpture', [0, top - tall / 2, 0], [wide, tall, wide * SCULPTURE_DEPTH_SHARE], { phase: 0, piece: one.name }));
    top -= tall;
  }
  return objects;
}

/**
 * The hurricane in the tower's place (settings.ts, `STORM_HURRICANE`): one box of Now's glass spiral, upright on the sculpture's
 * axis, its foot at the tower's own, no wider than the sculpture and no taller than the tower's whole height.
 */
export function stormHurricane(config: AppConfig, layout: Layout): WorldObject {
  const hero = cameraConfig(config).heroes.storm;
  const wide = Math.min(onLayout(hero.widthM, layout) * STORM_HURRICANE.widthShare, hero.heightM / HURRICANE_HEIGHT_SHARE);
  const tall = wide * HURRICANE_HEIGHT_SHARE;
  return box(UNIT, STORM_HURRICANE.id, STORM_HURRICANE.part, [0, SLAB_TOP_M + hero.hoverM + tall / 2, 0], [wide, tall, wide * STORM_HURRICANE.depthShare], { phase: 0 });
}

/** The rod's box: one on the three layouts (rigid glass, SP35). */
export function stormRodBox(config: AppConfig): Vec3 {
  return [ROD_WIDTH_M, cameraConfig(config).heroes.rod.heightM, ROD_WIDTH_M];
}

/** The rod at `x` on the slab's top with its marks (`rodMarkShares`, ./index.ts). */
export function stormRod(config: AppConfig, x: number, marks: readonly number[]): WorldObject {
  const size = stormRodBox(config);
  return box(UNIT, 'storm.rod', 'rod', [x, SLAB_TOP_M + size[1] / 2, 0], size, { marks });
}
