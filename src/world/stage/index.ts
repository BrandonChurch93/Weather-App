// The stage's built drawers (the lead's grant of Dec 6, 2026, 3:08 PM MT): bodies the stage's own units stand on their
// pages, each made in code (geometry.ts), dressed by the glass's own dress by import and drawn in the glass's passes.
// The first is THE ROD of the Storm page (kit/spec/MOTION.md 8.3 and 12.8): a clear glass rod as wide and as tall as its
// staged box, with a collar at each mark the stage hands. What it lacks is said in its row of parts/PARTS.json.
// The second is THE TOWER of the Storm page (./tower.ts): the sculpture's anvil, column and dish.
import { Euler, Matrix4 } from 'three';
import type { WorldObject } from '../../core/frame';
import { dressGlass, GLASS_PASSES, type GlassDress, type GlassDressOptions } from '../glass/dress';
import type { PartContext, PartDrawer, PartPass } from '../index';
import { rodMesh, triangles, type RodShape } from './geometry';
import { ROD } from './settings';
import { createTowerDrawer } from './tower';

const RAD = Math.PI / 180;

/** The marks the stage hands on a rod: heights as shares of its height, from the foot. None where it hands none. */
export function marksOf(object: WorldObject): readonly number[] {
  const marks = object.values[ROD.marksValue];
  return Array.isArray(marks) ? (marks as readonly number[]) : [];
}

/** How a rod is dressed: clear solid glass at the full grade, bent by its own radius, and able to form (MOTION 9.1). */
export function rodDress(radiusM: number): GlassDressOptions {
  return { body: 'solid', grade: 'full', floorM: radiusM, arrival: { radiusM } };
}

/**
 * How finely the rod is made on a format (fault 144): whole in every capture and at Desktop's `high` and `medium`;
 * fewer faces and points at Desktop's `low` and on iPad and iPhone at `high` and `medium`; fewest at their `low`.
 */
export function rodShape(format: { layout: string; tier: string }): RodShape {
  if (format.tier !== 'high' && format.tier !== 'medium' && format.tier !== 'low') return ROD;
  const small = format.layout === 'ipad' || format.layout === 'iphone', low = format.tier === 'low';
  if (small) return low ? ROD.less.fewest : ROD.less.fewer;
  return low ? ROD.less.fewer : ROD;
}

/** The key one made rod is kept under: its radius, its height and its marks. */
export const rodKey = (object: WorldObject): string => `${object.box[0]}|${object.box[1]}|${marksOf(object).join(',')}`;

export function createRodDrawer(context: PartContext): PartDrawer {
  const kept = new Map<string, { dress: GlassDress; triangles: number }>();
  const model = new Matrix4(), turn = new Matrix4(), euler = new Euler();
  let last = { rods: 0, triangles: 0, draws: 0 };
  return {
    passes: GLASS_PASSES,
    draw(pass: PartPass) {
      if (pass.name === GLASS_PASSES[0]) last = { rods: pass.objects.length, triangles: 0, draws: 0 };
      const shape = rodShape(pass.frame.format);
      for (const rod of pass.objects) {
        const key = `${rodKey(rod)}/${shape.sides}.${shape.roundSteps}.${shape.collarSteps}`;
        let one = kept.get(key);
        if (!one) {
          const radiusM = rod.box[0] / 2, mesh = rodMesh(radiusM, rod.box[1], marksOf(rod), shape);
          one = { dress: dressGlass(context.renderer, mesh, rodDress(radiusM)), triangles: triangles(mesh) };
          kept.set(key, one);
        }
        const [x, y, z] = rod.at.position, [rx, ry, rz] = rod.at.rotation;
        model.makeTranslation(x, y, z).multiply(turn.makeRotationFromEuler(euler.set(rx * RAD, ry * RAD, rz * RAD, 'XYZ')));
        // The rod's forming in a move, told anew for each draw: its own arrival, or whole.
        const arrival = rod.arrival;
        one.dress.arrival(arrival ? arrival.glass : 1, arrival ? arrival.vapour : 1, arrival ? arrival.opacity : 1);
        if (one.dress.draw(pass, model)) last.draws += 1;
        if (pass.name === GLASS_PASSES[0]) last.triangles += one.triangles;
      }
    },
    info: () => ({ stage: 'rod', ...last }),
    dispose() { for (const one of kept.values()) one.dress.dispose(); kept.clear(); },
  };
}

/**
 * The stage's built bodies, registered in the order they are drawn in (the lead's word of Dec 6, 2026, 3:29 PM MT: one
 * line in src/world/index.ts, `registerStageParts(registerPart);`).
 */
export function registerStageParts(register: (part: string, make: (context: PartContext) => PartDrawer) => void): void {
  register('storm-sculpture', createTowerDrawer);
  register('rod', createRodDrawer);
}
