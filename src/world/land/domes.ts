// THE BELL JARS OF PLACES (kit/spec/MOTION.md 7.5 and 12.6; approved 16), first making: the drawer of the part `domes`,
// one jar a saved place. The form is the family's lathe BY IMPORT (a profile turned about the vertical: the foot, the
// straight wall, the half ball over it); the glass is the glass's own dress, a thin clear shell. Nothing of either is
// copied and no text of its own is drawn here.
// WHAT IS THE STAGE'S: where a jar stands, how wide and how high its box is. A jar fills its box.
// NOT HERE: the drops inside the wall and the mist at the foot (not made yet), the weather inside (`dome-weather`), the
// plate under it (`dome-plates`, the family's).
import { Matrix4 } from 'three';
import { dressGlass, GLASS_OVER_PASS, type GlassDress } from '../glass/dress';
import { lathe } from '../family/geometry';
import type { PartDrawer, PartFactory, PassName } from '../index';
import { DOMES } from './settings';

/** A jar `widthM` wide and `heightM` high about the middle of its box: its outer face, closed under the foot. */
export function domeMesh(widthM: number, heightM: number) {
  // The foot's edge is cut by `c`, and a ring stands that far over it and that far under the ball, so the wall between is straight in its light.
  const R = widthM / 2, h = heightM / 2, c = R * DOMES.footShare, F = DOMES.flatM, profile: [number, number, number][] = [[0, -h, F], [(R - c) / 2, -h, F], [R - c, -h, F], [R, c - h, R], [R, 2 * c - h, R], [R, h - R - c, R]];
  for (let s = 0; s < DOMES.arc; s++) { const t = (Math.PI / 2) * (s / DOMES.arc); profile.push([R * Math.cos(t), h - R + R * Math.sin(t), R]); }
  profile.push([0, h, R]);
  return lathe(profile, DOMES.steps);
}

/**
 * The passes a jar is drawn in: its image in the sea, its back faces, then the body in the pass after the scene, where
 * the picture behind the glass holds what stands inside the jar (the Map's clouds are drawn so over the land).
 */
const PASSES: readonly PassName[] = ['mirror', 'glass-back', GLASS_OVER_PASS as PassName];

/** The drawer of the jars: one body a size, drawn once for each object of the part. */
export const domesPart: PartFactory = (context): PartDrawer => {
  const kept = new Map<string, { dress: GlassDress; triangles: number }>();
  const model = new Matrix4();
  let draws = 0, triangles = 0;
  const bodyOf = (widthM: number, heightM: number) => {
    const key = `${Math.round(widthM * 1e5)} ${Math.round(heightM * 1e5)}`;
    let one = kept.get(key);
    if (!one) {
      const mesh = domeMesh(widthM, heightM);
      one = { dress: dressGlass(context.renderer, mesh, { body: 'shell', grade: DOMES.grade, wall: DOMES.wall }), triangles: mesh.indices.length / 3 };
      kept.set(key, one);
    }
    return one;
  };
  return {
    passes: PASSES,
    draw(pass) {
      if (pass.name === PASSES[0]) { draws = 0; triangles = 0; }
      for (const object of pass.objects) {
        const one = bodyOf(object.box[0] * object.at.scale[0], object.box[1] * object.at.scale[1]);
        if (one.dress.draw(pass, model.makeTranslation(object.at.position[0], object.at.position[1], object.at.position[2]))) { draws += 1; triangles += one.triangles; }
      }
    },
    // THE DOOR (kit/03-METHOD.md part 16): each size the named frame holds is made whole behind the cover, its mesh and
    // then its dress's buffers and programs by the dress's own door, so the frame that first shows a jar makes nothing.
    warmBuffers(_renderer, _layout, frame) {
      for (const object of frame?.objects ?? []) if (object.part === 'domes' && bodyOf(object.box[0] * object.at.scale[0], object.box[1] * object.at.scale[1]).dress.warmBuffers()) return true;
      return false;
    },
    info: () => ({ draws, triangles, kept: kept.size }),
    dispose() { for (const one of kept.values()) one.dress.dispose(); kept.clear(); },
  };
};
