// The night bodies at the sculpture's size (the lead's plan of the seats, D300, Dec 6, 2026, 2:55 PM MT): the glass
// crescents and the small stars the night kinds stage on the axis of Now (kit/spec/MOTION.md 3.21 to 3.25), drawn by
// this folder since the ring's crescents and stars are its own. One drawer a part, one table for all of them
// (settings: NIGHT_BODIES). A body is this folder's own mesh (./geometry.ts: the two discs' crescent, the star) in
// the one glass (../glass/dress.ts) at the `full` grade, lit by light() alone: no lamp, no light of its own.
// Nothing here keeps anything from one frame to the next but its meshes and dresses.
import { Matrix4 } from 'three';
import type { WorldObject } from '../../core/frame';
import { dressGlass, GLASS_PASSES, type GlassDress, type GlassDressOptions } from '../glass/dress';
import type { PartContext, PartDrawer, PartFactory, PartPass } from '../index';
import type { FamilyMesh } from '../family/geometry';
import { arrivalDress, gradeKey, gradeOf, type Grade } from './arrival';
import { ball, crescentMesh, starMesh, type Point } from './geometry';
import { milky } from './moon';
import { NIGHT_BODIES, type NightBody } from './settings';

const MICRO = 1e6, RAD = Math.PI / 180;

/** A night body's measure in metres from its staged box: a crescent's is its share of the box's height; a ball's its share of the lesser of the box's width and height; a star's its share of the lesser of the box's width and height (its box is no square on the stage), times its own size where the table names one for its place `index` among the part's objects. */
export const nightSpanM = (object: WorldObject, body: NightBody, index = 0): number => {
  const w = object.box[0] * object.at.scale[0], h = object.box[1] * object.at.scale[1];
  return body.form === 'crescent' ? h * body.span : Math.min(w, h) * body.span * (body.form === 'star' ? body.sizes?.[index] ?? 1 : 1);
};

/** A night body's mesh about its own middle at a width in metres. */
export function nightMesh(body: NightBody, spanM: number): FamilyMesh {
  return body.form === 'crescent' ? crescentMesh(spanM, body.shape, body.cut) : body.form === 'ball' ? ball(spanM / 2, body.cut.steps, body.cut.rings) : starMesh(spanM, body.shape);
}

/** A night body's dress: clear glass at the full grade, its bright line and its thick rim's inner line from its table. */
export function nightDress(body: NightBody, spanM = 1): GlassDressOptions {
  const look = body.dress, frost = look.frost;
  return { ...(frost ? { milk: { ...milky(frost.mass * spanM, frost, frost.at.map((at): Point => [at[0] * spanM, at[1] * spanM])), noise: frost.noise, tileM: frost.tile * spanM } } : {}), body: 'solid', grade: 'full', blur: look.blur, rim: look.rim, rimThin: look.rimThin, ...(look.tube ? { tube: look.tube } : {}), ...(look.glint ? { glint: look.glint } : {}), ...(look.tint ? { rimTint: look.tint } : {}), ...(look.edgePx ? { edgeCoverPx: look.edgePx } : {}), ...(look.reachM ? { reachM: look.reachM } : {}), ...(look.rimLit ? { rimLit: look.rimLit } : {}) };
}

/** The drawer of one night part: every object the frame stages of it, each at the grade its arrival hands (./arrival.ts). */
export function createNightDrawer(part: string): PartFactory {
  const body = NIGHT_BODIES[part];
  return (context: PartContext): PartDrawer => {
    const kept = new Map<string, { dress: GlassDress; triangles: number }>();
    const model = new Matrix4(), turn = new Matrix4();
    let last: { id: string; drawn: boolean; spanM: number; triangles: number }[] = [];
    const dressOf = (spanM: number, px: number, grade: Grade): { dress: GlassDress; triangles: number } => {
      const key = `${Math.round(spanM * MICRO)}${gradeKey(grade)}`;
      let one = kept.get(key);
      if (!one) { const mesh = nightMesh(body, spanM); one = { dress: dressGlass(context.renderer, mesh, arrivalDress(nightDress(body, spanM), grade, spanM, px)), triangles: mesh.indices.length / 3 }; kept.set(key, one); }
      return one;
    };
    return {
      passes: GLASS_PASSES,
      draw(pass: PartPass) {
        const rows: typeof last = [];
        for (const [index, object] of pass.objects.entries()) {
          const grade = gradeOf(object.arrival), spanM = nightSpanM(object, body, index);
          if (!grade) { rows.push({ id: object.id, drawn: false, spanM, triangles: 0 }); continue; }
          const [x, y, z] = object.at.position, camera = pass.frame.camera;
          const px = (spanM * camera.focalPx) / Math.max(camera.near, Math.hypot(camera.position[0] - x, camera.position[1] - y, camera.position[2] - z));
          const one = dressOf(spanM, px, grade);
          model.makeTranslation(x + body.middle[0] * spanM, y + body.middle[1] * spanM, z).multiply(turn.makeRotationZ(object.at.rotation[2] * RAD));
          const drawn = one.dress.draw(pass, model);
          rows.push({ id: object.id, drawn, spanM, triangles: one.triangles });
        }
        if (pass.name === 'glass') last = rows;
      },
      info: () => ({ small: part, bodies: last }),
      dispose() { for (const one of kept.values()) one.dress.dispose(); kept.clear(); },
    };
  };
}

/** The night parts this folder draws. */
export const NIGHT_PARTS: readonly string[] = Object.keys(NIGHT_BODIES);
