// The glyphs' bodies beyond the first seven (kit/spec/MOTION.md 5), plain: lines of clear glass as tubes, flat gems and balls.
// Every number is a named setting (./settings.ts: GLYPH). The family's bolt outline and its bulb are imported, never copied.
import { bulbTubeMesh, merge, type FamilyMesh } from '../family/geometry';
import { BOLT } from '../family/settings';
import { ball, extrude, gaugeHub, gaugeOutline, tube, type Point } from './geometry';
import { GLYPH } from './settings';

const RAD = Math.PI / 180;
const arc = (at: Point, rx: number, ry: number, fromDeg: number, toDeg: number, steps: number): Point[] => Array.from({ length: steps + 1 }, (_, k): Point => { const t = (fromDeg + ((toDeg - fromDeg) * k) / steps) * RAD; return [at[0] + rx * Math.cos(t), at[1] + ry * Math.sin(t)]; });
/** A line of glass: a tube along a path given in shares of the span. */
const line = (spanM: number, path: readonly Point[], radius: number, sides: number = GLYPH.sides): FamilyMesh => tube(path.map((p): Point => [p[0] * spanM, p[1] * spanM]), radius * spanM, sides);
/** A closed outline as a path with each corner cut short (`cut`, a share of the span, along each side from the corner), so a tube along it keeps its width round a sharp corner. */
const cornered = (corners: readonly Point[], cut: number): Point[] => {
  const n = corners.length, path: Point[] = [];
  for (let k = 0; k < n; k++) {
    const c = corners[k];
    for (const to of [corners[(k + n - 1) % n], corners[(k + 1) % n]]) { const l = Math.hypot(to[0] - c[0], to[1] - c[1]) || 1, d = Math.min(cut, l / 3); path.push([c[0] + ((to[0] - c[0]) / l) * d, c[1] + ((to[1] - c[1]) / l) * d]); }
  }
  return [...path, path[0]];
};
const seg = (a: Point, b: Point): Point[] => [a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], b];
const moved = (mesh: FamilyMesh, x: number, y: number, z = 0): FamilyMesh => { const positions = new Float32Array(mesh.positions); for (let i = 0; i < positions.length; i += 3) { positions[i] += x; positions[i + 1] += y; positions[i + 2] += z; } return { ...mesh, positions }; };

/** `star`: the outline of five points; its plate holds the core's light (the picture's is a round, thick, clear star with a glowing core). */
const starCorners = (): Point[] => { const S = GLYPH.star; return Array.from({ length: S.points * 2 }, (_, k): Point => { const t = Math.PI / 2 + (Math.PI * k) / S.points, r = k % 2 === 0 ? S.reach : S.waist; return [r * Math.cos(t), r * Math.sin(t)]; }); };
export function star5Mesh(spanM: number): FamilyMesh {
  const S = GLYPH.star;
  return line(spanM, cornered(starCorners(), S.tube), S.tube);
}
/**
 * THE BODY INSIDE A RIM (Dec 6, 2026, 8:15 PM MT; the lead's order of 7:32 PM MT: bodies in place of lines, the star, the pin and the leaf first). A thin plate of
 * clear glass that fills an outline (shares of the span, counter-clockwise): joined with the glyph's rim in its ONE draw (./join.ts), it takes a small share of the
 * line's pale mass (settings: GLYPH.plate.look), so the glyph is a clear body, a little lighter than what is behind it, inside a pale rim, as the pictures' bodies
 * read at 30 px. The five looks of thick swelling bodies before it (7:50 to 8:05 PM MT) were flat grey slabs with a hairline, not nearer the pictures than the lines.
 */
export function plateOf(spanM: number, outline: readonly Point[]): FamilyMesh {
  // Counter-clockwise, whichever way the outline was given: twice its area, signed.
  let area = 0;
  for (let k = 0; k < outline.length; k++) { const a = outline[k], b = outline[(k + 1) % outline.length]; area += a[0] * b[1] - b[0] * a[1]; }
  return extrude((area < 0 ? [...outline].reverse() : outline).map((p): Point => [p[0] * spanM, p[1] * spanM]), GLYPH.plate.depth * spanM, GLYPH.plate.bevel, GLYPH.plate.depth * spanM);
}
/** The plates of the glyphs made here: the bolt, the shield, a layer, the lids, the canopy and a round lens. */
export const boltPlateMesh = (spanM: number): FamilyMesh => plateOf(spanM, BOLT.outline.map((p): Point => [p[0] * GLYPH.bolt.height, p[1] * GLYPH.bolt.height]));
export const shieldPlateMesh = (spanM: number): FamilyMesh => plateOf(spanM, shieldPath().slice(0, -1));
/** The gauge's clear glass: the band inside its edge and the hub's disc, one mesh. */
export const gaugePlateMesh = (spanM: number): FamilyMesh => merge([plateOf(spanM, gaugeOutline()), plateOf(spanM, gaugeHub())]);
export const layerPlateMesh = (spanM: number): FamilyMesh => { const L = GLYPH.layers; return plateOf(spanM, [[0, L.tall], [-L.half, 0], [0, -L.tall], [L.half, 0]]); };
export const eyePlateMesh = (spanM: number): FamilyMesh => plateOf(spanM, [...lid(1), ...lid(-1).slice(1, -1)]);
export function canopyPlateMesh(spanM: number): FamilyMesh {
  const U = GLYPH.umbrella, edgeY = U.canopyY - U.canopy * 0.85, wide = (2 * U.canopy) / U.scallops, under: Point[] = [];
  for (let k = 0; k < U.scallops; k++) under.push(...arc([-U.canopy + wide * (k + 0.5), edgeY], wide / 2, U.sag, 180, 0, 6).slice(k === 0 ? 1 : 0, -1));
  return plateOf(spanM, [...arc([0, edgeY], U.canopy, U.canopy * 0.85, 0, 180, U.steps), ...under]);
}
export const lensPlateMesh = (spanM: number, at: Point, radius: number, steps: number): FamilyMesh => plateOf(spanM, arc(at, radius, radius, 0, 360 - 360 / steps, steps - 1));
export const starPlateMesh = (spanM: number): FamilyMesh => plateOf(spanM, starCorners());
/** `bolt`: the outline of the family's own bolt (its table, read). */
export const glyphBoltMesh = (spanM: number): FamilyMesh => line(spanM, cornered(BOLT.outline.map((p): Point => [p[0] * GLYPH.bolt.height, p[1] * GLYPH.bolt.height]), GLYPH.bolt.tube), GLYPH.bolt.tube);
/** `crystal`: six arms alike about the middle, each a spine with twigs in pairs, and a hub. */
export function snowMesh(spanM: number, C: { hub: number; arms: number; reach: number; tube: number; sides: number; twigs: readonly (readonly [number, number])[]; twigDeg: number; twigTube: number } = GLYPH.crystal): FamilyMesh {
  const parts: FamilyMesh[] = [ball(C.hub * spanM, 8, 4)];
  for (let k = 0; k < C.arms; k++) {
    const t = Math.PI / 2 + (2 * Math.PI * k) / C.arms, way: Point = [Math.cos(t), Math.sin(t)];
    parts.push(line(spanM, seg([0, 0], [way[0] * C.reach, way[1] * C.reach]), C.tube, C.sides));
    for (const [at, long] of C.twigs) for (const side of [1, -1]) {
      const u = t + side * C.twigDeg * RAD, from: Point = [way[0] * at, way[1] * at];
      parts.push(line(spanM, seg(from, [from[0] + Math.cos(u) * long, from[1] + Math.sin(u) * long]), C.twigTube, C.sides));
    }
  }
  return merge(parts);
}
/** The round rim of `compass` and `clock`. */
export const rimMesh = (spanM: number): FamilyMesh => line(spanM, arc([0, 0], GLYPH.ring.radius, GLYPH.ring.radius, 0, 360, GLYPH.ring.steps), GLYPH.ring.tube);
/** The compass's needle about its own middle, pointing up: a slim diamond. */
export function compassNeedleMesh(spanM: number): FamilyMesh {
  const C = GLYPH.compass;
  return extrude(([[0, C.needle], [-C.waist, 0], [0, -C.needle], [C.waist, 0]] as Point[]).map((p): Point => [p[0] * spanM, p[1] * spanM]), C.depth * spanM, 0.3, C.waist * spanM);
}
/** A clock's hand: it stands on the origin and points up. */
export const handMesh = (spanM: number, long: number): FamilyMesh => line(spanM, seg([0, 0], [0, long]), GLYPH.clock.hand);
/** `warning`: the sign's outline, a triangle with round corners. */
export const signMesh = (spanM: number): FamilyMesh => line(spanM, signPath(), GLYPH.warning.tube);
function signPath(): Point[] {
  const W = GLYPH.warning, corners: Point[] = [W.top as unknown as Point, [-W.half, W.foot], [W.half, W.foot]], path: Point[] = [];
  for (let k = 0; k < 3; k++) {
    const c = corners[k], a = corners[(k + 2) % 3], b = corners[(k + 1) % 3];
    const toward = (to: Point, share: number): Point => { const l = Math.hypot(to[0] - c[0], to[1] - c[1]); return [c[0] + ((to[0] - c[0]) / l) * W.round * share, c[1] + ((to[1] - c[1]) / l) * W.round * share]; };
    const p = toward(a, 1), q = toward(b, 1), pm = toward(a, 0.35), qm = toward(b, 0.35);
    path.push(p, [(pm[0] + qm[0]) / 2 + (c[0] - (pm[0] + qm[0]) / 2) * 0.3, (pm[1] + qm[1]) / 2 + (c[1] - (pm[1] + qm[1]) / 2) * 0.3], q);
  }
  path.push(path[0]);
  return path;
}
/** The sign's mark: a bar and a dot. */
export const markMesh = (spanM: number): FamilyMesh => { const W = GLYPH.warning; return merge([line(spanM, seg([0, W.bar[0]], [0, W.bar[1]]), W.barTube), moved(ball(W.dot * spanM, 8, 6), 0, W.dotY * spanM)]); };
/** `thermometer`: the family's bulb and tube. */
export const thermometerMesh = (spanM: number): FamilyMesh => { const T = GLYPH.thermometer; return bulbTubeMesh(T.foot * spanM, T.top * spanM, T.bulb * spanM, T.tube * spanM, T.steps, T.rings); };
/** The thermometer's liquid: the ball in the bulb, and the column above it about its own foot (the bulb's middle). `T`: another thermometer's numbers (settings: COLD.thermo); left out, the glyph's. */
export const liquidBallMesh = (spanM: number, T: Thermo = GLYPH.thermometer): FamilyMesh => ball(T.liquidBulb * spanM, 10, 6);
export const liquidColumnMesh = (spanM: number, T: Thermo = GLYPH.thermometer): FamilyMesh => line(spanM, seg([0, 0], [0, T.level - (T.foot + T.bulb)]), T.liquidTube);
/** A thermometer as a body inside a rim (an icon's, at a list's size, where the bulb and tube above read as a white bar): its outline, the bulb's round and the tube's round top, drawn in by the rim's line `r`; the rim along it, and the clear plate inside. */
const thermoPath = (T: Thermo, r: number): Point[] => { const b = T.bulb - r, t = T.tube - r, a = Math.acos(t / b) / RAD; return [...arc([0, T.foot + T.bulb], b, b, 180 - a, 360 + a, T.steps), ...arc([0, T.top - T.tube], t, t, 0, 180, T.rings)]; };
export const thermoRimMesh = (spanM: number, T: Thermo, r: number): FamilyMesh => { const path = thermoPath(T, r); return line(spanM, [...path, path[0]], r); };
export const thermoPlateMesh = (spanM: number, T: Thermo, r: number): FamilyMesh => plateOf(spanM, thermoPath(T, r));
export type Thermo = { foot: number; top: number; bulb: number; tube: number; steps: number; rings: number; liquidBulb: number; liquidTube: number; level: number };
/** `umbrella` about its handle's foot (settings: GLYPH.umbrella.pivot): the canopy's arc, its scalloped edge, two ribs, the shaft and the hook. */
export function umbrellaMesh(spanM: number): FamilyMesh {
  const U = GLYPH.umbrella, edgeY = U.canopyY - U.canopy * 0.85, wide = (2 * U.canopy) / U.scallops, parts: FamilyMesh[] = [line(spanM, arc([0, edgeY], U.canopy, U.canopy * 0.85, 0, 180, U.steps), U.tube)];
  for (let k = 0; k < U.scallops; k++) parts.push(line(spanM, arc([-U.canopy + wide * (k + 0.5), edgeY], wide / 2, U.sag, 0, 180, 6), U.tube));
  for (const side of [-1, 1]) parts.push(line(spanM, [[0, U.canopyY], [side * wide * 0.36, edgeY + U.canopy * 0.5], [side * wide * 0.5, edgeY]], U.tube * 0.8));
  parts.push(line(spanM, seg([0, edgeY], [0, U.hook]), U.shaft), line(spanM, arc([U.hook, U.hook], U.hook, U.hook, 180, 360, 6), U.shaft));
  return merge(parts);
}
/** `uv`'s shield about its own middle: a flat top, straight sides and a point below, its outline. */
export const shieldMesh = (spanM: number): FamilyMesh => line(spanM, shieldPath(), GLYPH.uv.tube);
function shieldPath(): Point[] {
  const S = GLYPH.uv.shield;
  return [[0, S], [S * 0.9, S * 0.8], [S * 0.9, -S * 0.1], [S * 0.6, -S * 0.7], [0, -S * 1.1], [-S * 0.6, -S * 0.7], [-S * 0.9, -S * 0.1], [-S * 0.9, S * 0.8], [0, S]];
}
/** `eye`: the lids' outline, the iris's rim and the pupil. */
const lid = (side: number): Point[] => { const E = GLYPH.eye; return Array.from({ length: E.steps + 1 }, (_, k): Point => { const x = -side * E.half * (1 - (2 * k) / E.steps); return [x, side * E.tall * Math.cos((Math.PI * x) / (2 * E.half))]; }); };
export function eyeMesh(spanM: number): FamilyMesh {
  const E = GLYPH.eye;
  return merge([line(spanM, [...lid(1), ...lid(-1).slice(1)], E.tube), line(spanM, arc([0, 0], E.iris, E.iris, 0, 360, 14), E.irisTube), ball(E.pupil * spanM, 8, 6)]);
}
/** `leaf` about its stem's foot, pointing up: the stem, the blade's outline, the midrib and its veins. */
const leafSide = (way: number): Point[] => { const L = GLYPH.leaf, blade = L.long - L.stem; return Array.from({ length: L.steps + 1 }, (_, k): Point => { const u = way > 0 ? k / L.steps : 1 - k / L.steps; return [way * L.wide * Math.sin(Math.PI * u) ** 0.8, L.stem + blade * u]; }); };
/** The leaf's blade as a plate (`plateOf`). */
export const leafPlateMesh = (spanM: number): FamilyMesh => plateOf(spanM, [...leafSide(1), ...leafSide(-1).slice(1, -1)]);
export function leafMesh(spanM: number): FamilyMesh {
  const L = GLYPH.leaf, blade = L.long - L.stem, half = (u: number): number => L.wide * Math.sin(Math.PI * u) ** 0.8, side = leafSide;
  const parts: FamilyMesh[] = [line(spanM, [...side(1), ...side(-1).slice(1)], L.tube), line(spanM, seg([0, 0], [0, L.stem + blade * 0.92]), L.tube)];
  for (const u of L.veins) for (const way of [-1, 1]) { const from: Point = [0, L.stem + blade * u], long = half(u + 0.1) * L.vein; parts.push(line(spanM, seg(from, [way * long * Math.sin(L.veinDeg * RAD), from[1] + long * Math.cos(L.veinDeg * RAD)]), L.tube * 0.7, 4)); }
  return merge(parts);
}
/** One hail ball. */
export const hailBallMesh = (spanM: number): FamilyMesh => ball(GLYPH.hail.ball * spanM, 8, 6);
/** One plate of `layers` about its own middle: the outline of a flat diamond. */
export const layerMesh = (spanM: number): FamilyMesh => { const L = GLYPH.layers; return line(spanM, cornered([[0, L.tall], [-L.half, 0], [0, -L.tall], [L.half, 0]], L.tube), L.tube); };
