// The glass's bright lines as plain numbers (lead's ruling D63): the same closed forms the glass's shader draws
// (./shaders.ts: bodyLight, lineLobe, glintLobe, wallPlace, wallShapes, skyDome), so a check can hold them without drawing a frame.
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

const smooth = (a: number, b: number, x: number) => { const t = Math.min(Math.max((x - a) / (b - a), 0), 1); return t * t * (3 - 2 * t); };

/** The wall's place under a pixel: 0 at the outline, 1 where the hollow begins, more over the hollow. ci is the cosine between the view ray and the face. */
export function wallPlace(ci: number, R: number, w: number): number {
  return (R - R * Math.sqrt(Math.max(1 - ci * ci, 0))) / Math.max(w, 1e-6);
}

/** The three soft shapes on the wall's place: the first line at the outline, the wall's own band, the second line where the hollow begins. */
export function wallShapes(place: number): { first: number; wall: number; second: number } {
  const f = GLASS.lineFirst, b = GLASS.lineWall, so = (place - GLASS.lineSecond.at) / Math.max(GLASS.lineSecond.width, 1e-6);
  return { first: f.floor + (1 - f.floor) * (1 - smooth(f.from, f.to, place)), wall: smooth(b[0], b[1], place) * (1 - smooth(b[2], b[3], place)), second: Math.exp(-so * so) };
}

/** sunLine's share at a place on the wall. */
export function lineShare(place: number): number {
  const k = wallShapes(place);
  const at = GLASS.lineSecond.at, s = GLASS.sunLine;
  return s.first * k.first * (place <= 1 ? 1 : 0) + s.wall * k.wall + s.second * k.second + s.floor * (1 - smooth(at, at + GLASS.lineSecond.width, place));
}

/** skyLine's share at a place on the wall: the same shapes with the sky's shares, and its small share over the hollow. */
export function skyShare(place: number): number {
  const k = wallShapes(place), at = GLASS.lineSecond.at;
  return k.first * (place <= 1 ? 1 : 0) + GLASS.skyLine.wall * k.wall + GLASS.skyLine.second * k.second + GLASS.skyLine.inside * smooth(at, at + GLASS.lineSecond.width, place);
}

/** skyLine: the sky's dome as the panorama's soft copy gives it (dome), let out by the wall at this place. Black sky, no line. */
export function skyLine(dome: V3, place: number): V3 {
  const k = GLASS.skyLine.gain * skyShare(place);
  return [dome[0] * k, dome[1] * k, dome[2] * k];
}

/** sunLine's forward lobe about the sun's direction: view ray V, the face's direction N, the way to the sun S (unit). */
export function lineLobe(V: V3, N: V3, S: V3): number {
  const h = norm([V[0] + N[0] * GLASS.sunLine.turn, V[1] + N[1] * GLASS.sunLine.turn, V[2] + N[2] * GLASS.sunLine.turn]);
  return Math.pow(Math.max(dot(h, S), 0), GLASS.sunLine.tight);
}

/** sunLine: the light the wall lets out, for a body of light of this colour (already dimmed as light() gives it). */
export function sunLine(sun: V3, V: V3, N: V3, S: V3, place: number): V3 {
  const k = GLASS.sunLine.gain * lineLobe(V, N, S) * lineShare(place);
  return [sun[0] * k, sun[1] * k, sun[2] * k];
}

/** sunGlint: the sun's own mirror image on the outer face, before the face's mirror share: mirrored ray rd, the way to the sun S. */
export function sunGlint(sun: V3, rd: V3, S: V3): V3 {
  const k = GLASS.sunGlint.gain * Math.pow(Math.max(dot(rd, S), 0), GLASS.sunGlint.tight);
  return [sun[0] * k, sun[1] * k, sun[2] * k];
}
