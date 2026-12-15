// THE BELL JARS OF PLACES (kit/spec/MOTION.md 7.5 and 12.6; approved 16), first making: the drawer of the part `domes`,
// one jar a saved place. The form is the family's lathe BY IMPORT (a profile turned about the vertical: the foot, the
// straight wall, the half ball over it); the glass is the glass's own dress, a thin clear shell. Nothing of either is
// copied and no text of its own is drawn here.
// WHAT IS THE STAGE'S: where a jar stands, how wide and how high its box is. A jar fills its box.
// NOT HERE: the drops on the glass, the mist at the foot and the weather inside (`dome-weather`, ./dome-inside.ts), the
// plate under it (`dome-plates`, ./dome-plates.ts: the family's plate maker by import).
import { Matrix4 } from 'three';
import { dressGlass, GLASS_OVER_PASS, type GlassDress } from '../glass/dress';
import { lathe } from '../family/geometry';
import type { WorldObject } from '../../core/frame';
import type { PartDrawer, PartFactory, PassName } from '../index';
import { DOMES } from './settings';

/**
 * A jar `widthM` wide and `heightM` high about the middle of its box: its outer face, OPEN under the foot, as a bell jar
 * is. The straight wall ends `footShare` of the radius under the box, in the plate the jar stands on.
 * OPEN (LAB, Dec 14, 2026; the lead's find of 3:13 PM MT): the jar was closed under its foot by a face with a cut edge.
 * On the jar that lifts (Now to Places and back) that face and its edge look down, across the eye's line, and the glass
 * drew them as a rim: a straight line under the lifted jar on iPad and a dark line under the body on iPhone to about
 * frame 212 (SEEN; with the face away both are gone and the jar at rest is the same picture). The lathe's lower pole
 * stays in the buffers and carries no face; the lowest ring's normals are set level, the wall's own.
 */
export function domeMesh(widthM: number, heightM: number) {
  const R = widthM / 2, h = heightM / 2, c = R * DOMES.footShare, profile: [number, number, number][] = [[0, -h - c, R], [R, -h - c, R]];
  for (let s = 0; s < DOMES.arc; s++) { const t = (Math.PI / 2) * (s / DOMES.arc); profile.push([R * Math.cos(t), h - R + R * Math.sin(t), R]); }
  profile.push([0, h, R]);
  const whole = lathe(profile, DOMES.steps), normals = new Float32Array(whole.normals), open: number[] = [];
  for (let j = 0; j < DOMES.steps; j++) { const t = (2 * Math.PI * j) / DOMES.steps; normals.set([Math.cos(t), 0, Math.sin(t)], 3 * (1 + j)); }
  for (let i = 0; i < whole.indices.length; i += 3) if (whole.indices[i]! > 0 && whole.indices[i + 1]! > 0 && whole.indices[i + 2]! > 0) open.push(whole.indices[i]!, whole.indices[i + 1]!, whole.indices[i + 2]!);
  return { ...whole, normals, indices: new Uint32Array(open) };
}

/**
 * The passes a jar is drawn in: its image in the sea, then the body in the pass after the scene, where the picture behind
 * the glass holds what stands inside the jar (the Map's clouds are drawn so over the land). Its back faces are not drawn:
 * closed under its foot as it then was, that face's back stood as a dark ellipse on the plate (SEEN, Dec 7, 2026).
 */
const PASSES: readonly PassName[] = ['mirror', GLASS_OVER_PASS as PassName];

/**
 * The drawer of the jars: one body a height, drawn once for each object of the part. The stage's jar is lower on iPhone
 * (its low make), and a window that crosses to it keeps the taller body beside the new one.
 */
export const domesPart: PartFactory = (context): PartDrawer => {
  const dresses = new Map<number, GlassDress>();
  const model = new Matrix4();
  const bodyOf = (jar: WorldObject): GlassDress => {
    let dress = dresses.get(jar.box[1]);
    if (!dress) dresses.set(jar.box[1], (dress = dressGlass(context.renderer, domeMesh(jar.box[0], jar.box[1]), { body: 'shell', grade: DOMES.grade, wall: DOMES.wall, wallM: DOMES.wallM, rimTint: DOMES.rimTint, rimFar: DOMES.rimFar, rimFacing: DOMES.rimFacing, arrival: {} })));
    return dress;
  };
  return {
    passes: PASSES,
    // The jar forms at its seat (kit/spec/MOTION.md 9.1; the lead's fault row of Dec 11, 2026, 5:48 PM MT; the stage's line in
    // this file): its whole glass is mixed over what is behind it by one share, as its plate is; whole with no arrival. The share is the arrival's
    // VAPOUR beat, the beat its plate and its icon come and go in (the lead's ruling D563 of Dec 11, 2026, 6:41 PM MT: the jar's glass
    // comes in with its icons); what stands inside it (src/world/land/dome-inside.ts) goes by the glass beat, last in and first out.
    // A jar that LIFTS (the place chosen, Places to Now and back: src/motion/stageMove.ts, liftedBy) is told clear glass and no
    // vapour (vapour 0, glass 1) and an opacity that falls as it rises: its share is that opacity. So the share is the further of
    // the two beats times the opacity: the vapour beat wherever the jar forms or leaves at its seat (there the glass beat is never
    // ahead of it), and the glass beat for the jar that lifts (the world's builder, Dec 12, 2026: by the vapour beat alone the
    // lifting jar had no glass at all through its move).
    // THE BEAT IS EASED (DOMES.ease, Dec 12, 2026): the rim's light is far over white, so by the bare beat the jar stood plain
    // until its last frame and was gone in the next. The lifting jar's beat is 1, so its share is its opacity as before.
    draw(pass) { for (const jar of pass.objects) { const body = bodyOf(jar), a = jar.arrival; body.arrival(1, 1, a ? Math.max(a.vapour, a.glass) ** DOMES.ease * a.opacity : 1); body.draw(pass, model.makeTranslation(...jar.at.position)); } },
    // THE DOOR (kit/03-METHOD.md part 16): the body is made whole behind the cover where the named frame holds a jar, its
    // mesh and then its dress's buffers and programs by the dress's own door, so the frame that first shows a jar makes nothing.
    warmBuffers(_renderer, _layout, frame) {
      const jar = frame?.objects.find((object) => object.part === 'domes');
      return jar !== undefined && bodyOf(jar).warmBuffers();
    },
    dispose() { for (const dress of dresses.values()) dress.dispose(); dresses.clear(); },
  };
};
