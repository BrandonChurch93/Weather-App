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

/** The first line's crisp part: full to its named place, gone a named step further in. */
export function firstCrisp(place: number): number {
  const f = GLASS.lineFirst;
  return 1 - smooth(f.from, f.from + f.soft, place);
}

/** The three shapes on the wall's place: the first line at the outline with its shoulder, the wall's own band (a bright leading part, then its plateau), the second line where the hollow begins. */
export function wallShapes(place: number): { first: number; wall: number; second: number } {
  const f = GLASS.lineFirst, b = GLASS.lineWall, k = GLASS.linePeak, so = (place - GLASS.lineSecond.at) / Math.max(GLASS.lineSecond.width, 1e-6);
  return {
    first: f.shoulder * (1 - smooth(f.to - f.toSoft, f.to, place)) + (1 - f.shoulder) * firstCrisp(place),
    wall: smooth(b[0], b[1], place) * (1 - smooth(b[2], b[3], place)) * (k.plateau + (1 - k.plateau) * (1 - smooth(k.to, k.to + k.soft, place))),
    second: Math.exp(-so * so),
  };
}

/** The band's bright leading part alone, without its plateau (wallPeak). */
export function wallPeak(place: number): number {
  const b = GLASS.lineWall, k = GLASS.linePeak;
  return smooth(b[0], b[1], place) * (1 - smooth(k.to, k.to + k.soft, place));
}

/** The sun's own band on the wall: the band's sharp outer edge, held to its own named end (the sun's light is many times the sky's, so its band stands pale and wide where the sky's has fallen to its plateau). */
export function sunBand(place: number): number {
  const b = GLASS.lineWall, s = GLASS.sunLine;
  return smooth(b[0], b[1], place) * (1 - smooth(s.bandTo, s.bandTo + s.bandSoft, place));
}

/** sunLine's share at a place on the wall: the thin parts of the shapes alone (the first line's crisp part, the band's leading peak, the second line), so the sun's many times brighter light clips no shoulder to a pale band. */
export function lineShare(place: number): number {
  const k = wallShapes(place);
  const at = GLASS.lineSecond.at, s = GLASS.sunLine;
  return s.first * firstCrisp(place) * (place <= 1 ? 1 : 0) + s.wall * (wallPeak(place) + (sunBand(place) - wallPeak(place)) * s.band) + s.second * k.second + s.floor * (1 - smooth(at, at + GLASS.lineSecond.width, place));
}

/** How much of the sky's line a face carries, by its direction across the view ray (up is 1): all where it looks up, its named shares at the sides and under the body. */
export function skyFace(up: number): number {
  const s = GLASS.skyLine;
  return up > 0 ? s.side + (1 - s.side) * up : s.side + (s.under - s.side) * -up;
}

/**
 * skyLine's share at a place on the wall: the same shapes with the sky's shares, on a face that carries `face` of it,
 * and its small share over the hollow. `down` (0 to 1) is how far the face looks down: under the body the wall keeps
 * the first line's crisp part and shows the sky behind it at its own share; the shoulder, the band and the second line fade out.
 */
export function skyShare(place: number, face = 1, down = 0): number {
  const k = wallShapes(place), at = GLASS.lineSecond.at, f = GLASS.lineFirst, s = GLASS.skyLine;
  const first = k.first + (k.first * firstCrisp(place) - k.first) * down, floor = f.floor + (s.underFloor - f.floor) * down;
  // The floor does not stop short where the hollow begins: it runs on and fades into the second line.
  return (first * (place <= 1 ? 1 : 0) + floor * (1 - smooth(1, at, place)) + (s.wall * k.wall + s.second * k.second) * (1 - down)) * face + s.inside * smooth(at, at + GLASS.lineSecond.width, place);
}

const LUMA: V3 = [0.2126, 0.7152, 0.0722]; // Rec. 709's weights of a colour's brightness

/**
 * skyLine: the dome's colour as the panorama's soft copy gives it (dome), at the brightness of the sky that stands
 * behind the place (there), let out by the wall at this place: the gain is a share of the sky's own value there.
 * Black sky, no line.
 */
export function skyLine(dome: V3, place: number, there: V3 = dome, face = 1, down = 0): V3 {
  const k = GLASS.skyLine.gain * skyShare(place, face, down) * (dot(there, LUMA) / Math.max(dot(dome, LUMA), 1e-6));
  return [dome[0] * k, dome[1] * k, dome[2] * k];
}

/** sunLine.far: the sun behind the body, come through the glass, in the first line on the side of the outline (Ns, the face's direction across the view ray) that faces away from it. */
export function sunFar(sun: V3, V: V3, Ns: V3, S: V3, place: number, own?: { tight: number; lift: number }): V3 {
  const t = dot(S, V), across = norm([S[0] - V[0] * t, S[1] - V[1] * t, S[2] - V[2] * t]);
  // own: the large cloud's keeping of it (GLASS.cloudFar): its own power, its middle moved by a share of the up direction
  const lift = own?.lift ?? 0, up = norm([-V[0] * V[1], 1 - V[1] * V[1], -V[2] * V[1]]);
  const mid = norm([up[0] * lift - across[0], up[1] * lift - across[1], up[2] * lift - across[2]]);
  const l = GLASS.sunLine, at = Math.max(dot(Ns, mid), 0);
  const k = l.gain * l.far * (Math.pow(at, own?.tight ?? l.farTight) * wallShapes(place).first * (firstCrisp(place) + (1 - firstCrisp(place)) * l.farShoulder) * (place <= 1 ? 1 : 0) + Math.pow(at, l.farFillTight) * l.farFill * (1 - smooth(1 - l.farReach, 1, place)));
  return [sun[0] * k, sun[1] * k, sun[2] * k];
}

/** sunCore: the sun's heart on the rim, a soft spot (see ./shaders.ts): view ray V, the face's direction across it Ns, the way to the sun S, the place on the wall. */
export function sunCore(sun: V3, V: V3, Ns: V3, S: V3, place: number): V3 {
  const c = GLASS.sunCore, t = dot(S, V), side: V3 = [S[0] - V[0] * t, S[1] - V[1] * t, S[2] - V[2] * t];
  if (dot(side, side) < 1e-6) return [0, 0, 0];
  const sn = norm(side), up = norm([-V[0] * V[1], 1 - V[1] * V[1], -V[2] * V[1]]);
  const at = norm([sn[0] + up[0] * c.lift, sn[1] + up[1] * c.lift, sn[2] + up[2] * c.lift]);
  const rad = Math.PI / 180;
  const half = c.halfDeg * rad, q = Math.max(2 * (1 - dot(Ns, at)), 0) / (half * half) + ((place - c.at) * (place - c.at)) / (c.reach * c.reach);
  const k = c.gain * Math.max(t, 0) * (1 / ((1 + c.tight * q) * (1 + c.tight * q))) * (1 - smooth(1 - c.end, 1, Math.sqrt(q)));
  return [sun[0] * k, sun[1] * k, sun[2] * k];
}

/** farHeart: the sun's heart on the large cloud's far rim (GLASS.farHeart; see ./shaders.ts): sunCore's form about the place straight across from the sun, lowered by its lift, in its own hue. */
export function farHeart(sun: V3, V: V3, Ns: V3, S: V3, place: number): V3 {
  const c = GLASS.sunCore, f = GLASS.farHeart, t = dot(S, V), side: V3 = [S[0] - V[0] * t, S[1] - V[1] * t, S[2] - V[2] * t];
  if (dot(side, side) < 1e-6) return [0, 0, 0];
  const sn = norm(side), up = norm([-V[0] * V[1], 1 - V[1] * V[1], -V[2] * V[1]]);
  const at = norm([up[0] * f.lift - sn[0], up[1] * f.lift - sn[1], up[2] * f.lift - sn[2]]);
  const half = (f.halfDeg * Math.PI) / 180, q = Math.max(2 * (1 - dot(Ns, at)), 0) / (half * half) + ((place - f.at) * (place - f.at)) / (c.reach * c.reach);
  const k = f.gain * Math.max(t, 0) * (1 / ((1 + f.tight * q) * (1 + f.tight * q))) * (1 - smooth(1 - c.end, 1, Math.sqrt(q)));
  return [sun[0] * k * f.hue[0], sun[1] * k * f.hue[1], sun[2] * k * f.hue[2]];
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

/**
 * touchRing: the ring of light of a press (MOTION 9.6) at a distance from the point touched, when a share of its
 * beat is done: a ring at the share of its reach, strongest as it leaves and gone as it arrives. Lengths in one unit.
 */
export function touchRing(distance: number, share: number, reach: number): number {
  const t = GLASS.touchRing, x = (distance - share * reach) / Math.max(reach * t.wide, 1e-4);
  return t.gain * (1 - share) * Math.exp(-x * x);
}
/** What the shader is handed for a touch: [middle x, middle y, radius, strength] and the ring's half width; lengths in frame heights. */
export function touchUniforms(share: number | null, middle: readonly [number, number], reach: number): { ring: [number, number, number, number]; wide: number } {
  if (share === null) return { ring: [middle[0], middle[1], 0, 0], wide: reach * GLASS.touchRing.wide };
  return { ring: [middle[0], middle[1], share * reach, GLASS.touchRing.gain * (1 - share)], wide: reach * GLASS.touchRing.wide };
}

/** sunGlint: the sun's own mirror image on the outer face, before the face's mirror share: mirrored ray rd, the way to the sun S. */
export function sunGlint(sun: V3, rd: V3, S: V3): V3 {
  const k = GLASS.sunGlint.gain * Math.pow(Math.max(dot(rd, S), 0), GLASS.sunGlint.tight);
  return [sun[0] * k, sun[1] * k, sun[2] * k];
}

/** The wall's direction of look as a lens (wallLook): to the body's side at the outline, outward where the hollow begins. */
export function wallLook(V: V3, Ns: V3, place: number): V3 {
  const k = GLASS.wallLens.bend * (1 - 2 * Math.min(Math.max(place, 0), 1));
  return norm([V[0] - Ns[0] * k, V[1] - Ns[1] * k, V[2] - Ns[2] * k]);
}

/** faceSky's direction of look: the side the face is turned to across the view ray, held toward the low sky and leaned forward. */
export function faceLook(V: V3, N: V3): V3 {
  const t = dot(N, V), f = GLASS.faceLook;
  return norm([N[0] - V[0] * t + V[0] * f.forward, (N[1] - V[1] * t) * f.low + V[1] * f.forward, N[2] - V[2] * t + V[2] * f.forward]);
}

/** faceSky's share at a place: a small share in the middle of the face, a rise toward the rim, the pale band inside the second line. */
/** The sun's share of the face's light: the band inside the second line and a rise to the rim by its own power; none in the middle of a face. */
/** faceBand at a place: whole where the face looks up across the view ray (`up` 1), its named share where it stands upright or looks down (`up` 0). */
export function faceBand(place: number, up = 1): number {
  const b = GLASS.faceBand;
  return b.gain * (b.side + (1 - b.side) * Math.max(up, 0)) * (1 - smooth(b.to, b.to + b.soft, place));
}
/** The sun's share over a face: the rim's power alone, no share of the pale band (so it takes no place in the wall). */
export function faceSunRim(ci: number): number {
  return Math.pow(Math.max(1 - ci, 0), GLASS.faceSun.rim);
}
export function faceShare(ci: number, place: number, up = 1): number {
  const f = GLASS.faceSky;
  return f.middle + Math.pow(Math.max(1 - ci, 0), f.tight) + faceBand(place, up);
}

/** What the wall itself keeps of faceSky (the wall is clear glass, not frost): the sky's part and the sun's part, each its named share over the wall and whole past the second line. */
export function faceWall(place: number): [number, number] {
  const l = GLASS.faceLook, at = GLASS.lineSecond.at, past = smooth(at, at + l.rise, place);
  return [l.wall + (1 - l.wall) * past, GLASS.faceSun.wall + (1 - GLASS.faceSun.wall) * past];
}

/**
 * faceSky: the light over a lobe's whole face: the sky on the side the face looks to (sky, the panorama's soft copy
 * there) and the ONE sun of light() on the faces that look toward it. Black sky and no sun, no light.
 */
export function faceSky(sky: V3, sun: V3, V: V3, N: V3, S: V3, ci: number, place: number): V3 {
  const t = dot(N, V), side = norm([N[0] - V[0] * t, N[1] - V[1] * t, N[2] - V[2] * t]);
  const d = faceLook(V, N), k = faceShare(ci, place, side[1]), ks = faceSunRim(ci), [ws, wq] = faceWall(place);
  const g = GLASS.faceSky.gain * ws * k, q = GLASS.faceSun.gain * Math.pow(Math.max(dot(d, S), 0), GLASS.faceSun.tight) * wq * ks;
  return [sky[0] * g + sun[0] * q, sky[1] * g + sun[1] * q, sky[2] * g + sun[2] * q];
}

/** How much of the inner lines stands at a place on the body (lineBreak): `wave` is the third slow wave there, 0 to 1. */
export function lineWhole(wave: number): number {
  const b = GLASS.lineBreak;
  return b.share + (1 - b.share) * smooth(b.from, b.to, wave);
}

/** What a face keeps of faceSky by where it is turned: `down` (0 to 1) how far it looks down across the view ray, `up` how far up, `seam` (0 to 1) how much of a seam between lobes stands under the pixel. */
export function faceKeep(down: number, seam = 0, up = 0): number {
  const l = GLASS.faceLook;
  return (1 + (l.under - 1) * down) * (1 + (l.seam - 1) * seam * (1 - Math.max(up, 0)));
}

/** The blown wall's thickness against its named one: by the height on the body (0 low, 1 at the top) and two slow waves (their product, -1 to 1). */
export function wallUneven(height: number, wave: number, acrossM = 0): number {
  const p = GLASS.wallPool, h = Math.min(Math.max(height, 0), 1);
  return (p.low + (p.top - p.low) * h) * (1 + p.leanPerM * acrossM) * (1 + p.swell * wave);
}

/** The radius the wall's place is counted on: the face's own, drawn toward a named one by a named share, so the wall is wide on a slow curve and tight in a crease but never a line of one width. */
export function wallTurnRadius(Rc: number): number {
  const t = GLASS.wallTurn;
  return Rc + (t.refM - Rc) * t.share;
}
