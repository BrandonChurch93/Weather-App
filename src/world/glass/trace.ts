// The exact way of a ray through a round glass ball, solid or a shell, in the plane through its centre and the
// camera: the reference of the check `glass-bend` (kit/03-METHOD.md, 1. Glass; read as the lead ruled it, D51).
// Beside it, the way the drawn glass takes for the same ball (the steps of the full glass route in `shaders.ts`,
// on a ball whose back face is known exactly), so the two can be held against each other without a draw.
// Place: the ball's centre is the origin; x is across the picture, z is toward the camera.

type V2 = [number, number];
const dot = (a: V2, b: V2): number => a[0] * b[0] + a[1] * b[1];
const add = (a: V2, b: V2, k: number): V2 => [a[0] + b[0] * k, a[1] + b[1] * k];
const scale = (a: V2, k: number): V2 => [a[0] * k, a[1] * k];
const unit = (a: V2): V2 => scale(a, 1 / Math.hypot(a[0], a[1]));

/** Snell's law as GLSL `refract` writes it; null where the ray cannot pass. */
function refract(d: V2, n: V2, eta: number): V2 | null {
  const c = dot(n, d), k = 1 - eta * eta * (1 - c * c);
  return k < 0 ? null : add(scale(d, eta), n, -(eta * c + Math.sqrt(k)));
}
/** Where a ray meets the circle of radius r about the origin: the near meeting or the far one; null if it misses. */
function meet(o: V2, d: V2, r: number, far: boolean): number | null {
  const b = dot(o, d), disc = b * b - (dot(o, o) - r * r);
  if (disc < 0) return null;
  return far ? -b + Math.sqrt(disc) : -b - Math.sqrt(disc);
}

export interface Ball { kind: 'solid' | 'shell'; radiusM: number; wallM: number; ior: number; cameraM: number; reachM: number }
/** What one ray reads: the place on the wall of bands `reachM` behind the centre, and how far that is from where
 *  the same ray would read with no glass, seen on the picture, as a share of the ball's width. Null: thrown back. */
export interface Read { wallX: number; shiftShare: number }

const seenShare = (ball: Ball, x: number, z: number, share: number): number =>
  (x * ball.cameraM / (ball.cameraM - z) - share * ball.radiusM) / (2 * ball.radiusM);

/** The exact trace. `share` is where on the ball the ray is drawn, as a share of the radius from its centre. */
export function traceExact(ball: Ball, share: number): Read | null {
  const R = ball.radiusM, Ri = R - ball.wallM, o: V2 = [0, ball.cameraM];
  const d = unit([share * R, -ball.cameraM]);
  const t0 = meet(o, d, R, false); if (t0 === null) return null;
  let p = add(o, d, t0);
  let v = refract(d, scale(p, 1 / R), 1 / ball.ior)!;
  const tIn = ball.kind === 'shell' ? meet(p, v, Ri, false) : null;
  if (tIn !== null) {
    p = add(p, v, tIn);
    const inHollow = refract(v, scale(p, 1 / Ri), ball.ior); if (inHollow === null) return null;
    p = add(p, inHollow, meet(p, inHollow, Ri, true)!);
    v = refract(inHollow, scale(p, -1 / Ri), 1 / ball.ior)!;
  }
  p = add(p, v, meet(p, v, R, true)!);
  const out = refract(v, scale(p, -1 / R), ball.ior); if (out === null) return null;
  const wallX = p[0] + out[0] * (-ball.reachM - p[1]) / out[1];
  return { wallX, shiftShare: seenShare(ball, wallX, -ball.reachM, share) };
}

/** The drawn glass's way through the same ball: the full glass route of `shaders.ts`, step for step (the hollow's
 *  length from the back face's depth less two walls, the back wall's normal read where the ray's far point is seen,
 *  the picture behind read `reachM` along the leaving ray). `wallShare` is the bound on the wall (GLASS.wallShare). */
export function traceDrawn(ball: Ball, share: number, wallShare: number): Read | null {
  const R = ball.radiusM, w = Math.min(ball.wallM, wallShare * R), Ri = R - w, o: V2 = [0, ball.cameraM];
  const d = unit([share * R, -ball.cameraM]);
  const tNear = meet(o, d, R, false), tFar = meet(o, d, R, true); if (tNear === null || tFar === null) return null;
  const p1 = add(o, d, tNear), n1 = scale(p1, 1 / R);
  const dg = refract(d, n1, 1 / ball.ior)!;
  const b = R * dot(n1, dg), t1 = -b - Math.sqrt(Math.max(b * b - (R * R - Ri * Ri), 0));
  const p2 = add(p1, dg, t1), n2 = scale(p2, 1 / Ri);
  const dc = refract(dg, n2, ball.ior); if (dc === null) return null;
  const p3 = add(p2, dc, Math.max(tFar - tNear - 2 * w, 0));
  const toP3 = unit([p3[0] - o[0], p3[1] - o[1]]);
  const tBack = meet(o, toP3, R, true);
  let nb: V2 = tBack === null ? dc : unit(add(o, toP3, tBack));
  if (dot(nb, dc) < 0) nb = scale(nb, -1);
  const dg2 = refract(dc, scale(nb, -1), 1 / ball.ior)!;
  const b2 = Ri * dot(nb, dg2), t2 = -b2 + Math.sqrt(Math.max(b2 * b2 + (R * R - Ri * Ri), 0));
  const p4 = add(p3, dg2, t2), n4 = unit([p4[0] - (p3[0] - nb[0] * Ri), p4[1] - (p3[1] - nb[1] * Ri)]);
  const m4 = scale(n4, -1);
  const out = refract(dg2, m4, ball.ior) ?? add(dg2, m4, -2 * dot(dg2, m4));
  const q = add(p4, out, ball.reachM);
  return { wallX: q[0], shiftShare: seenShare(ball, q[0], q[1], share) };
}
