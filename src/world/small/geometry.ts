// The small things' own shapes, made in code as the family's are: every one a closed mesh, outward normals,
// counter-clockwise faces, in metres about its own middle, handed whole to the one glass. The sun, the cloud, the bolt
// and the drops are the family's (src/world/family/geometry.ts) and are not made again here.
import { ears, lathe, merge, volume, type FamilyMesh } from '../family/geometry';
import { DROP, GAUGE, MOON, STARS, SUNSET, WIND } from './settings';

export type Point = readonly [number, number];
const TURN = 2 * Math.PI, RAD = Math.PI / 180;

/** Turns every face over where the mesh's volume is negative, so the faces are counter-clockwise seen from outside. */
function outward(mesh: FamilyMesh): FamilyMesh {
  if (volume(mesh) >= 0) return mesh;
  const I = mesh.indices;
  for (let t = 0; t < I.length; t += 3) { const b = I[t + 1]; I[t + 1] = I[t + 2]; I[t + 2] = b; }
  return mesh;
}

/** A counter-clockwise outline given depth, its caps' edges leaning outward by `bevel`. `fitM`: the radius the glass bends it by. */
export function extrude(outline: readonly Point[], depthM: number, bevel: number, fitM: number): FamilyMesh {
  const n = outline.length, half = depthM / 2;
  const mesh: FamilyMesh = { positions: new Float32Array(n * 6), normals: new Float32Array(n * 6), indices: new Uint32Array(0), radius: new Float32Array(n * 2).fill(fitM), along: new Float32Array(n * 2) };
  for (let i = 0; i < n; i++) {
    const p = outline[(i + n - 1) % n], q = outline[(i + 1) % n], c = outline[i];
    const e0 = [c[1] - p[1], p[0] - c[0]], e1 = [q[1] - c[1], c[0] - q[0]];
    const l0 = Math.hypot(e0[0], e0[1]) || 1, l1 = Math.hypot(e1[0], e1[1]) || 1;
    let ox = e0[0] / l0 + e1[0] / l1, oy = e0[1] / l0 + e1[1] / l1;
    const ol = Math.hypot(ox, oy) || 1; ox = (ox / ol) * bevel; oy = (oy / ol) * bevel;
    const nl = Math.hypot(ox, oy, 1);
    for (const side of [0, 1]) {
      const z = side === 0 ? 1 : -1;
      mesh.positions.set([c[0], c[1], z * half], (i + side * n) * 3);
      mesh.normals.set([ox / nl, oy / nl, z / nl], (i + side * n) * 3);
    }
  }
  const cap = ears(outline), I: number[] = [];
  for (let t = 0; t < cap.length; t += 3) { I.push(cap[t], cap[t + 1], cap[t + 2]); I.push(cap[t] + n, cap[t + 2] + n, cap[t + 1] + n); }
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; I.push(i, i + n, j, j, i + n, j + n); }
  mesh.indices = new Uint32Array(I);
  return outward(mesh);
}

/** A round tube along a path in the plane that faces the camera, closed by a point at each end. */
export function tube(path: readonly Point[], radiusM: number, sides: number): FamilyMesh {
  const n = path.length, P: number[] = [], N: number[] = [], I: number[] = [];
  const tangent = (i: number): Point => {
    const a = path[Math.max(0, i - 1)], b = path[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  };
  const t0 = tangent(0), t1 = tangent(n - 1);
  P.push(path[0][0] - t0[0] * radiusM, path[0][1] - t0[1] * radiusM, 0); N.push(-t0[0], -t0[1], 0);
  for (let i = 0; i < n; i++) {
    const t = tangent(i);
    for (let j = 0; j < sides; j++) {
      const a = (TURN * j) / sides, c = Math.cos(a), s = Math.sin(a);
      N.push(-t[1] * c, t[0] * c, s);
      P.push(path[i][0] - t[1] * c * radiusM, path[i][1] + t[0] * c * radiusM, s * radiusM);
    }
  }
  const last = P.length / 3;
  P.push(path[n - 1][0] + t1[0] * radiusM, path[n - 1][1] + t1[1] * radiusM, 0); N.push(t1[0], t1[1], 0);
  const at = (i: number, j: number) => 1 + i * sides + (j % sides);
  for (let j = 0; j < sides; j++) {
    I.push(0, at(0, j + 1), at(0, j));
    for (let i = 0; i < n - 1; i++) I.push(at(i, j), at(i, j + 1), at(i + 1, j), at(i, j + 1), at(i + 1, j + 1), at(i + 1, j));
    I.push(last, at(n - 1, j), at(n - 1, j + 1));
  }
  return outward({ positions: new Float32Array(P), normals: new Float32Array(N), indices: new Uint32Array(I), radius: new Float32Array(P.length / 3).fill(radiusM), along: new Float32Array(P.length / 3) });
}

/** A ball about the origin. */
export function ball(radiusM: number, steps: number, rings: number): FamilyMesh {
  const profile: [number, number, number][] = [];
  for (let k = 0; k <= rings; k++) { const t = Math.PI * (k / rings) - Math.PI / 2; profile.push([k === 0 || k === rings ? 0 : radiusM * Math.cos(t), radiusM * Math.sin(t), radiusM]); }
  return lathe(profile, steps);
}

const scaled = (points: readonly Point[], k: number): Point[] => points.map((p) => [p[0] * k, p[1] * k]);

/** The crescent's outline, shares of the span: the outer disc less a disc set off to one side, tilted so the horns point up and to the right. */
export function crescentOutline(): Point[] {
  const { outer: R, inner: ri, offset: c, arcSteps: steps } = MOON;
  const x = (R * R - ri * ri + c * c) / (2 * c), y = Math.sqrt(Math.max(0, R * R - x * x));
  const t0 = Math.acos(x / R), f0 = Math.atan2(y, x - c), out: Point[] = [];
  for (let k = 0; k <= steps; k++) { const t = t0 + ((TURN - 2 * t0) * k) / steps; out.push([R * Math.cos(t), R * Math.sin(t)]); }
  for (let k = 1; k < steps; k++) { const t = TURN - f0 - ((TURN - 2 * f0) * k) / steps; out.push([c + ri * Math.cos(t), ri * Math.sin(t)]); }
  const a = MOON.tiltDeg * RAD, ca = Math.cos(a), sa = Math.sin(a);
  return out.map((p) => [p[0] * ca - p[1] * sa, p[0] * sa + p[1] * ca]);
}
/** The middle line of the crescent, horn to horn, for the gleam: shares of the span. */
export function crescentMiddle(): Point[] {
  const r = (MOON.outer + MOON.inner - MOON.offset) / 2, a = MOON.tiltDeg * RAD, out: Point[] = [];
  for (let k = 0; k <= 12; k++) { const t = Math.PI * (0.55 + (0.9 * k) / 12) + a; out.push([r * Math.cos(t), r * Math.sin(t)]); }
  return out;
}
export const crescentMesh = (spanM: number): FamilyMesh => extrude(scaled(crescentOutline(), spanM), spanM * MOON.outer * MOON.depthShare, MOON.bevel, (spanM * (MOON.outer - MOON.inner + MOON.offset)) / 2);

/** One star of eight points, four long and four short, about its own middle. */
export function starMesh(spanM: number): FamilyMesh {
  const outline: Point[] = [];
  for (let k = 0; k < 16; k++) { const r = k % 2 === 1 ? STARS.waist : k % 4 === 0 ? STARS.long : STARS.short, t = Math.PI / 2 + (TURN * k) / 16; outline.push([r * spanM * Math.cos(t), r * spanM * Math.sin(t)]); }
  return extrude(outline, spanM * STARS.waist * 2 * STARS.depthShare, STARS.bevel, spanM * STARS.waist);
}

/** One wind ribbon's path, shares of the span: a straight run from its tail, then a curl that winds inward. */
export function ribbonPath(index: number): Point[] {
  const r = WIND.ribbons[index], out: Point[] = [];
  for (let k = 0; k < 5; k++) out.push([r.tail[0] + ((r.end[0] - r.tail[0]) * k) / 5, r.tail[1]]);
  const way = r.up ? 1 : -1, cy = r.end[1] + way * r.r0;
  for (let k = 0; k <= WIND.curlSteps; k++) {
    const u = k / WIND.curlSteps, a = way * (-Math.PI / 2 + TURN * WIND.curlTurn * u), rad = r.r0 + (r.r1 - r.r0) * u;
    out.push([r.end[0] + rad * Math.cos(a), cy + rad * Math.sin(a)]);
  }
  return out;
}
export const windMesh = (spanM: number): FamilyMesh => merge(WIND.ribbons.map((_, i) => tube(scaled(ribbonPath(i), spanM), spanM * WIND.tube, WIND.sides)));

/** The place a share `u` of the way along a path. */
export function pointOn(path: readonly Point[], u: number): Point {
  const lengths = path.slice(1).map((p, i) => Math.hypot(p[0] - path[i][0], p[1] - path[i][1]));
  let left = Math.min(1, Math.max(0, u)) * lengths.reduce((sum, l) => sum + l, 0);
  for (let i = 0; i < lengths.length; i++) {
    if (left <= lengths[i] || i === lengths.length - 1) { const k = lengths[i] > 0 ? Math.min(1, left / lengths[i]) : 0; return [path[i][0] + (path[i + 1][0] - path[i][0]) * k, path[i][1] + (path[i + 1][1] - path[i][1]) * k]; }
    left -= lengths[i];
  }
  return path[path.length - 1];
}

/** The gauge's body: the horseshoe and the hub, one mesh. */
export function gaugeMesh(spanM: number): FamilyMesh {
  const arc: Point[] = [];
  for (let k = 0; k <= GAUGE.steps; k++) { const t = (GAUGE.fromDeg + ((GAUGE.toDeg - GAUGE.fromDeg) * k) / GAUGE.steps) * RAD; arc.push([GAUGE.at[0] + GAUGE.ring * Math.cos(t), GAUGE.at[1] + GAUGE.ring * Math.sin(t)]); }
  const hub = ball(spanM * GAUGE.hubR, 10, 6);
  for (let v = 0; v < hub.positions.length; v += 3) { hub.positions[v] += GAUGE.hub[0] * spanM; hub.positions[v + 1] += GAUGE.hub[1] * spanM; }
  return merge([tube(scaled(arc, spanM), spanM * GAUGE.tube, GAUGE.sides), hub]);
}
/** The gauge's needle: a finger that stands on the origin (the hub) and points up. */
export function needleMesh(spanM: number): FamilyMesh {
  const len = spanM * GAUGE.needle, foot = spanM * GAUGE.needleFoot;
  return lathe([[0, -foot, foot], [foot, 0, foot], [foot * 0.7, len * 0.5, foot], [foot * 0.35, len * 0.92, foot * 0.5], [0, len, foot * 0.35]], 8);
}

/** The sunset's clear parts: the bar the sun sinks behind and the rays, one mesh. */
export function sunsetFrameMesh(spanM: number): FamilyMesh {
  const y = SUNSET.baseY, parts: FamilyMesh[] = [tube(scaled([[-SUNSET.bar, y], [0, y], [SUNSET.bar, y]], spanM), spanM * SUNSET.barTube, SUNSET.sides)];
  for (const deg of SUNSET.rays) { const c = Math.cos(deg * RAD), s = Math.sin(deg * RAD); parts.push(tube(scaled([[c * SUNSET.rayFrom, y + s * SUNSET.rayFrom], [c * SUNSET.rayTo, y + s * SUNSET.rayTo]], spanM), spanM * SUNSET.rayTube, SUNSET.sides)); }
  return merge(parts);
}
/** The half sun: a half ball whose flat foot lies on the origin. */
export function domeMesh(radiusM: number): FamilyMesh {
  const profile: [number, number, number][] = [[0, 0, radiusM], [radiusM * 0.6, 0, radiusM]];
  for (let k = 0; k <= 6; k++) { const t = (Math.PI / 2) * (k / 6); profile.push([k === 6 ? 0 : radiusM * Math.cos(t), radiusM * Math.sin(t), radiusM]); }
  return lathe(profile, 12);
}
/** The arrow: a shaft with a head that points down, about its own middle. */
export function arrowMesh(spanM: number): FamilyMesh {
  const h = (spanM * SUNSET.arrowLen) / 2, shaft = spanM * SUNSET.arrowShaft, head = spanM * SUNSET.arrowHead, neck = -h + spanM * SUNSET.arrowHeadLen;
  return lathe([[0, -h, shaft], [head, neck, shaft], [shaft, neck, shaft], [shaft, h - shaft, shaft], [0, h, shaft]], 8);
}

/** The `drop` glyph's body: round below, drawn to a point above, as wide as the cut-free picture's. Its middle is the origin. */
export function dropBodyMesh(spanM: number): FamilyMesh {
  const h = spanM * DROP.height, widest = spanM * DROP.widest, shape = (t: number) => Math.sin(t) * Math.cos(t / 2);
  let peak = 0;
  for (let k = 1; k < 64; k++) peak = Math.max(peak, shape((Math.PI * k) / 64));
  const profile: [number, number, number][] = [];
  for (let k = 0; k <= DROP.rings; k++) { const t = Math.PI * (k / DROP.rings); profile.push([k === 0 || k === DROP.rings ? 0 : (widest * shape(t)) / peak, (-h / 2) * Math.cos(t), widest]); }
  return lathe(profile, DROP.steps);
}
