// The glyphs' bodies beyond the first seven (kit/spec/MOTION.md 5), plain: lines of clear glass as tubes, flat gems and balls.
// Every number is a named setting (./settings.ts: GLYPH). The family's bolt outline and its bulb are imported, never copied.
import { bulbTubeMesh, merge, type FamilyMesh } from '../family/geometry';
import { BOLT } from '../family/settings';
import { ball, extrude, searchMesh, tube, type Point } from './geometry';
import { GLYPH, PIN, SEARCH } from './settings';

const RAD = Math.PI / 180;
const arc = (at: Point, rx: number, ry: number, fromDeg: number, toDeg: number, steps: number): Point[] => Array.from({ length: steps + 1 }, (_, k): Point => { const t = (fromDeg + ((toDeg - fromDeg) * k) / steps) * RAD; return [at[0] + rx * Math.cos(t), at[1] + ry * Math.sin(t)]; });
/** A line of glass: a tube along a path given in shares of the span. */
const line = (spanM: number, path: readonly Point[], radius: number, sides: number = GLYPH.sides): FamilyMesh => tube(path.map((p): Point => [p[0] * spanM, p[1] * spanM]), radius * spanM, sides);
const seg = (a: Point, b: Point): Point[] => [a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], b];
const moved = (mesh: FamilyMesh, x: number, y: number, z = 0): FamilyMesh => { const positions = new Float32Array(mesh.positions); for (let i = 0; i < positions.length; i += 3) { positions[i] += x; positions[i + 1] += y; positions[i + 2] += z; } return { ...mesh, positions }; };

/** A closed outline with each corner made round: a short curve from `cut` before the corner to `cut` after it (shares of the span), `steps` pieces long. */
const rounded = (corners: readonly Point[], cut: number, steps: number): Point[] => {
  const n = corners.length, path: Point[] = [];
  for (let k = 0; k < n; k++) {
    const c = corners[k], ends = [corners[(k + n - 1) % n], corners[(k + 1) % n]].map((to): Point => { const l = Math.hypot(to[0] - c[0], to[1] - c[1]) || 1, d = Math.min(cut, l / 2.2); return [c[0] + ((to[0] - c[0]) / l) * d, c[1] + ((to[1] - c[1]) / l) * d]; });
    for (let j = 0; j <= steps; j++) { const u = j / steps, a = (1 - u) * (1 - u), b = 2 * u * (1 - u), d = u * u; path.push([a * ends[0][0] + b * c[0] + d * ends[1][0], a * ends[0][1] + b * c[1] + d * ends[1][1]]); }
  }
  return path;
};
/**
 * A thick clear body (the pictures' glyphs are thick clear glass, not lines): a closed counter-clockwise outline, seen whole from `centre`
 * (both in shares of the span), swelled to a pillow `depth` of the span thick: flat over its middle and round at its edge (settings: GLYPH.pillow,
 * each ring's share of the way out from the centre and the height it keeps). The normals are the faces' own, so the edge turns round to the back.
 */
export function pillowMesh(spanM: number, outline: readonly Point[], centre: Point, depth: number): FamilyMesh {
  const n = outline.length, rings = GLYPH.pillow.rings, half = (depth * spanM) / 2, count = n + 2 * (rings.length * n + 1);
  const positions = new Float32Array(count * 3), normals = new Float32Array(count * 3), I: number[] = [];
  const put = (i: number, x: number, y: number, z: number) => positions.set([x * spanM, y * spanM, z], i * 3);
  outline.forEach((p, i) => put(i, p[0], p[1], 0));
  for (const side of [0, 1]) {
    const z = side === 0 ? 1 : -1, first = n + side * (rings.length * n + 1), middle = first + rings.length * n;
    rings.forEach(([out, tall], r) => outline.forEach((p, i) => put(first + r * n + i, centre[0] + (p[0] - centre[0]) * out, centre[1] + (p[1] - centre[1]) * out, z * half * tall)));
    put(middle, centre[0], centre[1], z * half);
    const face = (a: number, b: number, c: number) => (side === 0 ? I.push(a, b, c) : I.push(a, c, b));
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      for (let r = 0; r <= rings.length; r++) {
        const outer = r === 0 ? 0 : first + (r - 1) * n;
        if (r === rings.length) face(outer + i, outer + j, middle);
        else { const inner = first + r * n; face(outer + i, outer + j, inner + j); face(outer + i, inner + j, inner + i); }
      }
    }
  }
  for (let t = 0; t < I.length; t += 3) {
    const [a, b, c] = [I[t] * 3, I[t + 1] * 3, I[t + 2] * 3], ux = positions[b] - positions[a], uy = positions[b + 1] - positions[a + 1], uz = positions[b + 2] - positions[a + 2], vx = positions[c] - positions[a], vy = positions[c + 1] - positions[a + 1], vz = positions[c + 2] - positions[a + 2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    for (const v of [a, b, c]) { normals[v] += nx; normals[v + 1] += ny; normals[v + 2] += nz; }
  }
  for (let v = 0; v < count * 3; v += 3) { const l = Math.hypot(normals[v], normals[v + 1], normals[v + 2]) || 1; normals[v] /= l; normals[v + 1] /= l; normals[v + 2] /= l; }
  return { positions, normals, indices: new Uint32Array(I), radius: new Float32Array(count).fill(half), along: new Float32Array(count) };
}

/** `star`: a thick clear star of five round points (the picture's: round, thick and clear, with a glowing core; the core is the body's own inner light). */
export function star5Mesh(spanM: number): FamilyMesh {
  const S = GLYPH.star, corners: Point[] = Array.from({ length: S.points * 2 }, (_, k): Point => { const t = Math.PI / 2 + (Math.PI * k) / S.points, r = k % 2 === 0 ? S.reach : S.waist; return [r * Math.cos(t), r * Math.sin(t)]; });
  return pillowMesh(spanM, rounded(corners, S.round, S.steps), [0, 0], S.depth);
}
/** `pin`: a thick clear body, round above and drawn to a point below, and the rim of the round place in its head, standing on its face. */
export function pinBodyMesh(spanM: number): FamilyMesh {
  const P = PIN, reach = P.headAt[1] - P.tipY, open = Math.asin(Math.min(1, P.head / reach)) / RAD;
  const outline: Point[] = [...arc(P.headAt as unknown as Point, P.head, P.head, -open, 180 + open, P.steps), [P.headAt[0] - P.tipRound, P.tipY + P.tipRound * 1.6], [P.headAt[0], P.tipY], [P.headAt[0] + P.tipRound, P.tipY + P.tipRound * 1.6]];
  return merge([pillowMesh(spanM, outline, P.headAt as unknown as Point, P.depth), moved(line(spanM, arc(P.headAt as unknown as Point, P.hole, P.hole, 0, 360, P.holeSteps), P.holeTube), 0, 0, (P.depth * spanM) / 2)]);
}
/** A round clear plate about `at`, a lens: `radius` and `depth` in shares of the span. */
export const lensMesh = (spanM: number, at: Point, radius: number, depth: number, steps: number = GLYPH.lensSteps): FamilyMesh => pillowMesh(spanM, arc(at, radius, radius, 0, 360, steps).slice(0, -1), at, depth);
/** `bolt`: the family's own bolt's outline (its table, read) given depth: a thick clear bolt. */
export const glyphBoltMesh = (spanM: number): FamilyMesh => extrude(BOLT.outline.map((p): Point => [p[0] * GLYPH.bolt.height * spanM, p[1] * GLYPH.bolt.height * spanM]), GLYPH.bolt.depth * spanM, GLYPH.bolt.bevel, (GLYPH.bolt.depth * spanM) / 2);
/** `crystal`: six arms alike about the middle, each a spine with twigs in pairs, and a hub. */
export function snowMesh(spanM: number): FamilyMesh {
  const C = GLYPH.crystal, parts: FamilyMesh[] = [ball(C.hub * spanM, 8, 4)];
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
/** The round rim of `compass` and `clock`, and the clear face it holds. */
export const rimMesh = (spanM: number): FamilyMesh => merge([lensMesh(spanM, [0, 0], GLYPH.ring.radius, GLYPH.ring.face), line(spanM, arc([0, 0], GLYPH.ring.radius, GLYPH.ring.radius, 0, 360, GLYPH.ring.steps), GLYPH.ring.tube)]);
/** The compass's needle about its own middle, pointing up: a slim diamond. */
export function compassNeedleMesh(spanM: number): FamilyMesh {
  const C = GLYPH.compass;
  return extrude(([[0, C.needle], [-C.waist, 0], [0, -C.needle], [C.waist, 0]] as Point[]).map((p): Point => [p[0] * spanM, p[1] * spanM]), C.depth * spanM, 0.3, C.waist * spanM);
}
/** A clock's hand: it stands on the origin and points up. */
export const handMesh = (spanM: number, long: number): FamilyMesh => line(spanM, seg([0, 0], [0, long]), GLYPH.clock.hand);
/** `warning`: the sign, a thick clear plate of three sides with round corners. */
export function signMesh(spanM: number): FamilyMesh {
  const W = GLYPH.warning;
  return pillowMesh(spanM, rounded([W.top as unknown as Point, [-W.half, W.foot], [W.half, W.foot]], W.round, W.steps), [0, (W.top[1] + 2 * W.foot) / 3], W.depth);
}
/** The sign's mark: a bar and a dot. */
export const markMesh = (spanM: number): FamilyMesh => { const W = GLYPH.warning; return merge([line(spanM, seg([0, W.bar[0]], [0, W.bar[1]]), W.barTube), moved(ball(W.dot * spanM, 8, 6), 0, W.dotY * spanM)]); };
/** `thermometer`: the family's bulb and tube. */
export const thermometerMesh = (spanM: number): FamilyMesh => { const T = GLYPH.thermometer; return bulbTubeMesh(T.foot * spanM, T.top * spanM, T.bulb * spanM, T.tube * spanM, T.steps, T.rings); };
/** The thermometer's liquid: the ball in the bulb, and the column above it about its own foot (the bulb's middle). */
export const liquidBallMesh = (spanM: number): FamilyMesh => ball(GLYPH.thermometer.liquidBulb * spanM, 10, 6);
export const liquidColumnMesh = (spanM: number): FamilyMesh => { const T = GLYPH.thermometer; return line(spanM, seg([0, 0], [0, T.level - (T.foot + T.bulb)]), T.liquidTube); };
/** `umbrella` about its handle's foot (settings: GLYPH.umbrella.pivot): a thick clear canopy with a scalloped edge, two ribs on its face, the shaft and the hook. */
export function umbrellaMesh(spanM: number): FamilyMesh {
  const U = GLYPH.umbrella, edgeY = U.canopyY - U.canopy * 0.85, wide = (2 * U.canopy) / U.scallops, face = (U.depth * spanM) / 2;
  const edge: Point[] = [];
  for (let k = 0; k < U.scallops; k++) for (let j = k === 0 ? 1 : 0; j < U.scallopSteps; j++) { const u = j / U.scallopSteps; edge.push([-U.canopy + wide * (k + u), edgeY + U.sag * Math.sin(Math.PI * u)]); }
  const parts: FamilyMesh[] = [pillowMesh(spanM, [...arc([0, edgeY], U.canopy, U.canopy * 0.85, 0, 180, U.steps), ...edge], [0, edgeY + U.canopy * 0.4], U.depth)];
  for (const side of [-1, 1]) parts.push(moved(line(spanM, [[0, U.canopyY - U.tube], [side * wide * 0.36, edgeY + U.canopy * 0.5], [side * wide * 0.5, edgeY + U.tube]], U.tube * 0.8), 0, 0, face));
  parts.push(line(spanM, seg([0, edgeY], [0, U.hook]), U.shaft), line(spanM, arc([U.hook, U.hook], U.hook, U.hook, 180, 360, 6), U.shaft));
  return merge(parts);
}
/** `uv`'s shield about its own middle: a flat top, straight sides and a point below, a clear plate. */
export function shieldMesh(spanM: number): FamilyMesh {
  const S = GLYPH.uv.shield;
  return pillowMesh(spanM, rounded([[0, S], [-S * 0.9, S * 0.8], [-S * 0.9, -S * 0.1], [-S * 0.6, -S * 0.7], [0, -S * 1.1], [S * 0.6, -S * 0.7], [S * 0.9, -S * 0.1], [S * 0.9, S * 0.8]], S * 0.2, 1), [0, 0], GLYPH.uv.depth);
}
/** `eye`: a thin clear body between the lids, the iris a round clear lens on it, and the pupil. */
export function eyeMesh(spanM: number): FamilyMesh {
  const E = GLYPH.eye, lid = (side: number): Point[] => Array.from({ length: E.steps }, (_, k): Point => { const x = side * E.half * (1 - (2 * k) / E.steps); return [x, side * E.tall * Math.cos((Math.PI * x) / (2 * E.half))]; });
  return merge([pillowMesh(spanM, [...lid(-1), ...lid(1)], [0, 0], E.depth), moved(lensMesh(spanM, [0, 0], E.iris, E.irisDepth, 14), 0, 0, (E.depth * spanM) / 2), moved(ball(E.pupil * spanM, 8, 6), 0, 0, ((E.depth + E.irisDepth) * spanM) / 2)]);
}
/** `leaf` about its stem's foot, pointing up: a thin clear blade, and on its face the stem, the midrib and its veins. */
export function leafMesh(spanM: number): FamilyMesh {
  const L = GLYPH.leaf, blade = L.long - L.stem, half = (u: number): number => L.wide * Math.sin(Math.PI * u) ** 0.8, face = (L.depth * spanM) / 2;
  const side = (way: number): Point[] => Array.from({ length: L.steps }, (_, k): Point => { const u = way > 0 ? k / L.steps : 1 - k / L.steps; return [way * half(u), L.stem + blade * u]; });
  const parts: FamilyMesh[] = [pillowMesh(spanM, [...side(1), ...side(-1)], [0, L.stem + blade / 2], L.depth), moved(line(spanM, seg([0, 0], [0, L.stem + blade * 0.92]), L.tube), 0, 0, face)];
  for (const u of L.veins) for (const way of [-1, 1]) { const from: Point = [0, L.stem + blade * u], long = half(u + 0.1) * L.vein; parts.push(moved(line(spanM, seg(from, [way * long * Math.sin(L.veinDeg * RAD), from[1] + long * Math.cos(L.veinDeg * RAD)]), L.tube * 0.7, 4), 0, 0, face)); }
  return merge(parts);
}
/** One hail ball. */
export const hailBallMesh = (spanM: number): FamilyMesh => ball(GLYPH.hail.ball * spanM, 8, 6);
/** One plate of `layers` about its own middle: a flat clear diamond with round corners. */
export const layerMesh = (spanM: number): FamilyMesh => { const L = GLYPH.layers; return pillowMesh(spanM, rounded([[0, L.tall], [-L.half, 0], [0, -L.tall], [L.half, 0]], L.round, 2), [0, 0], L.depth); };
/** `search`: the lens in its ring, and the handle (./geometry.ts: searchMesh). */
export const searchBodyMesh = (spanM: number): FamilyMesh => merge([lensMesh(spanM, SEARCH.at as unknown as Point, SEARCH.ring, SEARCH.lens), searchMesh(spanM)]);
