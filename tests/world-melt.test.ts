import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CLOUD_LOBES, GLASS } from '../src/world/glass/settings';
import { glassFrag } from '../src/world/glass/shaders';

// A crease inside the body (the lead's ruling, Dec 5, 2026, 5:15 PM MT): the approved front body is ONE body with a
// scalloped outline and no upright line inside it. The outline's roundness (GLASS.smoothK) was not moved by that ruling; where two
// lobes' faces meet and both are turned to the eye the shading reads the face of a rounder join (GLASS.melt), and
// the fold's own line of light is dropped there. A front lobe's edge before a back lobe and the outline keep their
// own face, and no line of the wall is moved: the lines stand by the face's own turn to the eye. The pictures are
// measured on the page (lab/glass/arc-still.mjs at frame 240 and at the close-up).
type V3 = [number, number, number];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const len = (a: V3) => Math.hypot(a[0], a[1], a[2]);
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const smoothstep = (a: number, b: number, x: number) => { const t = Math.min(Math.max((x - a) / (b - a), 0), 1); return t * t * (3 - 2 * t); };
const lobes = CLOUD_LOBES.map((L) => ({ c: [L[0], L[1], L[2]] as V3, r: L[3] }));
/** The measure of meltNormal (src/world/glass/shaders.ts), in the lobes' own space: 1 where the round face is taken. */
function melt(p: V3, toEye: V3): number {
  const M = GLASS.melt;
  const off = lobes.map((L) => len(sub(p, L.c)) - L.r), d1 = Math.min(...off), nearest = lobes[off.indexOf(d1)];
  let open = 1, otherRow = 0;
  for (const L of lobes) {
    const o = sub(p, L.c), ol = len(o);
    const stands = 1 - smoothstep(M.roundM, M.reach * M.roundM, ol - L.r - d1);
    open = Math.min(open, 1 + (Math.max(dot(toEye, o) / ol, 0) - 1) * stands);
    otherRow = Math.max(otherRow, stands * smoothstep(M.row[0], M.row[1], Math.abs(L.c[2] - nearest.c[2]) / nearest.r));
  }
  const mix = (a: number, b: number) => a + (b - a) * otherRow;
  return smoothstep(mix(M.openOneRow[0], M.open[0]), mix(M.openOneRow[1], M.open[1]), open);
}
/** A point where the faces of two lobes meet, on the plane through both centres and the eye's direction, toward the eye. */
function crease(a: number, b: number, toEye: V3): V3 {
  const A = lobes[a], B = lobes[b];
  const ab = sub(B.c, A.c), d = len(ab), u: V3 = [ab[0] / d, ab[1] / d, ab[2] / d];
  const along = (d * d + A.r * A.r - B.r * B.r) / (2 * d), ring = Math.sqrt(A.r * A.r - along * along);
  const across = sub(toEye, [u[0] * dot(toEye, u), u[1] * dot(toEye, u), u[2] * dot(toEye, u)]), al = len(across);
  return [A.c[0] + u[0] * along + (across[0] / al) * ring, A.c[1] + u[1] * along + (across[1] / al) * ring, A.c[2] + u[2] * along + (across[2] / al) * ring];
}

describe('a crease inside the body is shaded as a soft valley', () => {
  const pipeline = readFileSync('src/world/pipeline.ts', 'utf8');
  const large = glassFrag(0, true, 'shell', true, { vapour: 'lift', arrival: true });
  const other = glassFrag(0, true, 'shell', false);
  const eye: V3 = [0, 0, 1];

  it('its numbers are named settings, handed as two values; the round face is rounder than the outline\'s join', () => {
    expect(GLASS.melt).toEqual({ roundM: 0.05, reach: 1.5, open: [0.3, 0.6], openOneRow: [0, 0.3], row: [0.27, 0.34], share: 1, lines: 1 });
    expect(GLASS.smoothK).toBe(0.03); // moved twice by the lead's orders: Dec 5, 2026, 8:04 PM MT (the First look's fault 65, to 0.045) and 11:53 PM MT (the creases at the silhouette, to 0.03)
    expect(GLASS.melt.roundM).toBeGreaterThan(GLASS.smoothK);
    expect(pipeline).toContain('uMelt: { value: new THREE.Vector4(GLASS.melt.roundM, GLASS.melt.reach * GLASS.melt.roundM, GLASS.melt.open[0], GLASS.melt.open[1]) }, uMeltShare: { value: new THREE.Vector2(GLASS.melt.share, GLASS.melt.lines) }, uMeltRow: { value: new THREE.Vector4(GLASS.melt.row[0], GLASS.melt.row[1], GLASS.melt.openOneRow[0], GLASS.melt.openOneRow[1]) }');
  });

  it('the shading takes the round face, the wall\'s lines keep the face\'s own turn to the eye, and the fold\'s line is dropped', () => {
    expect(large).toContain('vec3 Nown = N; vec4 melted = meltNormal(Wp, V, N); N = melted.xyz;');
    expect(large).toContain('ciW = max(dot(-V, Nown), 0.0);');
    expect(large).toContain('float place = wallPlace(ciW, mix(Rc, uWallTurn.x, uWallTurn.y), w);');
    expect(large).toContain('float Rc = faceRadius(Wp, V, Nown, R);');
    expect(large).toContain('float fold = smoothstep(0.0, uLobeK * 0.25, foldD.x) * (1.0 - smoothstep(0.0, uFoldLine.x, foldD.y)) * smoothstep(uFoldThird.x, uFoldThird.y, foldD.z) * (1.0 - melted.w * uMeltShare.y);');
    // The fold's line stands where TWO lobes meet: it fades where a third lobe's face is nearly as near (fault 89: three creases drew a Y of strokes).
    expect(large).toContain('d3 = min(d3, max(d, d2)); d2 = min(d2, max(d, d1)); d1 = min(d1, d);');
    expect(GLASS.fold.third[0]).toBeLessThan(GLASS.fold.third[1]);
    // The fold's own light: the one sun's (it multiplies sunNow, so it is dark when light() is dark), near the whole
    // body's outline alone and not under the body.
    expect(large).toContain('lines += sunNow * (uSunLine.x * uFoldOwn.x * foldOwn);');
    expect(large).toContain('if(foldOwn > 0.0) foldOwn *= 1.0 - smoothstep(uFoldOwn.z, uFoldOwn.w, insideLobes(Wp, V));');
    expect(large).toContain('foldOwn *= smoothstep(uFoldUp.x, uFoldUp.y, Ns.y);');
    expect(GLASS.fold.own.toM[0]).toBeLessThan(GLASS.fold.own.toM[1]);
    expect(GLASS.fold.own.up[0]).toBeLessThan(GLASS.fold.own.up[1]);
    // Fault 89 (c), the navy band inside the outline: the clear band lies on no vapour (it is taken off by the mass's
    // cover, the large cloud's alone) and the clear wall is never darker than its share of the picture straight behind.
    // The band is the body's outline's alone (the lead's ruling of 12:50 AM MT, Dec 10, 2026): where another lobe stands
    // over a lobe's outline the band is off, so no pale form with a hard edge lies on the face beside the notch.
    expect(large).toContain('col += faceClearBand * (faceLow * (1.0 - massCover) * faceClearOwn);');
    expect(large).toContain('faceClearOwn = 1.0 - smoothstep(uCrease.x, uCrease.y, insideLobes(Wp + No * inM, V));');
    expect(large).toContain('faceClearBand = sky * (uFaceClear.x * mix(uFaceBand.w, 1.0, max(safeNormalize(side).y, 0.0)) * past * (1.0 - smoothstep(uFaceClear.y, uFaceClear.y + uFaceClear.z, place)));');
    expect(large).toContain('seen = max(seen, env(V) * uWallBehind);'); // the sky alone: no rain or bow unbent in the wall (fault 98)
    expect(large).not.toContain('behindHere * uWallBehind');
    expect(GLASS.faceClear.gain).toBeGreaterThan(0);
    expect(GLASS.wallBehind).toBeGreaterThanOrEqual(1);
    // The lines' hue (the lead's item 3): the sky's line on the large cloud goes white by a named share, toward the
    // sun's own hue where the face turns to it; its brightness is the sky's line's, and under GLASS.lineHue.dark of
    // light() it keeps the sky's colour, so nothing is lit that was dark (D63).
    expect(large).toContain('return mix(c, dot(c, LUMA) * mix(vec3(1.0), sunNow / max(sn, 1e-6), toward * uLineHue.y), uLineHue.x * smoothstep(0.0, uLineHueDark, sn));');
    expect(large).toContain('vec3 skyCol = lineSky(N, look, sunNow, L.sunDir);');
    expect(GLASS.lineHue.share).toBeGreaterThan(0); expect(GLASS.lineHue.share).toBeLessThanOrEqual(1);
    expect(large).toContain('  fold *= 1.0 - smoothstep(uFoldLine.y, uFoldLine.z, place);'); // the fold's line stands only near the outline
    // The shape itself is still joined by the outline's roundness: the point is moved onto it and its face read from it.
    expect(large).toContain('float lobeSdf(vec3 pl){ float d = 1e3; for(int i = 0; i < NL; i++){ d = sminf(d, length(pl - uLobe[i].xyz) - uLobe[i].w, uLobeK); } return d; }');
  });

  it('a body that is not the large cloud reads none of it: the call stands under OWN_SHAPE == 1', () => {
    expect(other).toContain('#define OWN_SHAPE 0');
    const open: string[] = []; let calls = 0;
    for (const line of other.split('\n')) {
      const word = line.trim();
      if (word.startsWith('#if')) open.push(word);
      else if (word.startsWith('#else')) open.push(`not ${open.pop()}`);
      else if (word.startsWith('#endif')) open.pop();
      else if (/meltNormal\(Wp|ciW = max|melted\.w/.test(line)) { calls++; expect(open).toContain('#if OWN_SHAPE == 1'); }
    }
    expect(calls).toBe(4); // the normal, the turn, the fold's line and the fold's own light
  });

  it('seen from the front, the creases between the three front lobes melt; the front lobe\'s edge before the back row keeps its own face', () => {
    // The lobes of settings: 4 front left, 6 front middle, 5 front right; 0 the back row's large lobe.
    expect(melt(crease(6, 4, eye), eye)).toBeGreaterThan(0.99);
    expect(melt(crease(6, 5, eye), eye)).toBeGreaterThan(0.99);
    expect(melt(crease(6, 0, eye), eye)).toBeLessThan(0.1);
    // The outline: a point of a lobe's own round edge, its face across the sight.
    const far = lobes[3];
    expect(melt([far.c[0] + far.r, far.c[1], far.c[2]], eye)).toBe(0);
  });

  it('the front three are one row and melt from a lower turn (the lead\'s ruling of 5:51 PM MT); where a lobe of the back row stands the old turn holds', () => {
    // Depth apart as a share of the nearer lobe's radius: the front three under row[0], every back lobe against them over row[1].
    const apart = (a: number, b: number) => Math.abs(lobes[a].c[2] - lobes[b].c[2]) / Math.min(lobes[a].r, lobes[b].r);
    for (const [a, b] of [[6, 4], [6, 5]]) expect(apart(a, b)).toBeLessThan(GLASS.melt.row[0]);
    for (const [a, b] of [[6, 7], [6, 0], [6, 1], [4, 2], [5, 3], [4, 7], [5, 1]]) expect(apart(a, b)).toBeGreaterThan(GLASS.melt.row[1]);
    expect(large).toContain('float melt = smoothstep(mix(uMeltRow.z, uMelt.z, otherRow), mix(uMeltRow.w, uMelt.w, otherRow), open);');
    // The crease 6-5 away from its nearest point, 0.9 rad round the crease's ring from the eye's side. Downward only
    // the front row stands there and the middle lobe's face is at a low turn to the eye: it did not melt on a01b0777
    // and melts now. Upward the back row stands there too: the old turn holds and it keeps its own face.
    const A = lobes[6], B = lobes[5];
    const ab = sub(B.c, A.c), d = len(ab), u: V3 = [ab[0] / d, ab[1] / d, ab[2] / d];
    const along = (d * d + A.r * A.r - B.r * B.r) / (2 * d), ring = Math.sqrt(A.r * A.r - along * along);
    const f0 = sub(eye, [u[0] * dot(eye, u), u[1] * dot(eye, u), u[2] * dot(eye, u)]), fl = len(f0), front: V3 = [f0[0] / fl, f0[1] / fl, f0[2] / fl];
    const round: V3 = [front[1] * u[2] - front[2] * u[1], front[2] * u[0] - front[0] * u[2], front[0] * u[1] - front[1] * u[0]]; // across both, on the ring
    const at = (turn: number, way: number): V3 => [0, 1, 2].map((i) => A.c[i] + u[i] * along + ring * (Math.cos(turn) * front[i] + way * Math.sin(turn) * round[i])) as V3;
    const [a, b] = [at(0.9, 1), at(0.9, -1)], [down, up] = a[1] < b[1] ? [a, b] : [b, a];
    const old = (p: V3) => smoothstep(GLASS.melt.open[0], GLASS.melt.open[1], Math.min(...[A, B].map((L) => { const o = sub(p, L.c); return Math.max(dot(eye, o) / len(o), 0); })));
    expect(old(down)).toBeLessThan(0.1);
    expect(melt(down, eye)).toBeGreaterThan(0.99);
    expect(melt(up, eye)).toBeLessThan(0.1);
  });
});
