// The ice crystals along the lower edge of the northern lights' crescent (kit/spec/MOTION.md 3.25; the part
// `northern-lights-ice-crystals`). PLAIN FIRST (the lead's rule D300): a few score small cut gems of clear glass that
// stand on the crescent's face inside its outer rim, from its lower left round toward its lower horn, thickest at
// the lower left; ONE mesh, ONE dress, ONE draw. They sparkle: a few of them hold a light inside that rises and
// falls by a formula of the frame's motion time, and the runtime's event `twinkle` lights one more. They are lit by
// light() alone otherwise: no lamp. Where they stand is read from the crescent's own object in the frame and its own
// table (settings: NIGHT_BODIES), never from the stage's box, so they go with the crescent wherever it is staged.
import { Matrix4 } from 'three';
import type { WorldObject } from '../../core/frame';
import { dressGlass, GLASS_PASSES, type GlassDress, type GlassDressOptions, type GlassInnerLight } from '../glass/dress';
import type { PartContext, PartDrawer, PartPass } from '../index';
import { merge, type FamilyMesh } from '../family/geometry';
import { hashName, stream } from '../shared/seed';
import { arrivalDress, DOOR_GRADES, gradeKey, gradeOf, type Grade } from './arrival';
import { doorPass, FILL, plainDoor } from './door';
import { crescentArc, crescentHalf, crescentMiddle, starMesh } from './geometry';
import { loopOf, startOf } from './motion';
import { nightSpanM } from './night';
import { ICE, NIGHT_BODIES } from './settings';

const MICRO = 1e6, RAD = Math.PI / 180, TURN = 2 * Math.PI;

/** One crystal: its middle in the crescent's own space (metres, before the crescent's turn) and its size, metres. */
export interface Crystal { readonly at: readonly [number, number, number]; readonly sizeM: number; readonly turn: number }

/** Where the crystals stand on a crescent `spanM` across: the same for the same seed. Thickest at `ICE.peak` of the way from horn to horn, each nearer the outer rim than the inner, most of them small. */
export function crystalsOf(spanM: number, seed: number): Crystal[] {
  const body = NIGHT_BODIES[ICE.on], out: Crystal[] = [];
  if (body.form !== 'crescent') return out;
  const next = stream(seed, 'small:ice'), shape = body.shape, steps = 256, middle = crescentMiddle(shape, steps);
  // A bell from three draws: zero in the middle, one deviation wide, never past three.
  const bell = (): number => (next() + next() + next() - 1.5) * 2, whole = ICE.drifts.reduce((all, one) => all + one.weight, 0);
  for (let n = 0, tries = 0; n < ICE.count && tries < ICE.count * 40; tries++) {
    let u: number, k: number, size: number;
    if (next() < ICE.drift.share) {
      // In a drift: gathered round its own place, finer than the loose grains.
      let left = next() * whole, drift = ICE.drifts[0] as (typeof ICE.drifts)[number];
      for (const one of ICE.drifts) { drift = one; left -= one.weight; if (left <= 0) break; }
      u = drift.u + drift.along * bell(); k = Math.max(-ICE.drift.edge, Math.min(ICE.drift.edge, drift.k + drift.across * bell()));
      const big = next();
      if (u < ICE.sweep[0] || u > ICE.sweep[1]) continue;
      size = ICE.drift.size[0] + (ICE.drift.size[1] - ICE.drift.size[0]) * big * big * big;
    } else {
      u = ICE.sweep[0] + (ICE.sweep[1] - ICE.sweep[0]) * next();
      const far = (u - ICE.peak) / (u < ICE.peak ? ICE.peak - ICE.sweep[0] : ICE.sweep[1] - ICE.peak), dense = Math.exp(-ICE.thin * far * far), keep = next(), across = next(), big = next();
      if (keep > dense) continue;
      k = ICE.across[0] + (ICE.across[1] - ICE.across[0]) * (1 - across * across);
      size = (ICE.size[0] + (ICE.size[1] - ICE.size[0]) * big * big * big) * (ICE.least + (1 - ICE.least) * dense);
    }
    const turn = next();
    // The middle line's point at u, and the way outward there (the line runs round the outer disc's own middle).
    const p = middle[Math.round(u * steps)], l = Math.hypot(p[0], p[1]) || 1, half = crescentHalf(u, shape);
    // On the body's face: the section is a round pressed toward the camera by `flat`, so its face stands this far before the middle plane.
    const face = half * (shape.flat ?? 1) * Math.sqrt(Math.max(0, 1 - k * k)) * ICE.proud + size * ICE.shape.depth;
    out.push({ at: [(p[0] + (p[0] / l) * half * k) * spanM, (p[1] + (p[1] / l) * half * k) * spanM, face * spanM], sizeM: size * spanM, turn: turn * TURN });
    n++;
  }
  return out;
}
/** Where each drift is gathered, in shares of the span in the crescent's own space (for the tests: the banks stand where the table says). */
export function driftPlaces(): (readonly [number, number])[] {
  const body = NIGHT_BODIES[ICE.on];
  if (body.form !== 'crescent') return [];
  const steps = 256, middle = crescentMiddle(body.shape, steps);
  return ICE.drifts.map((drift) => { const p = middle[Math.round(drift.u * steps)], l = Math.hypot(p[0], p[1]) || 1, reach = crescentHalf(drift.u, body.shape) * drift.k; return [p[0] + (p[0] / l) * reach, p[1] + (p[1] / l) * reach] as const; });
}
/** The radius of the crescent's middle line where the crystals are thickest, a share of the span (for the tests: the crystals stand on the body). */
export const iceArc = (): number => { const body = NIGHT_BODIES[ICE.on]; return body.form === 'crescent' ? crescentArc(ICE.peak, body.shape) : 0; };

/** The crystals as one mesh, in the crescent's own space. */
export function iceMesh(crystals: readonly Crystal[]): FamilyMesh {
  return merge(crystals.map((one) => {
    const gem = starMesh(one.sizeM, ICE.shape), c = Math.cos(one.turn), s = Math.sin(one.turn), P = new Float32Array(gem.positions), N = new Float32Array(gem.normals);
    for (let v = 0; v < P.length; v += 3) {
      const x = P[v], y = P[v + 1], nx = N[v], ny = N[v + 1];
      P[v] = c * x - s * y + one.at[0]; P[v + 1] = s * x + c * y + one.at[1]; P[v + 2] += one.at[2];
      N[v] = c * nx - s * ny; N[v + 1] = s * nx + c * ny;
    }
    return { ...gem, positions: P, normals: N };
  }));
}

/** The crystals' dress: clear glass at the full grade with a bright thin rim, and room for lights inside. */
export function iceDress(): GlassDressOptions {
  const look = ICE.dress;
  return { body: 'solid', grade: 'full', blur: look.blur, rim: look.rim, rimThin: look.rimThin, rimTint: look.tint, edgeCoverPx: look.edgePx, glint: look.glint, inner: { own: look.own } };
}

/** The lights inside the crystals at an instant: the sparkle (the largest crystals in turn, each rising and falling `perLoop` times a loop from its own start; half as often with the reduced-motion word, MOTION 2: slow events stay at half rate) and the runtime's `twinkle` events (one crystal each, by the event's own start). */
export function iceLights(crystals: readonly Crystal[], loop: number, reduced: boolean, twinkles: readonly { startBars: number; share: number; strength: number }[] = []): GlassInnerLight[] {
  const S = ICE.sparkle, out: GlassInnerLight[] = [], lit = [...crystals.keys()].sort((a, b) => crystals[b].sizeM - crystals[a].sizeM || a - b).slice(0, S.lights);
  const light = (one: Crystal, amount: number): GlassInnerLight => ({ at: [one.at[0], one.at[1], one.at[2]], radiusM: one.sizeM * S.radius, amount });
  lit.forEach((index, n) => {
    const wave = Math.sin(TURN * (loop * (reduced ? S.perLoop / 2 : S.perLoop) + n / S.lights)), up = Math.max(0, wave) ** S.sharp;
    if (up > S.floor) out.push(light(crystals[index], S.amount * up));
  });
  for (const event of twinkles.slice(0, ICE.twinkle.most)) {
    if (crystals.length === 0) break;
    const one = crystals[hashName(Math.round(event.startBars * 1000), 'small:ice:twinkle') % crystals.length];
    out.push(light(one, ICE.twinkle.amount * event.strength * Math.sin(Math.PI * Math.min(1, Math.max(0, event.share)))));
  }
  return out;
}

/** The drawer of the ice crystals: on every crescent the frame stages (the part named by `ICE.on`), at the grade the crystals' own object's arrival hands. */
export function createIceDrawer(context: PartContext): PartDrawer {
  const body = NIGHT_BODIES[ICE.on];
  const kept = new Map<string, { dress: GlassDress; crystals: Crystal[]; triangles: number }>();
  const model = new Matrix4(), turn = new Matrix4();
  let last: { id: string; drawn: boolean; crystals: number; triangles: number; lights: number }[] = [], handed: PartPass | null = null;
  const door = plainDoor(context.renderer), wearOf = (grade: Grade, spanM: number, px: number): GlassDressOptions => arrivalDress(iceDress(), grade, spanM * ICE.size[1], px * ICE.size[1]);
  const dressOf = (spanM: number, px: number, grade: Grade): { dress: GlassDress; crystals: Crystal[]; triangles: number } => {
    const key = `${Math.round(spanM * MICRO)}${gradeKey(grade)}`;
    let one = kept.get(key);
    if (!one) { const crystals = crystalsOf(spanM, context.seed), mesh = iceMesh(crystals); one = { dress: dressGlass(context.renderer, mesh, wearOf(grade, spanM, px)), crystals, triangles: mesh.indices.length / 3 }; kept.set(key, one); }
    return one;
  };
  return {
    passes: GLASS_PASSES,
    draw(pass: PartPass) {
      const rows: typeof last = [], frame = pass.frame;
      const on: WorldObject | undefined = frame.objects.find((object) => object.part === ICE.on);
      for (const object of pass.objects) {
        const grade = on ? gradeOf(object.arrival) : null;
        if (!on || !grade) { rows.push({ id: object.id, drawn: false, crystals: 0, triangles: 0, lights: 0 }); continue; }
        const spanM = nightSpanM(on, body), [x, y, z] = on.at.position, camera = frame.camera;
        const px = (spanM * camera.focalPx) / Math.max(camera.near, Math.hypot(camera.position[0] - x, camera.position[1] - y, camera.position[2] - z));
        const one = dressOf(spanM, px, grade);
        const twinkles = (frame.events ?? []).filter((event) => event.name === ICE.twinkle.name && !event.waiting);
        const lights = iceLights(one.crystals, loopOf(frame.motionBars, startOf(context.seed, object.id)), frame.reducedMotion, twinkles);
        one.dress.inner(lights);
        model.makeTranslation(x + body.middle[0] * spanM, y + body.middle[1] * spanM, z).multiply(turn.makeRotationZ(on.at.rotation[2] * RAD));
        rows.push({ id: object.id, drawn: one.dress.draw(pass, model), crystals: one.crystals.length, triangles: one.triangles, lights: lights.length });
      }
      if (pass.name === 'glass') { last = rows; handed = pass; }
    },
    info: () => ({ small: ICE.part, bodies: last }),
    // The door behind the preloader (./door.ts; kit/FAULTS.md 162): the crystals of the frame that will be drawn (the door by name) or of the frame last handed, as they stand at rest, then the programs of crystals arriving. One piece a call.
    warmBuffers(_renderer, layout, frame, step) {
      if (step === FILL) return false;
      const given = frame ? doorPass(frame, ICE.part) : handed, pass = given && given.frame.format.layout === layout && given.objects.length > 0 ? given : null, on = pass?.frame.objects.find((object) => object.part === ICE.on);
      const wears = DOOR_GRADES.map((grade) => ({ opts: wearOf(grade, 1, 1), pieced: false }));
      return door.step(on ? [{ dress: () => dressOf(nightSpanM(on, body), 1, DOOR_GRADES[0]!).dress, wear: wears[0]! }] : [], wears);
    },
    dispose() { for (const one of kept.values()) one.dress.dispose(); kept.clear(); door.dispose(); },
  };
}
