// The glass moon of `clear_night` (kit/spec/MOTION.md 3.21, picture Clear Night): the unit's sculpture, the part
// `clear-night-crescent`. A crescent of clear glass: a thick round body between two discs (the picture's outline is
// one disc less a smaller disc set off toward the upper right), drawn to a point at each horn, dressed in the one
// glass (../glass/dress.ts) in the passes mirror, glass-back and glass. Its glow is the light the weather itself
// makes (kit/03-METHOD.md, One sky, one light): it is entered in light() as a small light of the scene
// (`moonLights`, written by the pipeline at the frame's start), so the ring, the row and the sea receive it, and the
// body shows the same light inside its own outline. Nothing here keeps anything from one frame to the next but its mesh.
import { Matrix4 } from 'three';
import type { WorldFrame, WorldObject } from '../../core/frame';
import { dressGlass, GLASS_PASSES, type GlassDress, type GlassDressOptions, type GlassInnerLight, type GlassMesh } from '../glass/dress';
import type { PartContext, PartDrawer, PartFactory, PartPass } from '../index';
import type { NearLight } from '../light/bodies';
import { exposureOf } from '../sky/air';

const RAD = Math.PI / 180;
const TURN = 2 * Math.PI;
const MICRO = 1e6;

/**
 * The moon's numbers. Shares are of the outer disc's radius unless said.
 * - `lune`: the smaller disc's radius and how far its middle stands from the outer disc's. MEASURED on the picture
 *   (Showcase Clear Night, full size): a circle through three points of each outline; outer radius 436 px, inner
 *   350 px, their middles 207 px apart, the opening turned 27.4 degrees above level to the right (`openDeg`).
 * - `depth`: the body's half depth as a share of its half width at the same place (its section is an ellipse).
 * - `horn`: the least half width, at the horns (the picture's tips are round, a few pixels across).
 * - `middle`: where the outer disc's middle stands from the staged box's, shares of the radius (the horns reach
 *   less far right than the back reaches left).
 * - `steps`, `sides`: the mesh, along the body from horn to horn and round its section.
 * - `wall`: the wall as a share of the body's half width where it is drawn as a shell.
 * - `glow`: the light of the silver dust heaped low in the body. `at` and `radius`: the ball entered in light();
 *   `rgb`: its linear colour at its surface, before exposure, fit at the sun height `fitSunDeg` (deep night); at
 *   another height it is given so that light times exposure stays what it was fit at, `most` times at the most.
 *   `bands`: the same light as the body shows it inside its own outline: balls along the body's middle line from
 *   `from` to `to` of its way (0 the upper horn, 1 the lower), each `radius` of the half width there, the amount
 *   rising to `amount` at `peak` of the way.
 */
export const MOON = {
  part: 'clear-night-crescent',
  lune: { inner: 0.8026, offset: 0.474 },
  openDeg: 27.4,
  depth: 0.62,
  horn: 0.012,
  middle: [0.066, 0] as const,
  steps: 160,
  sides: 40,
  wall: 0.2,
  body: 'solid' as 'solid' | 'shell',
  rim: 1,
  rimThin: 1,
  tube: { inShare: 0.16, amount: 0.6, wideShare: 0.5 },
  glint: { gain: 1, tight: 600 },
  glow: {
    at: [-0.19, -0.74, 0] as const, radius: 0.2, rgb: [0.3, 0.315, 0.34] as const, fitSunDeg: -18, most: 4,
    bands: { count: 9, from: 0.42, to: 0.9, peak: 0.68, radius: 0.75, amount: 1, least: 0.15 },
  },
} as const;

/** Half the body's sweep about the outer disc's middle, counted from its back: where the two discs cross. */
export function luneHalfSweep(inner: number = MOON.lune.inner, offset: number = MOON.lune.offset): number {
  return Math.PI - Math.acos(Math.max(-1, Math.min(1, (1 - inner * inner + offset * offset) / (2 * offset))));
}
/** How far from the outer disc's middle the inner outline stands, at an angle from the body's back (radians), share of the radius. */
export function luneInner(a: number, inner: number = MOON.lune.inner, offset: number = MOON.lune.offset): number {
  return Math.min(1, -offset * Math.cos(a) + Math.sqrt(Math.max(0, inner * inner - (offset * Math.sin(a)) ** 2)));
}
/** The body's middle line and half width at a share of the way from the upper horn to the lower: [angle from the back, middle radius, half width], shares of the radius. */
export function luneAt(u: number): [number, number, number] {
  const half = luneHalfSweep(), a = (0.5 - u) * 2 * half, t = luneInner(a);
  const h = Math.max(MOON.horn, (1 - t) / 2);
  return [a, 1 - h, h];
}

/** A point of the body in its own space (the opening to +x, the upper horn at +y), metres. `s`: the angle round its section, 0 at the outer outline. */
function bodyPoint(radiusM: number, u: number, s: number): [number, number, number] {
  const [a, m, h] = luneAt(u), r = (m + h * Math.cos(s)) * radiusM;
  return [-Math.cos(a) * r, Math.sin(a) * r, h * MOON.depth * Math.sin(s) * radiusM];
}

/** The moon's mesh about the outer disc's middle: closed, outward normals, counter-clockwise faces; `radius` is the body's half width at each vertex. */
export function moonMesh(radiusM: number): GlassMesh {
  const { steps, sides } = MOON, P: number[] = [], N: number[] = [], R: number[] = [], I: number[] = [];
  const EPS = 1e-4;
  const normalAt = (u: number, s: number): [number, number, number] => {
    const u0 = Math.max(0, u - EPS), u1 = Math.min(1, u + EPS);
    const a = bodyPoint(radiusM, u0, s), b = bodyPoint(radiusM, u1, s), c = bodyPoint(radiusM, u, s - EPS), d = bodyPoint(radiusM, u, s + EPS);
    const du = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], ds = [d[0] - c[0], d[1] - c[1], d[2] - c[2]];
    const n = [du[1] * ds[2] - du[2] * ds[1], du[2] * ds[0] - du[0] * ds[2], du[0] * ds[1] - du[1] * ds[0]];
    const l = Math.hypot(n[0], n[1], n[2]) || 1;
    return [n[0] / l, n[1] / l, n[2] / l];
  };
  // A point closes each horn: the middle line carried on by the horn's own half width.
  const tip = (u: number, sign: number): void => {
    const [a, m, h] = luneAt(u), t: [number, number] = [Math.sin(a) * sign, Math.cos(a) * sign];
    P.push((-Math.cos(a) * m + t[0] * h) * radiusM, (Math.sin(a) * m + t[1] * h) * radiusM, 0); N.push(t[0], t[1], 0); R.push(h * radiusM);
  };
  tip(0, 1);
  for (let i = 0; i <= steps; i++) {
    const u = i / steps, h = luneAt(u)[2];
    for (let j = 0; j < sides; j++) {
      const s = (TURN * j) / sides, p = bodyPoint(radiusM, u, s), n = normalAt(u, s);
      P.push(p[0], p[1], p[2]); N.push(n[0], n[1], n[2]); R.push(h * radiusM);
    }
  }
  const last = P.length / 3;
  tip(1, -1);
  const at = (i: number, j: number) => 1 + i * sides + (j % sides);
  for (let j = 0; j < sides; j++) {
    I.push(0, at(0, j), at(0, j + 1));
    for (let i = 0; i < steps; i++) I.push(at(i, j), at(i + 1, j), at(i, j + 1), at(i, j + 1), at(i + 1, j), at(i + 1, j + 1));
    I.push(last, at(steps, j + 1), at(steps, j));
  }
  // Outward: the normals are made to look away from the body's middle line, and the faces to turn with them.
  const positions = new Float32Array(P), normals = new Float32Array(N), indices = new Uint32Array(I);
  let flipN = 0, flipF = 0;
  for (let i = 0; i <= steps; i += 8) {
    const [a, m] = luneAt(i / steps), v = at(i, 0) * 3, cx = -Math.cos(a) * m * radiusM, cy = Math.sin(a) * m * radiusM;
    flipN += (positions[v] - cx) * normals[v] + (positions[v + 1] - cy) * normals[v + 1] + positions[v + 2] * normals[v + 2];
  }
  if (flipN < 0) for (let k = 3; k < normals.length - 3; k++) normals[k] = -normals[k];
  for (let f = 0; f < indices.length; f += 3) {
    const a = indices[f] * 3, b = indices[f + 1] * 3, c = indices[f + 2] * 3;
    const e1 = [positions[b] - positions[a], positions[b + 1] - positions[a + 1], positions[b + 2] - positions[a + 2]];
    const e2 = [positions[c] - positions[a], positions[c + 1] - positions[a + 1], positions[c + 2] - positions[a + 2]];
    const n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
    flipF += n[0] * (normals[a] + normals[b] + normals[c]) + n[1] * (normals[a + 1] + normals[b + 1] + normals[c + 1]) + n[2] * (normals[a + 2] + normals[b + 2] + normals[c + 2]);
  }
  if (flipF < 0) for (let f = 0; f < indices.length; f += 3) { const t = indices[f + 1]; indices[f + 1] = indices[f + 2]; indices[f + 2] = t; }
  return { positions, normals, indices, radius: new Float32Array(R) };
}

/** The share of its fitted light the glow shows at a sun height: light times exposure stays what it was fit at, `most` times at the most. No height told: 1. */
export function glowShare(sunDeg: unknown): number {
  if (typeof sunDeg !== 'number' || !Number.isFinite(sunDeg)) return 1;
  return Math.min(MOON.glow.most, exposureOf(MOON.glow.fitSunDeg) / exposureOf(sunDeg));
}

/** Where the moon stands in a frame: the outer disc's middle in the world, its radius, and the turn of its opening. Null where the frame stages none. */
export function moonPlace(frame: WorldFrame): { object: WorldObject; x: number; y: number; z: number; radiusM: number; turn: number } | null {
  const object = frame.objects.find((o) => o.part === MOON.part);
  if (!object) return null;
  const radiusM = (object.box[1] * object.at.scale[1]) / 2;
  const [x, y, z] = object.at.position;
  return { object, x: x + MOON.middle[0] * radiusM, y: y + MOON.middle[1] * radiusM, z, radiusM, turn: MOON.openDeg * RAD };
}

/** The moon's glow as light() takes it: one ball at the heap of dust, in the world. A formula of the frame alone. */
export function moonLights(frame: WorldFrame, share = 1): NearLight[] {
  const place = moonPlace(frame);
  if (!place) return [];
  const g = MOON.glow, c = Math.cos(place.turn), s = Math.sin(place.turn), R = place.radiusM;
  // `at` is read on the picture, upright: no turn is applied to it.
  void c; void s;
  return [{ centreM: [place.x + g.at[0] * R, place.y + g.at[1] * R, place.z + g.at[2] * R], radiusM: g.radius * R, colour: [g.rgb[0] * share, g.rgb[1] * share, g.rgb[2] * share] }];
}

/** The same light inside the body's own outline: balls along its middle line, in the body's own space. */
export function moonBands(radiusM: number, share = 1): GlassInnerLight[] {
  const b = MOON.glow.bands, lights: GlassInnerLight[] = [];
  for (let k = 0; k < b.count; k++) {
    const u = b.from + ((b.to - b.from) * (k + 0.5)) / b.count, [a, m, h] = luneAt(u);
    const off = Math.abs(u - b.peak) / Math.max(b.peak - b.from, b.to - b.peak);
    lights.push({ at: [-Math.cos(a) * m * radiusM, Math.sin(a) * m * radiusM, 0], radiusM: h * b.radius * radiusM, amount: share * (b.least + (b.amount - b.least) * Math.max(0, 1 - off * off)) });
  }
  return lights;
}

/** The moon's dress: clear glass with a thick rim's inner line, and the glow as its own inner light. */
export function moonDress(): GlassDressOptions {
  if (MOON.body === 'shell') return { body: 'shell', grade: 'full', wall: MOON.wall };
  return { body: 'solid', grade: 'full', rim: MOON.rim, rimThin: MOON.rimThin, blur: 0, tube: MOON.tube, glint: MOON.glint, inner: { own: MOON.glow.rgb } };
}

export function createMoonDrawer(context: PartContext): PartDrawer {
  let kept: { key: number; dress: GlassDress; triangles: number } | null = null;
  const model = new Matrix4(), turn = new Matrix4();
  let last = { drawn: 0, triangles: 0, radiusM: 0 };
  return {
    passes: GLASS_PASSES,
    draw(pass: PartPass) {
      const place = moonPlace(pass.frame);
      if (!place) return;
      const key = Math.round(place.radiusM * MICRO);
      if (!kept || kept.key !== key) {
        kept?.dress.dispose();
        const mesh = moonMesh(place.radiusM);
        kept = { key, dress: dressGlass(context.renderer, mesh, moonDress()), triangles: mesh.indices.length / 3 };
      }
      if (MOON.body === 'solid') kept.dress.inner(moonBands(place.radiusM, glowShare(pass.shared.light?.sunAltitudeDeg)));
      model.makeTranslation(place.x, place.y, place.z).multiply(turn.makeRotationZ(place.turn));
      const drawn = kept.dress.draw(pass, model) ? 1 : 0;
      if (pass.name === 'glass') last = { drawn, triangles: kept.triangles, radiusM: place.radiusM };
    },
    info: () => ({ sculpture: MOON.part, ...last }),
    dispose() { kept?.dress.dispose(); kept = null; },
  };
}

/** Gives the registry the sculptures' drawers. Called once, inside `registerWorldParts` (src/world/pipeline.ts). */
export function registerSculptureParts(register: (name: string, factory: PartFactory) => void): void {
  register(MOON.part, createMoonDrawer);
}
