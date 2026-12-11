// The small things' own shapes, made in code as the family's are: every one a closed mesh, outward normals,
// counter-clockwise faces, in metres about its own middle, handed whole to the one glass. The sun, the cloud, the bolt
// and the drops are the family's (src/world/family/geometry.ts) and are not made again here.
import { ears, lathe, merge, volume, type FamilyMesh } from '../family/geometry';
import { DROP, FOG, GAUGE, MOON, MOONRISE, PIN, SEARCH, STARS, SUNSET, WIND } from './settings';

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

/** The rings of a plate's rolled rim, degrees of the roll from the outline (0) to the flat face (90). Dec 9, 2026, 3:39 AM MT: 0, 45, 90 became these. The glass fades a small body into what is behind it by the square of the face's turn to the eye (EDGE_PX); between two rings the turn goes evenly, so its square rose slowly over the first ring's 2.6 px of the list's cloud and the fade ran 4.5 px where 2.25 is asked. MEASURED across the cloud's upper left outline (Desktop 15 Search, frame 240, numpy over the PNG, luminance from outside inward, no line on the body): with three rings 12, 23, 45, 54, 71; with 0, 15, 30, 45, 90 it was 12, 35, 95 and the body's 93 from the third pixel. Five rings at 80 steps are 800 triangles and put the joined codes over a small thing's 1,200 (I20 1,484), so the ring at 30 went and the steps went 80 to 60 (LIST_CLOUD.outline.steps): 480 as before. MEASURED with the list's dress on, the same cut: five at 80 gave 11, 58, 126, 95; these at 60 give 11, 54, 121, 95. */
const PLATE_RIM_DEG = [0, 15, 45, 90];
/** A plate with a rolled rim: its outline is the union of the ellipses `of` (each x, y, rx, ry) as seen from `centre` (the union must be seen whole from it), `steps` points round; the rim rolls over `rollM` from the outline (normal sideways) to the flat face (normal to the camera) `thickM` before the outline's plane; a point behind closes it. Two triangles a step between each ring and the next of PLATE_RIM_DEG and two more that close it: 8 * steps. */
export function plateMesh(of: readonly (readonly number[])[], centre: Point, steps: number, rollM: number, thickM: number, fitM: number): FamilyMesh {
  const reach: number[] = [], rim: Point[] = [];
  for (let j = 0; j < steps; j++) {
    const a = (TURN * j) / steps, dx = Math.cos(a), dy = Math.sin(a);
    let far = 0;
    for (const [ex, ey, rx, ry] of of) {
      const ox = (centre[0] - ex) / rx, oy = (centre[1] - ey) / ry, ux = dx / rx, uy = dy / ry, A = ux * ux + uy * uy, B = ox * ux + oy * uy, C = ox * ox + oy * oy - 1, D = B * B - A * C;
      if (D >= 0) far = Math.max(far, (-B + Math.sqrt(D)) / A);
    }
    reach.push(far); rim.push([centre[0] + dx * far, centre[1] + dy * far]);
  }
  const P: number[] = [centre[0], centre[1], thickM], N: number[] = [0, 0, 1], I: number[] = [], rings = PLATE_RIM_DEG;
  for (const deg of rings) {
    const f = (deg * Math.PI) / 180, s = Math.sin(f), c = Math.cos(f);
    for (let j = 0; j < steps; j++) {
      const a = (TURN * j) / steps, before = rim[(j + steps - 1) % steps], after = rim[(j + 1) % steps], tl = Math.hypot(after[0] - before[0], after[1] - before[1]) || 1;
      const nx = (after[1] - before[1]) / tl, ny = -(after[0] - before[0]) / tl, inset = Math.min(rollM * (1 - c), reach[j] * 0.8), r = reach[j] - inset;
      const n = [(c * nx) / rollM, (c * ny) / rollM, s / thickM], l = Math.hypot(n[0], n[1], n[2]) || 1;
      P.push(centre[0] + Math.cos(a) * r, centre[1] + Math.sin(a) * r, thickM * s); N.push(n[0] / l, n[1] / l, n[2] / l);
    }
  }
  const back = P.length / 3; P.push(centre[0], centre[1], -thickM); N.push(0, 0, -1);
  const at = (ring: number, j: number) => 1 + ring * steps + (j % steps), last = rings.length - 1;
  for (let j = 0; j < steps; j++) {
    I.push(0, at(last, j), at(last, j + 1));
    for (let r = 0; r < last; r++) I.push(at(r, j), at(r, j + 1), at(r + 1, j), at(r, j + 1), at(r + 1, j + 1), at(r + 1, j));
    I.push(back, at(0, j + 1), at(0, j));
  }
  return outward({ positions: new Float32Array(P), normals: new Float32Array(N), indices: new Uint32Array(I), radius: new Float32Array(P.length / 3).fill(fitM), along: new Float32Array(P.length / 3) });
}
/** A ball about the origin. */
export function ball(radiusM: number, steps: number, rings: number): FamilyMesh {
  const profile: [number, number, number][] = [];
  for (let k = 0; k <= rings; k++) { const t = Math.PI * (k / rings) - Math.PI / 2; profile.push([k === 0 || k === rings ? 0 : radiusM * Math.cos(t), radiusM * Math.sin(t), radiusM]); }
  return lathe(profile, steps);
}

/** A tube whose radius changes along its path (`radiusAt` of the share of the way) and whose section is pressed toward the camera by `flat` (1: round). Closed by a point at each end. */
export function taperTube(path: readonly Point[], radiusAt: (u: number) => number, sides: number, flat: number): FamilyMesh {
  const n = path.length, P: number[] = [], N: number[] = [], R: number[] = [], I: number[] = [];
  const tangent = (i: number): Point => {
    const a = path[Math.max(0, i - 1)], b = path[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  };
  const t0 = tangent(0), t1 = tangent(n - 1), r0 = radiusAt(0), r1 = radiusAt(1);
  P.push(path[0][0] - t0[0] * r0, path[0][1] - t0[1] * r0, 0); N.push(-t0[0], -t0[1], 0); R.push(r0 * flat);
  for (let i = 0; i < n; i++) {
    const t = tangent(i), r = radiusAt(i / (n - 1));
    for (let j = 0; j < sides; j++) {
      const a = (TURN * j) / sides, c = Math.cos(a), s = Math.sin(a), l = Math.hypot(c * flat, s) || 1;
      N.push((-t[1] * c * flat) / l, (t[0] * c * flat) / l, s / l);
      P.push(path[i][0] - t[1] * c * r, path[i][1] + t[0] * c * r, s * r * flat);
      R.push(r * flat);
    }
  }
  const last = P.length / 3;
  P.push(path[n - 1][0] + t1[0] * r1, path[n - 1][1] + t1[1] * r1, 0); N.push(t1[0], t1[1], 0); R.push(r1 * flat);
  const at = (i: number, j: number) => 1 + i * sides + (j % sides);
  for (let j = 0; j < sides; j++) {
    I.push(0, at(0, j + 1), at(0, j));
    for (let i = 0; i < n - 1; i++) I.push(at(i, j), at(i, j + 1), at(i + 1, j), at(i, j + 1), at(i + 1, j + 1), at(i + 1, j));
    I.push(last, at(n - 1, j), at(n - 1, j + 1));
  }
  return outward({ positions: new Float32Array(P), normals: new Float32Array(N), indices: new Uint32Array(I), radius: new Float32Array(R), along: new Float32Array(P.length / 3) });
}

/** The angles a line of the hour ring has its rows at: the ring's own whole steps and, sorted in among them, `extra` ones (an arc's exact ends, ./index.ts arcAt: everywhere else the rows are the closed ring's own, so the lines do not change as the ring closes). */
const ringTurns = (steps: number, extra?: readonly number[]): number[] => { const ts = Array.from({ length: steps }, (_, i) => (TURN * i) / steps); return extra?.length ? ts.concat(extra.map((t) => ((t % TURN) + TURN) % TURN)).sort((x, y) => x - y) : ts; };
/**
 * The lit band of the hour ring's tube as a flat ribbon in the ring's plane (the lead's ruling 1 of Dec 6, 2026, 6:29 AM
 * MT: the band's rise is shaped before the tone curve). Its middle line leans off the tube's own by `offM`, to the
 * tube's inner side where that side is away from the light and to its outer side where the outer is (`away`: the unit
 * way from the light in the ring's plane), turning over within a short stretch where the tube runs along the light
 * (`sharp`: the lean is tanh(sharp x the cosine between `away` and the way out of the ring)); its half width is `halfM`
 * where the tube runs across the light (`sunny`: the way to the sun in the ring's plane) and `thin` of it where it runs
 * along the light. It is `covers.length` strips wide, the first at the side toward the tube's middle and the last at
 * the tube's own edge; `covers` names how much of what is behind each strip hides (0 to 1). The glass fades a body's
 * cover by the square of how its face looks to the eye against that square's change over a pixel, times its fade's
 * width (`fadeM`, in metres here). A strip whose facing changes across it by the share `width / (2 x fadeM x cover)`
 * therefore has just that cover. So the facing rises to `high` at the last strip, strip by strip, and is never under
 * `low`: a face nearly edge on to the sight drew a dark line at the band's foot (MEASURED: 95 where the tube's body is
 * 109, with `low` 0.001). The faces lean across the sight (square, in the ring's plane, to the way from each place to
 * the eye, `eye`), so the sight's own lean adds nothing to the change: with the faces leaning along the tube the arc
 * away from the sun rose to 193 only, where the picture's rises to 244. Where the tube runs along the light the lean
 * turns over and the strips' change falls with it, so the band is a plain thread there.
 */
export function bandRingMesh(radiusM: number, halfM: number, offM: number, away: { readonly x: number; readonly y: number }, sharp: number, steps: number, thin: number, sunny: { readonly x: number; readonly y: number }, covers: readonly number[], fadeM: number, low: number, high: number, eye: { readonly x: number; readonly y: number } = { x: 0, y: 0 }, shown?: (t: number) => number, extra?: readonly number[]): FamilyMesh {
  const P: number[] = [], N: number[] = [], I: number[] = [], R: number[] = [], n = covers.length, ts = ringTurns(steps, extra), m = ts.length;
  for (const t of ts) {
    const ox = Math.cos(t), oy = Math.sin(t), lean = Math.tanh(sharp * (ox * away.x + oy * away.y)), across = Math.abs(ox * sunny.x + oy * sunny.y);
    const wide = halfM * (thin + (1 - thin) * across) * (shown ? shown(t) : 1), mid = radiusM + offM * lean, strip = (2 * wide) / n, facing: number[] = new Array<number>(n + 1).fill(high);
    for (let k = n - 1; k >= 0; k--) facing[k] = Math.max(facing[k + 1] / (1 + (Math.abs(lean) * strip) / (2 * fadeM * Math.max(covers[k], 1e-4))), low);
    for (let j = 0; j <= n; j++) {
      // The strips are counted from the side toward the tube's middle: that is the ring's inner side where the band leans outward, and its outer side where it leans inward.
      const f = facing[lean < 0 ? n - j : j], lie = Math.sqrt(1 - f * f), r = mid + wide * ((2 * j) / n - 1), sx = eye.x - ox * r, sy = eye.y - oy * r, sl = Math.hypot(sx, sy);
      // A face leans across the sight: square, in the ring's plane, to the way from its place to the eye (`eye`, from the ring's middle; along the tube where the eye stands before the ring's middle).
      const lx = sl > 1e-9 ? -sy / sl : -oy, ly = sl > 1e-9 ? sx / sl : ox, turn = lx * -oy + ly * ox < 0 ? -1 : 1;
      P.push(ox * r, oy * r, 0); N.push(lx * turn * lie, ly * turn * lie, f); R.push(wide);
    }
  }
  const at = (i: number, j: number) => (i % m) * (n + 1) + j;
  for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) I.push(at(i, j), at(i, j + 1), at(i + 1, j), at(i, j + 1), at(i + 1, j + 1), at(i + 1, j));
  return { positions: new Float32Array(P), normals: new Float32Array(N), indices: new Uint32Array(I), radius: new Float32Array(R), along: new Float32Array(P.length / 3) };
}

/** A line on the edge of the hour ring's tube (settings: `RING.edge`, `RING.edgeFar`): how it is cut across, and where round the ring it stands whole, has left the wall's own line and is gone. */
export interface EdgeLine {
  /** Its strips' widths, shares of the tube's radius, counted from the side toward the tube's middle outward. */
  readonly widths: readonly number[];
  /** How much of what is behind each strip hides (0 to 1) where the line stands whole, and where it has left the wall's line. */
  readonly covers: readonly number[];
  readonly coversOut: readonly number[];
  /** How far inside the tube's own edge its inner side stands where it is whole, a share of the tube's radius. */
  readonly inside: number;
  /** How far outside the tube's edge its inner side lies once it has left the wall's own line, a share of the tube's radius: the wall's line is the outline's last pixel, and a ribbon over half of it would take it. */
  readonly beyond: number;
  /** The cosine between the way out of the ring and the way to the light at which it stands whole, has moved wholly outside the wall's own line, and is gone. */
  readonly whole: number;
  readonly clear: number;
  readonly gone: number;
  /** The power its cover falls by on the way from `whole` to `gone`, and the least each strip hides before it is gone. */
  readonly fall: number;
  readonly floors: readonly number[];
  /** The first strip of its haze: from it outward the strips narrow to nothing between `whole` and `clear` (a haze hides so little that a thin strip of it draws no crumbs); the line's own strips keep their widths. */
  readonly haze: number;
}

/**
 * One of the tube's two edge lines as a flat ribbon in the ring's plane, of the band's make (see `bandRingMesh`: the
 * glass gives a strip the cover its facing's change across it names; the faces lean across the sight). `far` false:
 * on the tube's edge toward the light, on both arcs that run across the light (the outer edge of the arc toward the
 * sun, the inner edge of the arc away from it). `far` true: on the other edge, on the arc toward the sun only. Where
 * the tube runs within `whole` of across the light the line stands whole, its inner side `inside` within the tube's
 * edge. From there toward where the tube runs along the light it FADES BY COVER, NOT BY WIDTH (the lead's order of
 * Dec 6, 2026, 8:35 AM MT): its covers fall (by the power `fall`) and go over to `coversOut`. Under a ribbon the ring's
 * wall is not seen (the picture behind a glass body lacks the wall), so a ribbon that only faded would take the wall's
 * own line with it: so as it fades it also moves outward off the tube, and from `clear` on it lies wholly outside the
 * wall's line, a glow beside it that is gone at `gone`. Where it is gone it has no faces. The facing is `high` on its
 * inner side and only falls from there outward: a ridge of the facing inside the ribbon drew as crumbs where the line
 * was faint (at a ridge the facing's change across a pixel can cancel, and the glass then hides that pixel whole;
 * MEASURED on iPad's top arc, column 1090: single pixels 13 to 23 over a haze of 3 to 7). Within a strip the cover falls
 * outward by the same law as the band's (the strip's width over twice `fadeM`), so the last strip is a haze that thins.
 */
export function edgeRingMesh(radiusM: number, tubeM: number, line: EdgeLine, sunny: { readonly x: number; readonly y: number }, far: boolean, steps: number, fadeM: number, low: number, high: number, eye: { readonly x: number; readonly y: number } = { x: 0, y: 0 }, shown?: (t: number) => number, end?: { readonly at: number; readonly part: number; readonly rings: number; /** How far round the cap the line runs, radians from the cap's foot (none: a quarter turn, to its foremost point). */ readonly top?: number }, extra?: readonly number[]): FamilyMesh {
  const P: number[] = [], N: number[] = [], I: number[] = [], R: number[] = [], n = line.widths.length, none: boolean[] = [], cut: boolean[] = [];
  const total = line.widths.reduce((sum, w) => sum + w, 0) * tubeM, ramp = (from: number, to: number, x: number) => Math.min(1, Math.max(0, (x - from) / (to - from)));
  // One ring of the line's rows at the angle `t`, `part` of its width. Round an end (`end`): `m` and `s`, the cosine and the sine of how far round the cap the ring stands: the rows' places across the tube times `m`, and `s` of their own reach from the tube's middle on along the circle (a half ball's outline), the way the arc is drawn.
  const rows = (t: number, part: number, m = 1, s = 0): void => {
    const ox = Math.cos(t), oy = Math.sin(t), toSun = ox * sunny.x + oy * sunny.y, across = far ? Math.max(0, toSun) : Math.abs(toSun);
    // Which way is out of the tube here: out of the ring on the arc toward the sun for the near line, into the ring for the far one.
    const out = (toSun >= 0 ? 1 : -1) * (far ? -1 : 1), on = ramp(line.clear, line.whole, across), grade = Math.pow(ramp(line.gone, line.whole, across), line.fall);
    none.push(across <= line.gone); cut.push(part <= 0);
    const facing: number[] = new Array<number>(n + 1).fill(high), cover = (k: number) => Math.max((line.coversOut[k] + (line.covers[k] - line.coversOut[k]) * on) * grade, line.floors[k]), wide = (k: number) => line.widths[k] * tubeM * (k >= line.haze ? on : 1) * part;
    for (let k = 0; k < n; k++) facing[k + 1] = Math.max(facing[k] / (1 + wide(k) / (2 * fadeM * cover(k))), low);
    // Its inner side: `inside` within the tube's edge where it is whole, `beyond` outside it (the wall's line clear of it) from `clear` on.
    const rs: number[] = [radiusM + out * tubeM * (1 - line.inside * on + line.beyond * (1 - on))];
    for (let k = 0; k < n; k++) rs.push(rs[k] + out * wide(k));
    for (let j = 0; j <= n; j++) {
      // The rows run from the ring's inner side outward, as the band's do, whichever way the line is counted.
      const q = out > 0 ? j : n - j, f = facing[q], lie = Math.sqrt(1 - f * f), r = m < 1 ? radiusM + (rs[q] - radiusM) * m : rs[q], a = Math.abs(rs[q] - radiusM) * s, x = ox * r + oy * a, y = oy * r - ox * a, sx = eye.x - x, sy = eye.y - y, sl = Math.hypot(sx, sy);
      const lx = sl > 1e-9 ? -sy / sl : -oy, ly = sl > 1e-9 ? sx / sl : ox, turn = lx * -oy + ly * ox < 0 ? -1 : 1;
      P.push(x, y, 0); N.push(lx * turn * lie, ly * turn * lie, f); R.push(total / 2);
    }
  };
  const ts = ringTurns(steps, extra), m = ts.length;
  for (const t of ts) rows(t, shown ? shown(t) : 1);
  const at = (i: number, j: number) => i * (n + 1) + j, quad = (a: number, b: number): void => { for (let j = 0; j < n; j++) I.push(at(a, j), at(a, j + 1), at(b, j), at(a, j + 1), at(b, j + 1), at(b, j)); };
  for (let i = 0; i < m; i++) { const i1 = (i + 1) % m; if (!(none[i] && none[i1]) && !cut[i] && !cut[i1]) quad(i, i1); }
  // THE LINE ROUND THE END OF THE ROD (the lead's ruling of Dec 9, 2026, 3:40 PM MT): from the tube's end (`end.at`, an exact ring of its own) the line runs a quarter round the cap to its foremost point, where the tube's other line meets it.
  if (end && end.part > 0) {
    const behind = Math.max(0, ts.findIndex((t) => t >= end.at - 1e-9));
    rows(end.at, 1);
    if (!none[m]) {
      if (!cut[behind]) quad(m, behind);
      for (let k = 1; k <= end.rings; k++) { const turn = (end.top ?? Math.PI / 2) * (k / end.rings); rows(end.at, end.part, Math.cos(turn), Math.sin(turn)); quad(m + k, m + k - 1); }
    }
  }
  return { positions: new Float32Array(P), normals: new Float32Array(N), indices: new Uint32Array(I), radius: new Float32Array(R), along: new Float32Array(P.length / 3) };
}
/** The same mesh seen in a mirror that stands upright through its middle: left and right change places, the faces stay counter-clockwise from outside. */
export function mirrorMesh(mesh: FamilyMesh): FamilyMesh {
  const positions = new Float32Array(mesh.positions), normals = new Float32Array(mesh.normals), indices = new Uint32Array(mesh.indices);
  for (let v = 0; v < positions.length; v += 3) { positions[v] = -positions[v]; normals[v] = -normals[v]; }
  for (let t = 0; t < indices.length; t += 3) { const b = indices[t + 1]; indices[t + 1] = indices[t + 2]; indices[t + 2] = b; }
  return { ...mesh, positions, normals, indices };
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
/** The middle line of the crescent, horn to horn: shares of the span. The body is swept along it and the gleam follows it. */
export function crescentMiddle(shape: MoonShape = MOON, steps: number = MOON.sweepSteps): Point[] {
  const a = shape.tiltDeg * RAD, out: Point[] = [], half = shape.lune ? luneHalfSweep(shape.lune) : (shape.halfDeg ?? MOON.halfDeg) * RAD;
  for (let k = 0; k <= steps; k++) { const u = k / steps, t = Math.PI + a + (shape.lune ? luneAngle(shape.lune, u) : (u - 0.5) * 2 * half), r = crescentArc(u, shape); out.push([r * Math.cos(t), r * Math.sin(t)]); }
  return out;
}
/** How a crescent leans (its horns' line against upright, degrees) and its half thickness at the middle (share of the span). */
export interface MoonShape { readonly tiltDeg: number; readonly thick: number; /** Over 1: thickest below the middle, the upper horn longer and thinner. */ readonly skew?: number; /** Where given: half the sweep of its middle line, degrees, in place of the moon's own. */ readonly halfDeg?: number; /** Where given: the power its width falls by toward the horns, in place of the moon's own (higher: finer horn tips). */ readonly sharp?: number; /** Where given: how flat its section is (1: round), in place of the moon's own. */ readonly flat?: number; /** Where given: the crescent of two discs (the pictures' ring moon: its horns lie on the outer disc's outline and run to points), in place of the body of one width swept along one circle: the outer disc's radius, the inner disc's, and how far the inner's middle stands from the outer's toward the horns, shares of the span. `skew`, `halfDeg` and `sharp` are then not read. */ readonly lune?: { readonly outer: number; readonly inner: number; readonly offset: number; /** Where given: the share of its sweep each horn keeps, the first horn's and the last's (1: to the discs' crossing; under 1: a shorter, blunter horn). */ readonly trim?: readonly [number, number]; /** Where given: the share of the way from each end over which the body is rounded off to its tip (a blunt round horn); none: as before. */ readonly cap?: number; /** Where given: the body's least half thickness before the rounding of its ends, share of the span (a horn of thick glass), joined to the discs' own as the root of the two squares so the horn runs into the body with no step; none: the discs' own, down to a point. */ readonly horn?: number } }
/** Two discs' crescent: the angle from its back at which the horns end, radians. */
const luneHalfSweep = (l: NonNullable<MoonShape['lune']>): number => Math.acos(Math.max(-1, Math.min(1, (l.inner * l.inner - l.outer * l.outer - l.offset * l.offset) / (2 * l.outer * l.offset))));
/** Two discs' crescent: how far from the outer disc's middle its inner outline stands, at an angle from its back. */
const luneInner = (l: NonNullable<MoonShape['lune']>, a: number): number => Math.min(l.outer, -l.offset * Math.cos(a) + Math.sqrt(Math.max(0, l.inner * l.inner - Math.pow(l.offset * Math.sin(a), 2))));
/** Two discs' crescent: the angle from its back at a share of its way from horn to horn, radians; each horn keeps its `trim` of the sweep. */
const luneAngle = (l: NonNullable<MoonShape['lune']>, u: number): number => (u - 0.5) * 2 * luneHalfSweep(l) * (l.trim ? l.trim[u < 0.5 ? 0 : 1] : 1);
/** Two discs' crescent: the share of its own half thickness the body keeps near an end (`cap`): a round end, 1 away from the ends. */
const luneCap = (l: NonNullable<MoonShape['lune']>, u: number): number => { const e = l.cap ? Math.min(u, 1 - u) / l.cap : 1; return e >= 1 ? 1 : Math.sqrt(Math.max(0, 1 - (1 - e) * (1 - e))); };
/** The radius of the crescent's middle line at a share of its way from horn to horn, share of the span. */
export const crescentArc = (u: number, shape: MoonShape = MOON): number => (shape.lune ? (shape.lune.outer + luneInner(shape.lune, luneAngle(shape.lune, u))) / 2 : MOON.arc);
/** The crescent's half thickness at a share of its way from horn to horn, share of the span. */
export const crescentHalf = (u: number, shape: MoonShape = MOON): number => (shape.lune ? Math.max(MOON.hornShare, luneCap(shape.lune, u) * Math.hypot(shape.lune.horn ?? 0, (shape.lune.outer - luneInner(shape.lune, luneAngle(shape.lune, u))) / 2)) : Math.max(MOON.hornShare, shape.thick * Math.pow(Math.sin(Math.PI * Math.pow(u, shape.skew ?? 1)), shape.sharp ?? MOON.sharp)));
/** The crescent: a round body swept along its middle line, thickest at its middle and drawn to a point at each horn, so the glass has a curved face to bend and light by. */
export const crescentMesh = (spanM: number, shape: MoonShape = MOON, cut: { steps: number; sides: number } = { steps: MOON.sweepSteps, sides: MOON.sides }): FamilyMesh => taperTube(scaled(crescentMiddle(shape, cut.steps), spanM), (u) => spanM * crescentHalf(u, shape), cut.sides, shape.flat ?? MOON.flat);

/** A star's shape: its points, the long and short points' reach, its waist between them and how far its middle stands out, shares of the span. */
export interface StarShape { readonly points: number; readonly long: number; readonly short: number; readonly waist: number; readonly depth: number; /** Where given: each point's own reach in turn from the upright one, in place of long and short by turns. */ readonly reach?: readonly number[]; /** Where given: a round bead at the heart, its radius. */ readonly heart?: number; /** Where given: each point is a slender taper: widest (`wide`, half its width on the longest point, share of the span) at the share `at` of its reach, and a shorter point narrower by its share of the longest to the power `power`. The waist is then the notch between two points. */ readonly taper?: { readonly at: number; readonly wide: number; readonly power: number; /** Where given the star is round: each pair of facing points one round spindle of this many sides and steps along it, so its outline is a true outline from any side and the dress's fade at the outline holds on a star that stands turned on the ring (a flat gem's outline fades only seen square on). */ readonly sides?: number; readonly steps?: number; /** A round star's tip, a share of its widest (STAR_TIP where none is given: a small star's point of no width has no face to light; a large one's blunt tip shows as a square end). */ readonly tip?: number } }
/** One star about its own middle: its outline lies in the plane that faces the camera and its faces rise to a point in front and behind (a cut gem), long and short points by turns. */
export function starMesh(spanM: number, shape: StarShape = STARS.list): FamilyMesh {
  if (shape.taper?.sides) return roundStar(spanM, shape);
  const n = shape.points * 2, P: number[] = [], N: number[] = [], I: number[] = [];
  const put = (x: number, y: number): void => { const l = Math.hypot(x, y) || 1; P.push(x * spanM, y * spanM, 0); N.push(x / l, y / l, 0); };
  for (let k = 0; k < n; k++) {
    const t = Math.PI / 2 + (TURN * k) / n, c = Math.cos(t), s = Math.sin(t);
    if (k % 2 === 1) { put(shape.waist * c, shape.waist * s); continue; }
    const long = (k / 2) % 2 === 0, r = shape.reach ? shape.reach[(k / 2) % shape.reach.length] : long ? shape.long : shape.short;
    const taper = shape.taper;
    if (!taper) { put(r * c, r * s); continue; }
    // A slender point (D206 item 4): widest at a share of its reach, running from there to a sharp tip.
    const w = taper.wide * (r / shape.long) ** taper.power, f = taper.at * r;
    put(f * c + w * s, f * s - w * c); put(r * c, r * s); put(f * c - w * s, f * s + w * c);
  }
  const m = P.length / 3;
  P.push(0, 0, shape.depth * spanM, 0, 0, -shape.depth * spanM); N.push(0, 0, 1, 0, 0, -1);
  for (let k = 0; k < m; k++) { const j = (k + 1) % m; I.push(m, k, j, m + 1, j, k); }
  const gem = outward({ positions: new Float32Array(P), normals: new Float32Array(N), indices: new Uint32Array(I), radius: new Float32Array(m + 2).fill(shape.waist * spanM), along: new Float32Array(m + 2) });
  if (!shape.heart) return gem;
  // The bead at the heart stands on the gem's front point, half sunk in it.
  const heart = ball(shape.heart * spanM, 8, 4);
  for (let i = 2; i < heart.positions.length; i += 3) heart.positions[i] += shape.depth * spanM;
  return merge([gem, heart]);
}

/** The round star (D206 items 1 and 4): each pair of facing points is one spindle through the middle, round in section, widest at the taper's share of its reach and running from there to a sharp tip; a bead at the heart where the shape names one. */
function roundStar(spanM: number, shape: StarShape): FamilyMesh {
  const taper = shape.taper!, sides = taper.sides!, steps = taper.steps ?? 4, half = shape.points / 2, bodies: FamilyMesh[] = [];
  for (let k = 0; k < half; k++) {
    const t = Math.PI / 2 + (TURN * k) / shape.points, c = Math.cos(t), s = Math.sin(t);
    const r = shape.reach ? shape.reach[k % shape.reach.length] : k % 2 === 0 ? shape.long : shape.short;
    const w = taper.wide * (r / shape.long) ** taper.power, f = taper.at * r, middle = Math.min(w, shape.waist);
    const path: Point[] = [];
    for (let i = 0; i <= steps; i++) { const d = (2 * i / steps - 1) * r; path.push([d * c * spanM, d * s * spanM]); }
    bodies.push(taperTube(path, (u) => { const d = Math.abs(2 * u - 1) * r; return spanM * Math.max(w * (taper.tip ?? STAR_TIP), d >= f ? (w * (r - d)) / (r - f) : middle + ((w - middle) * d) / f); }, sides, STAR_FLAT));
  }
  if (shape.heart) bodies.push(ball(shape.heart * spanM, 8, 4));
  return merge(bodies);
}
/** The round star's tip, a share of its widest (a point of no width has no face to light), and how far its section is pressed toward the camera. */
const STAR_TIP = 0.12, STAR_FLAT = 0.8;

/** One wind ribbon's path, shares of the span: a straight run from its tail to its end, then a curl that winds inward from the run's own way. `r`: a ribbon of another table (settings: BLIZZARD), whose run may lean; left out, the wind's by `index`. */
export function ribbonPath(index: number, r: { readonly tail: Point; readonly end: Point; readonly r0: number; readonly r1: number; readonly up: boolean } = WIND.ribbons[index]): Point[] {
  const out: Point[] = [], dx = r.end[0] - r.tail[0], dy = r.end[1] - r.tail[1], lean = Math.atan2(dy, dx);
  for (let k = 0; k < 5; k++) out.push([r.tail[0] + (dx * k) / 5, r.tail[1] + (dy * k) / 5]);
  const way = r.up ? 1 : -1, cx = r.end[0] - way * r.r0 * Math.sin(lean), cy = r.end[1] + way * r.r0 * Math.cos(lean);
  for (let k = 0; k <= WIND.curlSteps; k++) {
    const u = k / WIND.curlSteps, a = lean + way * (-Math.PI / 2 + TURN * WIND.curlTurn * u), rad = r.r0 + (r.r1 - r.r0) * u;
    out.push([cx + rad * Math.cos(a), cy + rad * Math.sin(a)]);
  }
  return out;
}
/** One of the fog's bars: a round bar lying level, `half` of the span each way from its middle. */
export const fogBarMesh = (spanM: number, half: number, r: number = FOG.tube): FamilyMesh => {
  // A capsule: rings on each end's half circle at FOG.cap's angles from the axis.
  const path: Point[] = [], radii: number[] = [], n = FOG.cap.length;
  for (const side of [-1, 1]) for (let k = 0; k < n; k++) { const t = FOG.cap[side < 0 ? k : n - 1 - k]; path.push([side * (half - r + r * Math.cos(t)), 0]); radii.push(r * Math.sin(t)); }
  const made = taperTube(scaled(path, spanM), (u) => spanM * radii[Math.round(u * (radii.length - 1))], FOG.sides, 1), c = (half - r) * spanM, P = made.positions, N = made.normals;
  // The capsule's own normals, from the nearest point of its axis: the tube's are square to the axis on the caps too, and the glass's edge then eats a round end to a point.
  for (let i = 0; i < P.length; i += 3) { const dx = P[i] - Math.max(-c, Math.min(c, P[i])), l = Math.hypot(dx, P[i + 1], P[i + 2]) || 1; N[i] = dx / l; N[i + 1] = P[i + 1] / l; N[i + 2] = P[i + 2] / l; }
  return made;
};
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
  const edge = gaugeOutline(), hub = gaugeHub();
  const ticks = GAUGE.ticksDeg.map((deg) => { const c = Math.cos(deg * RAD), q = Math.sin(deg * RAD); return tube(scaled([[GAUGE.at[0] + c * GAUGE.tickFrom, GAUGE.at[1] + q * GAUGE.tickFrom], [GAUGE.at[0] + c * GAUGE.tickTo, GAUGE.at[1] + q * GAUGE.tickTo]], spanM), spanM * GAUGE.tickTube, 4); });
  return merge([tube(scaled([...edge, edge[0]], spanM), spanM * GAUGE.tube, GAUGE.sides), tube(scaled([...hub, hub[0]], spanM), spanM * GAUGE.tube, GAUGE.sides), ...ticks]);
}
/** The gauge's horseshoe as a closed outline, shares of the span: the outer arc, a round end, the inner arc back and the other round end. */
export function gaugeOutline(): Point[] {
  const G = GAUGE, mid = (G.outer + G.inner) / 2, half = (G.outer - G.inner) / 2, out: Point[] = [];
  const on = (r: number, deg: number): Point => [G.at[0] + r * Math.cos(deg * RAD), G.at[1] + r * Math.sin(deg * RAD)];
  const end = (deg: number, from: number): void => { const c = on(mid, deg); for (let k = 1; k < G.capSteps; k++) { const t = (from + (180 * k) / G.capSteps) * RAD; out.push([c[0] + half * Math.cos(t), c[1] + half * Math.sin(t)]); } };
  for (let k = 0; k <= G.steps; k++) out.push(on(G.outer, G.fromDeg + ((G.toDeg - G.fromDeg) * k) / G.steps));
  end(G.toDeg, G.toDeg);
  for (let k = G.steps; k >= 0; k--) out.push(on(G.inner, G.fromDeg + ((G.toDeg - G.fromDeg) * k) / G.steps));
  end(G.fromDeg, G.fromDeg + 180);
  return out;
}
/** The gauge's hub as a closed outline: a round about the needle's foot. */
export function gaugeHub(): Point[] {
  return Array.from({ length: GAUGE.hubSteps }, (_, k): Point => { const t = (2 * Math.PI * k) / GAUGE.hubSteps; return [GAUGE.hub[0] + GAUGE.hubR * Math.cos(t), GAUGE.hub[1] + GAUGE.hubR * Math.sin(t)]; });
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

/** A whole circle as a path, counter-clockwise from the right, its ends meeting. */
const circlePath = (at: Point, radius: number, steps: number, fromDeg = 0, toDeg = 360): Point[] => Array.from({ length: steps + 1 }, (_, k): Point => { const t = (fromDeg + ((toDeg - fromDeg) * k) / steps) * RAD; return [at[0] + radius * Math.cos(t), at[1] + radius * Math.sin(t)]; });
/** `search`: the lens's rim and the handle, one mesh (settings: SEARCH). */
export function searchMesh(spanM: number): FamilyMesh {
  const k = Math.SQRT1_2, from = SEARCH.ring + SEARCH.tube;
  return merge([tube(scaled(circlePath(SEARCH.at, SEARCH.ring, SEARCH.steps), spanM), spanM * SEARCH.tube, SEARCH.sides), tube(scaled([[SEARCH.at[0] + k * from, SEARCH.at[1] - k * from], [(SEARCH.at[0] + k * from + SEARCH.handleTo[0]) / 2, (SEARCH.at[1] - k * from + SEARCH.handleTo[1]) / 2], SEARCH.handleTo], spanM), spanM * SEARCH.handleTube, SEARCH.sides)]);
}
/** `pin`: the outline of a round head drawn down to a point, and the rim of the hole in the head, one mesh (settings: PIN). */
export function pinMesh(spanM: number): FamilyMesh {
  const reach = PIN.headAt[1] - PIN.tipY, open = Math.asin(Math.min(1, PIN.head / reach)) / RAD, tip: Point = [PIN.headAt[0], PIN.tipY];
  return merge([tube(scaled([tip, ...circlePath(PIN.headAt, PIN.head, PIN.steps, -open, 180 + open), tip], spanM), spanM * PIN.tube, PIN.sides), tube(scaled(circlePath(PIN.headAt, PIN.hole, PIN.holeSteps), spanM), spanM * PIN.holeTube, PIN.sides)]);
}
/** The pin's own outline, counter-clockwise from its point (shares of the span): what a plate inside its rim fills (./glyphs.ts: plateOf). */
export function pinOutline(): Point[] {
  const reach = PIN.headAt[1] - PIN.tipY, open = Math.asin(Math.min(1, PIN.head / reach)) / RAD;
  return [[PIN.headAt[0], PIN.tipY], ...circlePath(PIN.headAt, PIN.head, PIN.steps, -open, 180 + open)];
}
/** The bar a rising or setting moon stands on (settings: MOONRISE.bar). */
export const moonBarMesh = (spanM: number): FamilyMesh => tube(scaled([MOONRISE.bar.from, [(MOONRISE.bar.from[0] + MOONRISE.bar.to[0]) / 2, MOONRISE.bar.from[1]], MOONRISE.bar.to], spanM), spanM * MOONRISE.bar.tube, MOONRISE.bar.sides);

/** A tear of the hours list: round below, drawn to a point above, `heightM` tall and `widest` of that across at its fattest, which stands lower the larger `tip` is. Its middle is the origin. */
export function tearMesh(heightM: number, look: { widest: number; tip: number; rings: number; steps: number }): FamilyMesh {
  const widest = (heightM * look.widest) / 2, shape = (t: number) => Math.sin(t) * Math.pow(Math.cos(t / 2), look.tip);
  let peak = 0;
  for (let k = 1; k < 64; k++) peak = Math.max(peak, shape((Math.PI * k) / 64));
  const profile: [number, number, number][] = [];
  for (let k = 0; k <= look.rings; k++) { const t = Math.PI * (k / look.rings); profile.push([k === 0 || k === look.rings ? 0 : (widest * shape(t)) / peak, (-heightM / 2) * Math.cos(t), widest]); }
  return lathe(profile, look.steps);
}
/** The `drop` glyph's body: round below, drawn to a point above, as wide as the cut-free picture's. Its middle is the origin. */
export function dropBodyMesh(spanM: number): FamilyMesh {
  const h = spanM * DROP.height, widest = spanM * DROP.widest, shape = (t: number) => Math.sin(t) * Math.pow(Math.cos(t / 2), DROP.tip);
  let peak = 0;
  for (let k = 1; k < 64; k++) peak = Math.max(peak, shape((Math.PI * k) / 64));
  const profile: [number, number, number][] = [];
  for (let k = 0; k <= DROP.rings; k++) { const t = Math.PI * (k / DROP.rings); profile.push([k === 0 || k === DROP.rings ? 0 : (widest * shape(t)) / peak, (-h / 2) * Math.cos(t), widest]); }
  return lathe(profile, DROP.steps);
}

/** The hour ring's ticks: sixty short fingers inside the ring, the twelve at the hours longer, one mesh about the ring's middle. `radiusM`: the ring's centre line. */
/**
 * A tick as a roof: two flat faces that meet in a ridge toward the eye (+z), each leaning `leanDeg` from facing it. A
 * flat face takes one even share of the glass's bright line, so the tick is one solid stroke as wide as it is drawn (a
 * round rod 3 px wide drew its two edges as two broken hairlines), and the lean says how much of the line it takes.
 */
export function roofTick(a: Point, b: Point, halfM: number, leanDeg: number): FamilyMesh {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, sx = -(b[1] - a[1]) / l, sy = (b[0] - a[0]) / l, lean = (leanDeg * Math.PI) / 180, h = halfM * Math.tan(lean), c = Math.cos(lean), q = Math.sin(lean);
  const P: number[] = [], N: number[] = [], I: number[] = [];
  for (const side of [1, -1]) {
    const first = P.length / 3;
    for (const end of [a, b]) { P.push(end[0] + side * sx * halfM, end[1] + side * sy * halfM, 0, end[0], end[1], h); for (let k = 0; k < 2; k++) N.push(side * sx * q, side * sy * q, c); }
    // Each face is wound so that it looks the way its normal does (an open roof has no volume to be turned by).
    if (side === 1) I.push(first, first + 1, first + 2, first + 1, first + 3, first + 2); else I.push(first, first + 2, first + 1, first + 1, first + 2, first + 3);
  }
  return { positions: new Float32Array(P), normals: new Float32Array(N), indices: new Uint32Array(I), radius: new Float32Array(P.length / 3).fill(halfM), along: new Float32Array(P.length / 3) };
}
/**
 * A LENGTH OF THE HOUR RING'S TUBE (the ring drawn round its circle, Brandon's words of Dec 9, 2026, 12:41 PM MT; the lead's order of 12:46 PM MT): the
 * family's ring (`ringMesh`: the same circle, the same sides, rings at the same whole steps of the turn) from the angle `fromRad` on by `sweepRad`
 * (either way round), with one ring more at each exact end, so a length ends where it is asked to and not at a step. `caps`: a half ball of the tube's
 * own radius closes the end at `fromRad` and the end at `fromRad + sweepRad`; an end with none is open, for the next length to stand against.
 */
export function arcTubeMesh(radiusM: number, tubeM: number, steps: number, sides: number, fromRad: number, sweepRad: number, caps: readonly [boolean, boolean], capRings = 4, meet?: number): FamilyMesh {
  const lo = Math.min(fromRad, fromRad + sweepRad), hi = Math.max(fromRad, fromRad + sweepRad), step = TURN / steps, P: number[] = [], N: number[] = [], I: number[] = [], R: number[] = [];
  // A ring of the body: at the angle `a`, `out` of the tube's radius wide, `off` of it along the circle past the end (a cap's rings; 0 on the tube).
  const ring = (a: number, out: number, off: number): void => {
    const c = Math.cos(a), q = Math.sin(a);
    for (let j = 0; j < sides; j++) {
      const b = (TURN * j) / sides, cb = Math.cos(b) * out, sb = Math.sin(b) * out;
      N.push(cb * c - off * q, cb * q + off * c, sb);
      P.push((radiusM + tubeM * cb) * c - tubeM * off * q, (radiusM + tubeM * cb) * q + tubeM * off * c, tubeM * sb);
      R.push(tubeM);
    }
  };
  // THE END OF A GLASS ROD (the lead's ruling of Dec 9, 2026, 3:40 PM MT): each capped end is a half ball of the tube's own radius: the round end of a glass rod.
  // THE TWO ROUND ENDS AS ONE BODY (LAB, row 353, D442: the lead's ruling of Dec 10, 2026, 9:53 PM MT; `meet`, an angle, given once the two half balls
  // reach into one another: half the angle between their middles on the circle). Two balls of one radius with their middles on one circle cross in the
  // flat plane through the circle's axis half way between them. So each end is then cut in rings that lie in such planes (the same ball: at a ring `t`
  // round from its foot the plane stands off the ball's middle by the ball's radius times sin t, as a ring of the plain cap does), and it stops at the
  // plane both share, where the two last rings are one ring: nothing of either ball is left inside the other, no face lies over a face, and the body is
  // the two balls' union. With `meet` at nothing each end is its own foot ring and the body is the closed ring.
  const top = meet === undefined ? Math.PI / 2 : Math.asin(Math.min(1, (radiusM * Math.sin(Math.max(0, meet))) / tubeM));
  const cap = (a: number, way: number, k: number): void => {
    const t = top * (k / capRings);
    if (meet === undefined) { ring(a, Math.cos(t), way * Math.sin(t)); return; }
    const turn = Math.asin((tubeM * Math.sin(t)) / radiusM), c = Math.cos(a + way * turn), q = Math.sin(a + way * turn), mid = radiusM * Math.cos(turn), wide = tubeM * Math.cos(t);
    for (let j = 0; j < sides; j++) {
      const b = (TURN * j) / sides, x = (mid + wide * Math.cos(b)) * c, y = (mid + wide * Math.cos(b)) * q, z = wide * Math.sin(b);
      N.push((x - radiusM * Math.cos(a)) / tubeM, (y - radiusM * Math.sin(a)) / tubeM, z / tubeM); P.push(x, y, z); R.push(tubeM);
    }
  };
  const low = sweepRad >= 0 ? caps[0] : caps[1], high = sweepRad >= 0 ? caps[1] : caps[0];
  if (low) for (let k = capRings; k >= 1; k--) cap(lo, -1, k);
  ring(lo, 1, 0);
  for (let i = Math.floor(lo / step + 1e-9) + 1; i * step < hi - 1e-9; i++) ring(i * step, 1, 0);
  ring(hi, 1, 0);
  if (high) for (let k = 1; k <= capRings; k++) cap(hi, 1, k);
  for (let i = 0; i + 1 < P.length / 3 / sides; i++) for (let j = 0; j < sides; j++) { const j1 = (j + 1) % sides; I.push(i * sides + j, (i + 1) * sides + j, i * sides + j1, (i + 1) * sides + j, (i + 1) * sides + j1, i * sides + j1); }
  return { positions: new Float32Array(P), normals: new Float32Array(N), indices: new Uint32Array(I), radius: new Float32Array(R), along: new Float32Array(P.length / 3) };
}
/** The glints at the ticks' inner ends (the picture's ticks each end in a small bright point where the tube takes the sun): one small ball at each tick's end, drawn with the tube's wall (settings: RING.glint). `sizeM`: a ball's radius. */
export function ringGlintsMesh(radiusM: number, ticks: { readonly count: number; readonly every: number; readonly from: number; readonly to: number; readonly hourTo: number }, sizeM: number, steps: number, rings: number, face?: { readonly x: number; readonly y: number; readonly toEye: number }, grown?: (t: number) => number): FamilyMesh {
  const parts: FamilyMesh[] = [];
  for (let k = 0; k < ticks.count; k++) {
    // `grown`: as the ticks' (ringTicksMesh): the point is at its tick's end as far as the tick has grown, and as large as that share.
    const g = grown ? grown((TURN * k) / ticks.count) : 1;
    if (g <= 0) continue;
    const t = (TURN * k) / ticks.count, full = k % ticks.every === 0 ? ticks.hourTo : ticks.to, to = radiusM * (grown ? ticks.from + (full - ticks.from) * g : full), bead = ball(grown ? sizeM * g : sizeM, steps, rings), positions = new Float32Array(bead.positions);
    for (let n = 0; n < positions.length; n += 3) { positions[n] += Math.cos(t) * to; positions[n + 1] += Math.sin(t) * to; }
    // `face` (none: a ball's own faces, as before): every face of a point is turned one way, toward the sun in the ring's plane and by `toEye` toward the eye, so the glass's bright line, which stands where a face turns from the eye and looks to the sun, covers the whole point and its edge fade (the change of that facing over a pixel) finds none.
    const normals = new Float32Array(bead.normals);
    // And it turns from the sun where the tube runs along the light (half a turn there, none on the arcs across the light), so a point falls with the tube's lit band and is no light of its own.
    if (face) { const w = Math.PI * (1 - Math.abs(Math.cos(t) * face.x + Math.sin(t) * face.y)), fx = face.x * Math.cos(w) - face.y * Math.sin(w), fy = face.x * Math.sin(w) + face.y * Math.cos(w), l = Math.hypot(fx, fy, face.toEye) || 1; for (let n = 0; n < normals.length; n += 3) { normals[n] = fx / l; normals[n + 1] = fy / l; normals[n + 2] = face.toEye / l; } }
    parts.push({ ...bead, positions, normals });
  }
  return merge(parts);
}
export function ringTicksMesh(radiusM: number, ticks: { readonly count: number; readonly every: number; readonly from: number; readonly to: number; readonly hourTo: number; readonly tube: number; readonly leanDeg?: number }, grown?: (t: number) => number): FamilyMesh {
  const parts: FamilyMesh[] = [];
  for (let k = 0; k < ticks.count; k++) {
    // `grown` (the ring drawn round its circle, RING_ARC): how much of the tick at an angle stands, from the tube outward; none: no tick there.
    const g = grown ? grown((TURN * k) / ticks.count) : 1;
    if (g <= 0) continue;
    const t = (TURN * k) / ticks.count, c = Math.cos(t), q = Math.sin(t), full = k % ticks.every === 0 ? ticks.hourTo : ticks.to, to = grown ? ticks.from + (full - ticks.from) * g : full;
    const from: Point = [c * radiusM * ticks.from, q * radiusM * ticks.from], end: Point = [c * radiusM * to, q * radiusM * to];
    parts.push(ticks.leanDeg ? roofTick(from, end, radiusM * ticks.tube, ticks.leanDeg) : tube([from, end], radiusM * ticks.tube, 4));
  }
  return merge(parts);
}

/**
 * WAY B (LAB; the lead's rulings of Dec 9, 2026, 5:26 and 6:22 PM MT, cell 3): a body's mesh as its mist. Every vertex at one place takes the mean of the
 * normals there, and stands `outM` out along it, so the mist is the body's own outline a little larger all round (a scale would move a mesh of several
 * bodies apart, not out).
 * A LIT SIDE BY THE KEY'S WAY (`key`: the way to the scene's key in the mesh's own frame, the eye along +z; `least`: the least of a normal along the
 * eye's line): a body of the ring is a plate that faces the eye, so every face of it took the sun alike and its mist was one even colour. The glass's
 * cover takes the sun by the normal's turn to it, so the mist's normals are set by where a place lies across the mist along the key's way on the screen:
 * turned to the key on the key's side (lit), square to it on the far side (shade), eased between, each normal as near the eye's line as that turn
 * allows (toward the eye or away from it, whichever the key is on: the cover reads the turn either way) and no further from it than `least`, so the
 * cover stays whole. `shadeTo`, `litFrom`: the shares of the way across between which it turns (below the first all shade, past the second all lit). At the outline the body's own turn stands, so the mist's edge is soft as before. No key: the body's own normals.
 */
export function mistMesh(mesh: FamilyMesh, outM: number, key: readonly [number, number, number] | null = null, least = 0.6, shadeTo = 0, litFrom = 1): FamilyMesh {
  const at = new Map<string, [number, number, number]>(), place = (v: number): string => `${Math.round(mesh.positions[v]! * 1e5)},${Math.round(mesh.positions[v + 1]! * 1e5)},${Math.round(mesh.positions[v + 2]! * 1e5)}`;
  for (let v = 0; v < mesh.positions.length; v += 3) { const sum = at.get(place(v)) ?? [0, 0, 0]; for (let k = 0; k < 3; k++) sum[k] += mesh.normals[v + k]!; at.set(place(v), sum); }
  const positions = mesh.positions.slice(), normals = mesh.normals.slice();
  for (let v = 0; v < positions.length; v += 3) { const sum = at.get(place(v))!, long = Math.hypot(sum[0], sum[1], sum[2]) || 1; for (let k = 0; k < 3; k++) { normals[v + k] = sum[k]! / long; positions[v + k] += (sum[k]! / long) * outM; } }
  const long = key ? Math.hypot(key[0], key[1], key[2]) : 0;
  if (key && long > 0) {
    const s = [key[0] / long, key[1] / long, key[2] / long], flat = Math.hypot(s[0]!, s[1]!), ux = flat > 1e-6 ? s[0]! / flat : 0, uy = flat > 1e-6 ? s[1]! / flat : 1;
    const axis = s[2]! < 0 ? -1 : 1, along = Math.abs(s[2]!), phi = Math.acos(Math.min(1, along)), reach = Math.acos(least);
    // e: square to the key in the plane of the key and the eye's line, on the eye's line's side
    const e = flat > 1e-6 ? [-ux * along, -uy * along, axis * flat] : [1, 0, 0];
    let low = Infinity, high = -Infinity;
    for (let v = 0; v < positions.length; v += 3) { const d = positions[v]! * ux + positions[v + 1]! * uy; low = Math.min(low, d); high = Math.max(high, d); }
    for (let v = 0; v < positions.length; v += 3) {
      const t = Math.min(1, Math.max(0, ((positions[v]! * ux + positions[v + 1]! * uy - low) / (high - low || 1) - shadeTo) / (litFrom - shadeTo))), lit = t * t * (3 - 2 * t), turn = Math.min(Math.max(Math.acos(lit), phi - reach, 0), phi + reach), c = Math.cos(turn), q = Math.sin(turn), face = Math.abs(normals[v + 2]!);
      const x = normals[v]! + face * (s[0]! * c + e[0]! * q), y = normals[v + 1]! + face * (s[1]! * c + e[1]! * q), z = face * (s[2]! * c + e[2]! * q), n = Math.hypot(x, y, z) || 1;
      normals[v] = x / n; normals[v + 1] = y / n; normals[v + 2] = z / n;
    }
  }
  return { ...mesh, positions, normals };
}
