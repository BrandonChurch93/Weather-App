// The glass's bright lines as plain numbers (lead's ruling D63): the same closed forms the glass's shader draws
// (./shaders.ts: bodyLight, lineLobe, glintLobe, lineShare), so a check can hold them without drawing a frame.
// Every term is the ONE body of light() times a share; with that body's strength at zero each gives exactly zero.
import { GLASS } from './settings';

type V3 = readonly [number, number, number];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const norm = (a: V3): V3 => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

/** The wall's path, entry to inner wall, of the ray that grazes the outline (lobe radius R, hollow radius Ri, metres). */
export function pathAtEdge(R: number, Ri: number, ior: number = GLASS.ior): number {
  const n2 = ior * ior;
  return R * Math.sqrt(1 - 1 / n2) - Math.sqrt(Math.max(Ri * Ri - (R * R) / n2, 0));
}

/** The wall's path of the ray that just reaches the hollow. */
export function pathAtHollow(R: number, Ri: number, ior: number = GLASS.ior): number {
  const n2 = ior * ior;
  return R * Math.sqrt(Math.max(1 - (Ri * Ri) / (n2 * R * R), 0)) - Ri * Math.sqrt(1 - 1 / n2);
}

/** The wall's path, entry to inner wall, of a ray that passes the lobe's centre at distance b. */
export function pathAt(b: number, R: number, Ri: number, ior: number = GLASS.ior): number {
  const s = b / (ior * R), c = Math.sqrt(Math.max(1 - s * s, 0));
  return R * c - Math.sqrt(Math.max(Ri * Ri - R * R * s * s, 0));
}

/** sunLine's share by the wall's path: the first line at the outline (only where the ray cannot enter the hollow) and the second where the path meets the hollow. */
export function lineShare(t1: number, R: number, Ri: number, inHollow: boolean): number {
  const tEdge = pathAtEdge(R, Ri), tHollow = pathAtHollow(R, Ri), w = R - Ri;
  const off = (t1 - tHollow) / Math.max(GLASS.sunLineSecond.width * w, 1e-6);
  const second = GLASS.sunLineSecond.gain * Math.exp(-off * off);
  if (inHollow) return second;
  const q = Math.min(Math.max((t1 - tHollow) / Math.max(tEdge - tHollow, 1e-6), 0), 1);
  return second + Math.pow(q, GLASS.sunLine.sharp);
}

/** sunLine's forward lobe about the sun's direction: view ray V, the face's direction N, the way to the sun S (unit). */
export function lineLobe(V: V3, N: V3, S: V3): number {
  const h = norm([V[0] + N[0] * GLASS.sunLine.turn, V[1] + N[1] * GLASS.sunLine.turn, V[2] + N[2] * GLASS.sunLine.turn]);
  return Math.pow(Math.max(dot(h, S), 0), GLASS.sunLine.tight);
}

/** sunLine: the light the wall lets out, for a body of light of this colour (already dimmed as light() gives it). */
export function sunLine(sun: V3, V: V3, N: V3, S: V3, t1: number, R: number, Ri: number, inHollow: boolean): V3 {
  const k = GLASS.sunLine.gain * lineLobe(V, N, S) * lineShare(t1, R, Ri, inHollow);
  return [sun[0] * k, sun[1] * k, sun[2] * k];
}

/** sunGlint: the sun's own mirror image on the outer face, before the face's mirror share: mirrored ray rd, the way to the sun S. */
export function sunGlint(sun: V3, rd: V3, S: V3): V3 {
  const k = GLASS.sunGlint.gain * Math.pow(Math.max(dot(rd, S), 0), GLASS.sunGlint.tight);
  return [sun[0] * k, sun[1] * k, sun[2] * k];
}
