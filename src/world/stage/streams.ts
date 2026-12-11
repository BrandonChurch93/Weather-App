// WIND'S FIGURE (approved 04 Wind: three streams of glass with curled ends about the arrow, in the instrument ring).
// A FIRST FORM: three closed tubes in one mesh, each running in from the side the wind comes from, thin at its tail and
// swelling to its full thickness, and ending in a curl that winds in on itself. The mesh is made in the ring's plane with
// the wind going east; the stage turns it to where the wind goes and about the upright as the ring is turned (the model's
// turn, ./index.ts, `createMarksDrawer`).

import type { GlassMesh } from '../glass/dress';

type Point = readonly [number, number];

/**
 * The figure's make, lengths as shares of the ring's radius (half its height), about the ring's middle, east to the right
 * and north up. `lines`: each stream's `lead`, the points its run goes through from the tail, and its `curl`: the middle of
 * the curl, its radius, the turns it winds (counter-clockwise from its lowest point, where the lead meets it) and `close`,
 * the share of the radius left at its inner end. `thick`: the tube's radius; `tail`: the share of it at the tail; `swell`:
 * the share of the lead over which it swells to the full; `end`: the share of it left at the curl's inner end.
 * `steps`: the rings between two points of the line; `curlStepDeg`: the curl's own points; `sides`: the faces round the tube.
 * READ BY EYE on approved 04 at half size (the ring's radius about 247 px): not yet held beside the picture.
 */
export const STREAMS = {
  thick: 0.04, tail: 0.12, swell: 0.6, end: 0.55, steps: 4, curlStepDeg: 30, sides: 10,
  lines: [
    { lead: [[-1.34, 0.16], [-0.85, 0.134], [-0.53, 0.115]], curl: { at: [-0.235, 0.26], radius: 0.126, turns: 1.35, close: 0.4 } },
    { lead: [[-1.21, -0.02], [-0.73, 0.02], [-0.28, 0.025]], curl: { at: [0.09, 0.16], radius: 0.13, turns: 1.35, close: 0.4 } },
    { lead: [[-0.97, -0.32], [-0.55, -0.24], [-0.22, -0.34]], curl: { at: [0.13, -0.33], radius: 0.135, turns: 1.35, close: 0.4 } },
  ],
} as const;

const TURN = Math.PI * 2;
const smooth = (t: number): number => { const c = Math.min(1, Math.max(0, t)); return c * c * (3 - 2 * c); };

/** One stream's line in shares of the ring's radius, and the share of its length where the curl begins. */
export function streamLine(line: (typeof STREAMS.lines)[number]): { path: Point[]; curlFrom: number } {
  const knots: Point[] = line.lead.map((p) => [p[0], p[1]]);
  const lead = knots.length, { at, radius, turns, close } = line.curl, count = Math.ceil((turns * 360) / STREAMS.curlStepDeg);
  for (let k = 0; k <= count; k += 1) {
    const share = k / count, angle = -TURN / 4 + TURN * turns * share, r = radius * (1 - (1 - close) * share);
    knots.push([at[0] + r * Math.cos(angle), at[1] + r * Math.sin(angle)]);
  }
  const of = (k: number) => knots[Math.min(knots.length - 1, Math.max(0, k))];
  const path: Point[] = [];
  let curlAt = 0;
  for (let k = 0; k < knots.length - 1; k += 1) {
    if (k === lead) curlAt = path.length;
    const [a, b, c, d] = [of(k - 1), of(k), of(k + 1), of(k + 2)];
    for (let step = 0; step < STREAMS.steps; step += 1) {
      const t = step / STREAMS.steps, t2 = t * t, t3 = t2 * t;
      path.push([0, 1].map((n) => ((-t3 + 2 * t2 - t) * a[n] + (3 * t3 - 5 * t2 + 2) * b[n] + (-3 * t3 + 4 * t2 + t) * c[n] + (t3 - t2) * d[n]) / 2) as unknown as Point);
    }
  }
  path.push(knots[knots.length - 1]);
  return { path, curlFrom: curlAt / (path.length - 1) };
}

/**
 * The figure as ONE mesh about the ring's middle, for a ring `highM` tall: three closed tubes in the plane of x and y,
 * the wind going east (+x). A tube's rings stand across its line; its two ends are closed by a point each.
 */
export function streamsBody(highM: number): GlassMesh {
  const R = highM / 2, P: number[] = [], N: number[] = [], I: number[] = [], F: number[] = [], sides = STREAMS.sides;
  for (const line of STREAMS.lines) {
    const { path, curlFrom } = streamLine(line), n = path.length, base = F.length;
    const tangent = (i: number): Point => {
      const a = path[Math.max(0, i - 1)], b = path[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    };
    const thick = (i: number): number => {
      const share = i / (n - 1);
      const swell = STREAMS.tail + (1 - STREAMS.tail) * smooth(share / (curlFrom * STREAMS.swell));
      return R * STREAMS.thick * swell * (1 - (1 - STREAMS.end) * smooth((share - curlFrom) / (1 - curlFrom)));
    };
    const t0 = tangent(0), t1 = tangent(n - 1), r0 = thick(0), r1 = thick(n - 1);
    P.push(path[0][0] * R - t0[0] * r0, path[0][1] * R - t0[1] * r0, 0); N.push(-t0[0], -t0[1], 0); F.push(r0);
    for (let i = 0; i < n; i += 1) {
      const t = tangent(i), r = thick(i);
      for (let j = 0; j < sides; j += 1) {
        const a = (TURN * j) / sides, c = Math.cos(a), s = Math.sin(a);
        N.push(-t[1] * c, t[0] * c, s);
        P.push(path[i][0] * R - t[1] * c * r, path[i][1] * R + t[0] * c * r, s * r);
        F.push(r);
      }
    }
    const last = F.length;
    P.push(path[n - 1][0] * R + t1[0] * r1, path[n - 1][1] * R + t1[1] * r1, 0); N.push(t1[0], t1[1], 0); F.push(r1);
    const at = (i: number, j: number) => base + 1 + i * sides + (j % sides);
    for (let j = 0; j < sides; j += 1) {
      I.push(base, at(0, j + 1), at(0, j));
      for (let i = 0; i < n - 1; i += 1) I.push(at(i, j), at(i, j + 1), at(i + 1, j), at(i, j + 1), at(i + 1, j + 1), at(i + 1, j));
      I.push(last, at(n - 1, j), at(n - 1, j + 1));
    }
  }
  return { positions: new Float32Array(P), normals: new Float32Array(N), indices: new Uint32Array(I), radius: new Float32Array(F) };
}
